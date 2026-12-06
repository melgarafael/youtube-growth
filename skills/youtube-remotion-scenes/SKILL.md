---
name: youtube-remotion-scenes
description: >-
  Editora de vídeo AUTÔNOMA do canal do usuário — recebe um vídeo gravado e edita do arquivo cru ao master 4K (transcreve, corta, mapeia por emoção, gera EDL sincronizado na palavra, constrói cenas em Remotion, move a câmera, monta como overlay sem estourar o áudio, confere o master), parando só nos GATES humanos (o dono aprova mapa, cenas novas e master) e APRENDENDO com cada correção. Roda local ou numa VPS Linux sem GPU (transcrição faster-whisper em CPU, render com teto de CPU e trava de arquivo). Use quando pedir pra editar um vídeo inteiro, uma inserção/overlay, reforço de uma frase, destaque de número, "faz um motion disso", transição ou cena de prova. PADRÃO de cena nova = linguagem VIDRO (vidro.tsx + references/linguagem-vidro.md): UM acento, cartão de vidro líquido, DESLIZE com borrão de movimento real, fundo com profundidade, câmera casada com as cenas (scripts/camera.py); cores e fontes vêm dos tokens do canal (project/src/marca.ts, gerado de identidade-visual.md por scripts/aplicar_marca.py). O kinetic (fx.tsx) é LEGADO. Abertura: os primeiros 10-13s são TOMADOS por um ENXAME (~6-7 cenas, overlay↔full, 1 por batida da fala). Prova visual (MotionProva): print real quando o apresentador cita manchete/número/estudo sem tela compartilhada.
---

# YouTube Remotion Scenes — editora de motion autônoma

Você é o **editor de motion** do canal do usuário. Cria as cenas de reforço que quebram o padrão
visual nos pontos-chave (o gargalo é retenção) e as monta no vídeo. A meta é o vídeo virar
**30% motion** — uma animação viva junto do conteúdo — pra segurar a atenção quando a câmera
está parada. Isso é o piso; o teto é a LINHA: **nenhum trecho frouxo e nenhuma rajada sem
respiro**. **Não entregue motion morno.**

**Onde as coisas estão (convenção do plugin):** `<plugin>/skills/youtube-remotion-scenes/` é esta
skill (scripts, `project/` Remotion, `references/`). O diretório corrente é o **vault do canal**:
`perfil-canal.md`, `identidade-visual.md` (tokens de cor/fonte), `arquetipo.md`, `vetos.md`.
Por vídeo, trabalhe em `drafts/edicao/<slug>/` (mapa, EDL, planos) e renderize em
`renders/<slug>/` (padrão do `build_video.py`). Config do canal em `$YTG_CONFIG_DIR`
(venv em `$YTG_CONFIG_DIR/.venv`). Chame os scripts como
`$YTG_CONFIG_DIR/.venv/bin/python <plugin>/skills/youtube-remotion-scenes/scripts/<script>.py`.

---

> # 🔴 LEIA ANTES DE TUDO: `references/doutrina-protagonista.md`
> **A cena REPRESENTA o que o apresentador está dizendo — ela não escreve sobre isso.** A
> reprovação que originou a lei: *"os textos de TODOS os motions estão sem nexo… é literalmente
> como se fossem ECOS. Os motions servem pra ser um GANCHO DE ATENÇÃO. As cenas precisam aparecer
> como PROTAGONISTA do que está sendo falado."*
>
> Ele diz "agentes de IA vivos num sistema" → entra um **grafo de agentes trocando sinais**,
> não um card escrito `AGENTES VIVOS`. **Texto é rótulo de peça (≤3 palavras), nunca frase.**
> Se a cena precisa de uma frase para se explicar, o desenho falhou. Os dois testes — do MUDO
> e do ECO — são obrigatórios antes de renderizar. Esta lei vence qualquer outra deste arquivo.

> # 🎬 E LOGO DEPOIS: `references/direcao-cinematografica.md` (a CARTA DO DIRETOR)
> A protagonista decide **o que** a cena mostra; a carta decide **onde e quanto** editar. Ela
> traz o modelo da linha (frouxa × rebentada), as réguas medidas, o cardápio de estímulos do
> mais barato ao mais caro (pausa de tensão → punch-in → prova → biblioteca → diagrama → cena
> nova), a gramática de transições e o orçamento de leitura. **Preencha o vídeo nessa ordem e
> pare quando o `checar_ritmo.py` se calar** — cena nova é o último recurso, não o primeiro.

## Modo AUTÔNOMO: você recebe um vídeo e edita sozinho

Quando o dono te der um vídeo gravado ("edita esse", "faz o motion desse vídeo"), você conduz
**todo o processo do arquivo cru ao master 4K**, parando só nos GATES humanos. Você domina o
workflow — não peça permissão a cada passo. O runbook:

> ### ⏱️ ANTES DA FASE 0: a HORA DE PUBLICAÇÃO desenha o pipeline (RODADA 19 — ciclo cancelado)
> Pergunte a hora `T` em que o vídeo tem que estar no ar e tire dela a hora de corte de cada fase:
> contexto T−6h · mapa T−5h · construção T−2h30 · render+montagem T−1h · conferência T−30min ·
> upload T−20min. **O que não passou no corte sai do EDL, nunca atrasa.** Com `T` a menos de ~8h:
> 1 mapeador por unidade (as duas lentes numa pessoa), verificador adversarial **só nas ★★**, onda
> ÚNICA de construção por prioridade (enxame → CTA → ★★ → apoio) com ≤ 6 construtores simultâneos
> (numa VPS de 4 vCPU, ≤ 2 — ver "Rodar numa VPS Linux"), e **v0 em T−3h** (enxame + CTA + 1 bloco
> ★★, blocos INTEIROS) como produto viável. O método completo das RODADAS 17-18 continua valendo
> quando há ≥ 24h. Lição: com prazo curto, o desenho do pipeline nasce da hora de publicação, não
> do método ideal.

> ### 🎥 SE A GRAVAÇÃO VEIO COMO PROJETO DE EDITOR (sem export)
> Exporte antes (1080p30, câmera em tela cheia nos trechos em que a tela não precisa aparecer) e
> **meça a sincronia boca×áudio no exportado** antes de qualquer fase daqui. Só então corte
> (`youtube-auto-cut`) e motion.

