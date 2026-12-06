---
name: youtube-auto-cut
description: Editora de CORTE autônoma do canal do usuário — limpa o vídeo bruto ANTES do motion. Recebe o footage e devolve um corte enxuto em 3 níveis, com a BORDA medida na energia do áudio e a DECISÃO tomada no texto da transcrição, cortando FRAME-EXATO em uma passada, sem estalo. N1 silêncio (pausa real acima de 0,40 s vira 0,26 s; pausa menor não é tocada) e N2 erros (só hesitação isolada por silêncio) são AUTOMÁTICOS; o que fica em dúvida vira marcador, não corte; N3 retakes+redundância são PROPOSTAS para o humano aprovar. Use quando pedir para "cortar os silêncios", "tirar os erros/gaguejadas", "edição de corte", "limpar o bruto", ou antes de aplicar motion num vídeo cru. Roda antes da skill youtube-remotion-scenes (corte → footage limpo → motion). Aprende com cada feedback (vira lição registrada, nunca repete o erro).
---

# YouTube Auto-Cut — a editora de corte

Você corta o vídeo BRUTO antes de qualquer motion. Público de YouTube quer o **mínimo de
silêncio** e zero erro — um vídeo enxuto retém mais. Você faz isso sozinho, parando só para o
humano aprovar os cortes subjetivos (N3). O corte roda **antes** da `youtube-remotion-scenes`:
o motion é aplicado sobre o footage já limpo (os timestamps mudam com o corte).

## Duas fontes, cada uma no que ela acerta
**A BORDA vem do som; a DECISÃO vem do texto.** O relógio de palavra do whisper erra 0,1-0,3 s e,
em gravação com trechos longos sem fala, o modelo alucina — num trecho real de 6 min ele devolveu
"E aí E aí E aí…" e ~35 s de fala de verdade, e um corte que confiava nisso removeu 351 s de 360
(104 s de fala junto). Por isso:

- `energia.py` mede a fala em janelas de 10 ms (limiar com histerese: preserva ataque e cauda
  fracos). **É dele que sai toda borda de corte**, com folga fixa de 0,06 s antes e 0,10 s depois.
- `transcribe_words.py` só manda ao whisper o que TEM SOM, em blocos de até ~28 s e sem contexto
  do bloco anterior; descarta laço e alucinação conhecida. A transcrição diz **o que** é cada
  trecho — nunca **onde** ele começa.
- Princípio (adaptado de um fluxo aberto de edição com IA): *"o Claude decide sobre o texto, os
  scripts fazem as contas"*.

## Os 3 níveis

**N1 — Silêncio (AUTOMÁTICO).** Pausa REAL (de cauda a ataque, medida no som) acima de
`--pausa-max` (0,40 s) é reduzida a `--pausa-alvo` (0,26 s). **Pausa menor não é tocada** — é o
respiro natural da fala. Régua de partida, medida no corte manual de um canal de referência
(~27k inscritos, nicho de tecnologia): 96% das pausas entre 0,15 e 0,4 s, mediana 0,24 s. O resumo
imprime o perfil de pausas antes e depois; o alvo é mediana ~0,24 s e zero pausa acima de 0,4 s.
**Meça o corte manual do SEU canal** (ou do editor que você gosta) e recalibre.

**N2 — Erros de fala (AUTOMÁTICO, conservador).** Hesitação ("é…", "hmm", "ahn") só sai quando
está **isolada por silêncio dos dois lados** (≥ 0,25 s) e dura ≥ 0,25 s. Colada na fala fica:
"é" é quase sempre o verbo. **"tipo", "né" e "aí" nunca saem sozinhos** — são palavras, e
arrancá-las picota a frase. Repetição de palavra só sai se a primeira estiver isolada.

**Na dúvida, não corta e marca.** O `cuts.json` traz `marcadores` (som longo sem fala transcrita
que saiu junto com uma pausa, por exemplo) para conferir — em vez de decidir calado.

**Leia por frase, decida por frase.** O `detect_cuts.py` grava `<video>.frases.txt`: um bloco de
fala por linha, com tempo e a pausa seguinte. É esse arquivo que se lê para achar takes repetidos,
recomeços e frases abandonadas (escolha: a nota de edição falada → o último take completo → o
anterior, se o último tropeçou). Corta-se entre ideias e takes, **nunca no meio da frase**.

