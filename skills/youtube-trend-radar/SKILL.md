---
name: youtube-trend-radar
description: >-
  Radar de arranque de onda para o canal do usuário. Use quando quiser descobrir CEDO os temas que vão virar trend no YouTube do nicho — ANTES de virar onda — captando o sinal na origem (lançamentos e releases de quem cria as ferramentas/produtos do nicho, Hugging Face trending, Hacker News quente, fóruns). "o que tá prestes a bombar?", "tem lançamento pra newsjacking?", "que tema pegar agora?". Sinal ADIANTADO (complementa o youtube-benchmark, que é o confirmador atrasado por views/dia). Roda diário, guarda snapshots (série temporal), e um segundo passo julga os sinais com a voz, o público e as ofertas do canal (lidos do vault) e cospe pautas com a saturação no YouTube checada. Em nicho movido a lançamento, reagir em menos de 48h é o motor nº1.
---

# YouTube Trend Radar — pegar o início da subida da onda

Detecta na ORIGEM os temas que vão virar trend no YouTube do nicho do canal. O
`youtube-benchmark` olha o que **já** performa no YouTube (atrasado); este olha o sinal
**adiantado** — o lançamento, a ferramenta subindo, a história quente — que precede a onda.
Doutrina em uma linha (backtest feito num canal de referência de tecnologia): o sinal líder
confiável é o **release/artefato técnico datável por máquina** — estrela de GitHub e rodada de
investimento chegam tarde ou mentem. Ferramenta de criador (vidIQ, TubeBuddy) lê o que já sobe
no YouTube = atrasada por construção; este radar lê a origem.

> Invocações usam `$YTG_CONFIG_DIR` (setado pela skill `connect`; venv em
> `$YTG_CONFIG_DIR/.venv`) e `<plugin>` = raiz do plugin. **Rode de dentro do vault do
> canal** — os scripts leem `perfil-canal.md`, `metas.md`, `vetos.md` e gravam em
> `benchmark/` e `drafts/` do diretório corrente.

## Quando usar
- "tem algum lançamento para fazer newsjacking (<48h)?"
- "que tema está prestes a bombar? o que gravo agora?"
- Alimentar a fila de pautas do canal com pauta ADIANTADA (não só o benchmark atrasado).

## Configurar as fontes (uma vez por canal)
O `scripts/sources.yaml` que vem com a skill é um **exemplo de nicho de IA/tecnologia**.
Copie para `trend-radar/sources.yaml` dentro do vault e edite para o SEU nicho — o
coletor usa o do vault se existir:
- `feeds:` RSS/Atom de onde o tema do seu nicho nasce antes de virar vídeo (blog/changelog
  de quem lança produto, releases `.atom` do GitHub, newsletters, fóruns com RSS).
- `niche_keywords:` palavras que marcam uma história do Hacker News como do seu nicho.
- `hf:` / `hn:` liga/desliga Hugging Face e Hacker News (nicho sem relação com tecnologia:
  deixe os dois `false` e fique só com os feeds).

## Fluxo (2 passos)

**1 — Coletar o sinal (fatia 1):**
```bash
"$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-trend-radar/scripts/trend_radar.py
```
Coleta até 3 sinais líder (grátis; depende só de `requests`, `pyyaml`, `defusedxml` — instale uma vez com
`"$YTG_CONFIG_DIR/.venv/bin/pip" install -r <plugin>/skills/youtube-trend-radar/requirements.txt`):
- **🚨 Drops (48h)** — releases/posts dos feeds configurados. Anti-flood: release do GitHub
  colapsa para 1 por repositório e descarta alpha/beta/rc; feed tagarela fica em 3 itens.
- **📈 Hugging Face** — modelos por `trendingScore` + delta vs. ontem (🆕 NOVO / ▲ subindo).
- **🔥 Hacker News** — histórias do nicho por velocidade (points/hora).

Saída em `benchmark/trend-radar/`: `radar-<data>.md` (leitura) · `snapshots/<data>.json`
(série temporal) · `signals-<data>.json` (interface para o passo 2).

**2 — Julgar e virar pauta (fatia 2):**
```bash
"$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-trend-radar/scripts/radar_to_pautas.py \
  [--region BR --lang pt]
```
Aplica a doutrina do canal automaticamente, com o contexto do vault no prompt:
1. **Gate "mostrável"** — só passa o que vira vídeo **concreto, com algo para mostrar na
   tela**. Anúncio abstrato, paper, post de política/financiamento não passam. Num canal de
   referência (~27k inscritos, nicho de tecnologia), o backtest mostrou: lançamento que
   ninguém consegue instalar/usar gerou 0 vídeos vencedores.
2. **Cruza saturação** no YouTube (busca na região/idioma do canal, só dos finalistas,
   cap `--max-search` para não queimar quota): **CLAREIRA** (sem vídeo bom) × aquecendo ×
   competido. Sinal subindo × clareira = janela de arranque. Usa a mesma credencial OAuth
   do canal (via `yt.py` do plugin); sem `YTG_CONFIG_DIR` a saturação sai "não checado".
3. **Fit de oferta** — escolhe 1 das ofertas listadas em `metas.md` (ou "nenhuma").
4. **Ângulo na voz** do `perfil-canal.md` — o ganho concreto que o público quer, nunca
   "aprenda X" genérico. Respeita `vetos.md`.

