---
name: youtube-thumbnail-lab
description: >-
  Laboratório de thumbnails anti-slop para o canal do usuário. Use quando for criar, refinar ou testar a thumbnail de um vídeo — "que thumb usar?", "melhora essa capa", "monta um teste A/B de thumbnail", "por que meu CTR tá baixo?". Tem TRÊS modos: CONCEITO (barato, pré-gate — escreve o conceito da thumb em UMA frase e aplica a régua de corte do Sprint de Packaging, sem gerar imagem; é o filtro que MATA a ideia não-desenhável antes do roteiro), PROMPT (pós-gate — baixa as thumbs de referência dos concorrentes que performam e ESCREVE o prompt de geração por IA, estrutura por zonas + coordenadas + lettering dentro do prompt, rosto do apresentador via foto-base) e FRAME ZERO (vertical — o primeiro quadro do Short/Reel é a capa). Define também o teste A/B macro→micro — trocando a thumb SEM trocar o título de vídeo com tração — e o recapeamento de vídeo parado. O entregável é o PROMPT que gera a imagem, não um briefing para editor humano.
---

# YouTube Thumbnail Lab — a capa que faz o clique acontecer

Em muitos canais o gargalo nº1 é **alcance/CTR**: inscritos existem, mas o vídeo entrega
poucas views — a porta não abre. Título + **thumbnail** é onde se ataca. Esta skill
sistematiza capas que fogem do slop e usam o ângulo que o nicho inteiro não tem — o
diferencial do canal do usuário (vault: `perfil-canal.md`, `arquetipo.md`).

Quando as thumbs do canal são **imagens geradas por IA** (o modelo renderiza texto,
elementos e iluminação por coordenada e coloca o rosto do apresentador a partir de uma
foto-base), o **entregável desta skill é o PROMPT de geração**.

## Pré-requisito
O `fetch_thumbs.py` baixa **imagens públicas** (`i.ytimg.com`) e **não precisa de OAuth**.
`bin/yt recent` (listar IDs do próprio canal) exige o **canal conectado pela skill
`connect`**. Confirme com `bin/yt whoami`; se falhar, rode `connect`.

> As invocações usam `$YTG_CONFIG_DIR` (setado pela skill `connect`) e `<plugin>` = a raiz
> onde o plugin `youtube-growth` foi instalado. O diretório corrente é o vault do canal.

## Fonte da verdade, por dimensão
- **Cor, paleta, fundo, herói visual:** `identidade-visual.md` do vault (a produção que já
  converte no canal manda na cor).
- **Forma, tipografia de capa, o que é proibido:** `<plugin>/docs/doutrina/metodo-arquetipo.md`
  + `arquetipo.md` do vault. Em conflito, **cor pela produção, forma pela doutrina** — data
  nunca é critério de desempate.
- **Vetos do dono:** `vetos.md` do vault. Texto de capa e título são decisão do dono do
  canal: o trabalho desta skill é entregar opções com brilho, não uma tese defendida.
- **Placar de packaging:** `packaging/LEDGER.md` do vault.

## A tese (dado, não achismo)

