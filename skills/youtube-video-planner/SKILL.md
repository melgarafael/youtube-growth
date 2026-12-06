---
name: youtube-video-planner
description: >-
  Planejador de vídeo end-to-end para o canal do usuário — transforma uma ideia (ou um trend) num plano COMPLETO e gravável. Use quando o pedido for "planeja meu próximo vídeo", "me ajuda a montar esse vídeo", "cria o roteiro desse vídeo", "o que eu gravo e como", "monta o plano do vídeo sobre X". Faz benchmark externo de tendências ao vivo (WebSearch + youtube-trend-radar), verificação adversarial contra o que de fato performa no YouTube (velocidade views/hora + youtube-benchmark), cruza com a ideia do usuário (ou propõe 3 candidatos), aplica a doutrina de craft/retenção (metodo-canal §5) e o ENXERTO NARRATIVO obrigatório de metodo-canal §5.5 (hook-acusação em vez de promessa, dívida plantada no minuto 1 e paga depois do minuto 12 no próprio espectador, analogia de ciclo anterior como marcador de geração, 8-12 objeções encarnadas, publi que devolve o espectador ao método, erro do SISTEMA preservado como tensão, transformação = status e não habilidade) e — ANTES de qualquer roteiro — roda o SPRINT DE PACKAGING (12-15 títulos em 3 famílias de gatilho + conceito de thumb em 1 frase, cortados pela tríade promessa×buscabilidade×prova de metodo-packaging), entregando 1 par título+thumb vencedor + 2 reservas. Só depois escreve roteiro híbrido + mapa de retenção + materiais + posicionamento GEO/SEO e passa a fala num linter. Para UMA vez no GATE DE PACKAGING, que tem poder de VETO: se nenhum par ficar forte, a ideia morre ali. Orquestra as skills existentes; não reimplementa. Não confundir com youtube-content-pipeline (calendário/o QUE gravar) nem youtube-geo-growth (edita metadados de um vídeo já pronto).
---

# YouTube Video Planner — da ideia ao roteiro gravável

Skill **orquestradora**: costura o benchmark, a doutrina de craft e as skills de título,
thumb e oferta num plano de vídeo único e acionável. A meta é um vídeo com **tema de alto
alcance, retenção alta do começo ao fim, título e thumb de alto CTR e posicionamento forte
no YouTube** — o que move as metas do canal (`metas.md` do vault).

**Não reimplementar nada.** Cada peça determinística já vive em outra skill; aqui está a
sequência e o **julgamento** que amarra tudo. Entregável: `drafts/plano-video-<slug>.md` no
vault (template em `references/template-plano.md`).

> `<plugin>` = raiz do plugin instalado; o diretório corrente é o vault do canal.

## Quando usar
- "planeja meu próximo vídeo" · "monta o plano do vídeo sobre X"
- "me ajuda a montar/roteirizar esse vídeo pra gravar"
- "tenho uma ideia de vídeo — vale? como fico com ela?"
- "me sugere o próximo vídeo" (sem ideia pronta → propor)

Não usar para: calendário editorial / cadência (`youtube-content-pipeline`); editar
metadados de vídeo publicado (`youtube-geo-growth`); editar o vídeo gravado
(`youtube-remotion-scenes`). Para embalar um tema já decidido com o rigor completo
(pasto, mecanismo, especialistas, LEDGER), a skill `youtube-packaging`.

## Os GATES humanos
1. **GATE DE PACKAGING (obrigatório, com poder de VETO).** Depois da Fase 3.5, PARAR e
   apresentar o par título+thumb vencedor + 2 reservas + a oferta. Só escrever o plano
   completo após aprovação. **Se nenhum par ficar forte, a ideia MORRE ali** — volta-se ao
   tema. Doutrina em `<plugin>/docs/doutrina/metodo-packaging.md`.
2. **Decisão cara/irreversível** (raro aqui) — nunca publicar/gastar sem confirmação.

Fora desses, conduzir o fluxo sozinho.

---

## Fase 0 — Carregar o que funciona (SEMPRE primeiro)