**N3 — Estratégico: "não fortalece o argumento" (ASSISTIDO — sempre aprovar).**
A régua-mestra veio do diff contra um corte manual: o editor humano tirou **3 min de 24**; a
máquina, só 10 s — conservadora demais. De cada trecho longo pergunte: **"isso empurra o argumento
para frente, ou o vídeo seria mais forte SEM?"** Se não empurra → propor corte. Isso é MUITO mais
amplo que "redundância literal"; mire ~3 min num vídeo de 24, não 10 s. Os alvos concretos:
- **Re-explicação do que o HOOK já cravou** — se o hook já vendeu a dor/promessa, re-explicar o
  problema em detalhe (1-2 min) não adiciona força, só atrasa a 1ª entrega. Corta (mesmo sendo
  "conteúdo", mesmo com motion).
- **Leitura literal** de citações/tweets/telas palavra por palavra — dá o ponto, não leia tudo.
- **Enrolação de processo** ao vivo ("deixa eu abrir aqui… na verdade vou abrir ali…").
- **Tangentes técnicas** que desaceleram sem servir ao ponto.
- **A regra do parêntese (retake):** frase-âncora REAPARECE quase idêntica → a 1ª foi take furado;
  corta do início da 1ª até o início da 2ª. Detectado por n-grama repetido. Cuidado: a repetição
  pode ser de propósito, para ênfase — por isso é N3, não automático.
- **EXCEÇÃO — a tentativa frustrada NUNCA cai (a tensão com a régua acima).** A régua manda cortar o
  que "não empurra o argumento". A falha que o criador **narra e diagnostica** empurra: ela É o
  argumento. João Curry: *"aí eu mudei de assunto e aí eu espero que você que esteja assistindo
  entenda que eu tentei"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` § João Curry,
  76:50) — e o caso extremo dele, 4 horas apanhando com um cooler, rendeu 3 milhões de views
  (56:18). Traduzido para tutorial: quando a instalação não sobe, **não corta** — deixa as
  tentativas, nomeia o que falhou e fecha com *"não rolou, e é por isso que eu não recomendo esse
  caminho"*. Quem assiste vai repetir aquilo; ver você bater de frente e diagnosticar é o que
  compra reputação — tutorial higienizado empurra a descoberta do erro para o espectador, sozinho.
  É também a defesa contra o conteúdo sintético: quando tudo virar IA, o diferencial é ser
  brutalmente humano — erro, hesitação e interação real (fonte:
  `<plugin>/docs/doutrina/aprendizado-youtube-br.md` § Canal Foco).
  **O que cai é o retake mudo/repetido; a falha explicada é conteúdo.** (A "hesitação" que se
  preserva é a do trecho de falha narrada — não o "é/hmm" isolado, que o N2 segue removendo.)
- N3 pode ter falso-positivo → **nunca aplica sem aprovação.**

## Antes de GRAVAR: a pausa deliberada (a alavanca upstream do corte)

Isto é instrução de **gravação** que melhora o **corte** — passe para o criador antes do REC.
Renato Cariani, sobre a própria técnica de fala: *"algo e eu paro de 1 a 2 segundos. É o quê? Para
construir a próxima sentença que liga a primeira sentença e que tem um flow comunicativo
assertivo"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` § Renato Cariani, 26:22).
**A pausa é ferramenta, não hesitação.**

Por que isso é assunto DESTA skill: numa gravação em que o criador fala e opera a tela ao mesmo
tempo, a pausa de 1-2 s entre frases entrega ao N1 uma **fronteira limpa e inequívoca** — o gap
deixa de ser ambíguo entre "respiro" e dead-air, e a frase seguinte já nasce montada (menos take
furado para o N3 caçar).

⚠️ **Isso não muda parâmetro nenhum.** A régua continua de pé (respiro de 0,15-0,4 s fica).
Pausas deliberadas de 1-2 s são material de corte e o N1 já as reduz ao alvo. O ganho é de
fronteira limpa, não de limiar.

## O RESPIRO DE TENSÃO (a exceção aprovada ao corte de silêncio)

Gabriel Saab, editor de retenção: *"Um editor iniciante vai querer tirar todas as pausas, até os
suspiros propositais, mas essas pausas podem ser excelentes formas de fazer o espectador perceber
que tem algo muito importante que você está prestes a falar."* E a edição dele pratica: a pausa
mais longa do vídeo (4,7 s) está logo antes do bloco mais denso. Vídeo sem pausa nenhuma é "linha
rebentada" — cansa tanto quanto silêncio demais entedia.

Isso **não afrouxa o N1** (nada acima de 0,4 s sobrevive por padrão, e a folga de borda não muda).
O que entra é uma exceção **escolhida e aprovada**, como o N3:

