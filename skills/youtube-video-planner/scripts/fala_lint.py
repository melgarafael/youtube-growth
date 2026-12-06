#!/usr/bin/env python3
"""Linter da FALA do roteiro — os 3 B's do MKBHD aplicados ao plano de vídeo.

Origem da doutrina: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §D2. Os roteiros do
MKBHD ficam em nível de 6ª série mesmo falando de tecnologia profunda — "simplify
how you talk without dumbing it down". As três réguas:

  BASIC  — jargão traduzido (o público compra o resultado, não a arquitetura)
  BOLD   — sem hedge que mina autoridade ("acho que", "talvez", "meio que")
  BRIEF  — frase ≤25 palavras, sem descrição dupla ("simples e fácil")

Mede só o que é mensurável. O julgamento (a analogia física existe? o RAINY fecha?)
fica com o agente — por isso o checklist sai impresso no fim, não silenciado.

Lê APENAS a fala: as seções Hook/CTA (palavra-por-palavra) e os blocos "🎙️ VOCÊ
FALA". Nota de produção ("🎬 NÃO FALA"), instrução em blockquote e placeholder
<...> ficam de fora — medir o texto errado é pior que não medir.

A lista de JARGÃO embutida é de um nicho de tecnologia (exemplo). Para o jargão do SEU
nicho, crie `jargao.txt` no vault (diretório corrente), um termo por linha — ele SOMA à lista.

Uso (de dentro do vault):
  fala_lint.py drafts/plano-video-<slug>.md
  fala_lint.py --selfcheck
"""
import re, sys

WPM = 190  # pacing alvo (metodo-canal §5: 180-200 palavras/min) — meça a fala do SEU apresentador

HEDGES = ["acho que", "eu acho", "talvez", "meio que", "de repente", "eu diria",
          "possivelmente", "de certa forma", "digamos que", "sei lá", "eu acredito",
          "pode ser que", "não sei se", "mais ou menos", "de alguma forma",
          "vamos dizer", "de certo modo", "eu imagino"]

MULETAS = ["basicamente", "literalmente", "simplesmente", "na verdade", "obviamente",
           "meio", "tipo assim", "enfim"]

# jargão do nicho (exemplo: tecnologia): não é proibido — cada ocorrência precisa de
# tradução/analogia perto. `jargao.txt` no vault soma termos do seu nicho.
JARGAO = ["handoff", "harness", "deploy", "stack", "endpoint", "webhook", "container",
          "orquestração", "orquestrar", "pipeline", "runtime", "boilerplate", "mcp",
          "llm", "embedding", "self-hosted", "middleware", "sandbox", "wrapper",
          "parse", "payload", "throughput", "latência", "idempotente", "stateless",
          "fine-tuning", "prompt engineering", "context window", "tokenização"]

# descrição dupla = dois sinônimos coordenados. Grupos, não pares fixos: pega mais com menos.
SINONIMOS = [
    {"simples", "fácil", "descomplicado", "tranquilo"},
    {"rápido", "ágil", "veloz", "instantâneo"},
    {"limpo", "organizado", "arrumado"},
    {"claro", "objetivo", "direto"},
    {"seguro", "confiável", "estável"},
    {"moderno", "atual", "novo"},
    {"forte", "poderoso", "robusto"},
    {"completo", "inteiro", "total"},
]


def jargao_do_vault(caminho="jargao.txt"):
    try:
        return [l.strip().lower() for l in open(caminho, encoding="utf-8") if l.strip() and not l.startswith("#")]
    except FileNotFoundError:
        return []