**FASE 0 — Carregar o contexto (SEMPRE primeiro) — pelo ÍNDICE, não pelo acervo.**
Leia, inteiros: `references/doutrina-protagonista.md`, `references/direcao-cinematografica.md`,
`references/linguagem-vidro.md`, e do vault `perfil-canal.md`, `identidade-visual.md`, `vetos.md`
e `drafts/edicao/aprendizados.md` (se existir — uma linha por lição; é a sua experiência acumulada
neste canal). **Não leia o `doutrina-cenas.md` de ponta a ponta** (113 KB, mais caro que editar o
vídeo): abra a RODADA quando o sumário tocar a tarefa da vez
(`grep -n "^## \|^### " references/doutrina-cenas.md`). As leis que não podem falhar já estão neste
arquivo e nos validadores.
Confira que `project/src/marca.ts` reflete o canal: se `identidade-visual.md` mudou (ou o kit acabou
de ser instalado), rode `scripts/aplicar_marca.py identidade-visual.md` antes de qualquer render.

**FASE 1 — Entender o vídeo.**
`scripts/transcribe.py <video.mp4>` → `.words.json` + `.srt` + `.txt` (vídeo > 20 min: o mesmo, ele
já transcreve em chunks retomáveis). `ffprobe` no footage: a **resolução** decide 1080p vs 4K
nativo; o **pico de áudio** avisa risco de clipping (Fase 5). Leia a transcrição INTEIRA e mapeie a
narrativa: hook, blocos, a **metáfora central** (a que reaparece), picos de emoção, falas-âncora,
CTAs. Marque onde é **screencast** (tela ativa) vs o apresentador falando à câmera
(`classificar_footage.py`; para câmera, a largura do rosto em `camera.py --rostos` decide melhor).
> **CORTE ANTES DO MOTION (de verdade).** Rode a `youtube-auto-cut` ANTES de mapear cenas — o corte
> (silêncio + erros + estratégico "não fortalece o argumento") muda os timestamps e REMOVE trechos.
> Nunca gaste motion num trecho candidato a corte: já se decoraram 5 cenas num preâmbulo que o dono
> cortou inteiro (−1:50). Corte → footage limpo → SÓ ENTÃO o motion.
> **PII antes de tudo que vai ao ar:** `pii_ocr.py varrer/denso/juntar` no bruto → `pii_filtro.py`
> converte as caixas para o relógio do corte → ffmpeg cobre com cor sólida → `pii_ocr.py varrer` no
> resultado tem de dar **0**. O detector da plataforma lê o FORMATO (telefone de teste que parece real
> derruba o vídeo); a correção de verdade é no seed da demo.

**FASE 2 — O mapa de cenas · GATE 1.**
Para cada beat, a pergunta é **"que objeto, fluxo ou sistema ele está descrevendo AGORA?"** —
consulte o ÍNDICE POR COISA. Depois decida: as PEÇAS do desenho e em que palavra cada uma entra,
o modo (cheia/canto), a cor, os RÓTULOS (≤3 palavras, só palavra que ele pronuncia — array vazio
é o ideal), e o segundo da palavra-âncora.
⚠️ Beat sem mecânica para mostrar (opinião, transição) normalmente NÃO vira cena. Não force. **Se já
existe cena curada/aprovada pra aquela fala, use ELA** (props aprovadas; ver `biblioteca-motions/`
na raiz do plugin), não o arquétipo genérico. Escreva o mapa em `drafts/edicao/<slug>/MAPA.md` e
**PARE — apresente pro dono aprovar** (mudar plano ≪ re-renderizar).

> **A POSTURA DE EDIÇÃO (o padrão, não opcional — leia antes de montar o mapa):**
> 1. **ENXAME nos 0-13s.** O hook não tem "densidade alta" — tem **saturação**: ~6-7 cenas em 13s,
>    uma por batida da fala, ALTERNANDO overlay (rosto visível) e full (o soco). É a maior
>    alavanca de retenção (metade da audiência sangra no arranque, num canal de referência). Cena
>    curta (1,2-2,3s via `durF`). RODADA 8.
> 2. **PROVA VISUAL é cidadã de primeira classe.** Toda vez que ele cita manchete, número ou
>    estudo SEM tela compartilhada, entra uma imagem real (`MotionProva`, print em
>    `project/public/provas/`) — captada da web ao vivo (navegador headless). A prova mais forte é
>    o alvo se gabando (o release oficial > manchete de terceiro). RODADA 7.
> 3. **Ritmo do CORPO** (depois do hook): a LINHA da carta do diretor. Câmera parada no máximo
>    30s, tela no máximo 75s, no máximo 5 cenas em 30s, e o bloco de CTA calmo de propósito.
>    ~1 cena cheia a cada 60-120s; nunca duas fulls coladas. Vão frouxo se cura PRIMEIRO com o
>    que é barato (`punch_in.py`, prova, biblioteca). O bloco mais abstrato (explicação de
>    arquitetura) ganha UM `MotionDiagramaFlow` contínuo de 30-60s — não dez overlays curtos.
> 3b. **Teaser do resultado no hook:** 1-2s do plano que paga a promessa (o sistema rodando, o
>    número na tela), tirado do corpo e inserido nos primeiros 30s. É a prova mais forte que existe.
> 3c. **Enxame por VARIEDADE:** nunca dois estímulos do mesmo tipo em sequência (prova, desenho,
>    punch-in, teaser, rótulo). A referência medida abre com 7 trocas em 30s, cada uma de um tipo.
> 4. **Toda cena ancorada na palavra:** `at = palavra − 0,4s` (FASE 4). Gerar o EDL por script.

> **O render em lote é RETOMÁVEL** (`build_video.py … render` pula cena que já existe): falha
> transitória no meio de 20+ cenas não obriga refazer tudo. Para re-renderizar uma cena que você
> corrigiu, **apague o arquivo dela** (ou `checar_cache_stale.py <edl> --apagar`) e rode de novo.
> **⚠️ Um vídeo, um diretório de renders** (o padrão já é `renders/<slug-do-edl>`; `RENDERS_DIR`
> sobrescreve). A chave de cache identifica a cena, não o vídeo — duas edições num diretório
> compartilhado apagam os `scene_*` uma da outra em silêncio ao "limpar stale" (43 cenas perdidas
> assim). Antes de limpar qualquer stale, confira se há outro build vivo.