Doutrina (no plugin):
- **`<plugin>/docs/doutrina/metodo-packaging.md` — a doutrina do PACKAGING** (a tríade, o
  sprint, o veto, o contrato). O packaging vem ANTES do roteiro; esta skill executa aquele
  método.
- `<plugin>/docs/doutrina/metodo-canal.md` — a doutrina do motor, com **§5 (craft de
  retenção da fala)**: esqueleto de roteiro, as 7 armas, a máquina de analogias. E **§5.1 o
  RELÓGIO** (trailer 0-25s · virada até 1min · virada até 3min · estímulo a cada ≤5s ·
  reordenar blocos antes de cortar), **§5.2 o hook RAINY** (com a caixa *Address the
  objection*), **§5.3 os 3 B's da fala**, **§5.4 o alvo é o PRÓXIMO vídeo**.
- ⭐ **`metodo-canal.md` §5.5 — O ENXERTO NARRATIVO. LEITURA OBRIGATÓRIA antes de escrever
  uma linha de roteiro.** As 8 leis de storytelling dentro do tutorial (hook-acusação ·
  dívida do minuto 1 paga depois do 12 NO espectador · analogia de ciclo anterior · 8-12
  objeções encarnadas · publi que devolve ao método · erro do sistema preservado como tensão
  · transformação = status · CTA que pede a experiência dele nos comentários) + as réguas
  medidas (num canal de referência: ~189 palavras/min · gancho a cada ~43s · ≥10 stakes ·
  virada de tese antes de 1:00).
- `aprendizado-masterclass-gringa.md` e `aprendizado-youtube-br.md` (em
  `<plugin>/docs/doutrina/`) — as fontes auditadas (MrBeast, MKBHD, Casey Neistat, Canal
  Foco, Curry, Flow). Ler quando precisar do porquê ou da citação original.
- `<plugin>/docs/doutrina/metodo-arquetipo.md` — a identidade (quem a marca É) vem antes do
  packaging.

Canal (no vault):
- `perfil-canal.md` — voz, público, **demografia MEDIDA** (idade e gênero do Analytics, não a
  presumida: o público costuma ser mais velho do que parece, e a idade muda a emoção-motor
  do roteiro — público mais maduro raramente quer "aprender"; quer não ficar para trás, e a
  transformação que vende é status, não habilidade), avatares, funil.
- `canal-auditoria.md` — o que já performa e o que dilui. `metas.md` — ofertas e placar.
- `arquetipo.md`, `identidade-visual.md`, `vetos.md`, `packaging/LEDGER.md`.

Lições de craft que valem para qualquer nicho (destiladas de canais medidos):
- **A maior sangria costuma ser o ARRANQUE (0-90s), não o meio.** O padrão que mais derruba
  retenção é "prometeu mas demorou para cumprir": preâmbulo, bio, contexto antes da primeira
  entrega.
- **A objeção nomeada é gerador de gancho:** cada objeção do cético, dita em voz alta e
  derrubada na tela, é um open loop pronto.
- **Copy mira em quem tem o problema que dá dinheiro/status**, não no curioso genérico.

## Fase 1 — Trend scan externo (WebSearch ao vivo)

Descobrir o que está quente AGORA no mundo do nicho (ainda não no YouTube — isso é a Fase 2):
- **WebSearch** em: lançamentos recentes, atualizações das ferramentas/produtos do nicho,
  mudanças que afetam o público do canal. Em nicho movido a lançamento, **newsjacking em
  menos de 48h é o motor nº1 de velocidade** (padrão medido nos maiores canais de nicho de
  tecnologia).
- Ler o último `benchmark/trend-radar/radar-<data>.md` e `drafts/pautas-radar-<data>.md` se
  existirem (skill `youtube-trend-radar`) — é o sinal adiantado já coletado.
- **Saída:** shortlist de 3-6 trends, cada um com **o corte do público** anotado (o que isso
  muda para quem o canal atende — nunca "aprenda X" genérico).

## Fase 2 — Verificação adversarial no YouTube (dado > buzz)

Um trend só vira vídeo se tiver **tração real no YouTube**. Para cada trend da shortlist:
- Rodar o benchmark — skill `youtube-benchmark` (`benchmark.py` por tema, `channel_scan.py`
  por concorrente) — e ranquear por **views/hora** (velocidade): separa o que arranca do que
  já saturou.