O padrão vem do **benchmark do nicho** (skill `youtube-benchmark`, seção "Análise de
thumbnails" do `RELATORIO.md`):

- **Padrão dominante do nicho:** o que se repete nas thumbs que performam — ex.: rosto
  grande e expressivo (30–45% do quadro) + texto GIGANTE de 2–3 palavras com contorno sobre
  fundo escuro + badge. Extraia do benchmark, não do achismo.
- **A arma que só o canal tem:** o ângulo/prova que o nicho NÃO mostra e só o canal do
  usuário pode mostrar. O nicho costuma provar *promessa*; o que converte é provar
  *entrega/resultado* na própria capa.

**A forma vem do que já converteu NO SEU canal**, não de um canal de fora. Os princípios
abaixo são agnósticos; os valores concretos vêm da identidade do canal:

- **Fundo:** coeso com a marca, com profundidade — não chapado genérico, não o clichê do
  nicho.
- **Herói visual:** um objeto que DIFERENCIE do nicho. **Elemento de marca entra como
  OBJETO FÍSICO 3D real, APOIADO** numa superfície, com sombra de contato — **nunca** ícone
  plano flutuando.
- **Texto (display da capa):** 2–4 palavras, **grotesca pesada condensada, CAIXA ALTA**
  como ponto de partida (Archivo Black / Anton / Druk) — salvo se `identidade-visual.md`
  declarar outra coisa *para a capa*. Regra de tipografia de DOCUMENTO (corpo de texto,
  slides) não vale para capa: num canal de referência (~27k inscritos, nicho de
  tecnologia), 15 de 19 capas medidas do corpus eram CAIXA ALTA condensada, e uma regra de
  "humanista caixa mista" importada do guia de documentos por engano piorou as capas.
  **Relevo é obrigatório**, nunca texto chapado: contorno escuro ~4px + sombra dura, ou
  barra sólida de marca-texto, ou bevel/gradiente metálico. No mesmo canal, lettering
  chapado sem dispositivo = 0 de 16 capas aprovadas, 3 de 3 reprovadas. Meça no SEU canal.
- **A "prova" adapta-se à ESPINHA do vídeo:** vídeo de resultado → prova de resultado
  (renderizada como objeto real); vídeo de **mecanismo/método** → o mecanismo é a prova (a
  seta ligando causa a efeito); jornada/decisão → o rosto do apresentador. Prova incoerente
  com a espinha mata retenção.
- **Badge (se usar):** valor/autoridade, nunca "GRÁTIS" de molde.
- **Rosto:** do apresentador, via foto-base guardada no vault (ver `identidade-visual.md`),
  ~28–35% do quadro, iluminação com contraste (rim quente de um lado + fill frio do outro).
  Expressão casa com a espinha.

Anti-slop inviolável: se parece o que qualquer IA cuspiria para o nicho (gradiente
genérico, fonte-clichê, ícone chapado flutuando, "GRÁTIS" de molde), refaça.

> Exemplo de granularidade (de um canal real — NÃO copie os valores, defina os do seu
> canal): fundo índigo→azul-marinho com bokeh, herói = documento off-white skeuomórfico,
> elemento de marca como gema 3D real pousada nos documentos, texto grotesca condensada
> CAIXA ALTA com uma palavra em marca-texto amarelo. Repare no NÍVEL de especificação — é
> isso que faz a thumb parecer marca e não template.

### O esqueleto é SAÍDA, não entrada
A estrutura da capa (onde vai o rosto, onde vai o texto) sai do **mecanismo psicológico**
escolhido para aquele vídeo — nunca de um gabarito fixo. Num canal de referência, 65% de
72 capas tinham o rosto à direita, nove seguidas na mesma faixa: num rail povoado pelos
próprios vídeos, a capa ficou invisível — não por ser feia, por ser idêntica às vizinhas.
Saliência é diferença: **não existe capa chamativa em absoluto, só contra o pasto onde
ela vai aparecer** (e o pasto inclui o seu próprio canal). Antes de desenhar, monte a
coluna das últimas 4–6 capas do canal e pergunte o que esta faz de DIFERENTE.

Ordem de força da anomalia a 250px (o downscale come textura, material e matiz nessa
ordem; valor claro×escuro sobrevive): **(1) luminância** (massa clara num feed escuro) ·
**(2) física** (objeto apoiado, com horizonte, contra vizinhos que flutuam) · **(3)
silhueta** (forma nova) · **(4) cor** · **(5) material/textura**. Escuro ≠ contrastado: alvo
de contraste global ≥65 (escala 0–100) — escuridão sem contraste vira lama no rail.

### O TESTE DA REPULSA (o filtro que vem antes de todos)
São **20 milhões de Shorts publicados por dia**, e o próprio entusiasta de um tema
desenvolve anticorpo contra a cara genérica desse tema no feed (fonte:
`<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Canal Foco). Em nicho saturado a
competição não é por qualidade — é por **NÃO SER REPELIDO**.

> **Antes de aprovar qualquer par título+thumb: se isso pudesse ser de um vendedor de curso
> genérico do seu nicho, está morto.**

Mata família inteira, na capa e no título: *"domine"*, *"segredo"*, *"ninguém te conta"*,
*"em 20XX quem não usar X…"*, braços cruzados de guru, seta vermelha apontando para cara de
espanto. Repulsa é anterior ao CTR: capa repelida nem é lida.

## Os 5 C's da capa (MKBHD, via Jon Youshaei) — régua de EXECUÇÃO

⚠️ Os 5 C's **não substituem** a forma do canal; conferem se a capa que **já é do canal**
foi bem executada. Copiar a forma de fora é o erro mais caro.

| C | A régua | O teste |
|---|---|---|
| **Composition** | enquadramento, ângulo e linhas de fuga puxam o olho | a cena foi **composta** ou é colagem frontal chapada? |
| **Context** | *"it has to look good when small on mobile"* | reduzida a **18%** — ainda lê? |
| **Clean** | *"does your thumbnail have three elements or less"* | conta: rosto + texto + herói |
| **Curiosity** | pergunta que exige resposta: borrar, bloquear ou **contradizer** | o que está errado/escondido ali? |
| **Color** | primária **pareada com a complementar** | dourado ⇒ roxo; azul ⇒ laranja |

(fonte: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §A4)

**Context** roda junto com a régua do rail: **200px** é o piso real da miniatura de
sugeridos (medido no desktop: abaixo de ~1240px de janela a miniatura tem 200×112 e o título
cabe em 25–35 caracteres; acima de 1280px vai a 220px+; a altura da janela também mexe no
tamanho, então toda régua em px declara largura E altura). 18% pega texto grande demais
para o espaço. Rode as duas. **Curiosity por contradição** tem precedente: num canal de
referência, a capa de maior CTR (10%) foi **humorada e íntima** — o elemento que não deveria
estar ali —, não a fórmula de posse.

### A régua final da curiosidade (MrBeast)
> *"make it so interesting or spike their curiosity so much that if they don't click it
> they'll wonder, before they go to bed, what happened"*
> (fonte: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §A6)

Aplicada ao modo CONCEITO: **quem NÃO clicar vai ficar pensando nisso à noite?** "Como
instalar X" não sobrevive; o resultado concreto e improvável que X entrega, sim.

## Quando usar
- "que thumbnail uso no vídeo X?", "melhora/varia essa capa", "por que o CTR tá baixo?"
- "monta um teste A/B de thumbnail", "recapa esse vídeo parado"
- **conceito de thumb para o Sprint de Packaging** (chamada pelo `youtube-video-planner` ou
  pelo `youtube-packaging`, antes do roteiro)
- frame 1 de um Short/Reel

## Os modos — não confundir

A doutrina `<plugin>/docs/doutrina/metodo-packaging.md` decide o packaging **antes do
roteiro**. Isso divide a skill em modos com custos muito diferentes:

| | **CONCEITO** (pré-gate) | **PROMPT** (pós-gate) |
|---|---|---|
| **Quando** | no Sprint de Packaging, antes de existir roteiro | depois do par aprovado no gate |
| **Entrega** | **1 frase** por candidato: o que se vê | o prompt de geração completo |
| **Custo** | minutos, zero render | referências + zonas + render + loop |
| **Por quê** | imagem ancora a decisão na **arte**; aqui se decide a **ideia** | a ideia está travada — falta executá-la bem |

### Modo CONCEITO (o barato, e o mais decisivo)
Para cada título sobrevivente, escrever **uma frase** do que se vê. Ex.:
> *"apresentador rindo + a tela fazendo o trabalho sozinha + o número do resultado, grande"*

Aplicar a régua de corte de `metodo-packaging` §3.3 e **matar o par** que falhar:
- [ ] **É desenhável?** Conceito abstrato que não vira imagem concreta → mata o par (custa
      1 minuto e evita dias de produção).
- [ ] Carrega os **ícones do cluster** do tema (a categorização visual que o espectador
      reconhece em meio segundo)?
- [ ] **Não repete o título** (abre a lacuna que o título contextualiza)?
- [ ] ≤3 elementos visuais, ≤3 palavras de texto? Lê a **200px**?
- [ ] Rosto com emoção clara; **humor/intimidade é opção de primeira classe**.
- [ ] O texto de capa escolheu **UM** mecanismo, nomeado: **tensão/contradição** · **humor +
      autoironia** · **status/tribo** ("sei o que os outros não sabem") · **concreto/número que
      o vídeo paga**. Se não dá para nomear qual, o texto ainda não existe.
- [ ] **Texto morno é pior que errado:** escrever para "não violar nenhum veto" produz
      afirmação calma, sem tensão — passa no gate e morre no feed. Teste: leia em voz alta —
      faria alguém parar de rolar? E troque o tema por outro qualquer: se a linha ainda
      funciona, ela não é deste vídeo.
- [ ] **Gere em quantidade e abata com severidade:** ~4 ângulos × 15 opções → abate → 6
      finalistas. Uma proposta única e bem-comportada é o caminho mais curto para o morno.
- [ ] A prova casa com a espinha do vídeo?
- [ ] **Gesto de dádiva / gancho de posse ou ruptura — NUNCA promessa de resultado** na capa.
- [ ] O apresentador **consegue mostrar isso na tela** no vídeo?
- [ ] **Régua da noite** e **teste da repulsa** (acima).

Saída: o conceito vencedor + 2 reservas, em texto, direto no gate. **Não rodar
`fetch_thumbs.py` nem escrever prompt aqui** — é desperdício antes do gate.

### Modo PROMPT (depois do gate) — o fluxo abaixo
Recebe o conceito aprovado e o transforma no prompt de geração. As reservas viram variantes
do Test & Compare.

### Modo FRAME ZERO (vertical)
No **Short/Reel não existe capa separada**: *"É como se de certa forma o primeiro frame se
tornasse a thumbnail"* [21:29] — *"não é mais sobre os 3 segundos, é o primeiro frame do
vídeo. Então o que você puder fazer com item físico, voltar pro analógico, melhor para o seu
vídeo"* [20:58] (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Canal Foco).

O buraco típico: frame 1 de tela de computador/terminal — ilegível no scroll e idêntico a
mil outros vídeos. **Entregável — o BRIEFING DO FRAME ZERO:**
- [ ] **Qual objeto físico** entra na frente da câmera (papel impresso com o número, o
      aparelho, o cartão escrito à mão, a fatura que vai ser rasgada). Analógico vence gráfico
      no vertical: a mão humana segurando algo real não tem preset de editor.
- [ ] **Qual texto grande** — ≤3 palavras, o mesmo tratamento tipográfico da capa
      horizontal, fora das safe zones da UI.
- [ ] **Qual expressão** no frame 1 — já no pico, não a cara neutra de quem vai começar.
- [ ] **Teste dos 200px NO FRAME ZERO.** Se não lê parado, não lê rolando.

O frame zero é decidido **antes de gravar** (precisa existir no set). Quem executa corte e
legenda é a skill `instagram-reels-shorts`; a **decisão** do frame zero é daqui.

## Fluxo (modo PROMPT)

### 1. Baixar as referências
Pegue os videoIds dos top do benchmark mais próximo do tema (coluna de URL do
`RELATORIO.md` da skill `youtube-benchmark`) e as do próprio canal:

```bash
# referências dos concorrentes que performam
"$YTG_CONFIG_DIR/.venv/bin/python" \
  <plugin>/skills/youtube-thumbnail-lab/scripts/fetch_thumbs.py \
  --ids "<id1>,<id2>,<id3>" --out thumbnail-lab/ref --label ref

# as últimas capas do próprio canal (o pasto contra o qual a nova precisa saltar)
"$YTG_CONFIG_DIR/.venv/bin/python" \
  <plugin>/skills/youtube-thumbnail-lab/scripts/fetch_thumbs.py \
  --ids "<id4>,<id5>,<id6>" --out thumbnail-lab/canal --label canal
```

`bin/yt recent 8` lista os IDs recentes do canal. **Abra as imagens com Read** e anote:
onde está a prova, tamanho do texto, contraste, cor, posição do rosto. Monte a coluna
**vertical** a 250px de largura (é como os recomendados empilham; lado a lado engana —
o olho compara detalhe, empilhado compara mancha).

### 2. Escrever o PROMPT de geração (o entregável)
Escreva 1–3 conceitos como prompts prontos para colar na IA de imagem. Grave em
`thumbnail-lab/<slug-do-video>/prompts-geracao.md` — **o prompt é o primeiro bloco do
arquivo**, análise depois.

**A receita (seguir a ordem):**
1. **Formato + estilo:** `Cinematic 16:9 YouTube thumbnail, premium editorial style,
   photorealistic.` Peça 16:9 nativo (na API de imagem da OpenAI, `1792x1024`): gerar em 3:2
   e cortar para 16:9 joga fora ~33% da altura e enviesa qualquer comparação entre modelos.
2. **Fundo:** o da identidade do canal, com profundidade, negando o clichê
   (`NO <clichê do nicho>`).
3. **Uma ZONA por elemento, com coordenada** (x/y em %), criando **um caminho de leitura
   único**. Ex.: `LEFT THIRD (x: 5–38%): <herói da marca>, resting on a solid surface with a
   contact shadow, horizon at ~70%…`
4. **Elemento de marca como objeto físico APOIADO:** `the <marca> as a REAL 3D physical
   object (…) resting on <superfície>` — nunca "ícone flutuando".
5. **Rosto:** `RIGHT (x: 68–98%)` (ou onde o mecanismo pedir) `: a person's face and
   shoulders (use provided reference photo for the face), ~30% of frame, warm rim light
   from one side, cool fill from the other, expression: <casa com a espinha>.`
6. **Texto DENTRO do prompt, com string EXATA, posição e hierarquia:** `TEXT OVERLAY, top
   (y: 5–28%, not covering the face): HEAVY CONDENSED GROTESQUE display face (Archivo Black
   or Anton style), ALL CAPS, tight letter-spacing, white, crisp dark outline ~4px and a hard
   drop shadow. Cap height >=12% of frame height; size hierarchy >=2.5x between lines.
   Line 1: "<...>". Line 2: "<...>". The word "<âncora>" wrapped in a <cor> highlighter
   swipe.`
7. **Iluminação + cauda anti-slop:** `Cinematic lighting, shallow depth of field, high
   contrast. Anti-slop: no generic gradient, no flat floating icon, no cliché font.`

**Regras do prompt (aprendidas na prática):**
- **O lettering vai no prompt.** A regra antiga "texto não vai no prompt, entra no editor"
  morreu: os modelos atuais acertam hierarquia, acento e contorno, e tirar o texto faz a
  capa nascer sem o elemento que **organiza o quadro**. Num canal de referência, 17 capas
  reprovadas tinham foto estatisticamente igual à aprovada (brilho e contraste iguais); o
  que faltava era lettering: bloco de texto em 6–9% da área contra **21,7%** na aprovada,
  hierarquia de tamanho 1,0× contra **4,1×**. Sem um máximo global tipográfico, o quadro
  não tem ponto de fuga e lê como chapado.
- **Dois rostos não empatam se houver um terceiro elemento maior** (o texto gigante):
  não esconda o segundo rosto — dê ao quadro um máximo global inequívoco.
- **Omissão é o default do modelo.** Todo atributo não especificado vai para a mediana —
  que é o genérico. Proibir não basta: o checklist precisa de tantas **afirmações** quanto
  vetos ("o herói se apoia, com sombra de contato, horizonte a ~70%", não só "sem roxo").
- **Prop de tela inventa terceiros.** "Uma página de repositório" / "um painel de vendas"
  faz o modelo preencher com handles, nomes e valores que parecem reais — inclusive de
  empresas que existem. Prop de tela nasce com o **texto EXATO** no prompt (o do próprio
  canal) **ou** com a ordem `all text on the screen is unreadable soft grey bars, no words,
  no names, no numbers`. Antes do rail, leia a capa em **tela cheia** caçando texto dentro do
  prop.
- Estrutura em inglês (o modelo obedece melhor), **strings de texto no idioma do canal,
  exatas**. Máx 3–4 palavras/linha, 1 palavra no realce; confira a grafia no render.
- **Consistência de A/B micro:** fundo, elemento de marca, rosto e tratamento de texto
  IDÊNTICOS entre variantes — muda só a variável testada.

### 3. O LOOP de refino (o que separa capa de rascunho)
O primeiro lote nunca é a capa. Quem faz capa boa **olha e manda corrigir, em ciclos**.
Refine por **edição** sobre a própria saída (imagem de referência = a capa gerada), mudando
**uma variável por ciclo** ("change ONE thing only: the lighting on the face…"). Prompt novo
= capa nova = nada atribuível. Num canal de referência, um único ciclo de edição corrigindo
só a luz levou o brilho de 17,5 para 24,1 (o canal media 24,5) preservando lettering,
composição e rosto. Se dois ciclos seguidos degradarem, volte ao prompt-base com a correção
incorporada.

Modelos diferentes vencem eixos diferentes (rosto/expressão e lettering × semelhança fina e
brilho): compare **com o mesmo prompt, no mesmo formato, eixo por eixo**, antes de eleger.

**Checklist (rodar em cada capa gerada):**
- [ ] Caminho de leitura único (um elemento por zona)?
- [ ] Fundo coeso com a marca, não o clichê do nicho?
- [ ] Herói + marca como objeto físico **apoiado**, com sombra de contato?
- [ ] Texto 2–4 palavras, condensada CAIXA ALTA (ou a tipografia de capa da identidade),
      com relevo, hierarquia ≥2,5×, 1 palavra no realce?
- [ ] Rosto via foto-base, expressão casa com a espinha?
- [ ] "Prova" coerente com a espinha do vídeo?
- [ ] Lê a **200px** e reduzida a **18%**? Salta na coluna vertical das últimas capas do
      canal?
- [ ] Contraste global ≥65? Escuro e contrastado, não lama?
- [ ] **Composition:** ângulo/linha de fuga, ou colagem frontal?
- [ ] **Color:** herói e fundo pareados por complementaridade, dentro da paleta?
- [ ] Nenhum texto inventado dentro de prop de tela (lido em tela cheia)?
- [ ] Passa no **teste da repulsa**?

### 4. Teste A/B de thumbnail
Regra inviolável: **não trocar o TÍTULO de vídeo com tração** (reseta o algoritmo). O teste
é **só na thumb**.

⚠️ **Limite honesto:** **CTR de impressões NÃO é exposto pela YouTube Analytics API** — só
no **YouTube Studio**. O A/B se **mede a mão no Studio**. Não prometa medir CTR por script.

**MACRO → MICRO: o teste tem direção** (processo do MrBeast, fonte:
`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §A5):
1. **3 thumbs com mudanças MACRO** — ângulo, rosto, objeto herói, roupa. Responde **QUAL
   IDEIA**.
2. **Deixar o YouTube escolher** (Test & Compare, watch-time share — sem viés humano).
3. **Mudanças MICRO só na vencedora** — outra camisa, um elemento a mais, outro tom de
   badge. Responde **QUAL EXECUÇÃO**.
4. Seguir no micro **até os resultados não diferirem mais**.

**Mínimo: 2 rodadas por vídeo.** Testar 3 variações micro de uma ideia ruim queima ~14
dias de impressões. O funil "5 variações → afunilar" (fonte:
`<plugin>/docs/doutrina/aprendizado-podcast-curry-joao.md` §B5) continua válido como volume,
mas ganha ordem: rodada 1 explora (macro), rodada 2+ refina (micro).

**Como rodar e ler (manual, no Studio):**
1. **Escolha 1 vídeo com tração** (impressões/dia estáveis) — vídeo parado não conclui.
2. **Opção A — Test & Compare:** Studio → vídeo → Detalhes → **"Testar e comparar"**: até 3
   thumbs, o YouTube divide as impressões e aponta a vencedora por **watch-time share**.
   Caminho preferido.
3. **Opção B — swap manual:** anote a baseline (Studio → Alcance → CTR de impressões, 7/28
   dias). Backup da capa atual. Troque. Espere volume comparável de **impressões** (não dias
   fixos) e compare.
4. **Uma variável por vez.**
5. **Registre** em `thumbnail-lab/<slug>/ab-resultado.md` e na linha do vídeo em
   `packaging/LEDGER.md`: baseline, capa nova, resultado, veredito. Pré-registre o critério
   ANTES de ver o número.

### 5. Recapear o que já está no ar
**Vídeo publicado não é vídeo fechado.** Um canal brasileiro de 971k inscritos tinha um
vídeo **travado em 600 mil views por três meses**; ele virou **2 milhões** sem mudar uma
frase do conteúdo — só com várias variações de capa: *"eu não explorava a plataforma, as
capas no sentido de ter várias, diversas variações"* (fonte:
`<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Curry [30:18]).

- **Vídeo bom parado é candidato a nova rodada de capas.** Antes de gravar sobre um tema que
  já rendeu, cheque se o vídeo antigo não está só mal embalado. Recapear custa um prompt;
  gravar custa um dia.
- **Catálogo evergreen: recapear a cada ~2 anos.** MrBeast faz isso porque *"they usually do
  see a little bit of an uptick"* (§A7). Em vídeo de busca/GEO, que recebe impressão por
  anos, capa nova com a régua atual é alcance de graça — e, se o vídeo carrega a oferta do
  canal (ver `metas.md`), receita de graça.

Troca-se a **THUMB**, o **título fica**. Backup da capa atual antes; registre o resultado.

## Arquivos
- `scripts/fetch_thumbs.py` — baixa thumbs (maxres→hq) de uma lista de IDs. Sem OAuth.
  Self-check: `--check`.
- Saídas em `thumbnail-lab/` do vault (referências, `prompts-geracao.md`, A/B).

## Onde puxar dado
- Padrões de thumb do nicho: `benchmark/*/RELATORIO.md` (skill `youtube-benchmark`).
- Top performers do canal: `bin/yt recent` + `canal-auditoria.md` do vault.
- Voz, ângulo, público: `perfil-canal.md`; identidade e foto-base: `identidade-visual.md`;
  forma e cemitério: `arquetipo.md` + `<plugin>/docs/doutrina/metodo-arquetipo.md`.
- Doutrina das imersões: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §A4 (5
  C's), §A5 (macro→micro), §A6 (régua da noite), §A7 (reciclar capa antiga);
  `<plugin>/docs/doutrina/aprendizado-youtube-br.md` (recapear, frame zero, repulsa).