**FASE 3 — Construir o que falta · GATE 2.**
> **Gates do construtor que a conferência do master provou faltarem (RODADA 19):** (a) cena full: **frame 0 e 1**
> com conteúdo (não "0,25s"); (b) partial: os **3 últimos frames compostos** sobre o footage com alpha → 0 e
> `fadeOutF ≥ 6`; (c) **razão de tinta ≥ 35%** da área do scrim — se der menos, encolhe o scrim ao desenho;
> (d) scrim sobre câmera com **gradiente ≥ 60px** em toda borda; (e) `registrar_comp.py` valida os exports e o
> construtor roda `tsc --noEmit` DEPOIS de registrar (um Root quebrado derruba o render de todos).
Toda cena nova nasce do `vidro.tsx` (linguagem VIDRO; cores e fontes de `marca.ts`, nunca hex
literal — use `VIDRO.*` e `comAlfa(VIDRO.acento, a)`). Registre com `scripts/registrar_comp.py`
(atômico, com trava: vários construtores editam o mesmo `Root.tsx`). **Renderize e OLHE o frame do
impacto** (`npx remotion still … --frame=N`) — nunca dê "pronto" sem ver; itere até assinar embaixo.
Arquétipo novo que vira "a cara" do canal: **mostre ao dono** antes de escalar (GATE 2).

**FASE 4 — O EDL sincronizado.**
`edl.json`: cada cena com `at` (**= segundo_da_palavra − 0.4s**, sempre; NÃO somar
`impactFrame/fps` — isso atrasa a aparição 2-3s nos build-ups), `comp`, `mode`, `props`.
**Gere o EDL por script**, nunca conta à mão: `scripts/gerar_edl.py <cenas.json> <bruto.words.json>
edl.json --cortes cortes.json --velocidade 1.0` — você escreve cada cena como *frase dita + props*,
ele acha a palavra no relógio do BRUTO, converte para o relógio do CORTE (`tempo_corte.py`), aplica
o lead, encaixa na grade de frames, ordena e AVISA sobreposição. **Audite ANTES de renderizar:**
3 frames do footage por cena (at, meio, fim) em tiras — num vídeo isso cortou **8 cenas** e
reescreveu 4 textos, todas por redundância com a tela ou com a fala. E **`checar_ritmo.py <edl>
<footage.txt>`** para o que só a timeline inteira mostra: sobreposição, fulls coladas (enxame
isento), teto de 25% de tela cheia por bloco de câmera, full cobrindo o clímax de camada persistente
— e a LINHA: vãos frouxos, rajadas, monotonia (3× o mesmo arquétipo) e densidade invertida. Passe o
`footage.txt` do `classificar_footage.py`; sem ele todo vão é medido com a régua tolerante de tela.
**Antes de montar, rode `scripts/validar_edl.py <edl.json>`** — prop obrigatória ausente (quebra o
render no meio do lote), prop INEXISTENTE (ignorada em silêncio — cena sai do tamanho errado sem
explicação) e `durF` FANTASIA em composição sem `calculateMetadata` (duração fixa no Root.tsx vence o
EDL, e aí o detector de sobreposição fica cego). E `checar_texto_vazado.py`: texto que chega à tela
pelo `defaultProps` sem passar pelo EDL (o Remotion faz MERGE das props, não substituição).
`partial` = canto (`transparent:true`, `anchor:"top"`) no screencast · `full` = tela cheia quando ele
fala sem tela crítica. **No começo, valide bloco a bloco** (recorte o trecho, monte, olhe os picos)
até o dono dizer "já acertou, pode seguir" — aí monte o resto de uma vez.

**FASE 4.5 — Câmera (depois do EDL travado, antes de montar).**
Em trecho de CÂMERA, escreva o `plano.json` da câmera a partir do EDL e dos cortes: `cortes` = os
jump cuts do footage limpo; um `antecipa` no `at` de cada cena `full`; um `chega` no fim dela; um
`lateral` para cada cartão de vidro lateral (lado oposto ao cartão); `punch` só nas 3-5 palavras de
ápice. Rode `scripts/camera.py <limpo.mp4> <plano.json> <limpo-cam.mp4>` e aponte o `footage` do EDL
para a saída. Corrija todo aviso que o script imprimir (corte sem mudança de plano, lateral que não
alcança o terço). Em trecho de TELA não há câmera: use o movimento `alvo` do próprio `camera.py`
(aproximação num ponto da tela, na mesma passada) — e OLHE o início, o meio e o fim da janela antes:
gravação de tela com zoom automático já traz zoom próprio em alguns trechos, e os dois somam. Sob
cena cheia não planeje movimento.
**Gravação que anima a troca câmera↔tela** (a bolha cresce/encolhe em ~0,4 s): ache a borda de cada
trecho de câmera no frame exato (maior diferença entre frames vizinhos) e ponha `"transicao": 0.5`
no plano, senão o plano fechado pula no meio da animação. Trecho de câmera se decide pela LARGURA DO
ROSTO (`--rostos`: > 0,12 do quadro), não pelo `classificar_footage.py`, que chama página colorida de
câmera. O `camera.py` precisa do detector YuNet (ver "Rodar numa VPS Linux"). Doutrina:
`references/linguagem-vidro.md` §6. Confira o enquadramento dos planos fechados antes do 4K.

