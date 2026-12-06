#!/usr/bin/env python3
"""
youtube-trend-radar — FATIA 2: do sinal bruto -> pauta pronta.

Le o signals-<data>.json (fatia 1), aplica o JULGAMENTO do canal e escreve pautas:
  1. pre-filtra ruido obvio (safety/policy/hiring/research puro) p/ economizar token;
  2. manda o shortlist ao LLM -> gate "mostravel" + angulo na voz + oferta. A voz, o publico
     e as ofertas vem do VAULT do canal (perfil-canal.md, metas.md, vetos.md);
  3. cruza SATURACAO no YouTube (so dos finalistas mostraveis — quota-aware, cap 3);
  4. escreve drafts/pautas-radar-<data>.md, clareira no topo.

Roda headless (cron-friendly): Messages API se ANTHROPIC_API_KEY estiver no ambiente, senao o
`claude` CLI ja autenticado. Rodar de dentro do vault do canal.

Uso: radar_to_pautas.py [--date YYYY-MM-DD] [--max-search 3] [--region BR] [--lang pt]
"""
import os, sys, json, re, subprocess, datetime, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
PLUGIN_SCRIPTS = os.path.abspath(os.path.join(HERE, "..", "..", "..", "scripts"))  # yt.py do plugin
VAULT = os.getcwd()
# env override p/ rodar fora do vault (servidor). TREND_RADAR_OUT e o mesmo que a fatia 1 usa.
RADAR = os.environ.get("TREND_RADAR_OUT") or os.path.join(VAULT, "benchmark", "trend-radar")
DRAFTS = os.environ.get("TREND_RADAR_DRAFTS") or os.path.join(VAULT, "drafts")
TODAY = datetime.date.today().isoformat()

# ruido que NUNCA vira pauta de tutorial (poupa token de LLM antes do gate)
NOISE = re.compile(r"(?i)\b(safety|policy|polic[iy]|regulat|government|federal|state action|"
                   r"investment|hiring|we're hiring|appoints?|board|academy|how .* teams use|"
                   r"partnership|funding|series [abc]|raises?|deprecat)\b")

REGRAS = """\
GATE "MOSTRAVEL" (o mais importante): so vira pauta o que da pra transformar num video
CONCRETO, com algo para MOSTRAR na tela (demonstracao, passo a passo, teste, comparacao).
Anuncio abstrato, paper, post de politica/financiamento/contratacao NAO passam
(mostravel=false). Tema que ninguem consegue usar/ver nao vira video.

ANGULO: na voz e para o publico descritos no perfil abaixo; fale do ganho concreto que o
publico do canal quer, nunca "aprenda X" generico.

OFERTA: escolha 1 das ofertas do canal listadas nas metas abaixo (ou "nenhuma").

VETOS: respeite os vetos do dono, se houver.

ANTI-SLOP: angulo concreto e especifico, com numero/resultado/tensao. Nada de "Eleve seu
negocio" ou "Transforme". Concreto vence abstrato."""


def _vault_note(name, limit=4000):
    p = os.path.join(VAULT, name)
    return open(p, encoding="utf-8").read()[:limit] if os.path.exists(p) else ""


def doutrina():
    """Regras gerais + contexto do canal lido do vault. Sem perfil, o julgamento sai generico."""
    perfil = _vault_note("perfil-canal.md")
    if not perfil:
        print("aviso: perfil-canal.md nao encontrado no diretorio corrente — rode de dentro do vault "
              "(o angulo vai sair generico)", file=sys.stderr)
    partes = ["Voce e o Diretor de Crescimento deste canal do YouTube.", REGRAS]
    for titulo, nota in (("PERFIL DO CANAL", perfil), ("METAS E OFERTAS", _vault_note("metas.md")),
                         ("VETOS DO DONO", _vault_note("vetos.md", 2000))):
        if nota:
            partes.append(f"--- {titulo} ---\n{nota}")
    return "\n\n".join(partes)


