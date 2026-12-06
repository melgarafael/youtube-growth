# Doutrina de cenas/motion — laboratório (base da futura skill)

Log de aprendizado do 1º vídeo real (open source/VPS, 22:55). Objetivo: destilar QUANDO
inserir, O QUE inserir e COMO, a partir da estratégia dos grandes produtores + os templates
"Dossiê" que já temos. Cada rodada alimenta a skill.

## Princípio-raiz (dado dos grandes produtores)
Pacing é a decisão editorial que mais define retenção — conteúdo mediano com bom pacing
segura mais que conteúdo ótimo com pacing arrastado. Regras observadas:
- **Mudar algo visual a cada 5–7s** (mais denso no arranque). ← isso é CORTE/zoom/b-roll (editor).
- **Pattern interrupt aos ~25–35s** (mini-despertar antes da audiência dispersar).
- **Texto/gráfico cedo pra ancorar** ("3 regras", "o erro") — substitui repetição verbal.
- **Callout de dado no meio de fala longa reseta a atenção visual.**

## A distinção que a skill precisa aprender: 2 MODOS de cena
1. **INSERÇÃO (tela cheia, corta o footage)** — o que a skill já faz. Para: transição de
   bloco, número-prova gigante, tese que merece pausa. Ritmo: ~1 a cada 60–120s (marca
   pontos-chave; não é a cada 5s, senão vira videoclipe).
2. **OVERLAY (sobre o footage, fundo transparente/alpha)** — o que FALTA construir. Para:
   destacar uma palavra/frase enquanto você fala, lower-third, callout de número sem cortar
   o fluxo. Precisa render `.mov` ProRes 4444 com alpha (o ROADMAP A5 já previa).

**As cenas Remotion NÃO substituem o corte fino** (zoom, b-roll, remover "éé") — isso é do
editor. Elas marcam os picos.

## Mapa: gatilho na fala → tipo de cena (nos 7 templates atuais)
| O que está sendo falado | Cena | Modo |
|---|---|---|
| Número / preço / dado / estatística ("R$1.500/mês", "2.000 apps") | `DossieNumero` (count-up) | inserção OU overlay |
| Frase-soco / tese / insight ("você não é dono") | `DossieCenaFast` (marca-texto) | overlay (ideal) |
| Virada de bloco / novo capítulo | `DossieSecao` (card + título) | inserção |
| Lista de 3 (setup · mensalidade · white-label) | `DossiePilha` (leque) | inserção |
| Abertura de tópico novo ("agora o segredo: Coolify") | `DossiePasta` (pasta abre) | inserção |
| Tese única, forte, que merece drama | `DossiePerspectiva` (3D) | inserção (com parcimônia) |
| Fala mais longa com um destaque | `DossieCena` (lento) | inserção/overlay |

## Regra anti-slop (a que vai pra skill)
Cada cena precisa servir a UM de três: **retenção** (quebra a monotonia num ponto de risco),
**compreensão** (ancora uma ideia difícil) ou **prova** (dá peso a um número). Se não serve a
nenhum, não entra — poluir com motion é tão ruim quanto não ter nenhum.

## Pipeline técnico (o que a skill vai automatizar) — validado nesta rodada
1. **Extrair áudio:** `ffmpeg -i <video.mp4> -ar 16000 -ac 1 -c:a pcm_s16le audio.wav`
2. **Transcrever LOCAL e rápido** (Apple Silicon, privado — não sobe o vídeo pra ninguém):
   `mlx_whisper audio.wav --model mlx-community/whisper-large-v3-turbo --language pt --output-format srt`
   (23 min transcritos em ~1 min no Neural Engine. Instala via `uv pip install mlx-whisper`.)
3. SRT → mapa de cenas (julgamento) → render Remotion → montagem com ffmpeg no timestamp.

## RODADA 1 — resultados e aprendizados (pipeline provado end-to-end)
Provado no vídeo real: transcrição (mlx) → cena Remotion → **overlay alpha (ProRes 4444)** →
ffmpeg monta no footage no timestamp certo. Funciona. Renderizados: `<lab-do-video>/…`
(overlay), `ins_passo1.mp4` (inserção), `trecho_overlay.mp4` (montado).

Descobertas (do frame real):
1. **O vídeo é SCREENCAST + cam PIP no canto inferior direito.** Muda tudo:
   - O rosto está no PIP → overlays no resto da tela **não tampam o rosto** (confirmado: o "R$1.000"
     à esquerda não cobriu a cam). Regra: **evitar o canto inferior direito** (é o PIP).
   - A área ativa é a TELA (Excalidraw/terminal/navegador) → overlay **compete com o conteúdo**.
2. **Regra nova — complementar, não repetir.** O footage já mostrava a conta escrita à mão (R$197,
   R$100, n8n…). O overlay "R$1.000 + conta" ficou redundante. Quando a tela já mostra o dado, o
   overlay dá só o **carimbo/total** ("R$1.000", "não são suas") ou é dispensável.
3. **Em screencast, favorecer INSERÇÃO** (tela cheia, corta) — sempre limpa, não compete. A inserção
   "PASSO 1 · CONTRATAR A VPS" ficou perfeita. Overlay fica pra quando a tela NÃO mostra o dado
   (ele falando em pé, ou terminal rodando).
4. **Overlay precisa de âncora configurável** (topo / faixa lateral) — implementado prop `anchor`.

## RODADA 2 — vídeo inteiro montado (18 cenas) + aprendizado do overlay
Entregue: `<lab-do-video>/…` (23:54, 1080p) — 16 inserções + 2 overlays, todas nos
timestamps certos (verificado: PASSO 1 @06:14, pico "A IA SOZINHA" @16:06). Pipeline `build.py`
(render lote + montagem 2 fases) funciona end-to-end.

Aprendizado decisivo (do frame real):
- **Inserções e o pico ficaram ótimos** — card preto de PASSO, DossiePerspectiva do clímax. Cortam
  o footage, não competem. **Em screencast, inserção é a regra.**
- **Os 2 overlays sobre a conta AINDA competem.** Mesmo no topo, o "R$1.000" sobrepôs a conta que
  o apresentador já desenhou no Excalidraw. Confirma em definitivo: **quando a tela JÁ mostra o dado, não
  sobrepor** — ou remover o overlay, ou usar só um canto vazio pequeno (o topo-esquerda estava livre).
  Regra pra skill: overlay só quando o footage NÃO mostra o dado (ele falando, terminal rodando).
- **Ajuste de texto:** highlight sem espaço ("trabalhaSOZINHA") — o split do marca-texto comeu o
  espaço; corrigir no template (padding no span do highlight).
- **1080p nesta rodada** (rápido); versão final é `--scale=2` (4K nativo).

## RODADA 3 — feedback do dono do canal (regras firmes pra skill)
1. **NENHUMA cena corta o áudio.** Cenas de tela cheia "param o vídeo" (áudio para) — errado.
   TUDO é **overlay POR CIMA** do footage; o áudio/vídeo seguem por baixo. Montagem = só overlay
   (setpts+enable por cena), sem concat, duração = footage. (build.py reescrito.)
2. **Overlay some no fundo branco do screencast** (Excalidraw) → precisa **sombra/halo forte**
   (texto: halo preto multicamada; card: sombra + borda) e **reposição pro canto** (topo-esquerda,
   onde a tela costuma estar vazia), menor. Nunca no centro sobre o conteúdo.
3. **Cena já nos primeiros ~5s** e densidade ao longo de todo o vídeo — retém desde o início.
4. Fix: `whiteSpace: pre-wrap` no highlight (letterSpacing negativo comia o espaço → "trabalhaSOZINHA").

Estas 4 viram REGRAS da skill (não "opções"): overlay-sempre, contraste-garantido, densidade-desde-o-início.

## RODADA 4 — kinetic senior vira o PADRÃO (aprovado pelo dono do canal)
Depois que os 3 primeiros motions ilustrativos ("Segundo Cérebro") ficaram 5/10, um senior de
motion reescreveu o padrão e provamos em **5 cenas kinetic distintas** (Regência, Canal Cresce,
Painel Vivo, VPS Instala, Negócio Constrói). O dono do canal avaliou como **excelente** e mandou tornar
esse o padrão — **substituindo o "travamento" seco do Dossiê pelo pico de impacto kinetic em
TODAS as cenas**, com a IA editando sempre com esse instinto senior, emoção-primeiro.

**O que virou lei da skill:**
1. **`fx.tsx` é o kit canônico.** Impacto (flash+shake+pulso via `useImpact`), `Ricochet`, `countUp`,
   sucção `SUCK`, `GlowDefs`, paleta `KIN`. Toda cena nova nasce dele → "snap" consistente = identidade.
2. **As 8 regras** (stagger · sucção · estados-de-vida · motion blur · pico-de-impacto-num-frame ·
   ricochete · wireframe/glow · props de ajuste) são **obrigatórias**. Ver o SKILL.md.
3. **Emoção primeiro.** Decidir a SENSAÇÃO (consolidação · orquestração · momentum · prova · montagem ·
   construção) e escolher a coreografia cuja física a encarna — não ilustrar a palavra literal.
4. **Catálogo de coreografias** (mapa emoção→cena) mora na SKILL.md; cresce quando surge emoção nova.
5. **Personalização pro momento:** `impactFrame` no segundo da palavra-chave; cor pela emoção
   (verde=dinheiro/subida, ciano=IA, dourado=valor, vermelho=YT); densidade (`iconCount`/`tools`/`blocks`)
   pela grandeza da afirmação.
6. **Estilo próprio** escuro + dourado + ciano + verde + vermelho-YT. Dossiê v2 = legacy (migrar o
   fechamento pro impacto kinetic).
7. **Verificar olhando o frame do impacto** antes de dar "pronto" (render ≠ bom).

Renderes de referência: `<lab-do-video>/…` + `reel_motions_v3.mp4`.
Lições: (o kinetic virou padrão das cenas antigas), (pico único, ricochete e nada entrando seco são a régua).

---

## CRAFT KINETIC — as receitas concretas que fizeram as melhores cenas (RODADA 4, detalhado)
Não é teoria: são os números e truques exatos que produziram o lote aprovado. Reproduza estes
para bater o mesmo nível. Tudo vive em `project/src/fx.tsx` + as `Motion*.tsx`.

### Por que ESTE lote virou o melhor de todos (as 3 causas-raiz)
1. **Extração do kit deu consistência.** Antes, cada cena reimplementava (mal) o impacto. Ao
   extrair `useImpact`/`Ricochet`/`countUp` pro `fx.tsx`, TODAS as cenas passaram a ter o MESMO
   "snap" e o mesmo peso — e peso repetido é o que o olho lê como "identidade/marca", não "clipes soltos".
2. **Emoção-primeiro deu distinção.** Cada cena ganhou um VERBO de movimento diferente (sugar,
   irradiar, disparar, revelar, encaixar, convergir). É a diversidade de física que impede o vídeo
   de cansar quando 30% dele é motion.
3. **Sync no `impactFrame` deu intenção.** O pico caindo na palavra-chave é o que separa "decoração"
   de "reforço". Sem sync, a melhor animação parece genérica.

### A receita EXATA do pico de impacto (`useImpact`, o "snap")
Tudo sincronizado a UM frame (`impactFrame`), sobreposto na mesma keyframe:
- **Flash:** `interpolate(frame-impact, [0,3,8], [0,0.42,0])` num radial `mix-blend-mode: screen`. Sobe em 3 frames, some em 8. Curto = soco, não clarão.
- **Screen-shake (move a CÂMERA, não os elementos):** amplitude `interpolate(frame-impact,[0,7],[3.2,0])`; deslocamento `x=sin(frame*3.1)*amt, y=cos(frame*2.7)*amt`. Frequências diferentes em x/y = trepidação orgânica, não vibração robótica. Aplicar no wrapper que engloba o palco inteiro.
- **Pulso:** `spring({damping:8, mass:0.5, stiffness:200})` → `interpolate(sp,[0,0.45,1],[0,0.16,0])`. Overshoot que incha ~16% e volta. Somar ao scale do núcleo.
- **Ricochete (vida residual):** `spring({damping:15,mass:0.4,stiffness:120})`; 14 partículas em 360°, distância `spread+(i%3)*40`, opacidade `[0,0.2,1]→[0,1,0]`, delay `i%4`. Sem isso, "engole e acaba seco".

### A receita da sucção / engolir (o oposto do impacto)
- **Ease de gravidade:** `SUCK = Easing.bezier(0.55,0,1,0.45)` — ease-out no começo (flutua), puxado e acelerando no fim (sugado). NUNCA linha reta a velocidade constante.
- **Engolir, não sumir:** `scale interpolate(t,[0,0.78,1],[0.85,0.85,0.12])` + `opacity [0,0.12,0.8,1]→[0,1,1,0]`. O elemento vive, voa e É consumido nos últimos ~10 frames.
- **Motion blur ~ velocidade:** `blur interpolate(t,[0.25,0.7,0.93,1],[0,3,7,2])` — cresce no trecho rápido, alivia no impacto.
- **Stagger:** `startF = START + i*STAGGER` (3-4 frames). Ritmo, nunca enxurrada simultânea.

### As 6 coreografias — o VERBO e o truque técnico de cada (o que as torna distintas)
- **CerebroAbsorve — SUGAR.** Ícones em anel são puxados ao núcleo (SUCK) e engolidos; sinapses acendem conforme `absorbFrac`; núcleo de luz radial cresce e "come" os que chegam. Emoção: consolidação/alívio.
- **Regência — IRRADIAR.** Core central desenha FEIXES até nós pré-posicionados, ativando em cascata (o oposto de sugar: energia SAI). Uníssono no impacto (todos os feixes pulsam juntos). Emoção: orquestração/controle.
- **CanalCresce — DISPARAR.** Count-up + `clipPath` revelando o gráfico L→R que bate o pico EXATO no `impactFrame`; foguete/seta sobe com blur no impacto. Momentum vertical. Emoção: subida.
- **PainelVivo — REVELAR (UI ganha vida).** Rebuild FIEL do dashboard real do canal (números reais do dono) em estilo kinetic; 4 tiles com snap + count-up, área desenhando o pico, barras "em tempo real" ondulando (`sin(frame)`), inscritos subindo. Técnica de maior impacto: **dado como movimento**. Emoção: prova/autoridade.
- **VpsInstala — ENCAIXAR.** Chips voam e docam no rack com snap (overshoot `interpolate(snap,[0,0.5,1],[1.18,0.92,1])`); barra de progresso enche; check spring-pop. **Stagger < duração-de-install** → vários instalam ao mesmo tempo (67%, 7%) = montagem viva, não fila. Emoção: competência.
- **NegocioConstrói — CONVERGIR.** Blocos vêm de scatter determinístico e travam numa malha 3×2; conector desenha SÓ depois dos DOIS vizinhos no lugar (`max(arrivalA,arrivalB)`); nó dourado no meio de cada aresta = a "camada de IA" amarrando. Contorno fecha a "máquina" no impacto. Emoção: construção/completude.

### Técnicas transversais (valem pra qualquer cena nova)
- **Determinismo obrigatório** (render não pode variar): scatter via seed de índice (`(i*47)%360`), nunca `Math.random`/`Date.now`.
- **Cor conta história:** acento por emoção — verde `#3BD07A` subida/dinheiro · ciano `#4DD0E1` IA/neural · dourado `#FFC24B` valor/conhecimento · vermelho `#E4574C` YouTube/urgência.
- **Título entra DEPOIS do soco** (`impact+6`), nunca competindo com o pico.
- **`clipPath` com `<rect width={clipW}>` crescendo** é o jeito robusto de "desenhar" gráfico/linha L→R (mais confiável que stroke-dashoffset pra áreas).
- **Count-up desacelera** (`OUT`) e termina no impacto + punch de escala (`1+pulse*k`).
- **Gotcha de montagem:** `ffmpeg -f concat` resolve `file '...'` RELATIVO ao arquivo de lista — usar caminhos ABSOLUTOS na lista.
- **Overlay em screencast:** `transparent:true` + halo/sombra forte + canto vazio (topo-esq), nunca sobre o que a tela já mostra; evitar canto inf-direito (PIP).