def extrair_fala(texto):
    """Devolve [(rotulo_da_secao, trecho)] só com o que sai da boca do apresentador.

    Varre em ordem rastreando o heading corrente, porque o rótulo importa: é ele
    que diz qual bloco é o HOOK. Os planos reais põem '🎙️ VOCÊ FALA' também
    DENTRO da seção Hook — casar o hook por heading e a fala por marcador, em duas
    passadas independentes, faz a medição do hook falhar calada.
    """
    blocos, secao = [], "(sem seção)"
    # corta o doc nos headings, mantendo o texto de cada um
    partes = re.split(r"^(#{2,4}\s+.*)$", texto, flags=re.M)
    for p in partes:
        if re.match(r"^#{2,4}\s", p):
            secao = re.sub(r"^#{2,4}\s+", "", p).strip()
            continue
        falas = re.findall(r"🎙️[^:\n]*:?\s*\*{0,2}(.*?)(?=🎬|\Z)", p, re.S)
        if falas:
            blocos += [(secao, f) for f in falas]
        elif re.search(r"hook|cta", secao, re.I):
            # seção palavra-por-palavra sem marcador: o corpo inteiro é fala
            blocos.append((secao, re.split(r"🎬", p)[0]))
    return [(r, limpar(c)) for r, c in blocos if limpar(c)]


def limpar(t):
    t = re.sub(r"<[^<>]{0,400}>", " ", t)        # placeholders do template
    t = re.sub(r"^\s*>\s?", "", t, flags=re.M)   # marcadores de blockquote
    t = re.sub(r"[*_`#]", "", t)                 # ênfase markdown
    return re.sub(r"[ \t]+", " ", t).strip()


def frases(t):
    return [f.strip() for f in re.split(r"(?<=[.!?…])\s+|\n{2,}", t) if f.strip()]


def achar(texto_low, termos):
    return [(t, texto_low.count(t)) for t in termos if t in texto_low]


def duplas(t):
    palavras = re.findall(r"[\wÀ-ÿ]+", t.lower())
    achados = []
    for i in range(len(palavras) - 2):
        a, e, b = palavras[i], palavras[i + 1], palavras[i + 2]
        if e == "e" and any(a in g and b in g for g in SINONIMOS):
            achados.append(f"{a} e {b}")
    return achados


def lint(caminho):
    texto = open(caminho, encoding="utf-8").read()
    blocos = extrair_fala(texto)
    if not blocos:
        print("nenhuma fala encontrada — o plano tem seção Hook/CTA ou blocos '🎙️ VOCÊ FALA'?")
        return 1

    fala = "\n\n".join(c for _, c in blocos)
    low = fala.lower()
    total = len(fala.split())
    print(f"# Linter da fala — {caminho}\n")
    print(f"**Volume:** {total} palavras ≈ **{total/WPM:.1f} min** de fala a {WPM} ppm.")
    print("_(a duração estimada é o par do título: promessa pequena em vídeo longo derruba CTR — §A2)_\n")

    hook = next((c for r, c in blocos if "hook" in r.lower()), None)
    if hook:
        n = len(hook.split())
        seg = n / WPM * 60
        veredito = "✅" if seg <= 30 else ("⚠️" if seg <= 45 else "❌")
        print(f"**Hook:** {n} palavras ≈ **{seg:.0f}s** {veredito}  "
              f"(régua: 30s. Num canal de referência o arranque sangrou 31-37 pontos de retenção.)\n")
    else:
        print("**Hook:** ⚠️ não encontrado — a maior alavanca de retenção não pode ficar de fora do plano.\n")

    problemas = 0

    longas = [f for f in frases(fala) if len(f.split()) > 25]
    if longas:
        problemas += len(longas)
        print(f"## BRIEF — {len(longas)} frase(s) acima de 25 palavras\n")
        for f in longas[:8]:
            print(f"- ({len(f.split())} palavras) …{f[:150]}…")
        print()

    if (d := duplas(fala)):
        problemas += len(d)
        print(f"## BRIEF — descrição dupla: {', '.join(sorted(set(d)))}")
        print("_Diga uma só. 'O quarto estava limpo' basta._\n")

    if (h := achar(low, HEDGES)):
        problemas += sum(c for _, c in h)
        print(f"## BOLD — {sum(c for _, c in h)} hedge(s) minando a autoridade\n")
        print(", ".join(f"`{t}`×{c}" for t, c in sorted(h, key=lambda x: -x[1])))
        print("\n_Quem fala com autoridade não diz 'eu acho'. Afirme ou corte a frase._\n")

    if (m := achar(low, MULETAS)):
        print(f"## BOLD — muletas de escrita: " + ", ".join(f"`{t}`×{c}" for t, c in sorted(m, key=lambda x: -x[1])))
        print("_'Basicamente' e 'literalmente' quase nunca carregam sentido. Toda palavra paga aluguel._\n")

    if (j := achar(low, JARGAO + jargao_do_vault())):
        print(f"## BASIC — {len(j)} termo(s) de jargão\n")
        print(", ".join(f"`{t}`×{c}" for t, c in sorted(j, key=lambda x: -x[1])))
        print("\n_Não é proibido — cada um precisa de tradução ou analogia física ao lado."
              " O público quer o resultado, não a arquitetura._\n")

    print("---\n## O que o script NÃO mede (julgamento do agente)\n")
    print("**RAINY no hook** — Result up front · **Address the objection** (a caixa que mais"
          " falta: matar a objeção do cético, ex. 'mais um tutorial que não funciona na vida real') · Instant (≤30s) ·"
          " why Now · why You em UMA frase.")
    print("**Analogia física** em toda abstração · **open loop** a cada <45s ·"
          " a promessa da thumb entregue nos primeiros 5s (autoplay = a thumb some).")
    print(f"\n_{problemas} problema(s) duro(s) encontrado(s)._")
    return 0