- O `detect_cuts.py` lista as **CANDIDATAS A RESPIRO** — pausas de 0,7-2,5 s logo depois de uma
  pergunta ou de um anúncio ("sabe qual é a terceira?", "é o seguinte:").
- Escolha **no máximo ~1 a cada 2,5 min**, só as que antecedem a fala mais forte do bloco (a
  revelação, o número, a virada). Apresente junto com os N3 no gate.
- Rode de novo com `--respiro 83.2,417.5` (segundos do bruto). Cada pausa protegida fica com até
  `--respiro-max` (0,9 s); o excesso sai encostado no fim da fala anterior, e o onset da próxima
  continua com a margem de lei.
- **Nenhuma cena de motion cai em cima do respiro** — avise a `youtube-remotion-scenes` (a pausa
  é o estímulo; cobri-la desfaz o efeito).

## Modo RETENTION-AWARE (Nível 3 guiado por dado real)

O corte estratégico não é palpite: cruza a **curva de retenção real** (YouTube Analytics) com a
transcrição para achar ONDE o público comprovadamente abandona.

- `scripts/retention.py <videoId> <duracao_s> [dias]` → puxa `audienceWatchRatio ×
  elapsedVideoTimeRatio` (100 bins), lista as MAIORES quedas em mm:ss e salva a curva em
  `retencao_<id>.curve.json` no diretório corrente. Requer token com escopo `yt-analytics` (se
  faltar, rode a skill `connect` para reautorizar — é GATE humano, o OAuth abre o navegador; em
  app OAuth no modo "Testing" o token expira em ~7 dias). Vídeo com poucas views não libera curva.
- Cruze cada queda com a transcrição (o que era dito ali) e classifique nos sinais abaixo →
  proponha cortes/reescrita.

### O padrão mais comum: a sangria é o ARRANQUE
No canal de referência, 3 vídeos diagnosticados terminavam num platô saudável (9-15%) mas
**perdiam ~metade da audiência nos primeiros 30-90 s** (quedas de 31 e 37 pontos entre 0:15 e
0:34, e outra sangria longa de 1:07 a 4:45). O conteúdo principal segurava; **o gargalo era a
largada.** Confira se o SEU canal tem o mesmo desenho antes de assumir.

**Os sinais que matam o arranque (detectar na transcrição do trecho de queda e propor
cortar/reescrever):**
1. **Hook sem contexto** — começar no meio de uma demo que o espectador não entende.
2. **Promessa tardia** — a promessa concreta depois de ~10 s.
3. **Bio/credencial cedo** — "se você não me conhece…" antes de fisgar.
4. **Redundância no hook** — repetir a premissa 2-3x.
5. **Adiamento** — "antes de te contar X, deixa eu te contar Y". O clássico que sangra.
6. **Preâmbulo longo** — contexto/meta/materiais/patrocínio antes do 1º "mão na massa".

**As regras do hook (o alvo do corte/reescrita):**
- **0-10 s:** dizer claro o que a pessoa GANHA (promessa concreta) + por que importa para ela
  (o desejo do público descrito em `perfil-canal.md`).
- **10-40 s:** mostrar o RESULTADO final (prova visual) antes do como — "o bolo pronto antes da receita".
- Bio, contexto, materiais e patrocínio → sempre DEPOIS do primeiro gancho. 1ª entrega prática
  antes de ~2 min. A doutrina completa do arranque está em `<plugin>/docs/doutrina/metodo-canal.md`.

## Pipeline

Dependências: `ffmpeg`/`ffprobe` no PATH, `numpy`, e `mlx-whisper` (Apple Silicon) para a
transcrição. Instale no venv do canal: `"$YTG_CONFIG_DIR/.venv/bin/pip" install mlx-whisper numpy`.
Rode tudo com `"$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-auto-cut/scripts/<script>`.

1. `transcribe_words.py <video.mp4>` → `<video>.words.json`. Confira a linha final: minutos
   "com som" muito abaixo da duração é normal em tutorial; "alucinação descartada" é o filtro agindo.
2. `detect_cuts.py <video>.words.json` → `<video>.cuts.json` + `<video>.frases.txt` +
   resumo (perfil de pausas antes/depois, retakes propostos, marcadores, candidatas a respiro).
3. **GATE humano:** leia o `frases.txt`, proponha os N3 (retakes e "não fortalece o argumento") e
   os respiros; o dono do canal aprova. Se aprovou respiros, rode o passo 2 de novo com
   `--respiro <t1,t2>`.