Saída: `drafts/pautas-radar-<data>.md` — pautas prontas, **clareira no topo**. Os limiares
de saturação (50/500 views/dia) foram calibrados num nicho de tecnologia em PT-BR: nicho ou
idioma maior desloca a escala — ajuste depois de medir no seu.

## O sinal mais líder de todos: **o fórum vem ANTES da rede social**

A cadeia real é **Reddit → X → mercado local**. Dono do Canal Foco: *"E a galera aqui no
Brasil acha que chega primeiro no Twitter, só que só chega no Twitter depois que já chegou
no Reddit"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Canal Foco 22:01).
Youshaei ouviu a mesma cadeia do BuzzFeed: *"when something gets posted on Reddit on Monday,
it ends up on BuzzFeed on Tuesday, then it gets picked up on social media on Wednesday, and
then it shows up on Facebook next month"* (`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C2).

Consequência: quem monitora só X está **um degrau atrasado**. Num canal de referência de
tecnologia, o lead-time medido entre o sinal na origem e a onda no YouTube brasileiro foi
de ~2 a ~14 meses — primazia é fosso. Fórum entra como sinal **LÍDER, com peso MAIOR que
release oficial**: a dor do público aparece no fórum **antes** de alguém lançar o produto
que a resolve.

Escolha os subreddits/fóruns onde o público do SEU nicho reclama e mostra o que fez (anote
a lista no vault, em `trend-radar/sources.yaml` como comentário ou em `perfil-canal.md`).

**Como ler (método Youshaei, §C2):**
1. **TOP → ALL TIME primeiro.** O que está lá foi validado por centenas de milhares de
   upvotes — é **âncora visual pré-vetada e prova de demanda ao mesmo tempo**.
2. Depois **voltar toda semana trocando o filtro para WEEK** — é aí que mora o arranque.

Um post com milhares de upvotes é três coisas numa: **tema quente**, **prova de demanda** e
**o print que o vídeo vai mostrar na tela**.

⚠️ **Tensão com a pesquisa de detector de trends, que DESCARTOU Reddit.** O descarte é da
**Reddit API** (aprovação manual, contrato enterprise), não do Reddit como fonte. O caminho
que sobrevive é o **`.rss` público de subreddit** (`/r/<sub>/top/.rss?t=all` e `?t=week`):
sem auth, mesmo parser Atom do coletor — dá para pôr direto em `feeds:`. Fora isso, o passo
é **manual e semanal**, e vale a pena manual.

## Alerta: vigiar PADRÃO DE TÍTULO, não canal

MrBeast monta alerta no ViewStats por **padrão de título + limiar de views**: *"me avise todo
vídeo com 'eu construí' no título que passar de 1 milhão de views, só long form"*
(`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C3). Não é acompanhar canais
(isso devolve o óbvio de dentro do nicho), é vigiar **um padrão de título cruzando um
limiar**.

Escolha os padrões que prometem o desejo do SEU público (posse, resultado, atalho,
transformação — ver `perfil-canal.md`), não "aprenda X". O limiar não é views absolutas: use
**múltiplo** (views ÷ inscritos do canal que publicou, régua de outlier no §C3), senão só
canal grande dispara o alerta.

## Cadência
**Diário** (a aceleração exige série regular). O delta HF aparece a partir da 2ª coleta.
Para agendar: `scripts/run_daily.sh <vault>` no cron/launchd, com `YTG_CONFIG_DIR`
exportado. Num servidor sem credencial do YouTube, `MAX_SEARCH=0` pula a saturação.

## Limitações conhecidas
- **Lançamento sem feed:** nem toda empresa publica RSS. Cubra pelos releases `.atom` do
  GitHub, pelo registro de pacotes (npm/PyPI) ou pela página de release notes.
- **Score ainda é simples:** janela 48h + delta dia-a-dia. A fórmula robusta (EMA + z-score
  MAD + piso de volume, na pesquisa de detector) entra quando houver ≥2 semanas de snapshots.
- **Saturação é cap-limitada** (`--max-search`, default 3); finalistas além do cap saem
  "não checado".
- **Alerta de padrão de título ainda não é código** — passo manual semanal.

## Arquivos
- `scripts/trend_radar.py` — coletor + snapshot + render (fatia 1).
- `scripts/radar_to_pautas.py` — gate LLM + saturação + pautas (fatia 2). LLM por dois
  caminhos: **Messages API** se `ANTHROPIC_API_KEY` estiver no ambiente, senão o CLI
  **`claude -p`** já autenticado. Modelo via `RADAR_MODEL`.
- `scripts/sources.yaml` — exemplo de fontes (nicho de tecnologia); a do canal mora no vault.
- `scripts/test_trend_radar.py` — autoteste offline (parser, filtro de pre-release, caminho
  da API, contexto lido do vault, saturação degradando sem credencial).
- `scripts/run_daily.sh` — wrapper de cron (os 2 passos + log).
- Saídas: `benchmark/trend-radar/{radar,signals}-<data>.*` · `drafts/pautas-radar-<data>.md`.
  `TREND_RADAR_OUT` e `TREND_RADAR_DRAFTS` redirecionam as saídas.

## Relacionado
- Confirmador atrasado: `youtube-benchmark` · Consumidores: `youtube-video-planner`,
  `youtube-content-pipeline`