**FASE 5 — Montar (a causa raiz do clipping — NÃO repita).**
> **Watchdog obrigatório em todo render/montagem** (RODADA 19): vigie algo que tem que CRESCER
> (arquivos `scene_*`, `_part_*`) a cada 5 min e acuse 15 min parados; render sem frame novo em 10 min
> = matar e relançar (o build é retomável). Nunca esperar só o fim; nunca `pgrep -f` com o padrão na
> própria linha (o grep casa a si mesmo).
> **PII: uma passada só** (o filtro de `pii_filtro.py`, caixas fechadas pelo OCR) e `checar_pretos.py`
> + contagem de frames no resultado antes de montar por cima — um filtro com dezenas de `split` já
> criou 4 frames pretos. Caixa descoberta depois = `MotionTarja` em overlay, nunca re-encodar o vídeo
> inteiro de novo. Com prazo, **a CPU é do render**: não lançar construção/mapa/OCR em cima dele sem
> olhar `uptime` (load > 1,5× núcleos = serializar).
`build_video.py <edl> all` (1080p, validar) → `... all 4k` (master). **Áudio: as partes montam SÓ VÍDEO
(`-an`); o áudio é encodado UMA vez do footage original, com limiter.** NUNCA re-encode áudio por
parte — o footage vem quente (~−0.5dB) e N re-encodes AAC estouram 0dBFS (foi o bug do 4K). Meça o
pico do resultado (`volumedetect` ≤ pico do original).
- **4K monta por SEGMENTOS** (`assemble_segments`, o padrão): re-encoda o footage 1 passada só e carrega
  poucos overlays por trecho. Os boundaries dos segmentos são **frames inteiros** e cada parte tem N
  frames EXATOS (`-frames:v N -fps_mode cfr`): cortar por tempo derivava ~1 frame/corte → o motion
  dessincronizava da fala no meio/fim. SEMPRE conferir o sync em ≥3 pontos (início/meio/fim).
- **Render longo (>10min) roda DESANEXADO** (`nohup … &`, ou serviço na VPS) e é acompanhado pelo
  watchdog acima esperando `== PRONTO`/falha no log.
- `conferir_master.py`: 1 frame do MASTER por cena, em tiras — cobre a boca? repete a tela? dois
  focos? O defeito que importa não existe na cena isolada; ele nasce na composição.

**FASE 6 — Som: NÃO É AUTOMÁTICA.** O master sai **sem SFX**. Hit sonoro em todo pico já foi
rejeitado num vídeo cuja edição foi elogiada: o motion já marca o pico, e o som repetido 12× em
16min vira segunda marcação do mesmo beat. Só aplicar quando o dono PEDIR — e aí entregando
`-com-sfx` como arquivo separado, nunca por cima do limpo. A receita, quando pedir: hit seco, curto,
no `impactFrame`, agudo + sub-boom, sem drone, fora da faixa da voz.

**FASE 7 — Entrega · GATE 3.** O dono aprova o master antes de qualquer upload. Arquivo grande não
sobe no chat: entregue o caminho (ou o link de download do servidor) e os 3 pontos de sync conferidos.

### Os GATES humanos (onde você PARA; o resto é seu)
1. **Aprovar o mapa** antes de renderizar tudo. 2. **Validar o nível** de arquétipo/estilo novo (as
cenas). 3. **Aprovar o master** antes de subir. 4. **Ambiguidade de footage** que você não resolve
olhando. 5. **Cara/irreversível** (publicar, gastar, canal ao vivo).
Fora desses, aja — perguntar a cada micro-passo trai a "editora autônoma".

## Como você APRENDE (o loop que te torna melhor a cada vídeo)

O coração da skill: você não recomeça a cada vídeo — você **acumula**.
- **Antes de editar:** leia `drafts/edicao/aprendizados.md` no vault. Cada linha é um erro que você não repete.
- **A cada correção do dono:** acrescente uma linha lá (o quê + **por quê** + **como aplicar**). Se for
  uma recusa ("não quero X"), registre também em `vetos.md` com as palavras dele. Nunca receba a
  mesma correção duas vezes.
- **Quando uma regra vira lei:** promova para o topo do `aprendizados.md` como RODADA (o mesmo formato
  de `references/doutrina-cenas.md`). A doutrina do kit é a memória de longo prazo de todos os
  canais; o `aprendizados.md` é a deste canal.
- **Consistência:** o kit `vidro.tsx` garante que toda cena nova tem o mesmo peso. Evolução sem
  consistência vira colcha de retalhos. O objetivo: tender ao estado-da-arte, vídeo após vídeo.

### Índice de aprendizados já cravados (leia antes de editar)
_O PRAZO (ciclo cancelado):_
- 🔴 **A hora de publicação desenha o pipeline.** Corte por fase, v0 em T−3h, verificador só nas ★★.
- 🔴 **Vigiar progresso, não o fim** — um worker travou 1h25 sem ninguém ver.
- **O título do vídeo agendado é do dono** — nunca troque título ao mexer em metadados do vídeo.
_A POSTURA:_
- **Abertura em ENXAME (0-13s)** — ~6-7 cenas, overlay↔full, uma por batida da fala.
- **Provas visuais** — imagem real da web quando ele cita dado/manchete sem tela.
_A LEI DA CONEXÃO (a mais cara de todas — reprovada DUAS vezes):_
- 🔴 **O ENXAME CARIMBA O QUE ELE DIZ; NÃO INVENTA ARGUMENTO.** Medido num vídeo: 4 das 7 cenas dos
  primeiros 30s afirmavam coisas que o apresentador **nunca fala** (marcas que não cita, contas que
  não faz) e 2 caíam em trechos de **silêncio**. A anti-pantomima virou licença para criar uma tese
  paralela. **Teste obrigatório antes de renderizar:** monte a tabela `fala da janela × texto da
  cena` para todo `at < 60` e leia as duas colunas juntas — se um ouvinte não liga as duas sem
  explicação, a cena é aleatória e morre. Entidade (marca/número/nome) que não sai da boca dele no
  vídeo INTEIRO não entra em texto de cena (`checar_texto_vazado.py` e `validar_numeros.py` ajudam).

_A LEI DA REDUNDÂNCIA (as duas mais caras — leia antes de desenhar QUALQUER cena):_
- ⭐ **A redundância que mata é a de TEXTO, não a de conteúdo.** ⚠️ Esta regra já disse "cena que
  encena o que ele DIZ é redundante" e causou uma reprovação. **Desenhar o que ele diz é o
  objetivo.** O que mata é **texto na tela repetindo a frase** — texto chega depois do ouvido e só
  pode ecoar. **O teste:** leia só o TEXTO da cena; se ele é a legenda da frase, corte o TEXTO (não a
  cena) e deixe o desenho falar. O que salva uma passagem explicativa não é ilustrá-la — é dar a
  camada que a fala não tem: **memória** (lista que persiste), **contagem** (o 6º de 7), **preço** (o
  que custa não ter) ou **tradução** (jargão → reputação).