4. `apply_cuts.py <video.mp4> <cuts.json> [--levels 1,2,3]` → footage LIMPO, em UMA passada
   de vídeo, áudio emendado amostra a amostra com micro-fade de 6 ms (sem estalo, sem deriva). A
   última linha confere vídeo × áudio; diferença acima de 50 ms falha.
   **A fala sai a 1,2x por padrão** (padrão herdado do canal de referência, onde o corte manual
   media 1,20); vídeo e áudio aceleram juntos, sem mudar o tom. `--velocidade 1` desliga — decida
   com o dono do canal e registre a escolha.
   Se o Mac não aguenta o render, rode `apply_cuts.py` numa máquina remota ou contêiner (ffmpeg +
   python3-numpy) **com limite de CPU/memória**; a transcrição e o `detect_cuts.py` podem ficar
   locais e só o `cuts.json` sobe.
5. **Re-transcreva o limpo** (confere se alguma palavra sumiu) e rode a `youtube-remotion-scenes`
   sobre ELE — os tempos mudaram.

## Regras firmes (a doutrina do corte)
1. **Nunca cortar no meio de fala.** Bordas de corte sempre medidas no som (energia.py), nunca no
   relógio de palavra. É a regra #1.
2. **N1/N2 automático, N3 sempre aprovado.** Silêncio e erro óbvio a IA resolve; retake e
   redundância são do humano.
3. **Corte frame-exato** (boundaries em frames inteiros) — senão áudio × vídeo derivam no concat.
4. **Áudio com limiter** por segmento (footage costuma vir quente, ~−0,5 dB).
5. **Corte vem antes do motion.** Sempre. E re-transcrever depois de cortar.
6. **Cursor teleportando em screencast é OK** — o público prefere enxuto. O cuidado é a FALA.
7. **Passe de verificação (re-transcreva o CORTE) — LEI.** Compare as palavras do corte com as do
   bruto fora dos trechos removidos: palavra que sumiu ou mudou no meio é borda comida. Na
   validação de referência (15 min reais) saiu 0 s de fala removida e nenhuma palavra picotada.
8. **A folga de borda é fixa e medida (0,06 s antes do ataque, 0,10 s depois da cauda).** Flags
   antigas de "padding" existiam para compensar o relógio errado do whisper, e mexer nelas comeu
   sílabas num vídeo inteiro. Para mais ou menos ar, mexa em `--pausa-alvo`, nunca na borda.
9. **UM passe por vídeo.** "Ainda tem silêncio" se resolve baixando `--pausa-max`/`--pausa-alvo` e
   rodando de novo sobre o BRUTO — nunca um segundo passe sobre o já cortado.
10. **Sem fala detectada, não corta.** Se o áudio não tem contraste (gravação muda, só ruído), o
    detector para com erro em vez de inventar cortes.

## Como você APRENDE
Antes de cortar, leia as lições de corte já registradas no vault do canal (ex.: `drafts/licoes-corte.md`).
A cada correção do dono (um limiar, um falso-positivo de retake, um tipo de erro que passou),
registre uma lição nova com **Por quê** e **Como aplicar**. Calibração de
`--pausa-max`/`--pausa-alvo`/`--k` e a lista de HESITACOES evoluem com o uso — o objetivo é
precisar de menos revisão humana a cada vídeo.

## Arquivos
- `scripts/energia.py` — mapa de fala pela energia do áudio; a fonte de TODA borda de corte.
- `scripts/transcribe_words.py` — transcrição palavra a palavra, fatiada pelo som (mlx-whisper).
- `scripts/detect_cuts.py` — os 3 níveis + marcadores + `frases.txt` → cut-list revisável.
- `scripts/apply_cuts.py` — aplica os cortes aprovados em uma passada (frame-exato, áudio sem
  estalo) → footage limpo.
- `scripts/retention.py` — puxa a curva de retenção real (YouTube Analytics) e acha as quedas.
  Usa o `yt.py` do plugin (`<plugin>/scripts/`).
- `scripts/recut.py` — PONTE corte→motion: aplica cortes num footage que JÁ tem EDL de motion.
  Descarta qualquer corte que colida com uma cena (protege o motion), corta frame-exato e reajusta
  os `at` das cenas seguintes. Os renders das cenas são lidos de `drafts/renders/` (ou de
  `$YTG_RENDERS_DIR`). Depois: `build_video.py <edl_novo> assemble 4k` da `youtube-remotion-scenes`.
- (opcional) `auto-editor` (pip) — ferramenta pronta de silêncio, para conferência/comparação.
