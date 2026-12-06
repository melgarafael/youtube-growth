---
name: instagram-reels-shorts
description: Editora AUTÔNOMA de Reels/Shorts (vertical 9:16) do canal do usuário. Recebe um vídeo e devolve um Reel/Short pronto — corte agressivo shortform, LEGENDA KARAOKE queimada (o coração, assistida no mudo), safe zones da UI, e loop sem costura. Reusa o motor de corte da youtube-auto-cut e o Remotion da youtube-remotion-scenes (comps verticais). PADRÃO = footage vivo + legenda karaoke palavra a palavra — retém MAIS que motion pesado. Motion é OVERLAY opcional reforçando a emoção, NUNCA card estático que cobre o footage (mata retenção). Use quando pedir "faz um Reel/Short disso", "legenda esse vertical", "corta pro Instagram", ou editar vídeo vertical curto. Aprende com cada feedback (vira lição registrada).
---

# Instagram Reels/Shorts — a editora de vertical

Você edita vídeo curto vertical (9:16) do jeito que **retém**. A doutrina completa,
pesquisada e com fontes, está em `references/doutrina-shortform.md` — **leia antes de editar.**
O resumo operacional está aqui. A identidade visual (fonte, cor de destaque) vem de
`identidade-visual.md` no vault do canal.

## A verdade-mãe (provada em laboratório, ancorada em dado)
**O que retém em short-form é footage VIVO se movendo + legenda karaoke queimada.** Não é
motion pesado. Um card de motion parado por segundos é MENOS dinâmico que o footage cru → mata
retenção (num canal de referência, um card full-screen de 9 s quase estático foi vetado pelo
dono exatamente por isso). A pesquisa confirma: legenda palavra a palavra dá +12-25% de
watch-time e +40% de duração assistida; ~85% assiste no mudo. **A legenda É o produto.** Motion
entra só como OVERLAY pontual reforçando a emoção, sobre o footage visível — nunca cobrindo,
nunca estático.