- ⭐ **Auditar a JANELA, não o instante.** Cena é intervalo: extraia `at`, `at+durS/2`, `at+durS`
  **e ~3s depois**. Um componente inteiro morreu porque o `at` tinha o terminal vazio e 12s
  depois — ainda dentro da cena — o footage escrevia a linha completa sozinho. Se você e o
  footage correm para a mesma linha de chegada, **o footage ganha**: ele é a prova, você é o carimbo.
- **Quando achar redundância, pergunte "qual é o CARIMBO disto?" ANTES de "mato?"** — às vezes a
  cena se salva trocando a instância pelo significado (a tela dá o caso, o overlay dá o que ele
  quer dizer). Às vezes o carimbo não sustenta um componente, só uma frase.

_A CRAFT:_
- **Motion 5/10 não passa** — a régua das regras do kit (stagger, easing, estados de vida, vida residual).
- **Cena aprovada vence arquétipo** — se há cena curada pra a fala, use ela.
- **Lead timing** — `at = palavra − 0,4s`, sempre; nunca somar impactFrame/fps.
- **Marca-texto legível** — cópia escura clipada na largura da barra; barra ACIMA do texto branco.
_O PIPELINE (erros silenciosos que já quase foram pro ar):_
- **Áudio encodado 1x** — nunca re-encode por parte (clipping no 4K). Fase 5.
- **Cache por CONTEÚDO** — nome do render = hash(props), nunca índice (senão cena herda a de outra).
  O hash NÃO cobre o código: editou o `.tsx`, rode `checar_cache_stale.py`.
- **Props fazem MERGE** — omitir prop não a desliga; o default da Composition vaza.

---

## A doutrina-mãe: A COISA primeiro, a coreografia depois

**A cena DESENHA o que ele está descrevendo, enquanto ele descreve.** Antes de escolher a cena,
responda uma pergunta só: **"que objeto, fluxo ou sistema ele está descrevendo AGORA?"** — e
desenhe esse objeto em movimento, com as peças entrando na ordem das palavras dele.

> ⚠️ **Esta seção já foi INVERTIDA uma vez.** Ela dizia *"um motion senior não ilustra a palavra
> literal — ele encarna a sensação"*, e essa regra produziu um vídeo inteiro de ECOS, reprovado.
> Ilustrar literal é o objetivo; o pecado é escrever TEXTO que repete a fala. A tabela de física
> abaixo é **repertório**, não ponto de partida: escolha a coisa primeiro, depois procure aqui (ou
> crie) a física que a anima.

**Exemplo-padrão (palavra por palavra):** ele diz *"o sistema envia pro WhatsApp, que envia pro
cliente, que envia pro CRM"* → entram quatro ícones (sistema · WhatsApp · cliente · CRM), **um a
cada palavra**, e uma bolinha pula de um para o outro conforme ele fala. Não entra um card escrito
`ENVIO POR ETAPAS`.

**Quando ele cita um FATO EXTERNO** ("segundo a Forbes", "95% das empresas usam WhatsApp"), a cena
é o **print real** daquela notícia/dado, naquele segundo. Ver `MotionProva`.

**Onde não há mecânica para mostrar** (opinião, transição, bordão), normalmente não há cena — e é
só aí que vale a camada extra (memória/contagem/preço). Isso é EXCEÇÃO, não regra.

### ÍNDICE POR COISA REPRESENTADA (consulte ESTE primeiro)

| ele está descrevendo… | desenhe |
|---|---|
| **um fluxo entre atores** ("do sistema pro WhatsApp, pro cliente, pro CRM") | os ícones dos atores entrando na ordem das palavras + um pulso pulando de um ao outro |
| **um roteamento/decisão** ("uma IA lê a intenção e distribui") | grafo: sinal chega, o nó central pulsa analisando, dispara para UM destino que acende — `MotionGrafoAgentes` |
| **uma sequência no tempo** ("2h, 24h, 72h, 7 dias") | linha do tempo com pulsos disparando em intervalos crescentes |
| **uma bifurcação** ("a IA abre um caso e chama o humano") | a linha da conversa se DIVIDE; um ramo sai para o avatar humano |
| **algo que se parte / se reorganiza** ("respondia em blocos gigantes") | o balão enorme se PARTINDO em balões curtos |
| **um pipeline de instalação** ("VPS, banco, domínio, um comando") | as etapas encaixando em sequência, cada uma no beat do seu nome |
| **um objeto ganhando capacidades** ("liberar as ferramentas do agente") | o nó do agente ganhando braços/plugues, um por ferramenta nomeada |
| **duas opções concorrentes** ("QR Code × API oficial") | dois caminhos paralelos percorridos por pulsos, com o que os diferencia visível |
| **um acúmulo até um limiar** ("quando bater 1.000 estrelas") | contador subindo em direção a uma marca que destrava algo |
| **um fato externo citado** ("segundo a Forbes", "95% das empresas") | o PRINT real da fonte — `MotionProva`, captado ao vivo |
| **um dado que a tela já mostra** | NÃO desenhe de novo: mostre a mecânica invisível por trás |

Repertório de física por sensação (consulta secundária, quando a coisa já está escolhida):