def load_signals(date):
    p = os.path.join(RADAR, f"signals-{date}.json")
    if not os.path.exists(p):
        sys.exit(f"sem signals-{date}.json — rode trend_radar.py primeiro")
    return json.load(open(p))


def candidates(sig):
    """Monta o shortlist pro LLM: drops sem ruido + HF top + HN, dedupe por tema."""
    out, seen = [], set()
    def add(tema, fonte, extra=""):
        k = re.sub(r"[^a-z0-9]", "", tema.lower())[:40]
        if k and k not in seen:
            seen.add(k); out.append({"tema": tema, "fonte": fonte, "extra": extra})
    for d in sig["drops"]:
        if not NOISE.search(d["title"]):
            add(d["title"], d["source"], d.get("link", ""))
    for m in sig["hf"][:12]:
        add(m["id"], "HF trending", f"score {m['score']} · {m['downloads']:,} dl")
    for h in sig["hn"]:
        add(h["title"], "Hacker News", h.get("url", ""))
    return out


def _judge_api(prompt):
    """Messages API direta. Caminho de servidor sem o CLI do Claude (nem node)."""
    import urllib.request
    body = json.dumps({
        "model": os.environ.get("RADAR_MODEL", "claude-opus-5-5"),
        "max_tokens": 8000,
        "messages": [{"role": "user", "content": prompt}],
    }).encode()
    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages", data=body,
        headers={"x-api-key": os.environ["ANTHROPIC_API_KEY"],
                 "anthropic-version": "2023-06-01",
                 "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=240) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:  # 401 chave/credito, 429 rate limit: diz qual no cron.log
        sys.exit(f"Messages API {e.code}: {e.read()[:300].decode(errors='replace')}")
    return "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")


def _judge_cli(prompt):
    """claude -p headless. Caminho do Mac, onde o CLI ja esta autenticado."""
    try:
        r = subprocess.run(["claude", "-p", prompt, "--output-format", "text"],
                           capture_output=True, text=True, timeout=240)
    except FileNotFoundError:  # tipico em servidor: sem CLI e sem chave configurada
        sys.exit("sem ANTHROPIC_API_KEY e sem o CLI 'claude' no PATH — "
                 "defina a chave (num servidor: $YTG_CONFIG_DIR/.env, chmod 600)")
    if r.returncode != 0:
        sys.exit(f"claude -p falhou: {r.stderr[:400]}")
    return r.stdout


def judge(cands):
    """1 chamada ao LLM -> JSON com o julgamento por candidato."""
    lst = "\n".join(f'{i+1}. [{c["fonte"]}] {c["tema"]}  {c["extra"]}' for i, c in enumerate(cands))
    prompt = f"""{doutrina()}

Candidatos de trend captados hoje na origem (antes do YouTube):
{lst}

Para CADA candidato relevante, devolva um objeto. Ignore os claramente irrelevantes.
Responda SO com um array JSON valido (sem markdown, sem texto fora do JSON), schema:
[{{"tema":"nome curto","mostravel":true|false,"motivo":"1 linha","angulo":"titulo/angulo na voz do canal (so se mostravel)","oferta":"nome de uma oferta das metas ou nenhuma","buscar_saturacao":true|false}}]
buscar_saturacao=true so p/ os mostraveis que valem checar se ja saturaram no YouTube."""
    out = _judge_api(prompt) if os.environ.get("ANTHROPIC_API_KEY") else _judge_cli(prompt)
    m = re.search(r"\[.*\]", out, re.S)  # extrai o array mesmo se vier com cerca
    if not m:
        sys.exit(f"LLM nao devolveu JSON:\n{out[:400]}")
    return json.loads(m.group(0))


def saturation(tema, cap_used, max_search, region, lang):
    """Views/dia do melhor video do tema (regiao/idioma do canal) nos ultimos 90d. So p/ finalistas."""
    if cap_used[0] >= max_search:
        return "não checado (limite de quota)"
    if not os.environ.get("YTG_CONFIG_DIR"):
        return "não checado (sem YTG_CONFIG_DIR — rode a skill connect)"
    try:
        return _saturation(tema, cap_used, region, lang)
    except Exception as e:  # token expirado/rede: nao derruba o run desatendido
        return f"não checado (erro: {type(e).__name__})"


