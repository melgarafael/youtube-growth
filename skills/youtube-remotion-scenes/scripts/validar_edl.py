#!/usr/bin/env python3
"""Valida um EDL ANTES de gastar 20+ minutos num build que vai quebrar no meio.

Três classes de erro que só apareciam depois de render (ou nunca):
  1. PROP OBRIGATÓRIA AUSENTE — `z.string()` sem `.default()` e sem `.optional()`. O render
     da cena falha e o build morre no meio do lote.
  2. PROP INEXISTENTE — prop que o schema não declara (ex.: `anchor` no MotionDiagramaFlow,
     `durF` no MotionRoadmap3). Não quebra: é IGNORADA em silêncio, e você fica com uma cena
     do tamanho/posição errados sem entender por quê.
  3. DURAÇÃO FANTASIA — composição registrada SEM `calculateMetadata` tem duração FIXA no
     Root.tsx e ignora o `durF` do EDL. O detector de sobreposição do gerador usa o durF e
     fica cego justamente onde a cena dura MAIS que o previsto.

Uso:  validar_edl.py <edl.json>
Saída: lista de problemas + exit 1, ou "✓" + exit 0.
"""
import json, os, re, sys

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "project", "src")



def _sem_comentarios(t):
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    return re.sub(r"//[^\n]*", "", t)


def _campos_topo(corpo):
    """[(nome, declaração)] no NÍVEL 0 do z.object.

    Por que não é regex ancorado em início de linha (como era): schema pode declarar duas props
    na MESMA linha (`p1: z.string(), p2: z.string(),`) e a segunda era invisível — o validador
    acusava "prop INEXISTENTE" numa cena correta (MotionTresPs). Validador que dá alarme falso
    vira validador ignorado, que é pior do que não ter validador.
    Contar parênteses/chaves também é o que mantém os campos de objetos ANINHADOS de fora
    (nodeSchema, mecSchema) — eles descrevem itens de array, não props da cena.
    """
    corpo = _sem_comentarios(corpo)
    partes, depth, buf = [], 0, []
    for ch in corpo:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == "," and depth == 0:
            partes.append("".join(buf))
            buf = []
        else:
            buf.append(ch)
    partes.append("".join(buf))
    out = []
    for p in partes:
        # `z\.` era estreito demais e produzia FALSO POSITIVO — o pior defeito possível num
        # validador, porque ensina a ignorá-lo. Dois modos de falha reais, achados no vídeo da
        # agenda: (a) campo declarado por um schema auxiliar (`noA: zNo.default(...)`,
        # `rotuloA: zRot...`, `scrim: zScrim...`) e (b) quebra de linha logo depois do `z`
        # (`scrim: z\n  .object({...})`). Nos dois casos a prop EXISTE e o validador acusava
        # "prop INEXISTENTE (será ignorada)" em 12 props de 3 cenas corretas.
        # Tudo no nível 0 de um `z.object({...})` é campo do schema por definição — então o
        # casamento certo é `nome:` seguido de qualquer coisa, não de um prefixo específico.
        m = re.match(r"\s*(\w+)\s*:\s*(\S.*)", p, re.S)
        if m:
            out.append((m.group(1), m.group(2)))
    return out