- **Pergunta adversarial:** existe demanda no YouTube, ou é só barulho de rede social/blog?
  Alguém do nicho já provou o formato? Matar o trend que é buzz sem tração. Registrar o
  porquê.
- Extrair os **padrões vencedores** de título e thumb para a Fase 3.5.
- Cruzar com `canal-auditoria.md`: bate com o que o canal já segura, ou contradiz?

## Fase 3 — Cruzar com a ideia do usuário (ou propor)

**Se o usuário trouxe uma ideia:** cruzar com os trends sobreviventes e o benchmark. Afiar o
ângulo para o público do canal. Validar os dois eixos: **alcance** (trend + tração no
YouTube?) e **monetização** (puxa UMA oferta clara? — rotear por
`youtube-video-oferta-map`). Sem alcance: dizer e propor o ajuste.

**Se não trouxe:** gerar **3 candidatos**, cada um com tema + ângulo (voz do canal) + oferta,
rankeados por alavanca (alcance × monetização). **Sem título ainda** — título e thumb nascem
juntos na Fase 3.5.

> **NASCER CATEGORIZADO (a alavanca nº1 de ENTREGA).** Canal com bom CTR e boa retenção
> pode ter entrega baixa: o YouTube não empurra vídeo que não sabe categorizar. Num canal de
> referência, a descoberta (sugeridos+busca) ficava entre 10% e 29% das views — o resto era
> bolha de inscritos. Prevenir aqui:
> - **O tema cai no CLUSTER do canal** (os 2-3 temas-mãe de `perfil-canal.md`) — ou expande
>   por PONTE adjacente (mesma audiência), nunca por salto.
> - **Título nasce com o termo-mãe do cluster na FRENTE**, gancho depois.
> - **O HOOK (0-13s) fica dentro do cluster:** gancho de fora (manchete/empresa) só se o
>   tema do canal aparecer FORTE nos primeiros segundos — a transcrição categoriza.
> - Amarrar no plano a **playlist do cluster** e os **vídeos-irmãos** para cards/tela final.
> - **Fadiga de cluster:** muitos vídeos seguidos no mesmo sub-tema saturam a entrega
>   (num canal de referência, 6 seguidos no mesmo par de temas levaram as views do primeiro
>   dia de ~10 mil para ~900). Olhe os últimos vídeos antes de repetir.

> **TESTE DA ÂNCORA VISUAL — antes de gastar 30min no sprint** (`metodo-packaging` §0). Ao
> explicar a ideia para um amigo, você precisaria desenhar num guardanapo, puxar o celular
> para mostrar, ou apontar dizendo "isso aqui"? **Muitas âncoras = vídeo longo · poucas =
> Short · nenhuma = post.** Ideia de doutrina abstrata costuma ter zero âncora — e post não é
> consolação: no GEO, o texto É o produto.

## Fase 3.5 — SPRINT DE PACKAGING (antes de qualquer linha de roteiro) · GATE

**O packaging é decidido AQUI, não no fim.** Doutrina completa em
`<plugin>/docs/doutrina/metodo-packaging.md` — seguir de lá. Resumo operacional:

1. **12-15 títulos**, 4-5 em cada família de gatilho (frustração-pra-resolver ·
   novidade-nunca-vista · oportunidade-fora-do-clichê). Tradução literal do trend = morto.
2. **Régua de corte** (`metodo-packaging` §3.2) → sobrevivem 4-5. Vende **desejo** (não
   mecanismo), termos-mãe do cluster na frente, palavras que alguém digitaria na busca,
   promessa legível nos primeiros ~30 caracteres (o rail de sugeridos corta o resto). Título
   de **evento** (lançamento, notícia) e título **atemporal** jogam jogos diferentes no
   primeiro dia — saiba qual dos dois você está escrevendo.
3. **Conceito de thumb em UMA frase** para cada sobrevivente — texto puro, **sem gerar
   imagem**. Chamar `youtube-thumbnail-lab` em **modo CONCEITO** (régua de
   `metodo-packaging` §3.3: desenhável? ícones do cluster? não repete o título? ≤3
   elementos/≤3 palavras? lê a 200px?).