def _saturation(tema, cap_used, region, lang):
    sys.path.insert(0, PLUGIN_SCRIPTS)
    import yt  # mesma credencial OAuth do canal (connect); o yt.py cuida do refresh do token
    yt_svc = yt.svc()
    after = (datetime.date.today() - datetime.timedelta(days=90)).isoformat() + "T00:00:00Z"
    cap_used[0] += 1
    r = yt_svc.search().list(q=tema, part="id", type="video", order="viewCount",
                             publishedAfter=after, maxResults=10,
                             regionCode=region, relevanceLanguage=lang).execute()
    ids = [it["id"]["videoId"] for it in r.get("items", [])]
    if not ids:
        return f"**CLAREIRA** — nenhum vídeo ({region}/{lang}) no tema (90d)"
    vids = yt_svc.videos().list(part="snippet,statistics", id=",".join(ids)).execute()["items"]
    best = 0
    for v in vids:
        pub = datetime.date.fromisoformat(v["snippet"]["publishedAt"][:10])
        age = max((datetime.date.today() - pub).days, 1)
        best = max(best, int(v["statistics"].get("viewCount", 0)) // age)
    # ponytail: limiares fixos (50/500 views/dia) calibrados num nicho de tecnologia em PT-BR;
    # nicho/idioma maior desloca a escala — ajuste aqui depois de medir no seu.
    if best < 50:
        return f"**CLAREIRA** — teto {best} views/dia (fraco)"
    if best < 500:
        return f"aquecendo — teto {best} views/dia"
    return f"competido — teto {best} views/dia"


def write_pautas(judged, sig, max_search, region="BR", lang="pt"):
    cap_used = [0]
    rows = []
    for j in judged:
        if not j.get("mostravel"):
            continue
        sat = saturation(j["tema"], cap_used, max_search, region, lang) if j.get("buscar_saturacao") else "—"
        rows.append({**j, "saturacao": sat})
    # clareira no topo
    rows.sort(key=lambda x: (0 if "CLAREIRA" in x["saturacao"] else 1 if "aquecendo" in x["saturacao"] else 2))

    L = [f"# Pautas do radar — {TODAY}", "",
         "> Sinais de ORIGEM já filtrados pelo gate do canal (mostrável + oferta + saturação).",
         "> Clareira no topo. Promova os que fizerem sentido para a fila de pautas do canal.", ""]
    if not rows:
        L.append("_Nenhum sinal passou o gate mostrável hoje. Dia morno — não force pauta._")
    for r in rows:
        L += [f"## {r['tema']}  ·  _{r['saturacao']}_",
              f"- **Ângulo:** {r.get('angulo','')}",
              f"- **Oferta:** {r.get('oferta','nenhuma')}",
              f"- **Por quê:** {r.get('motivo','')}", ""]
    os.makedirs(DRAFTS, exist_ok=True)
    path = os.path.join(DRAFTS, f"pautas-radar-{TODAY}.md")
    open(path, "w").write("\n".join(L))
    return path, len(rows), cap_used[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default=TODAY)
    ap.add_argument("--max-search", type=int, default=3, help="teto de buscas de saturação (quota)")
    ap.add_argument("--region", default="BR", help="regionCode da busca de saturação")
    ap.add_argument("--lang", default="pt", help="relevanceLanguage da busca de saturação")
    args = ap.parse_args()
    sig = load_signals(args.date)
    cands = candidates(sig)
    print(f"candidatos (pós-filtro de ruído): {len(cands)}")
    judged = judge(cands)
    path, n, searched = write_pautas(judged, sig, args.max_search, args.region, args.lang)
    print(f"OK · pautas mostráveis={n} · buscas de saturação={searched}")
    print(f"pautas: {path}")


if __name__ == "__main__":
    main()