def schema_de(comp):
    """Devolve (obrigatorias, validas) do schema TOP-LEVEL exportado da composição.

    Só o `export const <x>Schema = z.object({...})` conta — schemas aninhados (nodeSchema,
    tagSchema, shotSchema) descrevem os ITENS de arrays e seus campos não são props da cena.
    Foi o falso-positivo da 1ª versão deste script: acusava `x` faltando no DiagramaFlow.
    """
    src = open(os.path.join(SRC, f"{comp}.tsx"), encoding="utf-8").read()
    # schema numa linha só (`z.object({ durF: z.number() });`) também vale: sem este ramo o regex
    # multilinha atravessava o arquivo e acusava `durF` como prop INEXISTENTE (02/12, 14 cenas).
    m = (re.search(r"export const \w+Schema = z\.object\(\{([^\n]*)\}\);[ \t]*$", src, re.M)
         or re.search(r"export const \w+Schema = z\.object\(\{(.*?)^\}\);", src, re.S | re.M))
    corpo = m.group(1) if m else ""
    campos = _campos_topo(corpo)
    obrig = {n for n, d in campos if ".default(" not in d and ".optional()" not in d}
    validas = {n for n, _ in campos}
    # props que são ARRAY DE OBJETO, com os campos que cada item precisa ter. Sem isto, passar
    # `items: ["A","B"]` onde o schema pede `[{at, label}]` renderiza SEM ERRO e a cena sai vazia
    # (o componente lê `it.at` -> undefined -> nenhum item entra). Três cenas do mega curso foram
    # ao ar assim; só apareceu no frame do master.
    itens = {}
    for nome, decl in campos:
        decl = decl.strip()
        mm = re.match(r"z\.array\(z\.object\(\{(.*)\}\)\)", decl, re.S)
        if not mm:
            # z.array(mecSchema) — schema NOMEADO no mesmo arquivo. Sem resolver isto o
            # validador ficava CEGO justamente onde é mais fácil errar: eu passei
            # `{label, ang}` para o MotionCicloVivo, cujo item é `{label, emoji}`, e o EDL
            # passou limpo. Prop inexistente dentro do item é ignorada em silêncio e a cena
            # sai sem o elemento.
            ref = re.match(r"z\.array\((\w+Schema)\)", decl)
            if not ref:
                continue
            mm = re.search(r"const %s = z\.object\(\{(.*?)\}\);" % ref.group(1), src, re.S)
            if not mm:
                continue
        cs = {c for c, r in re.findall(r"(\w+):\s*z\.\w+\(([^\n,]*)", mm.group(1))
              if ".optional()" not in r and ".default(" not in r}
        if cs:
            itens[nome] = cs
    return obrig, validas, itens


def props_de_input_range(comp):
    """Props cujo array de `at` vira o inputRange de um interpolate() — as ÚNICAS em que valor
    repetido derruba o render ("inputRange must be strictly monotonically increasing").

    Por que existe: a versão anterior acusava QUALQUER array de objetos com `at` repetido. Mas
    `HudLista` e `MotionTreze` usam `it.at` só em comparações por item (`frame >= it.at`), e
    repetir o sentinela "nunca acende" (99999) é o DESENHO da cena, não um defeito. Alarme falso
    treina todo mundo a ignorar o próximo alarme verdadeiro (DIRECAO §D20).
    """
    src = _sem_comentarios(open(os.path.join(SRC, f"{comp}.tsx"), encoding="utf-8").read())
    alvos = set()
    # `const ats = estagios.map((e) => e.at);` + `interpolate(frame, ats, ...)`
    for var, prop, it in re.findall(r"(\w+)\s*=\s*(\w+)\.map\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\3\.at\s*\)", src):
        if re.search(r"interpolate\(\s*[^,()]+,\s*%s\s*," % re.escape(var), src):
            alvos.add(prop)
    # forma direta: `interpolate(frame, shots.map((s) => s.at), ...)`
    for prop in re.findall(r"interpolate\(\s*[^,()]+,\s*(\w+)\.map\(\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\.at\s*\)", src):
        alvos.add(prop)
    return alvos


def duracoes_fixas():
    """Composições sem calculateMetadata -> duração fixa em frames (durF do EDL é ignorado)."""
    root = open(os.path.join(SRC, "Root.tsx"), encoding="utf-8").read()
    out = {}
    for cid, bloco in re.findall(r'<Composition id="(\w+)"(.*?)/>', root, re.S):
        if "calculateMetadata" in bloco:
            continue
        d = re.search(r"durationInFrames=\{(\d+)\}", bloco)
        if d:
            out[cid] = int(d.group(1))
    return out



def _check():
    """Trava a regressão que motivou o parser novo: duas props na mesma linha."""
    corpo = ("\n  p1: z.string(), p2: z.string(),\n"
             "  /** doc, com vírgula */\n"
             "  chip: z.string(),\n"
             "  opt: z.number().optional(),\n"
             "  itens: z.array(z.object({ at: z.number(), label: z.string() })),\n")
    campos = dict(_campos_topo(corpo))
    assert "p2" in campos, "perdeu a 2a prop da mesma linha (o bug do MotionTresPs)"
    assert "at" not in campos and "label" not in campos, "vazou campo de objeto aninhado"
    assert "opt" in campos, "perdeu prop opcional"
    obrig = {n for n, d in _campos_topo(corpo) if ".default(" not in d and ".optional()" not in d}
    assert "opt" not in obrig, "optional entrou como obrigatoria"
    assert {"p1", "p2", "chip"} <= obrig, f"faltou obrigatoria: {obrig}"
    # `at` monotônico: só vale onde o array VIRA inputRange (senão vira alarme falso)
    assert props_de_input_range("MotionJornadaCliente") == {"estagios"}, "perdeu o caso real"
    assert props_de_input_range("HudLista") == set(), "falso-positivo do HudLista voltou"
    assert props_de_input_range("MotionTreze") == set(), "falso-positivo do MotionTreze voltou"
    print("check ok")