## RODADA 5 — vídeo inteiro autônomo (24:20) + a skill vira EDITORA
Montamos o 1º vídeo longo de ponta a ponta no padrão kinetic: transcrição → mapa (55 cenas) →
8 arquétipos novos + 2 utilitários de texto → EDL sincronizado → montagem overlay → 4K. O dono do canal
validou bloco a bloco no começo e depois liberou o vídeo inteiro. Viraram lei:

1. **8 arquétipos novos** (do `fx.tsx`): GrafoConhecimento ⭐ (a metáfora central — grafo que cresce),
   CerebroIgnora, ContextoTransborda, Ponteiro, ClaudeMdIrradia, Subcerebros, GrepVsRag, ChatReseta.
   Mais **Lettering** (frase-soco/marca-texto) e **Numero** (count-up) — os utilitários que cobrem
   as dezenas de cenas de texto/dado. Catálogo emoção→cena na SKILL.md.
2. **Cena curada vence arquétipo:** `DossieMemoria` (aprovada + som v3) foi usada em "a IA lembra",
   não o `CerebroAbsorve` genérico. (cena já aprovada vence arquétipo genérico).
3. **Áudio 1x anti-clipping:** o `build_video.py` monta chunks só-vídeo e encoda o áudio UMA vez do
   footage original + limiter. Re-encode por chunk estourava o 4K (áudio hot ~−0.5dB). (áudio é encodado UMA vez, do original, com limiter).
4. **Legibilidade do marca-texto:** trecho fica branco até o realce pintar. (o trecho realçado tem de ser legível antes do realce pintar).
5. **Som:** hit seco no clímax, agudo + sub-boom, sem drone. (som seco no clímax, sem drone).
6. **Modo AUTÔNOMO + loop de aprendizado** viraram o topo da SKILL.md: runbook de 7 fases (vídeo cru →
   master), gates humanos definidos, e a disciplina de ler memórias antes / escrever memória a cada
   feedback. **Meta declarada pelo dono do canal:** editora que melhora a cada vídeo, rumo ao estado-da-arte.

Artefatos: `<lab-do-video>/…` (EDL mestre, 55 cenas) · `mapa-cenas-cerebro.md` ·
`segundo-cerebro.srt` · `<lab-do-video>/…`.

## RODADA 6 — DIAGRAMAS EXPLICATIVOS com câmera virtual (aprovado: "ficaram excelentes")