4. **Matar** os pares não-desenháveis ou cuja promessa o apresentador não consegue MOSTRAR.
5. Sair com **1 par vencedor + 2 reservas** (viram o Test & Compare depois).

**A TRÍADE — todo par ganha nos três eixos** (`metodo-packaging` §2): **promessa** (faz
clicar) × **buscabilidade** (faz entregar) × **prova** (o apresentador consegue mostrar).
Ganhar em dois e perder um = reprovado.

Antes do gate, confira `vetos.md` (vetos do dono) e as últimas linhas de
`packaging/LEDGER.md` (o que já foi testado; não repita o packaging do vídeo anterior sem
saber).

**GATE — PARAR e apresentar** (decisivo, não um cardápio cru):
- o **par vencedor** e, em uma linha por eixo, como ele ganha em promessa/buscabilidade/prova;
- as **2 reservas**;
- o tema e **por que ele** (trend + velocidade no YouTube + a clareira + cluster);
- a **oferta** que o vídeo puxa.

> **PODER DE VETO:** se nenhum par ficar forte, **a ideia morre aqui** e volta-se à Fase 3
> com o aprendizado anotado. Nunca forçar um par medíocre para destravar o processo — isso
> anula o filtro inteiro. Título e texto de capa são decisão do dono do canal.

Esperar aprovação antes da Fase 4.

## Fase 4 — O plano completo (após aprovação)

Escrever `drafts/plano-video-<slug>.md` a partir de `references/template-plano.md`:

1. **CONTRATO DO VÍDEO + tese** — o contrato que o packaging aprovado criou
   (`metodo-packaging` §5): **PROMESSA** (a frase exata que o par faz), **PAGAMENTO** (a
   cena/prova concreta que a cumpre), **ONDE** (em que segundo dos primeiros 30s ela
   aparece). Daí: o resultado que o vídeo gera, o ângulo, o eixo, a oferta. **Todo o resto é
   subordinado ao contrato** — beat que não serve a promessa é candidato a corte.
2. **Roteiro híbrido** (o coração). ⛔ **Nada aqui sem ter lido `metodo-canal` §5.5** — as 8
   leis valem para CADA beat. Registrar no plano, em uma linha por lei, onde cada uma foi
   cumprida (qual beat carrega a dívida, em que minuto ela é paga, quais são as 8-12
   objeções).
   - **Hook (0-30s) — palavra por palavra. O hook ENTREGA LITERALMENTE A THUMB** (o
     PAGAMENTO aparece na tela no segundo definido). **Abre em ACUSAÇÃO, não em promessa**
     (§5.5 lei 1: *"te venderam que…"*) → autoridade-stake em 1 frase → promessa de N, com o
     stake em 3 níveis (o projeto dele, o trabalho dele, o dinheiro/tempo dele). **Plantar a
     DÍVIDA** que só será paga depois do minuto 12. Sem bio, sem preâmbulo.
   - **Corpo — em beats, com FALA separada da produção.** Cada beat tem DOIS blocos: **🎙️
     VOCÊ FALA** (texto corrido, quase palavra por palavra — a analogia física, o
     número/prova e o open loop DENTRO da fala, como frases) e **🎬 NÃO FALA** (tela/b-roll +
     motion `youtube-remotion-scenes`). Nunca misturar fala e nota de edição na mesma lista.
     Roadmap de N passos como espinha em how-to; open loop a cada <45s.
   - **Erro do sistema não se corta** — é a tensão. Só erro de fala sai na edição. Planeje o
     ponto onde a coisa pode falhar ao vivo.
   - **CTA-ponte (fim) — palavra por palavra.** Redireciona para outro vídeo + inscrição com
     PORQUÊ concreto; o weave da oferta segue `youtube-video-oferta-map`.