def selfcheck():
    # os dois formatos que os planos reais usam: hook com e sem o marcador 🎙️
    amostra = """### Hook (0:00–0:30) — PALAVRA-POR-PALAVRA
> **🎙️ VOCÊ FALA:**
> Eu acho que talvez esse agente seja simples e fácil de instalar, e basicamente ele resolve o
> suporte inteiro do seu cliente sem você encostar a mão nenhuma vez durante o mês inteiro de
> operação contínua e ininterrupta desse fluxo que roda sozinho no servidor.
>
> **🎬 NÃO FALA:** Tela: dashboard.

**Beat 1 — teste · ~01:00–02:00**
> **🎙️ VOCÊ FALA:** O webhook chega no endpoint e o container responde.
>
> **🎬 NÃO FALA:** Tela: terminal. Motion: MotionNumero.
"""
    blocos = extrair_fala(amostra)
    fala = "\n\n".join(c for _, c in blocos)
    assert any("hook" in r.lower() for r, _ in blocos), "seção Hook não extraída"
    hook = next(c for r, c in blocos if "hook" in r.lower())
    assert "webhook chega" not in hook, "o beat vazou para dentro do hook"
    assert "dashboard" not in hook, "nota de produção vazou para o hook"
    # e o formato sem marcador continua funcionando
    sem_marcador = extrair_fala("### Hook (0-30s)\nO agente atende sozinho.\n\n## 3. Mapa\nnada aqui")
    assert sem_marcador and "atende sozinho" in sem_marcador[0][1], sem_marcador
    assert "nada aqui" not in sem_marcador[0][1], "vazou a seção seguinte"
    assert "MotionNumero" not in fala, "nota de produção vazou para a fala"
    assert "terminal" not in fala.lower(), "bloco 🎬 vazou para a fala"
    assert "webhook chega" in fala, "bloco 🎙️ não extraído"
    assert duplas(fala) == ["simples e fácil"], duplas(fala)
    assert [t for t, _ in achar(fala.lower(), HEDGES)] == ["acho que", "eu acho", "talvez"]
    assert any(len(f.split()) > 25 for f in frases(fala)), "frase longa não detectada"
    assert [t for t, _ in achar(fala.lower(), JARGAO)] == ["endpoint", "webhook", "container"]
    print("selfcheck ok")


if __name__ == "__main__":
    if "--selfcheck" in sys.argv:
        selfcheck()
    elif len(sys.argv) > 1:
        sys.exit(lint(sys.argv[1]))
    else:
        sys.exit(__doc__)