No insert do vídeo IA-local nasceu o **`MotionDiagramaFlow`** ⭐ — a coreografia pra quando a
fala EXPLICA UM SISTEMA (arquitetura, fluxo, roteamento, esteira). O dono do canal validou
explicitamente ("esses motions com zoom in/zoom out, diagramas explicativos ficaram
excelentes") e pediu pra virar doutrina. **Quando a fala descreve peças se conectando
("você tem X, aí entra Y, que manda pra Z"), esta é a cena — não uma sequência de letterings.**

### O que a comp faz (e por que funciona)
1. **Peças nascem NO BEAT da fala** — cada nó/tag tem `bornAt` (frame relativo à cena);
   quando o apresentador nomeia a peça, ela surge (suck+snap). O espectador vê o sistema se
   MONTANDO na ordem da narração — compreensão sem esforço.
2. **Câmera virtual dirigida** — `camera: [{at, cx, cy, scale}]`: a "câmera" dá zoom in na
   peça que está sendo explicada e zoom out pra revelar o todo (transições easing ~26f).
   É o "olhe AQUI agora" que um diagrama estático não tem.
3. **Pulsos viajam** — `pulses` (mensagem/dado correndo pelas linhas, com label) mostram o
   fluxo VIVO: "a mensagem entra → é analisada → roteia pro agente certo".
4. **Overlay com painel** — `transparent:true` + painel translúcido arredondado; o footage
   segue nas margens (continuidade), o quadrante inferior-direito fica livre (PIP).

### Como usar (a receita)
- Ler a transcrição do trecho e listar as PEÇAS na ordem em que a fala as nomeia.
- Layout no mundo 1920×1080: entrada à esquerda → processamento no centro (nó `big`) →
  saídas à direita. `bornAt/drawAt/at = (t_fala − at_cena) × 30`.
- Shots de câmera: wide de estabelecimento → zoom na região de cada etapa → wide de saída.
  **Enquadrar pelo aspecto do painel (1500×830): nó ou está INTEIRO no quadro, ou fora** —
  meio-nó cortado na borda é feio (bug real, corrigido).
  **A medida (aferida no render, 2026-07-23 — reincidiu, então virou número):** com
  `camera.scale=1` o painel mostra o mundo de **~392 a ~1528** em x. Um card com subtítulo
  longo ("só o que trava") tem meio-largura ~200 → **x seguro ≈ [590, 1330]**. Card sem
  subtítulo aceita mais. `scale=0.95` alarga a janela (~171–1749) e salva layout apertado.
  Sempre EXTRAIR UM FRAME e olhar a borda direita antes de dar a cena por pronta — a largura
  do card depende do TEXTO, então não há regra que dispense a conferência visual.
- `durF` = duração exata da explicação; o painel entra em ~0.5s e sai limpo no fim.
- `panelOpacity: 0.94` quando o footage atrás é o apresentador à câmera (0.86 deixa "rosto atrás
  do vidro" — bug real, corrigido). Translúcido de verdade só sobre screencast neutro.
- Cenas longas (30–60s) são NORMAIS aqui — é um diagrama-narrativa, não um punch. Beats
  internos vêm por props → **recalculáveis quando o corte muda os timestamps** (regra: se o
  footage for recortado, re-localizar as falas e regenerar bornAt/drawAt/camera.at).

Artefatos de referência: `<lab-do-video>/…` (2 diagramas completos — o
Roteador de Intenção e a Esteira do E-commerce) · `project/src/MotionDiagramaFlow.tsx`.

## RODADA 7 — PROVA VISUAL (`MotionProva`): a imagem que sustenta a afirmação

Um vídeo sobre IA de atendimento (2026-07-23). Pedido do dono do canal: um estilo NOVO, somado (não
substituto) aos motions — inserir **imagens ao longo do vídeo** para *provar* ou *mostrar* o
que ele fala nos trechos em que **não há tela compartilhada**.

**A regra de ouro do estilo:** a prova entra onde ele fala **de cabeça**, nunca onde o footage
já exibe a fonte. Antes de mapear, extrair frames do footage (`ffmpeg -ss`) e classificar cada
trecho em *câmera* vs *screencast* — no screencast a prova viraria sobreposição redundante.

**A coreografia** (`project/src/MotionProva.tsx`, nasce do `fx.tsx`):
1. Recorte de **papel** (moldura branca + sombra funda) — destaca sobre fundo claro ou escuro.
2. Entra com sucção e **assenta**: chega mais torto (`tilt × 3.2`) e endireita (papel caindo
   na mesa). Entrada desacoplada do `impactFrame` (LEI 6).
3. **Marca-texto pinta a linha-chave no frame da palavra** — `mixBlendMode: "multiply"`, que
   preserva o texto preto da manchete legível (aplicação da lei do marca-texto a uma IMAGEM;
   um retângulo opaco apagaria a manchete). Região por props `hlX/hlY/hlW/hlH` (% da imagem).
4. **Selo da fonte** ("FORBES · 2024") entra ~6 frames DEPOIS do impacto — credibilidade sem
   roubar a leitura da manchete.
5. Ricochete + flash no impacto, como toda cena do kit.

**Captura das provas (Playwright):** navegar → remover ads/cookie/social por JS → **reestilizar
o elemento-alvo no DOM ANTES do screenshot** → screenshot do elemento (nunca da viewport) →
aparar sobras (`ffmpeg crop`) → salvar em `project/public/provas/` (é `staticFile`; print real da tela, nunca dado de terceiro sem cobrir).
**Preferir fontes em PT-BR** quando existirem: manchete em português tem mais credibilidade
com a audiência do canal.

**LEGIBILIDADE — a régua (errei duas vezes até acertar):** recorte de página em tamanho
natural produz texto de ~15px no frame 1920 — **ilegível no celular**, que é onde o vídeo é
assistido. E ampliar só a largura do card transforma a prova numa "fita" fina, visualmente
fraca. O certo é **reestilizar o alvo antes de capturar**:
```js
Object.assign(el.style, {fontSize:'30px', lineHeight:'1.5', background:'#fff',
                         padding:'30px 36px', width:'780px'});   // bloco ESTREITO
```
Bloco estreito força o texto a quebrar em linhas → card quase quadrado → ao exibir com
`width` ~1150 o texto fica com ~45px no frame final. **Alvo: bloco encorpado + linha da prova
com ~45px.** Confira extraindo o frame; se você precisa apertar os olhos no preview, o
espectador não vai ler.
Corolário: reduza a lista ao essencial no próprio DOM (`li.remove()` no que não serve) — 2
bullets contam a história, 6 viram parede de texto.

**Densidade:** 4 provas em 16min neste vídeo. Prova é munição pesada — uma por afirmação
grande (número citado de cabeça, acusação a terceiros, desfecho de uma história). Mais que
isso vira álbum de recortes e o vídeo perde o eixo.

## RODADA 8 — O ENXAME DE ABERTURA (0-13s)

Correção do dono do canal (2026-07-23): *"unanimemente os vídeos de mais sucesso do meu nicho têm os
10 primeiros segundos TOMADOS por movimento de motion e imagens"*. O hook não aceita a
densidade do corpo — ali é saturação.

**A receita (7 cenas em 13s no vídeo do agente 360):**
- **Alternar overlay e tela cheia.** Overlay (`transparent`, canto) mantém o ROSTO dele visível;
  full é o soco. Duas fulls coladas apagam o apresentador do próprio hook.
- **Cena curta:** 1,2–2,3s cada (`durF` 36–68 frames). Por isso `MotionProva` e `MotionLettering`
  ganharam `durF` + `calculateMetadata` + **fade de saída** — sem o fade, cena curta some de
  estalo no corte.
- **Uma peça por batida da fala**, ancorada na palavra (o EDL calcula `at = palavra − 0,4s`).
  No exemplo: "2024" → "Klarna" → "700" → "no LUGAR de gente" → "suporte" → "sucesso" → "WhatsApp".
- **Zero sobreposição:** o `gerar_edl.py` avisa quando o fim de uma cena passa do `at` da
  seguinte. Com cenas de 1,5s coladas, 0,1s de sobra já suja.
- **A prova mais forte é o alvo se gabando.** Achamos o *release oficial* da Klarna
  comemorando "700 full-time agents" e "$40 million in profit" — a própria empresa
  celebrando o que depois deu errado vale mais que qualquer manchete de terceiro.

**Armadilha de pipeline que isso expôs:** inserir cenas no início desloca todos os índices. Se o
cache de render for chaveado por índice, cena nova **herda em silêncio** o arquivo de outra.
Chave de cache = hash(comp+mode+props). (lição: o cache é por conteúdo, nunca por posição).

## RODADA 9 — O PAR DE CENAS que se responde (vídeo de demonstração de IA operando um CRM)

O vídeo trouxe um caso novo: **o apresentador verbaliza a metáfora E a virada dela.** Aos 0:31 ele
diz *"é basicamente um cemitério de dados"*; aos 0:44, *"transformar num sistema vivo de verdade"*.

**A lei que nasceu daí:** quando a fala contém uma metáfora e sua inversão, não faça duas cenas
independentes — faça um **PAR que compartilha a forma**. A segunda cena RESSUSCITA as peças da
primeira. `MotionCemiterio` (cards de CRM caem, dessaturam e viram lápides alinhadas) e
`MotionSistemaVivo` (as MESMAS formas se erguem, acendem, viram nós com sinapses e pulsos, e
respiram). O espectador reconhece a forma e o cérebro fecha o arco sozinho — isso é o que paga o
loop visual e vale muito mais que duas cenas bonitas soltas.

**Como escolher o modo no par:** a cena da DOENÇA foi `partial` porque o screencast embaixo (o
Kanban pobre) **é a prova** — cobrir a prova com a metáfora seria desperdício. A cena da VIRADA foi
`full` porque ali ele fala do OBJETIVO, não da tela. Regra: *overlay quando o footage prova a
frase; full quando a frase abandona a tela.*

**Bug de tipografia PT-BR que isso expôs (corrigido em Lettering, Cemiterio e SistemaVivo):**
a barra do marca-texto começava em `top: 16%`. Em palavra de CAIXA ALTA **acentuada** (CEMITÉRIO,
REVOLUÇÃO) o acento fica ACIMA de 16% → sobrava um traço BRANCO fora da barra enquanto o resto da
palavra já estava escuro. Visível no frame 1,35s do teste. **Barra agora começa em `top: 4%`.**
Ao conferir os 3 frames do wipe (lei da RODADA anterior), olhe especificamente o **acento**.

> ⚠️ **CORRIGIDO EM 2026-08-15 — o `top: 4%` nunca bastou.** Medição: o acento escapava
> **0,0732em no corpo 82 e 0,0741em no corpo 54** — idêntico em `em`. O `%` já era proporcional
> (a caixa é `lineHeight × fontSize`); o valor é que era pequeno demais em **qualquer** tamanho.
> No corpo 82 escapavam 6px e só era menos visível, o que fez a RODADA 9 dar o problema por
> resolvido. Valor certo: **`top: "-0.05em"`**. E a unidade tem que ser `em`, não `%`, por um
> motivo que não é proporcionalidade: `%` é relativo à caixa da linha, e os componentes irmãos
> usam `lineHeight: 1.06` contra 1.08 do Lettering — o mesmo `%` vale `em` diferente em cada
> arquivo. Aplicado em Lettering · Cemiterio · CloneRevende · SistemaVivo · Numero.
> **A lição de método:** "conferi e melhorou" não é "conferi e resolveu". Meça o resíduo em
> unidade relativa à fonte e compare entre corpos; defeito que encolhe mas não zera volta.

**`MotionNumero` ganhou `durF` + fade de saída + `calculateMetadata`** — sem isso ele tinha 95
frames fixos (3,17s) e estourava por cima da cena seguinte no enxame. Agora Lettering, Prova,
Numero, Cemiterio e SistemaVivo têm todos duração dinâmica.

### A classe de bug que só o FRAME denuncia (3 casos neste vídeo)

Render sem erro ≠ cena certa. Nenhum dos três abaixo quebrou o build; os três iriam ao ar.

1. **`MotionNumero` arredondava tudo** (`Math.round`): "1,5 ANO" virava **"2 ANO"** e — grave —
   **R$ 29,90 virava R$ 30** e **R$ 49,90 virava R$ 50**. Dinheiro errado na tela é falha de
   credibilidade, não de estética. Agora herda as casas do `value`; `decimals` força quando
   preciso (49.90 é 49.9 em JS → precisa `decimals: 2`).
2. **`MotionNumero` estourava a tela em string longa**: "R$ 4.000/mês" com 300px fixos quebrava
   em duas linhas e saía cortado. Agora **auto-fit** (`min(300, 1700/(len*0.6))`) + `nowrap`.
3. **`MotionPainelVivo` tinha o painel do YouTube Studio CHUMBADO** — num beat sobre commits a
   cena dizia "Estatísticas do canal" com o número de inscritos do dono. Agora tiles, header, período,
   legenda do gráfico e bloco "em tempo real" são props (defaults preservam o painel antigo).

**A lei:** ao usar uma cena que exibe DADO (painel, número, prova), extraia um frame e **leia o
que está escrito**, não só confira se renderizou. Cena escrita para um vídeo específico carrega
os dados daquele vídeo até alguém olhar.

## RODADA 10 — O KIT 3D (`fx3d.tsx`) e o HUD PERSISTENTE (aprovados: "ficou excelente")

Um vídeo de CRM operado por IA (2026-07-28). O dono do canal pediu **arriscar**: motion 3D sincronizado
com a fala, b-roll animado, zoom in/out, corte no ritmo da voz. Nasceu o **`fx3d.tsx`** —
CSS 3D real (`perspective` + `preserve-3d`), **sem three.js**: determinístico, render rápido,
e cobre planos/camadas/travessia de câmera, que é o que o canal usa.

### As 4 leis do 3D (o que separa 3D de verdade de "div rotacionada")
1. **Espessura** — todo plano leva faces laterais (`Plane3D depth`). Sem isso o olho lê papel.
2. **Luz direcional** — a face clareia/escurece pelo ângulo (`faceLight`). É o que dá volume.
3. **Profundidade de campo** — blur por distância em Z (`depthBlur`). É o que vende a ilusão.
4. **Paralaxe coerente** — uma câmera (`Stage3D`) por cena; tudo compartilha a perspectiva.

**A perspectiva é escolha NARRATIVA, não config:** `620` (lente larga) para o que agride e vem
pra cima do espectador; `1050` (tele) para o que precisa ler calmo e ordenado. Trocar isso
perde o sentido emocional da cena.

### Arquétipos 3D nascidos aqui
`MotionMaestro3D` ⭐ (o PAR soterra↔rege — os mesmos 9 cards) · `MotionReclamacoes3D` ⭐
(metralhadora de bolhas voando à câmera, DOF real) · `MotionCicloDor3D` (mode esteira que
inclina | carrossel que acelera) · `MotionSemanasQueimam` (folhas de calendário arrancadas) ·
`MotionAutoMelhora3D` (camadas de prompt se substituindo, v1→v3) · `MotionEntrega3D`
(mode posse | operador | troca — transferência de posse/papel).

> **Consolidação vale:** 7 arquétipos do mapa viraram 4 componentes com `mode`. Quando duas
> cenas têm a MESMA física e mudam só o objeto, são um componente com prop — não dois arquivos.

### ⭐ O HUD PERSISTENTE (`HudCusto`) — a categoria nova
Não é cena: é um **sistema que vive ~40s** acumulando enquanto a fala narra etapas. Cada etapa
nomeada faz o contador SALTAR; no fim ele **estoura em vermelho e zera**.
**Por que importa:** toda cena do canal era episódica (aparece, bate, some). Um overlay que
persiste cria **tensão acumulativa** — transforma "lista de queixas" em "conta sendo cobrada
de você agora". **Disciplina obrigatória:** pequeno (~348px), opacidade base 0,42, e **respira**
(só acende no salto) — senão cansa antes dos 40s.

### ⚠️ PONTO CEGO: camada persistente × cena full (classe nova de bug)
O `HudCusto` é a primeira coisa do canal que vive 40s. O detector de sobreposição do
`gerar_edl.py` **ignora o HUD de propósito** (ele é persistente por design) — e foi exatamente
aí que nasceu o furo: a cena full "+30 MIN" (144,5→146,5s) cobria o **estouro do HUD** em
145,3s. Quarenta segundos construindo tensão acumulativa e o pagamento ficava escondido atrás
do soco.
**REGRA:** havendo camada persistente, checar à mão se algum `full` cobre os seus MOMENTOS-CHAVE
(entrada, saltos, clímax). A correção certa não é mover a full — é **adiantar o clímax da
camada para ANTES dela** (aqui: estouro em 143,8s). Fica melhor dramaticamente: a conta zera,
o corte vem, o soco confirma.

### Overlay COMPLEMENTA, nunca repete (a lei da RODADA 1, reincidiu)
O overlay "R$ 49,90" caiu em cima do "R$ 49,90/mês" que o site já exibia na tela. Quando o
footage mostra o dado, o overlay ou dá o **carimbo** (o que o dado significa) ou não entra.
Aqui virou "menos que uma PIZZA por mês" — que é o que ele DIZ e a tela NÃO mostra.
Ao mapear cena sobre screencast: perguntar sempre *"a tela já está dizendo isso?"*.

### O bug de scatter que só o FRAME denuncia (regra nova)
`((i*73+17) % 1300) - 650` com i<9: a soma **nunca passa de 1300**, o módulo nunca dá a volta e
TODOS os valores saem negativos → tudo nasce à esquerda, metade do quadro vazia.
**Regra: em scatter determinístico, passo × contagem tem que exceder o módulo com folga.**
`%` não é aleatório — é uma rampa até dar a volta. Conferir olhando o frame.

### ⭐ A CENA-MÃE: quando a metáfora do vídeo É espaço (`MotionLojaEstoque3D`)
A fala dele: *"o CRM é uma loja; o painel é o BALCÃO; atrás tem o ESTOQUE, que é o banco de
dados — a IA não entra pelo balcão, entra pelos fundos."* Isso não pede uma ilustração: pede
**profundidade real**. Balcão em Z=0, prateleiras de dados em Z=−900, e no `impactFrame` da
palavra "fundos" a **câmera ATRAVESSA o balcão** (que abre como porta dupla) e o estoque acende.
**A regra que nasce daqui:** quando a metáfora central do vídeo é espacial (dentro/atrás/
através/abaixo), o 3D deixa de ser enfeite e vira o argumento — vale gastar o melhor da edição
nela e trazê-la de volta como call-back (aqui: 3:08 balcão → 3:44 travessia → 17:05 veredito).

### ⚠️ COMPOSIÇÃO só existe com as duas camadas juntas (5 builds até acertar)
Nenhum dos 4 defeitos abaixo aparecia no render isolado da cena — todos só com o footage embaixo:
1. **Cena longa em `full` APAGA o apresentador.** Esteira 7s + metralhadora 8,3s + carrosséis =
   **49% do trecho sem ele na tela**. Uma full de 7s é pior que duas de 1s.
   **MEDIDA: em footage de CÂMERA, tela cheia ≤ ~25% do trecho.** (Em SCREENCAST a regra se
   inverte — a tela é o conteúdo, overlay no topo-esquerda é o padrão e full só nos bookends.)
2. **Overlay é SCRIM, não CARD.** Retângulo com borda/raio sobre alguém gesticulando **corta as
   mãos ao meio** e lê como adesivo. O certo é gradiente vertical sem borda, sem raio, sem
   sombra (`Panel3D`): escurece o bastante para o motion ficar legível e não tem contorno para
   denunciar. Card assume vídeo=fundo e ele=objeto (por isso precisa de borda); scrim assume que
   os dois são a mesma imagem e só modula a luz.
3. **Nunca cobrir a BOCA.** O painel começava em `top:44%`; a boca dele está em ~52%. Em vídeo
   falado o espectador lê os lábios sem perceber. O scrim resolve sozinho (transparente no topo).
4. **Escala do conteúdo no painel.** Cena montada para 1920×1080 exibida numa faixa precisa de
   `scale` — com 0,6 os cards viravam 258px e ficavam ilegíveis no celular.

`Panel3D` deixa a cena IGNORANTE do contexto: ela é sempre montada para a tela cheia e o scrim
escala/recorta por fora. Qualquer cena longa vira overlay trocando um booleano.

### Colisão em arco (regra nova)
9 cards de 300px num raio 620 se sobrepõem e o texto sai cortado ("OLLOW-UP", "AN…SE").
**Em disposição radial, distribuir em DUAS FILEIRAS** (frente R=720 / trás R=1060) — resolve a
colisão E lê como orquestra. E encurtar os rótulos: card de 258px não comporta frase.

Artefatos: `project/src/fx3d.tsx` · `<lab-do-video>/…` · `lote2_3d_crm.mp4` ·
`<lab-do-video>/…` · (o 3D sincronizado foi aprovado como linguagem).

## Perguntas em aberto (a evoluir nos próximos vídeos)
- `suggest_edl.py` ainda é regex — evoluir p/ mapear por EMOÇÃO (o julgamento que a IA hoje faz na mão).
- Automatizar a calibração fina de `impactFrame`/`at` (hoje o humano refina alguns).
- Biblioteca de hits sonoros reutilizável (hoje sintetizados ad-hoc).

## RODADA 11 — 4 arquétipos de um vídeo sobre apps de IA que saem iguais

`MotionRodaCarro` ⭐ (o PAR `roda`↔`sistema` — a metáfora central) · `MotionAppGenerico` ⭐
(3 modes: `clone`/`espelho`/`montagem` — a tese visual, reaparece 4×) · `MotionIlhaRejeitada`
(o nó solto ejetado + carimbo) · `MotionAgenteTesta` (cursor-fantasma testando a UI).

### A lei que faltava: FILL ESCURO SOBRE FUNDO ESCURO É CENA INVISÍVEL
A v1 da `RodaCarro` usava `#1B212A` com borda a 16% sobre o fundo `#0B0D12` — sumia. É a
**regra 7 do kit** (`wireframe/glow > fill chapado`) sendo violada sem que nada quebrasse.
**Régua nova:** num corpo escuro, a **aresta é o desenho** — borda ≥ 0,6 de opacidade + `glow`
sempre presente (não só no impacto). Se você precisa apertar os olhos no frame a 100%, some a
250px.

### Silhueta: peças com FOLGA leem como caixas, não como objeto
Planos separados no espaço não viram um corpo. Para um objeto reconhecível (carro, aparelho,
prédio), as peças têm que se **sobrepor** — e é preciso identificar os 2-3 sinais que o olho
usa pra reconhecer a coisa (num F1 de perfil: bico baixo e longo, aerofólio ALTO atrás, rodas
expostas). Sem esses sinais, é retângulo.

### Rótulo por ÍNDICE de array é bug latente (classe nova)
Na `RodaCarro` os rótulos vinham de `pecas[i]`, com `i` = índice da peça no corpo. Como só
algumas peças são rotuláveis, o cockpit recebeu "PESO" e o motor recebeu "PNEU" — semanticamente
errado, e o render não reclamou. **Cada elemento declara o SEU slot** (`slot: 0|1|2`, `-1` = sem
rótulo). Mesma família do bug de cache por posição ((o cache é por conteúdo, nunca por posição)).

### Carimbo/veredito nunca cobre o argumento
O `TÁ FORA` centralizado tapava ORGANIZAÇÃO/CRM/AGENTE — escondia justamente a teia que a cena
existe pra provar. **O veredito cai sobre o RÉU, não sobre a prova.**

### Texto de rodapé full-width colide com HUD de canto
Label `left:0/right:0` passou por cima do velocímetro. Quando há HUD num canto, o label ocupa
só a faixa livre (`left:60 / right:560`).

### O roxo-neon é permitido DENTRO da cena que zomba dele
`MotionAppGenerico` renderiza o slop de propósito (gradiente roxo, sidebar genérica, cards
iguais) — a tela genérica É o argumento. Fora dela, o roxo segue proibido no canal.

### ⚠️ O cache NÃO invalida quando você edita o .tsx (armadilha do pipeline)
A chave de cache do `build_video.py` é `hash(comp + mode + props)` — o **código-fonte da cena
não entra na chave**. Corrigir uma coreografia no `.tsx` e rodar o build de novo devolve o
render ANTIGO em silêncio (o arquivo existe, o build pula). É a irmã do bug de cache por
posição ((o cache é por conteúdo, nunca por posição)), com sintoma pior: "eu corrigi e não
mudou nada".
**Procedimento ao editar uma cena já renderizada:** apagar o `$RENDERS_DIR/scene_<Comp>_<hash>.*` (ou rode `checar_cache_stale.py <edl> --apagar`)
correspondente ANTES de rodar o build. Para achar o hash:
`json.dumps([comp, mode, props], sort_keys=True, ensure_ascii=False)` → `sha1[:10]`.

### ⚠️ `pgrep -f build_video` se AUTO-DETECTA (custou ~20min achando que o build rodava)
Um loop de espera escrito como `while pgrep -f build_video >/dev/null; do ... done` contém a
própria string `build_video` na linha de comando do shell — então o `pgrep` encontra o LOOP e
nunca termina. O build já tinha acabado havia muito tempo.
**Certo:** `pgrep -f "build_video.py <slug>"` (casa o argumento, não a palavra), ou checar o
ARTEFATO (`[ -f montado-<slug>.mp4 ]` + duração estável) em vez do processo.
Vale para qualquer monitor: **prefira verificar o RESULTADO, não o processo.**

⚠️ **REINCIDIU em 2026-08-07** com `pgrep -f "transcribe_fast"` — o monitor se encontrava e teria
reportado "vivo" para sempre, mesmo com a transcrição morta por pressão de memória. A regra não é
sobre `build_video`, é sobre **qualquer padrão que apareça no texto do próprio monitor**. Duas
defesas, use as duas:
1. **A condição de SUCESSO checa o artefato final** (`[ -f x.words.json ]`), nunca o log nem o processo.
2. **A condição de MORTE usa o nome do script com extensão** (`transc_v2.sh`, `transcribe_fast.py`)
   — específico o bastante para não casar com a frase do loop.
E a razão de o monitor precisar detectar morte: processos longos **morrem** neste ambiente (o
whisper caiu no chunk 8/19 por memória). Como o pipeline é resumível, relançar custa nada — mas
só se alguém perceber que ele caiu.

### Medir arquivo EM ESCRITA mente
Li `scene_MotionDiagramaFlow*.mov` com 80 MB no meio do encode ProRes e "corrigi" minha
estimativa de 800 MB para baixo. O arquivo fechou em **850 MB** — a estimativa original estava
certa e a correção é que estava errada. **Só medir tamanho depois que o processo encerrou.**

### Verificação do master (a lista que fecha a FASE 5)
1. **Duração idêntica** à do footage (aqui 1645,269s) — prova que os 93 segmentos não perderam
   nem duplicaram frame.
2. **Pico de áudio == o do original** (aqui −2,5 dB nos dois). Se subiu, houve re-encode por
   chunk e o 4K vai clipar.
3. **Sync em ≥3 pontos** (início/meio/fim), amostrando DENTRO da janela da cena — no 1º teste
   eu amostrei 886,3s numa cena que terminava em 883,5s e quase reportei dessincronia falsa.

### A lei do sync vale para `bornAt` também (não só para `at`)
No v1 deste vídeo os nós do `MotionDiagramaFlow` nasciam ATÉ 18s antes de ele nomear a peça
(`DOUTRINA` no frame 120 quando a palavra só vem aos 345,4s). Eu apliquei `at = palavra − 0,4s`
nas cenas de lettering e **relaxei nas de diagrama**, estimando a timeline interna "de cabeça"
porque elas têm `bornAt`/`drawAt` próprios. **É a mesma lei, só muda o campo:** todo `bornAt`,
`drawAt`, `pulse.at` e keyframe de câmera sai do SRT, nunca de estimativa.

### Cena longa (>15s) tem que ser CLASSIFICADA frame a frame antes de entrar
A cena de 58s da Lei 1 atravessou uma janela de 9s em que ele volta para a CÂMERA — e o painel
opaco cobriu o rosto dele. Minha leitura do footage amostrava a cada 60s e a janela caiu entre
duas amostras. **Régua: amostrar a janela da cena a cada ~5s antes de aprovar um overlay longo;
se houver trecho de câmera no meio, QUEBRAR a cena em duas e pular o trecho.**

### O PANEL do DiagramaFlow é 1500x830 com overflow:hidden
Coordenadas de nó acima de x≈1200 são cortadas quando a câmera dá zoom (`scale>1.2`). O nó
`SPECS` — o clímax do diagrama — saía pela borda. **Manter todo x em 150..1200.**

## RODADA 12 — o vídeo-AULA (quadro branco): quando a tela já é o diagrama

Um vídeo-aula sobre como funciona um CRM (24:14, 2026-08-01). Formato novo para o canal: **85% screencast de
Excalidraw**, com ele desenhando a aula à mão e a tela quase parada por 12 minutos. Isso quebra a
receita habitual (que assume screencast de terminal/painel) e produziu 4 leis.

### ⭐ O quadro branco NÃO se cobre com diagrama — ele se cobre com MOVIMENTO
O reflexo errado é mandar `MotionDiagramaFlow` (RODADA 6) sobre um trecho de arquitetura. Mas
aqui a tela **já é** o diagrama: redesenhar o que ele acabou de desenhar é a violação mais cara
da lei da RODADA 1 (overlay complementa, nunca repete). O que o Excalidraw não tem e o motion dá:
1. **Movimento contínuo** — `MotionJornadaCliente`, camada persistente de 70s numa faixa no topo,
   com o lead CAMINHANDO pelos estágios no beat em que ele os nomeia.
2. **Delimitação** — a cinta dourada que trava "o CRM atua AQUI" e escurece o que é do marketing.
   Ele diz isso; o desenho dele não mostra.
3. **Hierarquia** — o pódio que transforma uma lista de casos de uso num ranking.
4. **Legibilidade no celular** — o número gigante sobre a manchete que a tela exibe em corpo 12.

**Faixa no TOPO atravessa trecho de câmera sem pedir licença:** quando ele volta a aparecer, o
rosto está no centro/baixo do quadro. Uma camada persistente no topo é a única forma de cobrir
40-70s contínuos sem violar a regra dos 25% de tela cheia.

### A CENA-MÃE e o seu PAR (a estrutura que carregou o vídeo)
`MotionPromessaQuebrada` (a IA promete, o feixe morre no caminho, o inbox nunca acende, carimbo
MENTIRA) e `MotionIaMaos` (o mesmo núcleo, agora com braços que ENCAIXAM nas 8 peças). O par
compartilha núcleo, peças e cores — é a RODADA 9 aplicada a um vídeo inteiro: a cena-mãe abre o
vídeo como TRAILER (paga a thumb no 1º segundo), reaparece aos 9:34 quando ele diz a frase
literal, e o par a resolve aos 11:20 no clímax.

### ⚠️ Filtro SVG em linha RETA não pinta nada (classe nova de bug invisível)
`<line>` vertical ou horizontal pura tem bounding box com **uma dimensão zero**; um `<filter>` em
`filterUnits="objectBoundingBox"` (o default) recorta a região para zero e **o elemento some**.
Na `MotionIaMaos` os braços diagonais apareciam e os de 90°/270° (CRM e FOLLOW-UP) não — com o
mesmo código. Glow em traço: **duas linhas** (uma larga a 0,2 de opacidade, uma nítida por cima),
nunca `filter`. (lição: filtro SVG em linha fina a torna invisível — use stroke, não filter).

### ⚠️ Em disposição radial, conferir o raio contra a ALTURA do frame
Raio 640 com centro em y=540 joga as peças de topo e base para **y=−100 e y=1180** — fora do
quadro 1080. Duas das oito peças não existiam no render e nada quebrou. Use **elipse**
(RX 740 / RY 360) e faça o braço parar na **interseção com o retângulo do card**, não num
desconto fixo (que erra em todas as diagonais).

### O ritmo deste formato (medido)
52 cenas · 68s de tela cheia em 24min (**4,7%**) · 10 cenas nos primeiros 30s · 3 camadas
persistentes. A tela cheia se concentra nos trechos de CÂMERA (confirmados por amostragem de
frames antes de mapear); sobre o Excalidraw só entram overlays e as duas fulls de bookend.

---

## IMPORTADO — masterclass gringa (2026-07-31): 4 leis que vieram de fora do repo

Não saíram de um render nosso: vieram da imersão em MrBeast, MKBHD, Casey Neistat e Jon
Youshaei ((a masterclass pública dos grandes criadores)). Entram aqui porque contradizem ou
completam o que a doutrina já pratica.

### ⭐ UM ponto focal por frame — a lei anti *eye fatigue* (§B8)
*"Most creators jam way too many visuals on screen that cause your eyes to dart all over the
place and get fatigue, which will inevitably lead to viewers clicking off — my eye has to be in
four places at once: the top visual, the bottom visual, what's on the monitor, what's on the
notebook."* (Jon Youshaei, criticando um vídeo enviado à comunidade dele.)

**É o risco estrutural do formato deste canal.** Um screencast do apresentador tem, ao mesmo tempo:
terminal, navegador, câmera PIP, legenda e a cena de motion. São os "quatro lugares" descritos —
com o agravante de que uma fatia crescente das views é em **TV**, onde a tela grande obriga o
olho a viajar mais.

**A técnica que eles usam, e que o pipeline já consegue fazer:** *"we literally zoomed in and
dimmed everything else out but the one visual he's referencing."* Ou seja — o **scrim que o canal
já aplica em overlay, aplicado agora DENTRO da tela**: zoom na região citada + escurecimento do
resto do frame.

**Régua de aprovação de frame:** apontar UM ponto focal. Se houver dois competindo, um está
sobrando — e a correção é escurecer, não redesenhar. Vale especialmente quando cena de motion e
conteúdo de tela coexistem: a lei da RODADA 1 (overlay COMPLEMENTA, nunca repete) resolve
redundância; esta resolve **disputa**.

### Nenhum plano estático passa de ~3-4s em fala contínua
*"If I just talk to a camera for 10 seconds without a cut, a lot of people will just get bored.
Having a B-cam and a C-cam — you can talk for 10 seconds, but three seconds in, cutting to a
B-cam and then a C-cam, now it's more interesting even though it's essentially the same thing."*
(MrBeast.)

O canal não tem B/C-cam, mas tem **quatro fontes**: tela, câmera, motion e prova visual
(`MotionProva`). A lei vale igual — e é a fundamentação técnica do ENXAME da RODADA 8, com uma
extensão importante: **o enxame não pode morrer no segundo 13**. O corpo do vídeo também precisa
de troca de fonte a cada 3-4s de fala contínua, ou a curva sangra no meio, onde hoje ninguém olha.

### Densidade de motion vai na FRENTE (alocação de esforço)
*"The longer people watch something, the more likely they are to keep watching, so you don't
have to try as hard in the back half of a video as you do in the front."* (MrBeast.)

Régua de orçamento de render: enxame, 3D, prova visual e HUD **na frente**; a metade final pede
ritmo e open loop, não densidade. Uma cena 3D cara aos 22min compra menos retenção que a mesma
cena aos 40s — e custa o mesmo tempo de encode.

### ⚠️ "Perfection erases humanity" — o pipeline autônomo é uma faca de Monet
Casey Neistat: *"perfection erases humanity — when something is truly perfect there's no kind of
the human hand in it."* E o caso que Youshaei conta: Monet passou três anos numa série de quadros,
viu imperfeições nos cantos e **retalhou tudo com uma faca de açougueiro** — estimam US$ 3,4
milhões destruídos numa noite, por perfeccionismo.

Esta editora autônoma **sempre** terá uma cena para refazer, um sync para ajustar, um motion para
melhorar — o custo marginal de mais uma rodada parece sempre baixo. Régua: **a data de publicação
trava antes da FASE 1 começar**; o que não couber na janela sai do vídeo (a cena não entra), nunca
empurra a data. Vídeo com 3 cenas ótimas publicado vence vídeo com 12 cenas perfeitas que não subiu.

## RODADA 12 — um vídeo de CRM open source (43 peças) e a CAMADA PERSISTENTE como padrão

Vídeo de 16:20 com uma anatomia que o canal vai repetir: **arranque denso (0-42s) · demo de
produto (1:30-6:45) · tutorial follow-along (6:45-12:25) · 3min12 de CÂMERA PURA no fim
(monetização + comunidade)**. Cada trecho pede um instrumento diferente, e foi isso que a rodada
destilou.

### ⭐ `HudLista` — a camada persistente vira ferramenta de USO GERAL
O `HudCusto` (RODADA 10) provou que um overlay que vive 40s cria tensão acumulativa. Aqui a
categoria virou **componente com `mode`**, usado três vezes no MESMO vídeo, com funções distintas:

| Uso | mode | Por que ali |
|---|---|---|
| recursos do CRM acendendo no arranque (0:16-0:41) | `acumula` | revelar a lista antes da hora mataria a curiosidade; a pilha CRESCE conforme ele nomeia |
| **PASSO N DE 6** no tutorial (6:44-10:35) | `check` | em follow-along, mostrar *quanto falta* é o que segura quem instala junto — a lista inteira aparece apagada e vai acendendo |
| **7 formas de monetizar** (12:40-14:07, câmera pura) | `acumula` | 86s de talking head sem apoio visual é o maior risco do vídeo; a lista acumulando transforma "lista de opções" em "conta somando a seu favor" |

**A régua de custo que isso expôs:** camada persistente é `partial`, logo **ProRes 4444 com alpha**
— ~1,2 GB por minuto. Uma camada de 86s custa ~1,7 GB e 2.592 frames de render; uma de **256s
(o tutorial inteiro) custaria ~10 GB e é inviável**. Por isso o HUD de passos virou **6 aparições
curtas de 3,6s** (cada uma com os passos anteriores já acesos via `at` negativo) em vez de uma
camada contínua: mesmo efeito narrativo, 3% do custo.

### ⭐ `MotionCloneRevende` — o PAR quando a promessa é MARGEM
A fala do hook traz a promessa em duas batidas ("você vai poder CLONAR" / "você vai poder
REVENDER"). Aplicação direta da lei do PAR (RODADA 9), com um verbo novo: **MITOSE**. O card do
repositório se DIVIDE (as cópias se descolam dele com blur de separação e travam com snap,
carimbadas com os nichos que ELE cita), e a segunda cena move as **mesmas cópias, nas mesmas
posições**, até um cliente, onde o selo R$ acende.
**Regra que saiu daqui:** quando a cena tem dois modes com layouts de larguras diferentes, o palco
precisa **recentrar o conteúdo de fato usado** (`shiftX`) — o `clone` não usa a coluna de clientes
e a v1 deixou meio quadro vazio. É primo do bug de scatter da RODADA 10: só o frame denuncia.

### ⭐ `MotionRoteador` — complementar sem repetir, quando a tela JÁ mostra o resultado
O footage exibe "Intenção comercial · Confiança 95%" em corpo minúsculo. Repetir isso seria
violar a lei da RODADA 1. A cena mostra o **mecanismo** que a tela não mostra: a frase entra, o
prisma pesa as três intenções **ao mesmo tempo** (raios simultâneos) e no `impactFrame` uma vence —
engrossa, acende e puxa a mensagem; as outras dessaturam. Física nova no catálogo: **TRIAGEM
(escolher entre N)**. Régua embutida: os cards perdedores precisam continuar **legíveis antes da
decisão** (borda `#39404E` sumia no fundo escuro — subiu para `#586377`).

### O bug do marca-texto que reincidiu em outra comp (classe conhecida, arquivo novo)
"de tokens gastos na **OpenAI**" saiu **"gastos naOpenAI"**. A correção da RODADA 2 (`whiteSpace:
pre-wrap`) já estava no `MotionLettering`, mas o `MotionNumero` tinha a barra com **sangria fixa de
-5px**: na caption de 30px do overlay, 5px cobrem quase todo o espaço anterior. Corrigido para
**sangria em `em`** (`-0.11em`), que escala com a fonte. E a barra desceu de `top:16%` para `top:4%`
— o acento de caixa alta (CONFIANÇA, GRÁTIS) ficava fora dela, exatamente como na RODADA 9.
**A lição de fundo: correção de tipografia não se propaga sozinha entre componentes.** Ao consertar
um defeito de texto, `grep` pelo padrão nos outros `Motion*.tsx` no mesmo dia.

### ⚠️ o diretório de renders padrão é COMPARTILHADO — um vídeo, um diretório
Duas sessões editando vídeos diferentes ao mesmo tempo: a outra seguiu a instrução desta doutrina
("limpe os `scene_*` que não pertencem ao EDL atual") e apagou **as 43 cenas** já renderizadas
aqui — sem erro nenhum, porque o build só re-renderiza o que falta. A chave de cache
(`hash(comp+mode+props)`) identifica a CENA, não o VÍDEO.
**`build_video.py` agora aceita `RENDERS_DIR`:**
```bash
RENDERS_DIR=renders/<slug> python3 <plugin>/skills/youtube-remotion-scenes/scripts/build_video.py <slug>/edl-<slug>.json all
```
Use sempre. E **antes de limpar stale, `pgrep -f "build_video.py <slug>"`** — se houver outro build
vivo, isole em vez de limpar. (lição: um vídeo, um diretório de renders).

### Classificar o footage por MEDIÇÃO, não por amostragem a olho
O mapa câmera×tela saiu de um script determinístico (fração de pixels quase-brancos na **metade
esquerda** do frame — a direita tem o PIP e contaminaria), amostrando a cada 2s no arranque e 4s no
corpo. Revelou o que a amostragem manual perdia: **o arranque já alterna câmera↔tela a cada 4-10s**
(o corte do dono faz metade do trabalho de "trocar de fonte a cada 3-4s"), e o bloco final tem
**3min12 de câmera ininterrupta**. Gotcha: **terminal preto é TELA e a heurística de brilho o lê
como câmera** — conferir as zonas escuras extraindo frames antes de confiar no mapa.

---

## RODADA 13 — o vídeo de 90 MINUTOS (mega curso, 2026-08-06)

Primeiro vídeo do canal acima de 30min: **90:17**, 72% screencast, gravado em BLOCOS (um arquivo
por módulo) e somado no editor, com dois inserts entregues depois da edição já começada.

### ⭐ Cena com PAR separado por 72 minutos
`MotionGuardrail` aparece aos **12:19** (ele EXPLICA que existe uma IA vigiando o output) e aos
**84:39** (a mesma forma BARRA o "30% de desconto" que ele tentou arrancar mentindo). É a lei do
PAR da RODADA 9 esticada para a escala de um curso: a distância não enfraquece o arco, **fortalece**
— quem chega ao clímax reconhece a peça e fecha sozinho. Requisito: a 2ª aparição não pode ter
nenhum elemento novo, só props diferentes (payload, veredito, nota).

### A cena que paga a PALAVRA do título
`MotionIndiceCurso` existe por um motivo só: o título promete "CURSO COMPLETO (90 MIN)" e alguém
precisa provar "completo" antes do minuto 1. A régua nova: **quando o título carrega um adjetivo
de escala, uma cena do enxame tem a função de pagá-lo** — e ela deve usar a MESMA linguagem da
thumb (aqui, a lista numerada), criando continuidade capa↔vídeo de graça.

### Física nova no catálogo: ELIMINAÇÃO SEQUENCIAL (`MotionDesbanca`)
Não é triagem (`MotionRoteador` pesa N ao mesmo tempo e escolhe um): aqui cada opção **cai na sua
própria batida da fala**, e o que sobra acende. Serve toda vez que ele diz "melhor que X, melhor
que Y, melhor que Z". Cravar os `beats` nas palavras REAIS: no vídeo os três "melhor que" caem em
25,1s · 26,9s · 28,2s — 1,4s entre o primeiro e o terceiro, ritmo que nenhum default adivinha.

### ⚠️ Mudar o schema NÃO muda o `defaults` — e o render usa o `defaults`
Editei o default do `durF` no `z.object` para 170 e deixei `desbancaDefaults` com 120. O render
saiu com 120 frames, e os `beats [29,83,122]` + `impactFrame 145` ficaram **fora da duração**:
a cena renderizou "limpa", sem erro, com dois terços da coreografia inexistentes. Ao mexer num
default, **mexer nos DOIS lugares** — e conferir a duração do mp4 (`ffprobe`) contra o `durF`
esperado antes de olhar o frame.

### O validador pagou o próprio custo no 1º uso
`validar_edl.py` pegou **10 problemas** num EDL que eu daria por pronto: `HudLista` recebendo
`titulo/itens` (os nomes reais são `title/items`), `MotionProva` sem o `src` obrigatório,
`MotionRoadmap3` recebendo `durF` que ele ignora (duração fixa no Root). Props inexistentes são
**ignoradas em silêncio** — a cena renderiza com o default e vai ao ar com o conteúdo do vídeo
anterior. **Rodar sempre, antes de qualquer render.**

### Redundância que o validador não pega: a TELA já mostra
Eu tinha posto `MotionProva` com a manchete da Chevrolet aos 11:53 — e aos 11:44 **o footage já
exibe a manchete no Google**, porque ele a pesquisa ao vivo. Seria redesenhar o que a tela mostra
(a violação mais cara deste formato). Virou `MotionNumero` com o ângulo que a tela NÃO dá:
"US$ 1 foi o preço que o bot aceitou por um carro de US$ 80 mil". **Antes de cravar prova visual,
conferir se ele não abre a fonte na tela naquele minuto.**

### Inserts entregues DEPOIS da edição começada
Chegaram dois (instalação na VPS, 2:44; publi da comunidade, 0:41). Duas leis saíram disso:
1. **O insert quase sempre SUBSTITUI, não soma.** O da VPS repetia 69s do master (SSH, senha,
   instalar Claude Code) e só acrescentava a instalação de verdade; a publi era a MESMA que já
   existia aos 31:55. Empilhar teria feito o vídeo ensinar SSH duas vezes e vender a comunidade
   duas vezes em 17 minutos. Procurar o trecho gêmeo ANTES de escolher o ponto.
2. **O ponto de entrada é a DEIXA dele, não o "vale".** O da VPS entra em 57:06, onde ele mesmo
   anuncia *"vou te mostrar o caminho que você vai fazer para abrir na sua VPS"* e então pula. A
   publi entra em 14:58, logo depois de uma frase de comemoração do apresentador — e a publi
   abre repetindo a mesma palavra da comemoração. Ápice de dopamina + casamento verbal.

### ⚠️ `mode: partial` NÃO é o que torna a cena transparente (custou uma montagem de 90min)
`mode` escolhe o **codec** (ProRes 4444, que *suporta* alpha); quem manda a comp desenhar sem
fundo é a **prop `transparent: true`**. Passei só o `mode` nas 15 cenas partial e as 24 peças
montaram sem um erro sequer — com todos os overlays entrando como **retângulo preto** por cima do
footage. Só o frame do MASTER denunciou, depois de ~25min de encode.
**Agora o `gerar_edl.py` injeta `transparent`+`anchor` sozinho em toda cena partial (exceto
`HudLista`, que não declara essas props) e o `validar_edl.py` falha se faltar.**
Teste que prova o alpha em 10s, antes de montar o vídeo inteiro:
`ffmpeg -ss <t> -i scene.mov -f lavfi -i color=c=darkred:s=1920x1080 -filter_complex "[1:v][0:v]overlay" -frames:v 1 t.png`
⚠️ `ffprobe` devolvendo `yuva444p12le` prova que EXISTE canal alpha, não que ele está transparente.

### A exceção do ENXAME ao teto de 25% de tela cheia (decidida por teste, não por opinião)
`MotionDesbanca` ficou **full por 5,7s sobre um bloco de câmera de 12s — 47%**, muito acima do
teto de (overlay é scrim, não card). Renderizei a versão `partial` e compus sobre o
footage real antes de decidir. O overlay **perde nos três eixos**: o texto branco cai sobre a
parede clara do escritório e some, o card do vencedor encolhe a 62% e deixa de ser soco, e o
subtítulo é cortado pelo topo.
**A lei fica assim:** o teto de 25% protege o CORPO do vídeo contra "slides com narração". No
ENXAME (0-35s) a lei da saturação vence — e uma cena-TESE (aquela em que o motion *é* o
argumento, não o apoio) pode ocupar a tela pelo tempo da frase, desde que as vizinhas do enxame
sejam overlay com o rosto visível. Aqui: overlay em 16,2s, full em 24,1s, overlay em 33,2s.
**Regra prática:** antes de converter uma full em overlay por causa do teto, RENDERIZE as duas e
componha sobre o footage daquele segundo. Cena desenhada para tela cheia raramente sobrevive ao
`scale(0.62)` do modo canto — e a parede clara do escritório dele mata texto branco.

---

## RODADA 14 — vídeo sobre sistemas vivos (2026-08-08): o par que compartilha a FORMA, e a lei de auditar antes de renderizar

Vídeo de 19:26, 64% screencast (CRM · Excalidraw · terminal). Tese: **esteira de produção × sistema
que atua em ciclos.** 38 cenas, 6 arquétipos novos.

### 14.1 · A LEI NOVA — auditar os frames do FOOTAGE antes de renderizar o lote

`gerar_edl.py --auditar` extrai **1 frame do footage no meio de cada cena** (`at + dur/2`) e monta
tiras de 5. Custa ~10 segundos para um EDL inteiro. Neste vídeo **matou 4 cenas**:

| cena planejada | o que a tela JÁ exibia |
|---|---|
| `MotionPromessaQuebrada` (5:18) | o Excalidraw **escreve à mão** *"Prometeu e não cumpriu"* |
| `MotionRelogioAcorda` (6:59) | o Excalidraw **desenha um relógio** com ponteiros |
| `MotionPrecoDespenca` (1:15) | a aba do TecMundo: *"vende carro de US$ 80 mil por US$ 1"* |
| `MotionNumero "+400 ⭐"` (2:43) | o GitHub exibe **"Starred 405"** — arredondar número exato visível é erro |

A RODADA 12 já dizia "quando a tela já é o diagrama, o motion diz o que a tela não diz". O que
falta**va** era **quando** verificar isso: a doutrina mandava conferir na FASE 5, depois de
renderizar. Renderizar 40 cenas para descobrir que 4 são redundantes é pagar o lote inteiro por
uma informação que um `ffmpeg -ss` entrega antes.

**Vira etapa obrigatória entre a FASE 4 (EDL) e a FASE 5 (render).** Três perguntas por frame:
a tela já DIZ? a tela já DESENHA? o overlay cai sobre a boca/o dado? Três saídas, nesta ordem:
**cortar** (o footage dele costuma ser prova melhor) · **trocar a função do texto** (a tela dá a
mecânica → o overlay dá o julgamento) · **mover**.

> **Régua que fica: quando o footage já prova, o motion vira decoração.** Em vídeo de quadro
> branco, boa parte do trabalho de motion é saber ficar quieto.

### 14.2 · O PAR que compartilha a FORMA (evolução da RODADA 9)

A RODADA 9 estabeleceu metáfora→virada como duas cenas irmãs. Aqui o par vai um passo além: as
duas comps desenham **as mesmas três estações** (INPUT · PROCESSAMENTO · OUTPUT), e o
`MotionCicloVivo` **começa com elas na posição exata da esteira** e as CURVA até fechar o anel
(prop `morph`). A virada não é contada — ela acontece na tela.

- ⭐ `MotionEsteiraMorta` — peças atravessam a correia e **despencam** no fim. Nada volta.
- ⭐ `MotionCicloVivo` — a MESMA correia se curva; nos arcos nascem os mecanismos (filtro,
  verificação, auditoria, relógio) e pulsos passam a circular sem parar. `morph:false` nas
  aparições seguintes, quando a virada já foi vista.

**Detalhe de craft — a violação deliberada da regra 2 do kit:** a esteira roda em interpolação
**linear**, sem overshoot e sem ricochete. É a única cena do canal assim. A monotonia mecânica *é*
o argumento, e é o que torna o ciclo (spring + stagger + pulsos) legível como virada sem legenda.
A única física orgânica da esteira é a **queda** — quadrática, porque a queda é a consequência,
não a máquina.

### 14.3 · Arquétipos novos

| comp | emoção | física |
|---|---|---|
| ⭐ `MotionDuelo` | cerco / firmeza sob pressão | dois lados; balão assenta; **selo CARIMBA** no impacto. 5 instâncias no cold open |
| ⭐ `MotionRelogioAcorda` | vigília / autonomia | ponteiros varrem de horaA a horaB dando voltas reais; o sistema dorme dessaturado (`z z`) e ACORDA |
| ⭐ `MotionPrecoDespenca` | perda / vertigem | count-**down** com aceleração de queda + squash no pouso (o inverso do `MotionNumero`) |
| ⭐ `MotionMotores` | especialização | **rotação diferencial**: todos em marcha lenta, o do contexto acelera. `tambem` acende um 2º e desenha a ponte |
| `MotionRoadmap3` | (existente) | ganhou prop **`active`** — acende um passo por vez, 3 instâncias ao longo da fala |

**`MotionDuelo` resolve um problema que não é estético:** o cold open é uma negociação inteira
dentro de um print de WhatsApp, e ninguém lê print de WhatsApp a 360p no celular. A cena reescreve
cada lance em corpo grande e carimba o resultado. Mas — ver 14.1 — o texto tem que ser o
**julgamento** do lance, não a transcrição dele: a tela já mostra a frase.

### 14.4 · Bug: glifo em `<text>` SVG herda PRETO

`✓ ⚙ ⏱` são **dingbats** — o navegador os desenha como texto, então herdam o `fill` (preto por
default) e somem no fundo escuro. `🔎` é emoji colorido, ignora o `fill` e aparece. Resultado: 1 de
4 ícones funcionando, o que faz o bug parecer problema de fonte e manda a investigação para o lado
errado. **Todo `<text>` SVG leva `fill` explícito, inclusive quando o conteúdo é ícone.**

### 14.5 · Calibrar escala de overlay pelo MENOR RÓTULO, não pela área ocupada

Cinco cenas passaram no render isolado e reprovaram na composição: eu tinha calibrado o `S` de
`atTop` pela fração do quadro que a cena ocupava. A régua certa é o **menor elemento de texto**:
um rótulo de 17px num quadro 1920 é ilegível no celular, mesmo que a cena ocupe 40% da largura.
Escalas que ficaram: `Duelo 1.02` · `Motores 0.88` · `Relógio 0.84` · `Ciclo 0.70` · `Esteira 0.64`.

### 14.6 · Overlay começa em `paddingTop: 104`, não 64

A barra de abas + favoritos do Chrome ocupa os primeiros ~95px de um frame 1080. Overlay em 64
punha o rótulo em cima dos ícones coloridos dos favoritos e ele sumia. Em screencast de navegador,
**104 é o piso**.

### 14.7 · GEOMETRIA em overlay sobre screencast CLARO precisa de SCRIM (primitiva nova no kit)

Conferindo o master, **cinco cenas reprovaram de uma vez pelo mesmo motivo**: `MotionGuardrail`,
`MotionRoteador`, `MotionMotores`, `MotionRelogioAcorda` e `MotionHandoff` **somem** sobre WhatsApp
branco / Excalidraw branco. Todos os `MotionLettering` do mesmo master passaram.

**A causa:** as cenas são desenhadas contra `KIN.bg` e conferidas isoladas — contra fundo escuro,
dourado e ciano têm contraste de sobra. Como overlay alpha sobre screencast claro, esse fundo
deixa de existir e sobra cor-clara-sobre-cor-clara. **Lettering não sofre porque carrega halo preto
em cada glifo; geometria não carrega.**

**A correção — `Scrim` no `fx.tsx`:**

```tsx
{atTop && <Scrim cx={42} cy={34} rx={56} ry={40} />}
```

Gradiente radial (`rgba(7,9,14,0.88)` → transparente em 78%), **sem borda, sem raio, sem sombra**.
`cx/cy/rx/ry` seguem a mancha real do desenho.

**Regra:** toda cena de **geometria** usada em `partial` nasce com `Scrim`. **Lettering e Número
não levam** — o halo já resolve e o scrim só escureceria o footage à toa. E o teste é sempre o
**master**: contra `KIN.bg` a cena parece impecável, sempre.

### 14.8 · Overlay que CRUZA a fronteira tela↔câmera é overlay no lugar errado

`MotionEsteiraMorta` estava ancorada em *"o output é a etapa **final** do processo"* (348,66s). O
footage vira de screencast para CÂMERA entre 348s e 350s — a cena começava sobre o Excalidraw e
**terminava sobre o rosto dele**, com o scrim escurecendo a cara.

O scrim, que resolve geometria sobre screencast claro (14.7), **vira o problema em trecho de
câmera**: ele existe para apagar o fundo, e em câmera o fundo é o apresentador.

**A regra:** antes de fixar o `at`, conferir se a janela inteira da cena (`at` → `at + durF/fps`)
cai do MESMO lado da fronteira tela↔câmera. Quando não cair, **reancorar numa palavra vizinha** em
vez de encurtar: aqui a cena foi para *"só revive quando recebe um novo **input**"* (344,60s) e
passou a rodar inteira sobre o quadro branco — ainda no ar quando ele diz "o output é a etapa
final", que era o beat que importava.

Ferramenta: `classificar_footage.py` dá as fronteiras; `gerar_edl.py --auditar` mostra o frame do
meio — mas o meio não denuncia a borda. **Em cena longa perto de uma virada, conferir as DUAS
pontas.**

## RODADA 15 — o vídeo do FOLLOW-UP (11/08/2026): 5 arquétipos novos e a reincidência do filtro

**Contexto:** o dono do canal cobrou duas coisas no mesmo pedido — packaging (que ele vinha refazendo à
mão) e **motion repetido, "pouco motion personalizado para cada vídeo"**. Esta rodada responde a
segunda: 5 arquétipos novos, e um deles nasceu de uma decisão de NÃO criar.

### Os 5 (cada um existe porque nenhuma cena do kit encarna aquela FÍSICA)
- ⭐ **`MotionNoventaENove`** — *o vazio como antagonista.* Todo o catálogo era sobre coisas que
  APARECEM (convergem, encaixam, irradiam, explodem). Nenhuma era sobre **o que não acontece**.
  Arco em 3 tempos: 1 balão sozinho → a câmera recua e revela 100 → **99 apagam e despencam**,
  sobra 1. **Inversão deliberada do kit:** o pico é uma IMPLOSÃO — `useImpact` **sem `Flash`**,
  e um radial escuro em `multiply` que FECHA sobre o quadro. Perda não pisca; perda apaga.
- ⭐ **`MotionCadenciaVolta`** — o **PAR**: mesma matéria (balão verde + escala de tempo), virada
  do avesso. Ali o tempo mata; aqui o tempo é o campo de batalha e o vazio perde. Camada
  persistente de 7,4s na faixa inferior.
- ⭐ **`MotionDesvioAngular`** — bifurcação angular de um **feixe em curso**. `MotionRoteador`
  distribui de um hub parado; `MotionGrafoConhecimento` faz rede crescer; nenhum é vetor em
  movimento que se abre. A retórica: a reta CHEGA ao fim, mas **magra** — a massa está nos ramos.
- ⭐ **`MotionTurnoDaNoite`** — ausência produtiva, com **arco longo de 187s** (entra em 288,8s
  sem total; volta em 475,7s com `revelaTotal`). **Regra da cena: nenhuma figura humana em
  nenhum frame.** Ausência desenhada como "pessoa que sai" é ausência CONTADA; trabalho
  acontecendo sozinho é ausência MOSTRADA.
- ⭐ **`MotionInterpreta`** — substituição de camada por lâmina de raio-X. Lettering PINTA POR
  CIMA ("isto é importante"); revelar por baixo diz "isto sempre esteve aqui e você não via".
  A camada de baixo já está renderizada desde o frame 1 — ela não entra, é **descoberta**.

### ⚠️ A reincidência que custou uma rodada inteira: FILTRO EM LINHA RETA (3 lugares de uma vez)
(filtro SVG em linha fina a torna invisível — use stroke, não filter) já estava na memória e eu caí nela mesmo assim, em três
componentes: o trecho percorrido do `DesvioAngular` (horizontal), os trechos respondidos da
`CadenciaVolta` (horizontal) e o fio da lâmina do `Interpreta` (vertical). Bbox degenerada →
região do filtro colapsa → **o traço não pinta**.

**O que torna essa reincidência perigosa e a regra que fica:** o sintoma imita um problema de
estilo. Na `CadenciaVolta` eu diagnostiquei "opacidade baixa demais", subi de 0,5/5px para
0,92/11px — **e continuou invisível**, porque a causa nunca foi a opacidade. *Elemento que não
aparece e não melhora quando você aumenta contraste: procure o `filter`, não o estilo.*
**Receita:** glow em linha reta se faz com uma **segunda linha larga e translúcida por baixo**
(que tem área de verdade), nunca com `filter`.

### A decisão de NÃO criar (vale tanto quanto as cinco)
"Peça por peça" é a metáfora central do vídeo, dita 3×, e ia virar um `MotionDiagramaFlow`.
A auditoria de frame matou: aos `09:30` **o footage É o canvas** — nós reais, `+2h · Retomar
onde parou`, ramos `respondeu / Sem resposta`. Reproduzir aquilo em vetor é pior que o original.
Ela virou um lettering de **carimbo** ("VOCÊ DESENHA. A IA OBEDECE.") — o que a tela não diz.
**5 cenas morreram nessa auditoria, antes de qualquer render.** A régua de
(auditar os frames do footage antes de desenhar) agora roda ANTES de desenhar o mapa, não só
antes de renderizar.

Artefatos: `project/src/Motion{NoventaENove,CadenciaVolta,DesvioAngular,TurnoDaNoite,Interpreta}.tsx`
· `<lab-do-video>/…` · `<lab-do-video>/…`.

### RODADA 15b — as passagens EXPLICATIVAS, e a lei que faltava na auditoria

O dono do canal cobrou: *"identifique partes do vídeo onde eu explico coisas… há várias dessas partes
onde motions com animações explicativas caberiam e você não pôs."* A lacuna era real — 22
passagens didáticas, só 3 cobertas. Mas a resposta certa **não foi "mais ilustração"**.

19 cenas desenhadas em 6 blocos paralelos, cada uma julgada por **2 lentes adversariais
independentes** (redundância-com-a-tela · repetição-de-arquétipo-e-voz). Resultado:
**5 entram · 14 morrem · 4 componentes novos propostos, 4 mortos.**

#### 🔴 A LEI QUE FALTAVA: *pantomima da fala*
A auditoria de frame só olhava a **TELA**. O espectador recebe **dois canais** — e cena que
encena o que ele está **DIZENDO** é redundante do mesmo jeito, só chega pelo ouvido. Foi o
defeito de **7 das 19**. Casos:
- `MotionHandoff` @728: o rótulo era `NÃO RESOLVEU → ABRE UM CASO`; a fala era *"se não conseguir
  resolver, vai abrir um caso no sistema"*. **72% da cena era transcrição vetorial.**
- `MotionDentroDaMaquina` @865: a física encenava a palavra *"dentro"* no frame exato em que ele
  a pronuncia. Não é carimbo, é pantomima.
- O HUD @107 acendia cada item **em cima da palavra** que o parafraseava — karaokê.

**O teste:** leia só o TEXTO da cena, sem a coreografia. Se ele é a legenda da frase daqueles
segundos, morreu. **O que salva uma passagem explicativa é a camada que a fala não tem:**
memória (lista que persiste), contagem (o 6º de 7), preço (o que custa não ter), tradução
(jargão → reputação). É por isso que os dois únicos vencedores limpos foram `HudLista` —
o ouvido não segura 9 itens, e persistência é exatamente o que a fala serial não dá.
(lição: a cena encena o que a fala diz, não inventa).

#### 🔴 A LEI IRMÃ: auditar a JANELA, não o instante
Construí, registrei e renderizei um `MotionAnatomiaComando` (anotar o comando SSH) depois de
auditar o frame do `at` — **898,24s: terminal vazio**. Aos **910,5s**, ainda dentro da janela da
cena, o terminal escreve `ssh -p <porta> root@<ip>` **completo**, e o painel do provedor de VPS no
mesmo frame já rotula `Acesso SSH · Porta · Usuário · IP`. O overlay cravava o IP 1,5s ANTES do
footage e sumia quando o footage provava sozinho — **correndo contra o footage pela mesma linha
de chegada, e perdendo.** Componente deletado.
**Auditar `at`, `at+durS/2`, `at+durS` e ~3s depois.** (lição: audite a janela inteira da cena, não só o instante de entrada).

#### O que isso ensina sobre "inovar em motion"
O dono do canal pediu inovação; a rodada entregou **zero componentes novos** aqui — e está certa.
Os 5 arquétipos novos deste vídeo nasceram de **beats de tese** (o vazio, a cadência, o desvio,
a noite, o reenquadramento), não de beats **explicativos**. Passagem didática raramente pede
física nova: pede **memória e contagem**, que o catálogo já dá. Física nova é **custo**; o valor
é dizer algo que ninguém mais no frame está dizendo.

**Ferramenta nova:** `scripts/checar_ritmo.py` — sobreposição, fulls coladas
(com o enxame isento por doutrina), teto de 25% de tela cheia por bloco de câmera, e full
cobrindo momento-chave de camada persistente. Tem self-check (`--check`).
**Régua nova:** **um `HudLista` por janela de 60s** — dois painéis iguais no mesmo canto em 23s
é literalmente a repetição de que ele reclamou.

**2 props novas em `HudLista.tsx` (zero arquivos):** `glyph` (✕ para listas de PERDA — um ✓ ao
lado de "PROPOSTA NO VÁCUO" diz o oposto) e `finalAt` (carimbo desacoplado do último item).

---

## RODADA 16 — vídeo de stack de ferramentas de IA (18/08/2026): o vídeo de 40 MINUTOS, e o dia em que as FERRAMENTAS mentiram

Vídeo de **39:49** — o mais longo já editado por esta skill. **65% screencast** (26,0 min de tela
contra 13,8 de câmera). 66 cenas, **17 coreografias novas**. Remotion subido 4.0.486 → **4.0.513**.

### 16.1 · ⛔ A LEI NOVA: **a ferramenta de medição também erra — e ela erra em silêncio**

Esta rodada perdeu tempo com três ferramentas do próprio repo dando resposta errada com cara de
resposta certa. Nenhuma quebrou; todas responderam.

| ferramenta | o que ela dizia | a verdade | como apareceu |
|---|---|---|---|
| `classificar_footage.py` | "0:00-0:54 é CÂMERA" | 8,8-28,7s é **screencast** da plataforma da comunidade | frame extraído |
| `validar_edl.py` | "MotionTresPs: prop INEXISTENTE `p2,p3,v2,v3`" | as props **existem** — o schema as declara **duas por linha** e o regex ancorava em início de linha | ler o schema |
| `validar_edl.py` | *silêncio* sobre `mecanismos` do CicloVivo | eu passei `{label, ang}`; o item é `{label, emoji}`. Ele era **cego** a `z.array(<nome>Schema)` — só via `z.array(z.object({...}))` inline | conferir o schema à mão |

**A regra que fica:** *ferramenta de medição é hipótese, frame é prova.* Antes de confiar num
classificador, **valide-o contra 3 frames** que você mesmo olhou. E validador que dá **alarme
falso** é pior que validador nenhum — o próximo alarme verdadeiro será ignorado.
Os dois furos do `validar_edl.py` foram corrigidos **com self-check** (`--check`), assim como o
`checar_ritmo.py`, que estourava `AttributeError`/`KeyError` ao receber o formato de EDL que este
repo passou a usar (dict com `scenes`, duração em `props.durF`). *Ferramenta que quebra na 1ª
tentativa é ferramenta que ninguém roda de novo.*

**Armadilha de extração descoberta na auditoria de footage:** `ffmpeg -vf fps=1/N` devolve o quadro
do **MEIO** da janela — os timestamps saem adiantados em N/2 segundos. Para mapear footage use
`-ss <t>` com `fps=1`.

### 16.2 · Um COMPONENTE INTEIRO morreu na composição, e o substituto foi um lettering

`MotionPlacarConta` (escada de degraus que sobe e depois salta, para a escada de dinheiro do hook)
foi especificado, construído, iterado pelo engenheiro e **reprovado por mim** na composição sobre o
footage: a 1,3s a escada lê como **widget abstrato**, não como "a conta do mês", e o chip `↑`
isolado à direita vira decoração.

Entrou no lugar um `MotionLettering`: **"A CONTA VOLTA TODO MÊS."** — a camada que a fala não tem
(ele fala da economia; ninguém diz que a cobrança **volta**), e é a recorrência que faz o alívio de
`MotionAssinaturaUnica` funcionar 6s depois.

> **Régua:** física nova só se paga se ela **lê no tempo do beat**. Num beat de 1,3s, metáfora
> geométrica abstrata perde para uma frase. Cena que não comunica é ruído — e ruído no hook custa
> retenção. *Cena com MENOS e legível vence cena completa e ilegível* vale também contra a própria
> ambição do componente.

### 16.3 · A lei da redundância vale contra o SEU PRÓPRIO motion

O print `veo-kling.png` (28:18, os dois motores que ele nomeia) foi capturado, montado em 2-up,
aprovado — e **morto na validação de sobreposição**. A cena `MotionMotorDoisCarros` do callback
(28:16) já rotula o motor como **"VEO 3 · KLING"** e ocupa aquele mesmo intervalo. O print entraria
por cima da minha cena dizendo a mesma coisa.

**A auditoria de redundância tem TRÊS fontes, não duas:** a TELA, a FALA — e **as outras cenas do
seu próprio EDL**. É o detector de sobreposição que pega a terceira.

### 16.4 · `MotionAnatomiaComando` reincidiu — e desta vez não foi construído

A RODADA 15b deletou esse componente porque o footage escrevia o comando sozinho dentro da janela.
Aqui o beat (35:36, `ssh -p 22022 root@IP`) reapareceu no mapa. **Auditei o frame ANTES de mandar
construir** e achei a armadilha em dobro: o terminal digita o comando entre 2139 e 2146s **e** o
painel do provedor de VPS no mesmo frame já rotula `Acesso SSH · IP · Porta · Usuário · Senha`.

> Beat que já matou um componente uma vez **volta** — o mapa não tem memória, a doutrina tem.
> Ao encontrar um beat que já foi descartado num vídeo anterior, auditar o frame ANTES de especificar.

### 16.5 · Arquétipos novos (17) — e o que os organiza

Do ENXAME: `MotionIndiceStack` (índice de 3 gavetas que acumula ao longo de 4 aparições e COLAPSA)
· `MotionGradeFerramentas` (15 nomes em enxame → sucção → uma pergunta) · `MotionContagemTripla`
(livro-caixa: dois contam, o terceiro é o continente e CRAVA) · `MotionVeredito` (palavras entram
uma a uma, um risco NEGA a linha) · `MotionAssinaturaUnica` (pilha → sucção → um bloco).

Do CORPO: `MotionValidade` (um motivo, três modos: `anos`/`vencido`/`racha`) · `MotionMaletinha`
(o par mais longo: vazia aos 7:45, cheia aos 29:43) · `MotionMarcaTroca` (**a tese**: trocar a
marca não muda a saída; trocar o CASO DE USO explode) · `MotionTresPs` (o chip FERRAMENTA fura a
fila e é REPELIDO — o erro do espectador desenhado) · `MotionMotorDoisCarros` + `MotionCorridaVolante`
(**par com geometria compartilhada** em `carros.tsx`) · `MotionHypeVsUso` (o carimbo MORTO cai na
curva do HYPE, não na do uso) · `MotionPromessaPaga` · `MotionSoberania` · `MotionMetaRender`
(o RECIBO da cena que está no ar) · `MotionComunidadeQR`.

**A regra de agrupamento que nasceu aqui:** *par nasce da mesma mão.* O motor e a corrida foram
dados ao MESMO engenheiro justamente para compartilharem a carroceria — e ele extraiu `carros.tsx`
sozinho. Distribuir um par entre dois engenheiros produz duas cenas parecidas, não um par.

### 16.6 · `MotionComunidadeQR` — quando a identidade do DESTINO vence a do canal

Único componente do repertório que pede uma ação **fora** do vídeo. Foi construído na identidade da
LP (`#08090A`, ouro `#D4A857`, Instrument Serif + JetBrains Mono), **não** na paleta kinetic: o
salto YouTube→landing quebra o reconhecimento de marca exatamente no segundo em que a confiança
importa. E a coreografia contraria o kit de propósito — **sem pico**: a cena fica 20s+ no ar, e
20s de pulso vira ruído. A vida residual é uma **varredura de leitura** a cada 6s.

**Dois defeitos pegos por composição sobre o footage, não no render isolado:**
1. o eyebrow (`nowrap`) **vazou 120px para fora do cartão** — rótulo fora da moldura denuncia
   motion mal medido; entrou `overflow:hidden` + teto de 20 caracteres;
2. o cartão em pé (740px de altura) **cobria o título da própria LP** quando ela entra na tela aos
   30:35. Nasceu o layout `horizontal`: a única faixa livre nos DOIS momentos de comunidade é a
   inferior (y~780-1060, até o PIP).

### 16.7 · `paddingTop: 104` não é universal — MEÇA a moldura

A doutrina dizia "104 é o piso" para overlay em screencast de navegador. Neste footage a moldura do
Chrome come **172px** (abas 65-105 · URL 108-142 · favoritos 143-170) e a 104 o lettering caía sobre
a barra de endereço. `MotionLettering` ganhou `padTop` **opcional** (default 104, nada muda no que
já foi renderizado). **Meça a moldura do footage do dia; não herde o número.**

### 16.8 · ⭐ A CONFERÊNCIA DO MASTER pagou 6 bloqueios, 1 bug de componente e 1 defeito SISTÊMICO

Três revisores independentes, 50 frames do master (1 por cena, do MEIO da janela). Nada disto
existia no render isolado — todos nascem quando as duas camadas se encontram.

**O defeito SISTÊMICO, e a lição que ele carrega:**
> Toda cena `full` terminava com **2-3 frames de PRETO ABSOLUTO** e voltava em corte duro — uma
> piscada (lum 0 → 115; num caso 0 → 222). A causa: cena `full` é **h264 SEM alpha**, e o fade de
> saída (`opacity → 0`) é gravado como PRETO no clipe. Em `partial` (ProRes 4444) o mesmo fade é
> alpha e some limpo — por isso o defeito era invisível em 3/4 do EDL.
>
> **A correção é no PIPELINE, não nas 16 cenas:** `assemble_segments` passou a encerrar a janela
> de `enable` **0,10s antes** do fim do clipe. Um lugar, 16 cenas curadas de uma vez.
>
> **A regra geral:** defeito que aparece em TODAS as cenas de uma CLASSE não é defeito de cena —
> é defeito de pipeline ou de kit. Procure a correção onde ela é única.

**Os 6 bloqueios, todos da mesma família — overlay em cima do que a tela já mostra:**
| cena | o defeito | causa raiz |
|---|---|---|
| `MotionValidade` carimbo | apagava o miolo do TÍTULO que ele carimba, 2,5s de 3,2s | `top: CARD_H*0.62` — em card sem linhas CARD_H=122, e o cabeçalho vai até 100 |
| `MotionTresPs` | a letra manuscrita ATRAVESSAVA o card | fundo a **82%** (`D0`) sobre Excalidraw branco |
| `HudLista` | abas e favoritos do Chrome liam POR CIMA dos itens (1,08:1) | painel a **84%** + `top: 62` na faixa de abas |
| `MotionSoberania` | o Notion lia ATRAVÉS da caixa verde | `Scrim` RADIAL cobre o centro; a página é o quadro inteiro |
| `MotionPromessaPaga` | o carimbo cobria o preço riscado; a hachura lia como artefato | máscara `repeating-linear-gradient` sobre card BRANCO |
| `MotionComunidadeQR` + print | 3 focos, e a borda do banner DECAPITAVA a palavra digitada | camada persistente de 21s viva quando outro overlay entra |

> **Duas réguas novas:** (1) **overlay sobre screencast CLARO exige fundo ≥95%** — 82-84% parece
> impecável contra `KIN.bg` e vira sopa sobre branco; (2) **camada persistente tem que MORRER antes
> do próximo overlay entrar** — dois overlays na mesma coluna é sempre um a mais.

**O bug de componente:** `MotionOQueSobra` **ignorava a prop `cor`** — as caixas mortas usavam um
cinza `rgba(206,203,192)` hardcoded. Passar `cor: vermelho` não fazia nada, e a metáfora "4 MORREM,
1 sobra" virava "4 caixas vazias + 1 verde". *Prop que existe no schema e não chega ao desenho é
pior que prop ausente: o validador aprova e o EDL mente.*

**O que os revisores DESCARTARAM antes de reportar (e por que isso importa):** 8 falsos positivos,
todos de tira — meio de fade-in, meio de count-up, meio de typewriter, meio de sucção. A tira pega
o frame do MEIO da janela, e no meio a animação está VOANDO. **Antes de acusar um defeito numa tira,
extraia ±1s em resolução cheia.** Um revisor que reporta animação como defeito faz o diretor
"consertar" o que estava certo.

---

## RODADA 17 — vídeo de agentes de IA no WhatsApp (21-22/08/2026): o vídeo em que a ARITMÉTICA MENTIU

Vídeo de **17:41**, o mais equilibrado já editado aqui: **50% câmera / 50% screencast** (os
anteriores foram 64-65% tela). **74 cenas** no vídeo + **3 num insert** que o dono entregou no
meio da edição. **7 coreografias novas.** Remotion 4.0.514 → **4.0.515**.

### 17.1 · ⛔ A LEI NOVA: **duração, contagem de frames e nível de áudio NÃO tocam o pixel**

O master saiu com a duração certa (1091,391 s), a contagem de frames certa (32.741 contra 32.740
esperados) e o áudio no nível certo (−0,6 dB) — **e não continha o insert**. Os 30,3 s eram o
**último frame congelado** da parte anterior.

**A causa:** `-f concat` é o **DEMUXER**. Ele não re-encoda: emenda pacotes, e exige codec, perfil,
nível, `pix_fmt` e parâmetros de áudio **idênticos**. As partes saíam do script (libx264 crf18
yuv420p + aac 192k mono); o insert vinha do Screen Studio com outro perfil. **O demuxer não
reclama — produz lixo com metadados corretos.**

**E o teste de ponta a ponta tinha "passado"**: eu havia splicado um montado falso de 200 s e
conferido os mesmos três números. Os três continuam certos quando tudo está errado.

> **A régua que fica:** *para provar que um trecho ENTROU, compare IMAGEM com IMAGEM.* O
> `montar_master.py` ganhou `conferir_conteudo()`: amostra 3 frames dentro da janela do insert e
> compara por **SSIM** com o frame correspondente. `≥ 0,90` ⇒ entrou; abaixo disso ele **recusa a
> entrega** com exit 1. A aritmética continua sendo checada; deixou de ser suficiente.

### 17.2 · ⭐ DUAS CORREÇÕES DE PIPELINE que valem para TODO vídeo futuro

**(a) `dur()` lia o CONTAINER, não o stream de vídeo.** `format=duration` vem **1,3 a 1,9 frames
mais longo** que `stream=duration` — medido nas 17 cenas `full` (ex.: format 3,562667 × stream
3,500000). Como o `assemble_segments` encerra a janela de `enable` **0,10 s (3 frames)** antes do
fim para matar o pisca-preto, esse erro **comia a guarda inteira**: o corte de 3 frames virava
~1,1 frame real. Trocar por `stream=duration` devolve ~2 frames de guarda a **todas** as cenas
cheias, em todo vídeo.

**(b) Os `_part_NNN.mp4` eram apagados no fim de cada montagem.** Medido: `assemble_segments`
reconstrói os 149 segmentos e leva **~49 minutos**. Depois da conferência, 11 de 74 cenas mudaram
— e as 138 partes intactas foram re-encodadas do zero porque tinham sido apagadas. **Guardá-las
permite remontagem incremental**: re-encodar só as regiões com cena alterada e re-concatenar o
resto com `-c copy`. Minutos em vez de uma hora.

### 17.3 · O único componente do catálogo que PISCAVA — e o método que o achou

Varredura de `signalstats` nos **31.830 frames** do master: exatamente **3 frames com luminância
ZERO**, todos do `MotionEntrega3D`. Causa: era o único que punha `opacity` no `AbsoluteFill`
**que pinta o fundo**. Em render `full` (h264, sem alfa) `opacity: 0` **não é transparente — é
preto puro**. Todo o resto do catálogo mantém o fundo pintado e esvai só o miolo, e por isso as
outras 16 cenas cheias esvaem para `KIN.bg` (Y≈13).

> **A ferramenta:** `ffmpeg -vf "scale=32:18,signalstats,metadata=print:key=lavfi.signalstats.YMAX"`
> sobre o master inteiro. Custa 2 minutos e é a única coisa que acha um piscão de 66 ms.

### 17.4 · ⭐ A CENA-MÃE com CINCO estados, e o teste que a aprova

`MotionFreio` — *a IA para antes de errar*, o mecanismo que a fala repete cinco vezes sem nunca
nomear, e que é a narrativa-mãe do canal (*não vendemos IA, vendemos governança*). Cinco estados
sobre a MESMA forma: pista `MENSAGEM → SEU CLIENTE`, peça ciano correndo, e **uma barra vermelha
que desce e trava**. `pergunta` · `delega` · `censura` · `escolhe` · `entrega`.

> **O teste que aprova um objeto recorrente:** renderize os N estados, extraia o still do impacto
> de cada, monte-os lado a lado e **meça a posição do elemento-assinatura**. Aqui a barra caiu em
> **57 · 58 · 57 · 59 · 56 %** da largura. *Se cada aparição tem a sua barra bonita, o objeto não
> existe* — e o valor inteiro da cena-mãe está no reconhecimento, não na beleza de cada uma.

**Três dos cinco estados caem no PLANALTO** (150 s medidos com ZERO gancho, entre 6:30 e 9:00,
onde a curva do canal perde o espectador). A recorrência **é** a solução do planalto: quando o
quinto freio acende, o espectador reconhece em vez de decodificar.

### 17.5 · ⚠️ A FAMÍLIA DE TRILHOS — o defeito que nenhum designer podia ver

Cinco designers desenharam cinco blocos em paralelo. Cada um passou no teste de pantomima e no da
tela **na própria janela**. Só o crítico, lendo os cinco mapas juntos, viu: **dez aparições de
"trilho vertical no canto com lista e contador", em QUATRO componentes, três larguras e dois
lados.** Nenhuma violava a lei do "um por janela de 60 s" — e o espectador lia *"mais um painel"*
dez vezes em vez de *"aquele instrumento de novo, em outro modo"*.

> **É decisão de KIT, não de mapa.** A correção é uma geometria só, exportada de um módulo
> compartilhado. E a lição de orquestração: **ao dividir o trabalho por janelas de tempo, alguém
> tem que ler o conjunto** — a repetição de gramática visual só existe no agregado.

### 17.6 · PAR é a única coisa que NÃO respeita fronteira de janela

Apliquei *"par nasce da mesma mão"* ao brief dos ENGENHEIROS e esqueci de aplicá-lo ao dos
DESIGNERS — e dividi o mapa por BLOCO, que é o eixo que corta ao meio um par separado por 14
minutos. Resultado: os dois lados do `MotionDoisRelogios` foram escritos por designers diferentes
com **schemas incompatíveis**, e o lado que paga a dívida ficou **sem a prop que deixa o arco
aberto**.

> **Regra:** antes de dividir por janela, **liste os PARES de longa distância e nomeie UM dono
> para cada**, fora da divisão por bloco.

**E a solução do engenheiro foi melhor que a minha ficha:** eu pedi uma `fracaoA` (um número
escolhido a dedo para deixar o arco aberto). Ele fez o anel inteiro valer `valorA + valorB` — o
arco de A é a fatia de A, e **o vazio É a fatia de B**. A abertura virou **aritmética das props**,
não alegação.

### 17.7 · A CONFERÊNCIA DO MASTER pagou 9 bloqueios — e derrubou 7 acusações

Três revisores independentes + um sintetizador que **re-extraiu cada frame acusado**. Resultado:
**9 defeitos reais** (texto impresso duas vezes, rosto apagado por 4 s, 3 frames pretos, carimbo
decapitando o preço no beat de patrocínio, CTA cortado em `na` por 20 s, cena `full` dentro de um
veto declarado, um `O DE CIMA` que contradizia a página, selo truncando o falante) e **7 derrubados**.

**Os derrubados importam tanto quanto:**
- *"a cena cai sobre o rosto, −79% de luminância"* — os −79% foram medidos **na parede**, não na face.
- *"o pisca-preto voltou em C50"* — era fade monotônico de 9 frames, Y=12,3. Preto absoluto só em C53.
- *"baixe a escala de 0,78 para 0,62"* — **inerte**: existe um piso `PISO/(menor_rótulo × cap)` que
  devolve 0,691 **silenciosamente**. A correção não faria nada e ninguém saberia.

> **A disciplina que separa revisor de ruído:** a tira pega o frame do MEIO da janela, e no meio a
> animação está VOANDO. **Antes de acusar, extraia ±1 s em resolução CHEIA.** E **nunca meça corpo
> de texto em tira reduzida** — nesta rodada isso produziu tanto um falso positivo do revisor
> quanto um veredito errado do diretor.

### 17.8 · Como MEDIR corpo de texto (a ferramenta que substitui o olho)

Recorte em resolução CHEIA → perfil de luminância por linha → contar as linhas acima do limiar.
Dez linhas de Python, zero opinião. Foi assim que se descobriu que os rótulos secundários liam
**22-23 px** enquanto os principais liam 41 — *o piso é o MENOR rótulo, e o auditor mediu o maior*.

⚠️ **E a régua vale DEPOIS da escala de overlay**, não no render isolado: 22 px em escala 1 viram
~14 px na composição.

### 17.9 · A RÉGUA DE ENQUADRAMENTO (o alvo, não só o piso)

Três engenheiros independentes fizeram tudo pequeno demais. **A causa não foi descuido: foi o
brief.** Eu passei o piso de 28 px e mais nada — e quando a única régua é um piso, todo mundo
constrói perto do piso.

| modo | conteúdo ocupa | rótulo PRINCIPAL | secundário | menor rótulo |
|---|---|---|---|---|
| `full` | **≥ 70% da altura útil** | **64-96 px** | 36-48 px | **≥ 28 px** |
| `partial` | a mancha que couber na zona morta | **40-56 px** | 32-40 px | **≥ 28 px** |

**Cena `full` com 40% do quadro em preto vazio está reprovada por enquadramento**, mesmo que cada
rótulo passe no piso. E: *quem cede é o LAYOUT, nunca o corpo.*

### 17.10 · "A cena não termina em nada" — medida no lugar certo

Escrevi a lei como *"aos 95% da duração o argumento ainda tem que estar no quadro"* e quase
reprovei uma cena corrigida por causa dela: **95% de uma cena de 2,4 s está dentro do fade de
saída**. O último frame de qualquer cena com fade é preto **por construção**.

> **Correção:** o argumento tem que estar no quadro **até o fade COMEÇAR**. Amostre 4 pontos entre
> 50% e 90% e veja se o estado **SEGURA**. A diferença que a lei mira é entre *fade de 0,2 s* e
> *palco vazio por 0,6 s*.

### 17.11 · Segurança: o que a auditoria de footage listou, e o que ela NÃO viu

A auditoria listou 4 janelas com o IP da VPS. A varredura adversarial no arquivo **renderizado**
achou **236 ocorrências em 86 famílias** — incluindo o `ssh -p 22022 root@<IP>` **no título da aba
do navegador durante ~4min38 do tutorial**, e dois dados que nenhum documento tinha: o **IP de
origem do próprio apresentador** (na linha `Last login`) e o **hostname = ID do produto** no painel
do provedor.

> **O critério de pronto não é "o detector achou tudo" — é "o master novo não devolve nenhum dos
> segredos ao OCR".** O detector desta rodada leu `16403013` onde estava `15403013` e rejeitou a
> ocorrência; só a varredura da SAÍDA pegou.

### 17.12 · Ordem de montagem quando há INSERT que alonga

```
1. mascarar o footage cru            -> footage-limpo.mp4   (duração intacta)
2. montar TODOS os overlays          -> montado.mp4         (mesma duração)
3. montar os overlays DO INSERT      -> montado-insert.mp4  (o insert é mp4 autônomo)
4. splicar o insert JÁ MONTADO       -> master.mp4
5. acelerar 1,2× (dois passes)       -> master-1.2x.mp4
```

Splicando por último, tudo depois do corte desloca **junto com o footage** e o sync se preserva
sozinho. E o insert recebe overlays próprios **antes** de entrar — meio minuto sem motion no
minuto 2 é onde a curva sangra.

⚠️ **O `at` de toda cena depois do corte desloca no master** (+30,333 s aqui). A conferência do
master tem que rodar sobre o **montado**, não sobre o master — senão 60 das 74 cenas extraem o
frame errado.

---

## RODADA 18 — vídeo de sistema de vendas para clínica (2026-08-30): 57 cenas, 45 comps novos

Vídeo de 21:03, 1920×1080/30fps, já cortado pelo dono (**1 único silêncio > 1,2s** em 21
minutos — a transcrição word-level é o suficiente para cravar as âncoras). 7 especialistas
mapearam em paralelo, 1 auditor mediu o footage, 10 construtores executaram.

**45 coreografias novas** — recorde (o anterior era 39). Cobertura 22,6%.

### As leis novas (todas medidas, nenhuma opinada)

1. 🔴 **h264 DESCARTA o alfa.** Conferir uma `partial` em `.mp4` mente sobre opacidade: um
   `<g opacity={0.08}>` grava o pixel na cor CHEIA (97 no mp4 × alfa 38/255 no PNG). A
   instrução antiga do briefing ("renderize em h264 só para conferir") aprovava cenas que
   somem no master. **Protocolo único válido:** ProRes 4444 → frame RGBA → compor sobre o
   frame REAL do footage. Um construtor achou 4 de 6 defeitos só depois de trocar o método.
2. 🔴 **O corte de 3 frames do montador vale só para `full`.** Ele existe contra o
   pisca-preto do h264 sem alfa; aplicado a `partial` (ProRes COM alfa) ele **amputava o fade**
   — o último frame exibido ficava a 40-60% e o desenho sumia de estalo, em 42 cenas.
   Guarda contra defeito de formato tem que ser condicionada ao formato.
3. **ProRes 4444 → qtrle devolve 60% do disco**, lossless, alpha idêntico, mesmo container.
   O `build_video.py` agora converte sozinho depois de cada `partial`.
4. **O contrato de geometria em CÓDIGO paga duas vezes.** Um bug no `CASCA_BASE` do
   `chassiEnxame.tsx` (sweep 0 num canto) abria um entalhe em TODAS as cenas que importam o
   chassi — **uma correção na fonte consertou seis cenas**. Se cada uma redesenhasse, seriam
   seis bugs para achar. Módulos desta rodada: `chassiEnxame` · `painelCrm` · `kitAgenda`
   (CONTRATO 8) · `bancoDeDados` · `scrimBox` · `kitB3`.
5. **Interpolação tem que ATERRISSAR no `impactFrame`, não começar nele.** Três construtores
   independentes cometeram o mesmo erro: no frame do flash o elemento ainda estava no estado
   inicial. Use `[impact - n, impact]`.
6. **`scrimOp *= fade`.** Quatro cenas terminavam com o desenho apagado e o scrim ainda no
   ar — nódoa escura sobre o footage.
7. **Scrim radial acopla os eixos.** Num desenho alto e estreito na margem, o raio que cobre
   a base joga 0,80 de opacidade onde começa o texto da tela. Nasceu o `scrimBox` (separável
   por eixo). E o scrim com a **forma da tinta** (silhueta borrada do próprio desenho) resolve
   o que o radial não resolve: cobre desenho largo-e-alto sem franja no rosto.
8. ⚠️ **`npx remotion render ... | tail -5` devolve exit 0 mesmo falhando** (o código é o do
   `tail`). Três renders "bem-sucedidos" não tinham gerado arquivo.
9. ⚠️ **`-ss` ANTES do `-i` mente em codec all-intra sem índice.** Num `.mov` qtrle ele devolve
   sempre o frame 0 — e o frame 0 de uma cena é quase vazio por construção, então eu quase
   reprovei uma cena boa por "não aparecer". Num master com GOP longo, desloca a conferência
   em ~1 s. O seek correto é em **duas etapas**: `-ss <t-2> -i <v> -ss 2 -frames:v 1`.
10. **A conferência se JULGA, não se obedece.** Dos 12 achados ALTA, um foi rejeitado (cena
   escura por design lida como "apagada" por `p99=117`) e dois vinham do critério invertido
   — o conferente tratou **ausência de texto como defeito**, quando 42 das 57 cenas não têm
   texto de propósito. Mas um desses dois estava certo por outro motivo: duas raias anônimas
   (IA × manual) não deixam o espectador saber qual é qual, e aí rótulo de peça é a regra,
   não a exceção.

### Ferramentas novas (todas com self-check ou controle positivo)
| script | o que só ele pega |
|---|---|
| `registrar_comp.py` | registro atômico no `Root.tsx` com `flock` — **provado com 8 gravações concorrentes, 0 perdas**; e agora RECUSA a chamada com os nomes colados num argumento só, que corrompeu o bundle inteiro |
| `checar_cache_stale.py` | render cujo `.tsx` **ou um módulo que ele importa** mudou depois do render (o cache é por props, não por código) |
| `checar_pretos.py` | borda preta em cena `full`, medida por luminância, com o **meio como controle** (não acusa cena escura de propósito) |
| `checar_zonas.py` (por vídeo) | zona da cena × os instantes MEDIDOS de invasão de mão e os whip-blurs |
| `consolidar.py` (por vídeo) | o que só o AGREGADO mostra — a fronteira entre dois blocos é onde nenhum especialista está olhando |
| `checar_texto_vazado.py` | **palavra que chega à tela pelo `defaultProps` sem passar pelo EDL.** O Remotion faz MERGE, não substituição: uma cena escreveu "DOCKER" numa janela em que ele falava de tomada e internet (ele só diz a palavra 2 s DEPOIS do fim da cena). O mapa vetava por escrito e o veto não chegou ao EDL. Nenhum outro validador via: a prop existe, o tipo está certo, o render funciona. Cruza cada texto default com a transcrição INTEIRA |
| `conferir_master.py` (reescrito) | **3 frames por cena** (35/60/85% da janela) em **resolução plena**. Um frame no meio não basta para cena que se CONSTRÓI: dois "defeitos" desta rodada morreram na reextração — uma tecla que fazia Δ27 no meio fazia **Δ211** um segundo depois. E 480px não permitem julgar traço fino nem corpo de texto |

### O que a auditoria de footage derrubou
- **Não existe "zona livre à direita"**: a mão dele atravessa até a borda do quadro (x=1920) em
  9 momentos medidos. A única casa 100% garantida em câmera é `x 0-940 · y 0-170`. Mas a
  direita **funciona por JANELA** — cruzar a janela da cena com os instantes de invasão deu
  2 colisões reais em vez de 20 cenas condenadas.
- **O PIP do rosto é âncora fixa**, não segue o zoom do Screen Studio: dois tamanhos, mesmo
  canto. Proibido `x 1480-1890 · y 630-1050`.
- **O Excalidraw é dono de 187s (14,8% do vídeo)** em 12 intervalos. As três metáforas mais
  óbvias do vídeo já estão desenhadas à mão, em movimento, pelo footage.
- **"Pixels parados" ≠ "tela vazia".** O especialista de densidade recusou 19 dos 20 buracos:
  nesses trechos a tela é um DOCUMENTO, e documento é o footage mais denso que existe. Os três
  exemplos que o briefing deu como alvo estavam todos mortos por redundância medida.

---

## RODADA 19 — vídeo de lançamento de modelo novo (2026-09-06/07): o ciclo CANCELADO, e a lei do PRAZO

Vídeo de 18:45 (1916×1080, já cortado) + parte 2 de 11:55 gravada no dia seguinte. Prazo: no ar às
17:30 (depois 18:45). **Resultado: v0 com 23 cenas subida às 16:23 pelo dono; a v1 de 66 cenas
nunca fechou; às 18:10 ele cancelou tudo** — *"não compensa gastar mais token se não vai dar
tempo, temos que postar o vídeo."* Foi o maior ciclo da editora (80 cenas mapeadas, 77 comps
novos, 14 módulos de geometria, ~50 M tokens) e o único que não chegou ao ar.

### 19.1 · ⛔ A LEI NOVA: **o prazo desenha o pipeline, não o contrário**
O método das RODADAS 17-18 (2 mapeadores + juiz + verificador POR CENA + construtor + verificador
por cena construída + conferência do master) é o melhor que já tivemos — e leva 24 h de parede.
O canal de referência posta **3 vídeos por semana**. Um pipeline que não cabe em ~6 h de parede com uma
intervenção dele é pipeline errado, por melhor que seja o resultado.

O desenho que cabe (com hora de corte por fase, tirada do prazo `T`):
| fase | corte | o que muda |
|---|---|---|
| contexto (auditoria + análise + prints + repertório) | T−6h | igual, em paralelo, ≤ 1 h |
| mapa | T−5h | **1 mapeador por unidade** com as duas lentes (desenhe a coisa + o footage ganha); juiz só em conflito; **verificador adversarial só nas ★★** (≤ 15); as de apoio passam pelos scripts |
| construção | T−2h30 | **onda única por prioridade** (enxame → CTA → ★★ do corpo → apoio), ≤ 6 construtores simultâneos (cada um abre um Chrome), render das cenas prontas **enquanto** os outros constroem |
| render + montagem | T−1h | 2-3 workers com watchdog de progresso e timeout por cena |
| conferência | T−30min | só ALTA (preto, boca, PIP, PII, sync em 5 pontos); MÉDIA vai para a memória |
| upload | T−20min | privado, metadados, capa, legenda; o dono agenda |
O que não passou no corte **sai do EDL** (o `gerar_edl.py` já derruba cena sem props/comp) — nunca
atrasa a montagem. E a **v0 sai em T−3h** com blocos INTEIROS (enxame + CTA + 1 bloco ★★), como
produto viável: foi a v0 que salvou o vídeo de hoje.

### 19.2 · O que quebrou o prazo (medido)
1. **Limite de sessão da API** 4× (01:50 · 12:00 · 17:20 · 20:10). 250+ agentes/dia estouram o
   teto; cada queda custa 20-40 min e relançamento do cache.
2. **CPU saturada (load 63 / 11 cores)**: 9 construtores renderizando provas + mapeamento da
   parte 2 + blur + 3 workers de render, tudo em cima do render que tinha prazo. Um worker travou
   1h25 na primeira cena e eu só vi porque o dono perguntou onde estava o vídeo.
3. **Root.tsx quebrado por UM construtor** (nome de export errado) derrubou o bundle de todos os
   renders às 18:01. `registrar_comp.py` agora recusa export inexistente (testado).
4. **Blur de PII re-rodado 3×** (1 h cada, filtro com 70 `split`) e produzindo **4 frames pretos**
   nas emendas — só o `blackdetect` na conferência viu.

### 19.3 · O que a conferência do MASTER pegou que 23 construtores "assinaram"
Todas as cenas tinham frames de prova. Ainda assim, 13 ALTA — o padrão é **o defeito nasce na
emenda com o footage e no tempo**, não na cena isolada: full abrindo em preto (frame 0, lei 6
reincidente) · laje-scrim com **3% de tinta** (o scrim é o objeto) · painel que sobrevive ao
desenho (`scrimOp *= fade` reincidente) · partial que termina de estalo · scrim com aresta dura
sobre a estante (recupera 58% em 40 px) · tarja 100% preta lendo como falha de render · cena que
"continua" outra que não foi montada (lê como aleatória) · densidade bipolar (60% num bloco, 4% no
resto — pior que zero). Os 7 gates que entram no protocolo do construtor estão em
(a conferência do master pega o que o construtor não vê).

### 19.4 · O que ficou de valor (reutilizar, não refazer)
- **14 módulos de geometria** em `project/src/`: `chassiSoVendas` (o SO de vendas: 6 baias, 7
  estados, 5 poses, respiro 0,6 Hz) · `avatarHumanoXIa` (avatar fosco × nó ciano, 7 estados) ·
  `agendaJanela` · `terminalCodex` (o núcleo poliédrico do GPT-6, 96 px) · `balaoComentario` ·
  `casoTicket` · `fioDoAssunto` · `blocoDeNotas` · `trilhoDoPrompt` · `dominioPlaca` ·
  `linhaDoTempoDesteVideo` · `planoTravado` · extensões de `lajeVps` e `portaDaVps`. Cada um com
  `Prova*` registrada. Todo vídeo da mesma série daqui em diante importa daqui.
- **~65 comps assinados** com frames em `renders/<slug>/_frames/<id>/` e 69 props.
- Mapas verificados: `<lab-do-video>/mapa/` (80 cenas) e o mapa da parte 2
  (até o juiz, 4 unidades).
- Ferramentas novas por vídeo: `borrar.py` (blur de PII por caixas, com `--check`),
  `dividir_edl.py` (render paralelo em N workers), `footage_txt.py`, `MotionTarja`; e no
  `bin/yt`: `upload`, `set-thumb`, `schedule`, `set-privacy`, e `set-snippet` **preservando o
  título** (o título é do dono — (título de vídeo agendado não se mexe)).

### 19.5 · Duas leis de coordenação que viraram memória
- **Vigiar PROGRESSO, não o fim** ((vigie o progresso, não só o fim)): watchdog que mede
  algo que tem que crescer a cada 5 min e acusa 15 min parados; nunca `pgrep -f` com o padrão na
  própria linha; marcador de sucesso só depois de checar o resultado.
- **Pausar uma frente para salvar outra é decisão do dono do canal**, não minha — ele quis todas as
  possibilidades rodando; o que eu devo é o número (load, ETA), não a decisão.

## RODADA 20 — vídeo de CRM open source na VPS (2026-09-10/11): 96 cenas em 34 h, e a lei do BLUR

**O vídeo:** 16:17, gravado 09/09, publicação 11/09 17:30 — 34 h de janela. Entregue: 88 cenas (96 mapeadas,
8 cortadas na conferência), 48,8 % de cobertura, 12 full / 76 partial, enxame 6 em 0–13 s e 11 em 0–30 s,
60 comps novos + 4 módulos de contrato (corpo do produto, caixaCRM, eixoDaOrigem, radarDeRisco). ≤ 60 agentes
por fase; Fase D (conferência do master) com 4 conferentes por trecho + sintetizador.

**As leis que esta rodada cravou:**

1. **BLUR DE PII NÃO ENTRA POR PADRÃO.** Auditor + varredor de transições produziram 77 caixas / 217 s
   borrados; o dono do canal: *"99 % das vezes em locais que não precisam, e tampam infos que deveriam aparecer"*.
   O vídeo é TUTORIAL — a tela é o conteúdo. O master aponta para o footage ORIGINAL; a auditoria de PII
   vira **lista de segredos reais com timestamp** (chave, senha, token, IP+porta+usuário) no relatório, para
   ele rotacionar ou pedir tarja pontual. Trocar o `footage` do EDL e refazer só o `assemble` custa 5 min —
   cena nenhuma depende do footage. (lição: blur de PII não entra por padrão).
2. **O harness aborta agente que PENSA > 3 min** ("Request interrupted", 180 s sem stream) e o reinicia do
   zero. Papéis longos em `effort: 'high'`, REGRA DO HARNESS no prompt (passos curtos, parciais no disco),
   fecho gigante dividido em 2 passos, e cláusula "se o .tsx já existe, continue". A própria sessão do
   Maestro congelou 2× (≈ 11 h e 4,5 h): tudo por script no disco (`_integrar.sh`, `_prerender.sh`,
   `montar.sh`), workflows resumíveis, STATUS.md a cada marco. (lição: agente que pensa por minutos sem escrever é abortado pelo executor).
3. **Comp REUSADO tem linha do tempo fixa.** `F_PAREDES`/`F_SAIDA` do vídeo de origem quebram com o `durF`
   novo ("inputRange must be strictly monotonically increasing") e `validar_edl` não vê. Usar a duração
   nativa ou é BASE, não reuso. `build_video.py render` agora continua após falha (antes, 1 falha matava o
   worker e 21 cenas sumiam em silêncio). (lição: comp reusado tem linha do tempo fixa).
4. **A conferência do master paga.** 23 correções executáveis em 4 h de agentes: cena `partial` que pinta
   `<AbsoluteFill background>` sem condicional e vira full opaco de 13,6 s (u6-08); chips cortados pelo
   quadro (`zw` menor que os rótulos); keycaps fora do `anchor` cobrindo o H2 da tela; scrim fixo sobre as
   opções que ele lê em voz alta; comp que renderiza VAZIO (painel + 1 pastilha, YMAX da diferença = 18 em
   6,5 s); scrim 0,88 sobre página branca (núcleo Y=43 × página Y=255); painel com < 8 % de tinta. Método
   que funcionou: **re-extrair o frame acusado em resolução plena, medir COM CONTROLE fora da zona, YMAX da
   diferença entre dois instantes para "a cena trava"**. E a derrubada que ensina: QR parado com laje preta
   é REQUISITO de leitura, não defeito — encolher pioraria.
5. **Máquina disputada desenha o render.** Load 176 / swap 12,6 GB (vitest de outra sessão): 3 workers
   com 5 abas cada = 13 s de CPU em 26 min. 1 worker sequencial rende mais que 3 famintos. Antes de lançar:
   `uptime` + `vm.swapusage`; `REMOTION_CONCURRENCY` baixa quando há outro processo pesado do dono.
6. **Zona medida não tem folga para "aumentar a escala".** O passe de escala no enxame foi descartado: E2
   (x100–440) e D2 são o máximo; CrmNaBancada só cresceria 11 % a 52 px do rosto. Cena pequena no canto se
   resolve no DESENHO (menos peças, traço mais grosso), não na zona.