def main():
    if "--check" in sys.argv:
        return _check()
    edl_path = sys.argv[1]
    edl = json.load(open(edl_path, encoding="utf-8"))
    fps = edl.get("fps", 30)
    root = open(os.path.join(SRC, "Root.tsx"), encoding="utf-8").read()
    registradas = set(re.findall(r'id="([A-Za-z0-9]+)"', root))
    fixas = duracoes_fixas()

    probs = []
    for i, sc in enumerate(edl["scenes"]):
        comp, at = sc["comp"], sc["at"]
        if comp not in registradas:
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}: NÃO REGISTRADA no Root.tsx")
            continue
        if not os.path.exists(os.path.join(SRC, f"{comp}.tsx")):
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}.tsx: ARQUIVO AUSENTE")
            continue
        # Array de objetos cujo campo `at` vira inputRange de interpolate() precisa ser
        # ESTRITAMENTE CRESCENTE — valores repetidos derrubam o render NO MEIO do lote
        # ("inputRange must be strictly monotonically increasing"). Custou um build de
        # 44 cenas parado na 29ª. Ver MotionJornadaCliente.
        input_range = props_de_input_range(comp)
        for k, v in sc["props"].items():
            if k in input_range and isinstance(v, list) and len(v) > 1 and all(
                    isinstance(x, dict) and "at" in x for x in v):
                ats = [x["at"] for x in v]
                if any(b <= a for a, b in zip(ats, ats[1:])):
                    probs.append(
                        f"{i:2d} @{at:8.2f}s  {comp}: prop '{k}' tem `at` NÃO-CRESCENTE "
                        f"{ats} — quebra o render (inputRange monotônico)")

        obrig, validas, itens = schema_de(comp)
        falta = obrig - set(sc["props"])
        extra = set(sc["props"]) - validas
        if falta:
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}: FALTA prop obrigatória {sorted(falta)}")
        if extra:
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}: prop INEXISTENTE (será ignorada) {sorted(extra)}")
        for nome, campos in itens.items():
            val = sc["props"].get(nome)
            if not isinstance(val, list):
                continue
            for j, item in enumerate(val):
                if not isinstance(item, dict):
                    probs.append(f"{i:2d} @{at:8.2f}s  {comp}: {nome}[{j}] é {type(item).__name__}, "
                                 f"o schema pede objeto com {sorted(campos)} — a cena sai VAZIA")
                elif (fc := campos - set(item)):
                    probs.append(f"{i:2d} @{at:8.2f}s  {comp}: {nome}[{j}] sem {sorted(fc)}")
        if comp in fixas and "durF" in sc["props"]:
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}: durF={sc['props']['durF']} é FANTASIA — "
                         f"duração fixa {fixas[comp]}f no Root.tsx")
        # `mode: partial` só escolhe o codec (ProRes 4444); quem apaga o fundo é a PROP
        # `transparent`. Sem ela o overlay entra como um RETÂNGULO PRETO por cima do footage —
        # e isso não quebra nada, só arruína o vídeo. Custou uma montagem de 90min.
        if sc["mode"] == "partial" and "transparent" in validas and not sc["props"].get("transparent"):
            probs.append(f"{i:2d} @{at:8.2f}s  {comp}: partial SEM transparent=true — "
                         f"vai cobrir o footage com fundo opaco")

    # sobreposição com a duração REAL (fixa vence durF)
    for a, b in zip(edl["scenes"], edl["scenes"][1:]):
        dur = fixas.get(a["comp"], a["props"].get("durF", 60))
        fim = a["at"] + dur / fps
        if fim > b["at"] + 1 / 60:  # meio frame: at e durF vivem no grid de 30 fps; 1e-6 acusava cenas ADJACENTES por erro de float
            probs.append(f"   @{a['at']:8.2f}s  {a['comp']} termina em {fim:.2f} > "
                         f"{b['comp']} @{b['at']:.2f} (sobra {fim - b['at']:.2f}s)")

    print(f"{len(edl['scenes'])} cenas · {os.path.basename(edl_path)}")
    if probs:
        print("\nPROBLEMAS:")
        print("\n".join(probs))
        sys.exit(1)
    print("✓ comps registradas · props obrigatórias presentes · zero prop inexistente · sem sobreposição")


if __name__ == "__main__":
    main()