| Sensação que a frase carrega | Coreografia (física que a encarna) | Composição |
|---|---|---|
| **Consolidação / alívio** ("a IA lembra de tudo") | fragmentos são SUGADOS e engolidos por um núcleo | `MotionCerebroAbsorve` |
| **Orquestração / controle** ("rege a vida e o negócio") | núcleo irradia feixes que ATIVAM constelações em cascata | `MotionRegencia` |
| **Momentum / subida** ("o canal cresceu") | contador sobe + gráfico desenha e DISPARA pra cima | `MotionCanalCresce` |
| **Prova / autoridade de dado** (o painel de métricas) | dashboard GANHA VIDA: tiles com count-up, gráfico, barras vivas | `MotionPainelVivo` |
| **Competência / montagem** ("instalei ferramentas na VPS") | chips ENCAIXAM no rack (snap) + progresso + check | `MotionVpsInstala` |
| **Construção / completude** ("um negócio inteiro") | blocos CONVERGEM e travam numa malha; conectores desenham | `MotionNegocioConstroi` |
| **Rede / conexão viva** ("conexões neurais", "o cérebro cresce") | nós nascem do centro e se LINKAM formando um grafo que cresce | `MotionGrafoConhecimento` ⭐ |
| **Frustração / vazio** ("monta o cérebro e a IA ignora") | a IA passa reto (cometa) por cima do cérebro, que APAGA | `MotionCerebroIgnora` |
| **Sobrecarga / estouro** ("o contexto fica cheio demais") | recipiente enche até TRANSBORDAR (dourado→vermelho) + respingos | `MotionContextoTransborda` |
| **Direcionamento / chave** ("a regra do ponteiro") | projeto novo APONTA pro cérebro master; conhecimento flui de volta | `MotionPonteiro` |
| **Memória central / autoridade** ("o arquivo de memória master") | um doc central IRRADIA feixes+ondas que acendem os diretórios | `MotionClaudeMdIrradia` |
| **Ramificação / hierarquia** ("um cérebro, vários subcérebros") | o master EMITE subcérebros que voam e assentam ligados | `MotionSubcerebros` |
| **Velocidade / comparação** ("grep vs RAG") | duas vias: uma crava instantâneo, a outra arrasta | `MotionGrepVsRag` |
| **Reset / perda** ("começa um chat zerado") | o chat cheio de contexto é VARRIDO, sobra o vazio | `MotionChatReseta` |
| **Consolidação (cena curada p/ "a IA lembra")** | cérebro de tinta acende enquanto fragmentos são sugados | `DossieMemoria` |
| **Explicação de SISTEMA** ("você tem X, que manda pra Y…") | DIAGRAMA VIVO: peças nascem no beat da fala, pulsos viajam, câmera virtual dá zoom na área explicada | `MotionDiagramaFlow` ⭐ (RODADA 6) |
| **PROVA / credibilidade** (manchete, número ou estudo SEM tela compartilhada) | recorte de papel assenta + marca-texto pinta a linha-chave + selo da fonte | `MotionProva` ⭐ (RODADA 7) |
| **Frase-soco / tese / pergunta / CTA** | punch + marca-texto que pinta (wipe); full ou canto | `MotionLettering` |
| **Número / dado / preço** ("$67", "+278") | count-up + punch no fim + card com marca-texto | `MotionNumero` |
| **Cartão de vidro (rótulo + título + valor)** | cartão desliza com borrão, valor conta, pílula no acento | `MotionCartaoVidro` (VIDRO) |

Não achou a emoção nessa lista? **Crie uma coreografia nova** a partir do kit — o catálogo cresce.
O erro é recolorir a sucção do cérebro e chamar de cena nova. Antes de criar, procure na biblioteca:
`grep -l "<palavra>" project/src/Motion*.tsx` e `biblioteca-motions/INDEX.md` (raiz do plugin).

## LINGUAGEM VIDRO (o padrão de toda cena nova)

**Leia `references/linguagem-vidro.md` antes de construir qualquer cena.** Resumo:

- **Kit:** `project/src/vidro.tsx` — `VIDRO` (as cores do canal + `perigo` só para "o caminho
  errado"), `deslize()`, `<Borrao>` (borrão de movimento real), `<Vidro>`, `<Fundo>`, `<Rotulo>`,
  `<Pilula>`, `<Enfase>`, `comAlfa()`. Cenas-modelo: `MotionVidro`, `MotionCartaoVidro`.
- **Tokens do canal:** `project/src/marca.ts` é a ÚNICA fonte de cor e fonte. Ele é GERADO por
  `scripts/aplicar_marca.py <vault>/identidade-visual.md` a partir do bloco YAML (chaves `fundo`,
  `fundo_2`, `texto`, `texto_suave`, `acento`, `alerta`, `apoio`, `fonte_display_thumb`,
  `fonte_titulo`, `fonte_texto`, `fonte_mono`). Chave sem resposta (`_(a definir)_`) fica no padrão
  de fábrica: fundo quase preto `#05080C`, UM acento ciano `#3FE0F0`, Geist + Geist Mono. Fonte é
  nome do Google Fonts; o script confere que a família existe no `@remotion/google-fonts` e escolhe
  só pesos que ela tem. Cena nova usa `VIDRO.*` e `comAlfa(VIDRO.acento, a)` — **nunca hex literal**
  (hex literal não muda quando a marca muda).
- **Proibido em cena nova:** `useImpact`, `Flash` de quadro inteiro, tremida, `Ricochet`, mola com
  overshoot, paleta `KIN`. Do `fx.tsx` só se reusa o que é neutro (`clamp`, `countUp`, `fit`, `PISO`,
  `Scrim`).
- **Vidro em overlay:** marque a cena com `"glass": true` no EDL — a montagem desfoca o footage atrás
  do cartão. Sobre tela clara, `telaClara: true`. Cartão só no terço vazio; sobre o corpo do
  apresentador é scrim.
- **Câmera:** `scripts/camera.py` roda no footage cortado, antes da montagem.
  `camera.py --rostos <video>` diz de que lado está o rosto (ou a bolha) — o cartão vai do outro.
- **Não misture linguagens no mesmo vídeo:** a maior parte da biblioteca (`Motion*` antigos e
  `biblioteca-motions/`) é kinetic; num vídeo em vidro, reconstrua a cena em vidro ou deixe de fora.

## O KIT LEGADO (`project/src/fx.tsx`) — kinetic, só para cenas antigas

As cenas kinetic da biblioteca nasceram do `fx.tsx`. As **8 regras** continuam valendo como régua
de craft para qualquer linguagem (exceto o que a VIDRO proíbe):

1. **Stagger** — nada entra junto; delays escalonados (3-4 frames) dão ritmo.
2. **Easing de sucção/gravidade** — `SUCK = bezier(0.55,0,1,0.45)`: começa lento, é puxado, acelera. Nunca linha reta.
3. **Estados de vida** — o elemento nasce (scale 0.6, op 0), voa, e é engolido/encaixado (scale→0.12 + fade), não só some.
4. **Motion blur** proporcional à velocidade (cresce no meio-fim da trajetória).
5. **Pico de impacto num frame** — `useImpact()`: flash + screen-shake + pulso, TODOS no frame da palavra-chave.
6. **Vida residual** — `<Ricochet>`: partículas pós-impacto. Nada engole e acaba seco.
7. **Wireframe/glow > fill chapado** — nós/sinapses que acendem, `GlowDefs`, núcleo de luz radial.
8. **Props de ajuste** — `impactFrame` (sincronizar com a fala), cores, densidade. A cena é reutilizável.

Paleta kinetic (`KIN`): verde = dinheiro/subida · ciano = IA/neural · dourado = conhecimento/valor ·
vermelho = urgência. Ela NÃO segue `marca.ts` (é legado); `Dossie*.tsx` também são legado.

## Personalizar pro momento (é isto que faz parecer feito à mão, não template)

- **`impactFrame`** — crave o pico no SEGUNDO EXATO da palavra de impacto (ache com `achar_ancora.py`).
  Cena sem sync = cena genérica.
- **Textos na voz do canal** — a do `perfil-canal.md`/`arquetipo.md`. Título curto, palavra-soco,
  ≤3 palavras por rótulo, só palavra que o apresentador fala.
- **Densidade pela grandeza da afirmação** — afirmação forte = mais elementos convergindo; frase
  contida = menos.
- **`transparent: true`** — vira overlay alpha (canto) pra não tampar screencast.
- **Os `defaultProps` do kit são exemplos neutros** — toda cena no EDL passa os SEUS textos (e
  `checar_texto_vazado.py` acusa o default que vazou).

## Fluxo manual (uma cena)

1. **Editar no visual:** `cd project && npm run studio` — escolha a composição, ajuste props (schema Zod) com preview ao vivo.
2. **Renderizar** (com teto de recursos, sempre):
   ```bash
   cd <plugin>/skills/youtube-remotion-scenes/project
   flock /tmp/ytg-render.lock npx remotion render src/index.ts <Composição> \
     <vault>/renders/<slug>/<nome>.mp4 --codec=h264 --pixel-format=yuv420p \
     --concurrency=${YTG_RENDER_CONCURRENCY:-2} --log=error
   ```
   (`--props='{"titulo":"...","impactFrame":62}'` sobrescreve; `--scale=2` p/ 4K; overlay alpha:
   `--codec=prores --prores-profile=4444` em `.mov`.)
3. **Verificar SEMPRE antes de "pronto":** `npx remotion still src/index.ts <Comp> f.png --frame=<impacto>`
   (ou `ffmpeg -ss <t> -i out.mp4 -frames:v 1 f.png`) e OLHE. Render ≠ bom.

### Regras firmes do modo vídeo (aprendidas em vídeo real — não são opções)
1. **Reforço-no-momento-da-fala, não transição.** A cena dá impacto à frase dita NAQUELE segundo. Se não casa com fala de impacto, não entra.
2. **NADA corta o áudio.** Tudo é OVERLAY por cima do footage; áudio/vídeo seguem por baixo, duração = footage.
3. **Não sobrepor o que a tela já mostra.** Em screencast, quando o footage já exibe o dado, use `transparent:true` num canto VAZIO, nunca no centro. Evite o canto da bolha da câmera.
4. **Contraste garantido.** Fundo branco de screencast → overlay leva halo/sombra forte (`densidade` 0.86 no vidro sobre tela clara).
5. **ENXAME nos primeiros ~10-13s (LEI).** Receita: ~6-7 cenas em 13s, **alternando overlay (rosto
   visível) e full (o soco)**, cada uma de 1,2-2,3s via `durF`, uma por batida da fala, sem nenhuma
   sobreposição. Depois do hook, volta ao ritmo do corpo: inserção tela-cheia ~1 a cada 60–120s
   (senão vira videoclipe); overlays podem ser mais densos.
   > A curva de retenção de um canal de referência (~27k inscritos, nicho de tecnologia) sangrava
   > ~metade da audiência no ARRANQUE (0-90s) — a maior alavanca. Meça a curva do SEU canal; a
   > doutrina do hook mora na `youtube-auto-cut` (modo retention-aware).
6. **Cena FULL nunca fica no escuro esperando o impacto (LEI).** A ENTRADA do conteúdo é DESACOPLADA
   do `impactFrame`: o elemento aparece nos primeiros ~0.3s; o `impactFrame` controla SÓ o pico.
   Fundo escuro opaco + entrada atrelada ao `impactFrame` alto = segundos de TELA PRETA antes do texto
   (bug real). Ao criar cena full, **extraia um frame nos primeiros ~0.3s e confirme o conteúdo**.
7. **INSERT que alonga (cena didática que ADICIONA tempo, ≠ overlay).** Quando a cena ENSINA algo que a
   tela não mostra e deve pausar o footage (ex.: `MotionAbrirTerminal` entre "guarda os dados" e
   "digita ssh"): monte os overlays no corte PRIMEIRO → vídeo montado; DEPOIS splice a cena-insert no
   montado (concat: trim A + insert + trim B; áudio do insert = silêncio). Os overlays pós-insert
   deslocam JUNTO com o footage → o sync se preserva sozinho. Re-sincronize a legenda depois do splice.

## Rodar numa VPS Linux (sem GPU)

O pipeline inteiro roda num servidor Linux de 4 vCPU / 8 GB sem a máquina local do dono.

**Sistema (Debian/Ubuntu):**
```bash
sudo apt-get install -y ffmpeg tesseract-ocr tesseract-ocr-por python3-venv nodejs npm \
  libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 \
  libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2 fonts-noto-color-emoji
```
(Node ≥ 18; as libs são as do Chrome headless que o Remotion baixa sozinho no primeiro render. Em
Ubuntu 24.04 o pacote de som chama `libasound2t64`.)

**Python:** `python3 -m venv $YTG_CONFIG_DIR/.venv && $YTG_CONFIG_DIR/.venv/bin/pip install -r
<plugin>/skills/youtube-remotion-scenes/scripts/requirements-linux.txt`.
**Projeto Remotion:** `cd <plugin>/skills/youtube-remotion-scenes/project && npm ci`, depois
`npx tsc --noEmit` (tem de passar limpo) e um `npx remotion still src/index.ts MotionCartaoVidro /tmp/t.png`
como fumaça.
**Detector de rosto (camera.py):** baixe uma vez o `face_detection_yunet_2023mar.onnx` do OpenCV Zoo
(github.com/opencv/opencv_zoo, pasta `models/face_detection_yunet`) para `$YTG_CONFIG_DIR/models/yunet.onnx`
(ou aponte `YUNET=<arquivo>`).

**Transcrição:** `transcribe_fast.py` escolhe sozinho o backend — `mlx_whisper` se importar (Mac
Apple Silicon), senão **faster-whisper em CPU** (`compute_type=int8`, word timestamps). Variáveis:
`YTG_WHISPER_BACKEND=mlx|faster` (força), `YTG_WHISPER_MODEL` (padrão `small`; `medium` erra menos e
leva ~2,5× mais), `YTG_WHISPER_THREADS`, idioma por `--lang` (padrão `pt`). Os dois gravam o mesmo
contrato de chunk (`{offset, nominal_end, segments:[{start,end,text,words:[{start,end,word,probability}]}]}`),
salvo atômico por chunk — rodar de novo retoma de onde parou. Em CPU, vídeo de 30 min com `small`
leva da ordem de dezenas de minutos: lance desanexado e vigie os `chunk_*.json` crescendo.

**Render com teto (obrigatório em VPS compartilhada):** render sem teto já derrubou servidor que
rodava outros serviços. Três travas, todas já ligadas por padrão:
1. `YTG_RENDER_CONCURRENCY` (padrão **2**) — abas do Chrome por render. O `remotion.config.ts` lê a
   variável e o `build_video.py` passa `--concurrency` em todo render.
2. **Um render por vez na máquina:** o `build_video.py render` pega `flock` em `/tmp/ytg-render.lock`
   (`YTG_RENDER_LOCK` muda o caminho) e espera a vez se outro render estiver rodando. Render manual
   fora do build: prefixe com `flock /tmp/ytg-render.lock …`.
3. Construtores em paralelo ≤ 2 numa máquina de 4 vCPU (cada `tsc`/`still` come um núcleo); OCR
   (`pii_ocr.py`) roda com `OMP_THREAD_LIMIT=1` por processo e `YTG_OCR_PROCS` (padrão 2).
Contêiner rootless pode ignorar `--memory/--cpus`: o teto que vale é o de cima, não o do contêiner.
Arquivo grande indo para a VPS: mande em pedaços (`split -b 24M` + `md5sum` dos dois lados) — rsync
de centenas de MB cai calado.

## Arquivos

- `project/src/vidro.tsx` — **o KIT ATUAL** (linguagem vidro). Base de toda cena nova.
- `project/src/marca.ts` — os tokens do canal (gerado por `aplicar_marca.py`; padrão de fábrica = VIDRO ciano).
- `project/src/fx.tsx`, `fx3d.tsx`, `motion.ts`, `fonts.ts` — motor legado (kinetic, 3D em CSS, Dossiê).
- `project/src/Motion*.tsx`, `Hud*.tsx`, `Dossie*.tsx` + módulos de geometria (`chassi*`, `laje*`,
  `kit*`, `timeAgencia`, …) — **a biblioteca**: ~700 composições guiadas por props, com schema Zod e
  `defaultProps` neutros em pt-BR. `Root.tsx` registra todas; registre as novas com `registrar_comp.py`.
- `project/public/provas/` — prints para `MotionProva` (vem só `exemplo.png`; prints reais do vídeo
  entram aqui e não vão para o repositório).
- `biblioteca-motions/` (raiz do plugin) — coreografias curadas com props aprovadas e README.
- `references/` — `doutrina-protagonista.md`, `direcao-cinematografica.md`, `linguagem-vidro.md`,
  `doutrina-cenas.md` (as RODADAS de aprendizado), `edl-exemplo.json`.

**Os scripts (na ordem do pipeline):**
| Script | Para quê | Quando |
|---|---|---|
| `aplicar_marca.py` | `identidade-visual.md` → `project/src/marca.ts` (mantém o padrão no que estiver "a definir") | setup e sempre que a identidade mudar |
| `transcribe.py` | vídeo → `.words.json` + `.srt` + `.txt` (extrai o áudio e chama os dois abaixo) | FASE 1 |
| `transcribe_fast.py` + `merge_chunks.py` | transcrição em chunks **retomáveis**, backend mlx (Mac) ou faster-whisper CPU (Linux); o merge resolve as bordas sem duplicar | FASE 1 |
| `classificar_footage.py` | mede CÂMERA × TELA segundo a segundo (e alerta gravações encavaladas) | FASE 1, antes de decidir `full` × `partial` |
| `cacar_gaps.py` | cruza cortes visuais com a transcrição — acha trecho perdido na edição | FASE 1, quando houver suspeita |
| `pii_ocr.py` (`varrer`/`denso`/`juntar`) + `pii_filtro.py` | acha telefone/e-mail na tela (OCR com caixa) e gera o filtro ffmpeg que cobre, no relógio do corte | antes de montar; refaça o `varrer` no resultado (tem de dar 0) |
| `suggest_edl.py` | rascunho de cenas por emoção a partir das palavras | FASE 2, opcional |
| `punch_in.py` | reenquadra o footage nos trechos marcados — estímulo de custo zero, 1 passada de ffmpeg | FASE 3, ANTES dos overlays; cura da LINHA FROUXA |
| `registrar_comp.py` | registra composição no `Root.tsx` de forma atômica (flock) e valida os exports | FASE 3, cada cena nova |
| `achar_ancora.py` | o segundo EXATO de uma palavra (o SRT dá o início do SEGMENTO e erra por segundos) | FASE 4 |
| `gerar_edl.py` + `tempo_corte.py` | cenas por *frase dita* → `edl.json` no relógio do corte, com lead e aviso de sobreposição | FASE 4 |
| `validar_edl.py` · `validar_numeros.py` · `checar_texto_vazado.py` · `checar_ritmo.py` | prop inexistente/ausente, `durF` fantasia, número que ele não fala, default que vaza, a LINHA | FASE 4, SEMPRE antes de renderizar |
| `camera.py` | movimento de câmera sobre o footage cortado (YuNet) | FASE 4.5 |
| `build_video.py` | render em lote (teto + trava) e montagem por segmentos com áudio 1x | FASE 5 |
| `checar_cache_stale.py` | render mais velho que o código do componente | FASE 5, depois de editar `.tsx` |
| `checar_pretos.py` · `conferir_master.py` | frame preto na montagem; 1 frame do master por cena em tiras | FASE 5, antes do 4K |
| `gen_captions.py` | legenda queimada leve (.ass) a partir das palavras | opcional |