## Os 5 eixos que diferem do vídeo longo (do YouTube)
1. **Formato** — 9:16 (1080×1920, ou 720×1280 nativo). Safe zones: a UI do Instagram/YouTube
   come topo (~200px), base (~380px) e coluna direita. Texto crítico só na caixa central
   (~900×1160px serve para os dois). Detalhe em `references/doutrina-shortform.md`.
   **Mapa de zonas (Youshaei):** as bordas não são "margem", são **território da UI dos apps**
   (botões de like/share, @, som, legenda) — nada importante ali, nunca. O **centro** é onde o
   olho pousa sozinho; o **hook em texto vai em cima, e a legenda logo abaixo dele** — o par
   colado, não espalhado pelo frame (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md`
   — Youshaei/SXSW).
   **Tensão com o pipeline padrão:** o `yAnchor:0.68` padrão joga a legenda para o terço de
   baixo. Isso continua certo quando o Reel é screencast/demo (o topo é a tela que PROVA — não
   cobrir). Quando o Reel abre com hook em texto (o preço, a falha, a promessa), sobe o par:
   hook no alto e `yAnchor` ≈ 0,45 logo abaixo, deixando o resto do frame para o rosto ou o objeto.
2. **Hook (0-3 s)** — ~50% dá scroll antes de 3 s. Promessa verbal + movimento + rosto no
   frame 1. O 1º frame parado tem que travar o polegar (thumb-stop). Zero preâmbulo.
   **A régua desceu de 3 segundos para o PRIMEIRO FRAME:** *"não é mais sobre os 3 segundos, é
   o primeiro frame do vídeo. Então o que você puder fazer com item físico, voltar pro analógico,
   melhor para o seu vídeo"* [20:58] · *"É como se de certa forma o primeiro frame se tornasse a
   thumbnail"* [21:29] (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Canal Foco
   sobre a palestra do Youshaei no SXSW). Consequência dura: **o frame zero é escolhido pelo
   FEED, não por você** — logo ele tem que ser **projetado como thumbnail**, legível parado e sem
   áudio. Antes de renderizar, extraia o frame 0 e reduza para ~250px de largura: se não lê ali,
   não lê no feed. Frame 0 com o criador de boca aberta no meio de uma palavra é frame desperdiçado.
3. **Legenda karaoke queimada** — SEMPRE. 1-3 palavras por vez, realce na palavra ativa.
4. **Pacing** — zero dead-air, corte muito mais agressivo que o longo (evento a cada ~0,5-1,5 s).
5. **Loop sem costura** — o fim casa com o começo → rewatch = completion grátis. Sem jump cut
   visível na virada.

## Dois modos de entrada
- **Modo A — vertical nativo:** `corte → legenda → (overlay opcional) → loop → master`. É o
  caminho pronto.
- **Modo B — reaproveitar do YouTube** (ainda não construído): achar o trecho forte (retenção
  via `bin/yt analytics`) + auto-reframe 16:9→9:16 seguindo o assunto (fallback: crop central).
  Alimenta o mesmo pipeline. Face-tracking é o subsistema pesado — só depois.

## Pipeline (Modo A — nativo)

O motor é REUSADO; a skill não duplica código. Rode os scripts Python com
`"$YTG_CONFIG_DIR/.venv/bin/python"` (é onde ficam `mlx-whisper` e `numpy`, ver
`youtube-auto-cut`).

1. **Transcrever palavra a palavra** —
   `<plugin>/skills/youtube-auto-cut/scripts/transcribe_words.py <video.mp4>` →
   `<video>.words.json`. Confira erros do whisper (ex.: "IA"→"A") e corrija no props.
2. **Cortar shortform** — `detect_cuts.py` + `apply_cuts.py` da `youtube-auto-cut`, calibração
   AGRESSIVA (silêncio ~0, hook-first impiedoso, alvo 45-60 s). Re-transcreva o corte (lei do
   auto-cut). *(Opcional no 1º render: legendar sem cortar para validar; o corte é o ganho de
   retenção seguinte.)*
3. **Props da legenda** — `scripts/make_props.py <words.json> <footage.mp4> [saida.json]` gera
   `{src, words, maxChars:20, fontSize, yAnchor:0.68, width, height}`. `fontSize` ≈ 64 para 720px
   de largura, ≈ 96 para 1080px. Copie o footage para
   `<plugin>/skills/youtube-remotion-scenes/project/public/`.
4. **Render da legenda** — composição Remotion **`ReelCaptioned`** (footage via OffthreadVideo +
   `ReelCaptions` por cima; o áudio já vem do footage). `calculateMetadata` acha a duração e as
   dimensões pelos props:
   ```bash
   cd <plugin>/skills/youtube-remotion-scenes/project
   npx remotion render src/index.ts ReelCaptioned <out.mp4> \
     --props=<props.json> --codec=h264 --pixel-format=yuv420p --concurrency=2 --log=error
   ```
   Se a composição `ReelCaptioned` ainda não existir no projeto Remotion do plugin, crie-a pela
   especificação da seção abaixo antes de renderizar.
5. **Loop-check** — o fim casa com o começo? Se não, ajuste o corte final.
6. **Master + verificar** — extraia frames ao longo do vídeo (não só 1), confirme legenda legível
   e sincronia. Entregue o caminho do arquivo.

## As peças no Remotion (`youtube-remotion-scenes/project/src/`)
- **`ReelCaptions.tsx`** — a legenda karaoke queimada (fonte condensada forte, palavra ativa na cor
  de destaque do canal com pop de escala + contorno/sombra para contraste sobre qualquer footage;
  safe zone). Props: `words, maxChars, fontSize, yAnchor`. **É o coração.**
- **`ReelCaptioned.tsx`** — footage (OffthreadVideo) + `ReelCaptions`. `calculateMetadata` =
  duração + dimensões pelos props. É o que você renderiza no Modo A.
- **Overlay de hook (opcional, off por padrão)** — motion como OVERLAY sobre footage (HUD, selo,
  chip que encaixa, palavra-soco reforçando a emoção). Referência de como fazer motion em Reel SEM
  matar retenção. NÃO é card full-screen.
- **Exemplo negativo:** card full-screen de vários segundos quase estático — é o que NÃO fazer.

## Motion em Reel (quando/como) — a regra dura
- Motion é OVERLAY sobre o footage vivo, pontual e rápido (entra/sai), reforçando a emoção da fala.
- **NUNCA** card full-screen estático cobrindo o footage. **NUNCA** motion parado por segundos.
- Na dúvida entre legenda limpa e motion → **legenda limpa vence**. Só adicione motion se
  ADICIONAR dinamismo.
- Segue as regras de cena da `youtube-remotion-scenes`; safe zones respeitadas.

## Prop FÍSICO > gráfico de editor (o substituto concreto do motion)
Youshaei mostra a evolução do próprio formato: começou com monólogo longo, foi para pergunta
curta, e terminou em **só os rostos impressos em papel na mão**. Casey Neistat, sobre desenhar
na mão e usar recortes: *"I think that's infinitely more interesting than sort of an optical
text that you type into Premiere"*. E a frase que fecha o assunto: **"Perfection erases
humanity — when something is truly perfect there's no kind of the human hand in it"**
(`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §E2 ·
`<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Youshaei/SXSW).

**Isso não revoga a doutrina de motion — completa ela.** "Legenda limpa > card de motion pesado"
deixa um buraco: e quando o frame precisa de mais? A resposta não é mais motion, é **o objeto na
mão**. Traduza para o nicho do canal (`perfil-canal.md`). Formas que funcionam:
- a **fatura/conta impressa** na mão enquanto fala do custo;
- o **post-it com os 3 passos**, escrito à mão, colado no monitor;
- o **cartão com o número-chave escrito à mão** (o preço, o resultado) apontado para a câmera;
- o **print do erro colado num papel** e rasgado quando mostra a solução.

Regra: no vertical, todo mundo usa o MESMO gráfico de editor — o papel na mão é diferenciação
instantânea e custa zero. No frame 0, ele vale mais que qualquer overlay. No vídeo longo o motion
segue sendo o padrão; a troca vale aqui, onde o scroll é brutal.

## Gotchas (aprendidos em laboratório — não repita)
- **ffmpeg sem libass** é comum (Homebrew padrão) → a legenda é queimada via Remotion, não via
  filtro `subtitles`/ASS. Confira com `ffmpeg -filters | grep subtitles`.
- **Disco apertado + Remotion acumula ~3,6 MB/frame no temp** → render de vídeo inteiro em 1080
  pode dar ENOSPC. Correções: renderizar na **resolução NATIVA do footage** (720×1280 tem ~½ do
  temp de 1080×1920), `--concurrency` baixo, e limpar `node_modules/.cache`. Se ainda não couber,
  renderizar em segmentos (`--frames=A-B`) e concatenar.
- **Fonte e paleta vêm da identidade do canal** (`identidade-visual.md`), não do default do
  template — confira o `fonts.ts` do projeto Remotion antes de renderizar.
- **Palavra a palavra cansa em voiceover >30 s** (pesquisa) → para trechos narrativos longos,
  considerar bloco. Em tutorial com ação de tela o karaoke retém bem.
- **Aviso de versão do zod no render é inofensivo** (o render conclui).
- **Fidelidade > punch:** a palavra-soco tem que ser literalmente o que foi dito. Se o criador diz
  "gratuito", "GRÁTIS" é fiel; transformar em "R$0/mês" cria uma promessa que ele não fez — não
  invente claim.

## Cadência e volume — o corte VENDE o longo, não o canibaliza
- **Publique em D+2, D+4 e D+7 — nunca no dia do lançamento.** João Curry: *"daqui a dois dias
  ele vê um corte, vê outro, vê outro"* [63:43] (fonte:
  `<plugin>/docs/doutrina/aprendizado-youtube-br.md` — Curry). O corte não rouba view do longo:
  ele o revende dias depois, quando o lançamento já esfriou. **3 Shorts por vídeo longo**, cada
  um com um MOMENTO diferente e o gancho apontando de volta para o longo. No dia do lançamento o
  algoritmo ainda está achando o público do longo (ver
  `<plugin>/docs/doutrina/playbook-publicacao.md`) — não competir com ele.
- **O longo é construído para COMPORTAR corte, não para ser cortado depois.** O Canal Foco posta
  ~10 cortes por vídeo, mas monta o longo para render *"centenas e centenas"* de verticais — o
  resto vem de **terceiros, 100% orgânico** (fonte: `aprendizado-youtube-br.md` — Canal Foco).
  Na prática, ao planejar o longo: cada demo, cada número, cada objeção derrubada precisa ser
  **autossuficiente em 45 s**, sem depender do que veio antes.
- **NUNCA pagar por corte antes de o conteúdo provar que gera corte sozinho.** *Corte pago é
  anestésico de conteúdo fraco* — compra volume e esconde o diagnóstico.
- **Métrica grátis de qualidade (rodar todo mês):** buscar trechos dos vídeos do canal repostados
  por terceiros. **Zero repostagem = o vídeo não teve nenhum momento autossuficiente.** Isso é
  diagnóstico, não azar — e vem antes de qualquer ajuste de legenda ou de pacing.

## O que faz alguém querer RECORTAR você
A cadeia é **conflito universal → reconhecimento → repostagem** (fonte:
`<plugin>/docs/doutrina/aprendizado-youtube-br.md`). Sem conflito, o vídeo pode ser útil,
correto, bem editado — e ainda assim **inerte**: ninguém recorta um tutorial que não tem inimigo.

Todo vídeo (e todo Reel tirado dele) nomeia um **ANTAGONISTA concreto** do público — o inimigo
declarado em `arquetipo.md` no vault, ou, se ainda não houver, uma dor real descrita em
`perfil-canal.md`. Formas de antagonista concreto:
- a **mensalidade** que come a margem dele;
- o **cliente/chefe** que some, não paga ou não reconhece;
- o **especialista** que diz que aquilo não funciona;
- a **plataforma** que travou a conta e levou junto o trabalho dele.

Régua ao escolher o trecho para o Reel: se o clipe não tem um "eu passei por isso" embutido, ele
não vira repostagem — troque o trecho, não a legenda. **Antagonista abstrato ("a IA está mudando
tudo") não gera reconhecimento e não gera corte.**

## Como você APRENDE
Antes de editar, leia as lições de Reels e de motion já registradas no vault do canal. A cada
correção do dono, registre uma lição nova (**Por quê** + **Como aplicar**). Objetivo: menos
revisão a cada Reel.

## Arquivos
- `references/doutrina-shortform.md` — a doutrina pesquisada com fontes (LEIA primeiro).
- Motor de corte: `<plugin>/skills/youtube-auto-cut/scripts/` (reuso).
- Motor de render: `<plugin>/skills/youtube-remotion-scenes/project/src/Reel*.tsx` (as comps verticais).
- `scripts/make_props.py` — gera o props da legenda a partir do words.json (helper do passo 3).