3. **Mapa de retenção** — desenho do hook, open loops por trecho, **zona de risco** (o maior
   vão sem gancho), pontos de motion. Com o **RELÓGIO** (`metodo-canal` §5.1): **trailer
   0-25s** (os momentos em que a TELA prova o par título+thumb — funciona mudo) · **demo
   funcionando até 1:00** · **virada de tese até 3:00** · **estímulo a cada ≤5s** (zoom/troca
   de fonte basta). E os **5-8 momentos-corte**: trechos desenhados para fazer sentido
   isolados em 45s, que viram os Shorts de D+2/D+4/D+7 (`instagram-reels-shorts`) —
   plantados no roteiro, não descobertos na edição.
4. **Materiais, sites e ferramentas** — o que mostrar/usar em concreto. Give-away: qual
   artefato real entregar (template, arquivo, checklist) para funilar para a oferta.
5. **Packaging aprovado** — transcrever o par vencedor + as 2 reservas. **Não redecidir
   aqui:** se o roteiro contradizer a promessa, corrige-se o roteiro, não o par.
6. **Thumbnail** — `youtube-thumbnail-lab` em **modo PROMPT**: transforma o conceito aprovado
   no prompt de geração de imagem.
7. **Posicionamento GEO/SEO** — descrição (1ª linha resposta-indexável), **chapters reais**
   (perguntas buscáveis), CTA/oferta (via `youtube-video-oferta-map`, com a regra de UTM),
   tags, e a nota de publicação (`<plugin>/docs/doutrina/playbook-publicacao.md` — não-listado
   30-60min antes do público; e, se o vídeo mostra tela com dado de pessoas,
   `<plugin>/docs/doutrina/politica-pii-em-tela.md` — seed de demo impossível de ser real).

## Fase 5 — Passar o roteiro no linter da fala (antes de entregar)

```bash
python3 <plugin>/skills/youtube-video-planner/scripts/fala_lint.py drafts/plano-video-<slug>.md
```

Mede só a FALA (ignora os blocos `🎬 NÃO FALA`) e devolve: **hook em segundos** (régua 30s),
**duração estimada** (o par do título: promessa pequena em vídeo longo derruba CTR), frases
>25 palavras, hedges que minam autoridade, muletas, jargão sem tradução e descrição dupla. É
`metodo-canal` §5.3 (os 3 B's do MKBHD) virado em número. Jargão do nicho do canal: crie
`jargao.txt` no vault, um termo por linha (soma à lista de exemplo do script).

O que o script **não** mede e continua sendo julgamento: o RAINY fechar (em especial a caixa
**A — matar a objeção do cético**), a analogia física em toda abstração, o antagonista
nomeado e o payoff declarado no hook. Corrigir o roteiro antes de entregar — não entregar com
o lint sujo e uma nota dizendo que dá para melhorar.

Ao terminar, entregar o caminho do plano e oferecer o próximo passo (gravar, ou acionar o
`youtube-thumbnail-lab` em modo prompt).

## Anti-slop (inviolável)
- **Todo output na voz do canal** (`perfil-canal.md`, `arquetipo.md`). Nunca "aprenda X"
  genérico, nunca hype de "fique rico" (mesmo que o nicho use).
- **Dado antes de achismo** — tema, título e ângulo se apoiam no número da Fase 1/2.
- **A analogia só vale se esclarece.** Analogia forçada é slop; a régua é "ficou mais
  concreto?".
- Se o plano serviria para qualquer canal, está genérico demais — amarrar ao público do
  canal e a um dado.

## Reuso (o que esta skill chama — não reimplementa)
`youtube-trend-radar` (sinal adiantado) · `youtube-benchmark` (benchmark.py/channel_scan.py)
· `youtube-learn-from-videos` (retention_scan.py, se dissecar um vídeo-referência) ·
`youtube-thumbnail-lab` (**CONCEITO** na Fase 3.5; **PROMPT** na Fase 4) · `youtube-packaging`
(o sprint completo, quando o tema já está decidido) · `packaging/LEDGER.md` (registrar o par
publicado) · `youtube-video-oferta-map` (CTA/oferta+UTM) · `youtube-content-pipeline`
(estratégia de tema) · `<plugin>/docs/doutrina/metodo-canal.md` §5 (craft) ·
`<plugin>/docs/doutrina/playbook-publicacao.md` (lançamento).
