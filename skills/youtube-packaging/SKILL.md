---
name: youtube-packaging
description: O runbook do par TÍTULO+CAPA do canal do usuário — do pasto ao pré-registro. Use quando o tema já estiver decidido e faltar embalar ("monta o packaging desse vídeo", "que capa uso aqui?", "escreve o título", "refaz a thumb", "esse conceito de capa presta?"), quando um vídeo morreu e precisa de autópsia ou repaginação ("esse não pegou, por quê?", "vale trocar a capa?"), quando for desenhar ou ler um Test & Compare de capa, e quando pedirem tags. Aciona os agentes yt-packaging-chefe, yt-comportamento-humano, yt-design-thumb, yt-comportamento-espectador e yt-plataforma, roda o esqueleto cotado, gera por modelos de imagem via API, aplica o TESTE DE RAIL a 200px e fecha linha no LEDGER. NÃO gera tema/pauta (isso é youtube-benchmark/youtube-trend-radar), não escreve roteiro, não edita vídeo, não publica.
---

# Packaging — o par título+capa do canal do usuário

Este é o único caminho pelo qual um par título+capa sai do canal. Ele existe porque, sem ele, **o
resultado do dia depende de qual arquivo foi lido primeiro** — doutrina velha e dado novo coexistem
sem vencedor declarado. O runbook elimina isso: fases em ordem, gates que reprovam, e um placar que
fecha.

**A tese que costuma governar tudo (meça no canal do usuário na Fase 1):** num canal de referência
(~27k inscritos, nicho de tecnologia) a **HOME** (`what-to-watch`) era **95,4–97,1%** do tráfego
`SUBSCRIBER`, e o feed de inscrições 0,3–0,8%. O vídeo é mostrado a quem está **decidindo o que
assistir**, e a decisão é a capa contra tudo o mais no feed — que, em 69–81% do arranque, era **o
próprio catálogo**. Quando isso vale, packaging é a alavanca principal, e o concorrente é o próprio
canal.

**E o instrumento é cego na variável central:** `impressions` e `impressionClickThroughRate`
devolvem *"Unknown identifier"* na Analytics API. **CTR só existe no Studio, entrada manual.** Isso
não autoriza achismo: obriga status em cada frase.

> ### Os quatro status — regra dura, vale para você e para todo agente que você acionar
> **[CONFIRMADO AQUI]** medido no canal do usuário, com n e janela · **[REFERÊNCIA]** medido no canal
> de referência — para o canal do usuário vale como [NÃO TESTADO] até ser medido aqui ·
> **[NÃO TESTADO]** veio de fora, sobreviveu à refutação · **[REFUTADO AQUI]** o dado daqui derrubou.
> 🔴 **[REFERÊNCIA] e [NÃO TESTADO] nunca são lei e NUNCA vetam uma ideia.** Geram hipótese e entram
> na fila. Vetar por autoridade emprestada custa a investigação que nunca acontece — custo invisível.
>
> ⚖️ **A única exceção — PROIBIÇÃO DE CUSTO ZERO.** Pode sustentar uma proibição quando obedecê-la
> **não fecha nenhuma porta**: não mata conceito, não encurta o espaço de criação, não impede um
> teste. Ex.: *"nunca declarar vencedor de capa por CTR"* — o A/B nativo decide por watch time share,
> e seguir isso não custa nada mesmo se a razão estiver errada.
> **O teste que separa proibição de veto:** *"se eu obedecer e estiver errado, o que eu perco?"* Se
> a resposta for "uma ideia que teria sido testada", é VETO e está proibido.

## Onde as coisas moram

- **Doutrina geral (do kit):** `<plugin>/docs/doutrina/metodo-packaging.md` (a tríade, o Sprint, o
  gate com veto) e `<plugin>/docs/doutrina/metodo-arquetipo.md` (identidade; vence em FORMA).
- **Vault do canal (diretório corrente):** `vetos.md` (as regras duras do dono) · `arquetipo.md` ·
  `identidade-visual.md` · `perfil-canal.md` · `canal-auditoria.md` · `packaging/LEDGER.md` (o
  placar) · `packaging/REGUAS.md` (réguas confirmadas/refutadas NESTE canal — criado na primeira
  lição fechada) · `packaging/<slug>/` (cada sprint) · `packaging/_thumbs/<slug>/` (imagens) ·
  `assets/capas/` (capas publicadas, baixadas pelo `pasto.py`) · `assets/rosto/foto-base.png`
  (foto-base do rosto do dono, tirada das próprias capas publicadas).
- **Scripts:** `<plugin>/skills/youtube-packaging/scripts/` — rodam **a partir do vault** com
  `"$YTG_CONFIG_DIR/.venv/bin/python"` (dependências em `requirements.txt` da skill — instale uma vez com
  `"$YTG_CONFIG_DIR/.venv/bin/pip" install -r <plugin>/skills/youtube-packaging/requirements.txt`;
  o venv é criado pela skill `connect`). Abaixo, `PY` = `"$YTG_CONFIG_DIR/.venv/bin/python"` e
  `S` = `<plugin>/skills/youtube-packaging/scripts`. Todos têm `--demo` (auto-checagem offline).

| script | faz |
|---|---|
| `ledger.py` | cobra o fechamento das linhas do LEDGER (`--check`, `--fechar <id>`, `--status`) |
| `pasto.py` | mede o pasto por estrutura (`medir`) e monta o rail vertical a 200px (`rail`) |
| `esqueleto_thumb.py` | wireframe cotado 1280×720 + ficha técnica a partir de `zonas.json` |
| `gerar_thumb.py` | gera por API (OpenAI/Gemini), guarda TODAS as variantes com `.json` irmão |
| `auditar_thumb.py` | gate automático do lettering (cap, área, hierarquia) |
| `traffic.py` | home × descoberta de um vídeo (diagnóstico de entrega) |

## As regras do dono — vencem dado, gate e conceito

**A fonte é `vetos.md`.** O que estiver lá não é variável a testar. Abaixo, as regras-padrão do kit:
a 1 vale se o dono a registrou (é o caso comum em canal de rosto); as de 2 a 6 são mecanismo e
valem sempre.

1. 🔴 **(se registrada) Toda thumb tem o rosto do dono.** Consequência de projeto: **o rosto é o
   MÁXIMO GLOBAL, sempre** — ele não disputa, ele ganha, e todo o resto é campo. Isso simplifica o
   desenho, não o restringe.
2. 🔴 **O esqueleto é SAÍDA, nunca ENTRADA.** A estrutura nasce do mecanismo psicológico daquele
   vídeo e só então vira zonas. Preencher esqueleto fixo é template — e o molde costuma existir
   invisível: no canal de referência, **65% das 72 capas tinham o rosto à direita.**
3. 🔴 **Teste de rail a 200px.** Nenhuma capa se aprova em tela cheia. A régua é a coluna vertical
   com as capas **reais** recentes em volta: a anomalia se mede contra o pasto onde o vídeo vai
   aparecer.
4. 🔴 **Um máximo global inequívoco.** "Um ponto focal" ≠ poucos elementos: é **hierarquia de 3
   níveis**. Densidade não é o defeito — **EMPATE é**. Dois elementos empatados fazem o olho saltar
   e o espectador rolar embora.
5. 🔴 **Par mínimo exige EDIÇÃO, não regeração.** O modelo é estocástico: prompt idêntico não devolve
   imagem idêntica. Para variar UMA coisa, `--ref` sobre a imagem do controle.
6. 🔴 **Status obrigatório em todo princípio** (quadro acima).

## Vetos que você aplica sozinho

**De método (valem sempre — são estatística ou custo zero):**
- **Regra abaixo do piso de ruído do acervo.** Enumere divisões arbitrárias do acervo (letra inicial
  do título, dia da semana…) e veja o percentil 95 do multiplicador. No canal de referência deu
  **2,0×**, e um controle negativo *sem mecanismo nenhum* produziu 3,2× (p=0,109). Abaixo do piso
  não é achado, é split arbitrário.
- **Multiplicador que atravessa a quebra de era do canal sem corte dentro da era.** Quando o canal
  muda de formato, a era engole qualquer token (na referência, lives longas → tutorial de 15-30min
  valeu **8,74×** sozinha; dentro da era, dois tokens "fortes" mediram ~1× e morreram). Um token que
  media 0,78× era **confound**: no estrato, 0,96× — media a ausência da cláusula de transferência, não
  a palavra. **A régua que sobrevive é FUNCIONAL: a cláusula de transferência (o que o espectador
  ganha/passa a ter) é obrigatória; o token dela é livre.**
- **Multiplicador alto em token SATURADO** — é a regressão recomendando o que está queimando (na
  referência, o token de maior multiplicador estava em 10 vídeos do cluster que foi de 10.188 → 930
  views).
- **Vencedor de capa declarado por CTR** — o A/B nativo decide por **watch time share** (impressões
  × CTR × AVD). Ferramenta que otimiza CTR elege o perdedor do critério que distribui.
- **Monocultura de mecanismo** — lote inteiro recitando a mesma teoria erra junto e o teste não
  avisa (na referência: **9 de 9**).

**De referência (alto risco — viram teste prioritário, não veto, até o canal medir):**
- **Frame de economia** — o pior medido no pool de referência: 12,8× e 7,0× de penalidade, com 2
  controles intra-canal. Posse antecipada bate evitar perda. Reescreva em aquisição e, se quiser a
  versão de economia, ela entra como braço de teste.
- **Argumentar clique por retenção** — na referência, retenção não explicava entrega (rrp × views
  d0-5 = **−0,481**) e o canal já passava no filtro (rrp>0,50 em 16 de 18). Meça o rrp do canal; se
  passar no filtro, vira veto barato de fidelidade (o arranque não pode mentir a capa), nunca frente
  de investimento.

### Hipóteses que morreram no canal de referência (reabra só com número do SEU canal)
"o arranque do canal sangra" (lá: rrp 0,649 em 2-10% da barra, 30/33 acima do par — a zona fraca era
o **último 20%**; a curva absoluta engana porque o despencar dos 30s é universal) · "vídeo longo retém
pior" (ret% é ~96% duração, R²=0,961; com rrp o sinal inverte) · "minuto absoluto é a moeda" e "volte
para ~19min" (identidade contábil) · "trocar título reseta o algoritmo" (mecanismo sem fonte; a regra
"não troque o que funciona" fica) · "a alavanca é busca" (lá, busca = 6,4% de 68.754 views).

---

# O RUNBOOK

Nenhuma fase se pula, nenhuma se inverte. Quem decide está nomeado em cada uma.

## FASE 0 — GATE DE ENTRADA: o placar está limpo?

```bash
$PY $S/ledger.py --check
```

**Critério:** sai com código 0 → segue. Sai com **código 1** (lista as linhas vencidas, >14 dias
sem CTR) → 🔴 **a skill RECUSA abrir vídeo novo.** Feche primeiro (`ledger.py --fechar <videoId>`
pergunta os números do Studio e reescreve a linha): leia o teste que venceu, escreva a lição,
atualize `packaging/REGUAS.md` com a régua que ele confirma ou derruba, e só então volte.

**Por que é a fase 0:** o sistema só fica mais esperto se a linha fechar. Uma dívida em aberto
significa que o próximo vídeo vai ser embalado com uma régua que já poderia ter sido corrigida — e
o custo disso não aparece em lugar nenhum.
**Quem decide:** o script. Se o dono quiser furar, ele fura explicitamente e isso vira uma linha de
exceção no LEDGER.

> Primeiro uso: se `packaging/LEDGER.md` não existir, crie com o cabeçalho
> `| Data | Vídeo (ID) | Título | Conceito de capa | P·B·V | CTR | Descoberta | Test & Compare | Lição |`
> (P·B·V = notas de promessa · buscabilidade · prova da tríade de `metodo-packaging.md`).

## FASE 1 — LER O PASTO, por ESTRUTURA (nunca por tema)

```bash
bin/yt recent 12                                   # IDs de long-form na ordem real
$PY $S/pasto.py medir --ids <id1,id2,...> --n 10
$PY $S/traffic.py <id do último vídeo> 28          # home × descoberta
```
Com `--ids` ele respeita a ordem real do canal e **baixa o que faltar** de `i.ytimg.com` para
`assets/capas/`. O centro-x do rosto usa o detector YuNet em `$YTG_CONFIG_DIR/models/yunet.onnx` —
sem ele o script avisa e imprime o comando para baixar.

Saída: por capa — **brilho a 200px**, **contraste**, **massa clara %**, **centro-x do rosto** e
altura do rosto — mais as medianas e a conta de quantas têm o rosto à direita.

**Critério de passagem:** você sai desta fase com três frases escritas: **o que está saturado**,
**quais casas estão vazias** e **de onde vem a entrega** (home × busca × sugeridos). Sem isso,
"divergir" é chute. Duas capas de temas diferentes com a mesma distribuição de massa **são a mesma
capa** no rail.
⚠️ Some a fadiga de cluster: **o objeto visual recorrente do cluster quente** (o print da mesma
ferramenta, o mesmo painel, o mesmo ícone) **satura como objeto** — manchete nova sobre a mesma
gramática visual não quebra fadiga.
**Quem decide:** ninguém ainda. Esta fase só produz o mapa.

## FASE 2 — O MECANISMO: um só, nomeado, e nunca o do último vídeo

Repertório vivo: **lacuna nomeável** (privação — exige conhecimento prévio parcial; em tema que o
público não conhece, curiosidade é o mecanismo ERRADO) · **status via terceiro poderoso** · **posse
antecipada** · **violação de expectativa** · **prova impossível** (matéria física na mão) ·
**contraste de luminância** · **tribo** · **humor + intimidade** · **tipografia como matéria** ·
**superportrait** (caricatura do traço distintivo do rosto do dono).

**Regra:** o mecanismo do último vídeo publicado está **queimado** para este. Consulte a última
linha do `packaging/LEDGER.md` antes de escolher; repetir mecanismo é como o lote de 9 de 9 acontece.
⚠️ **Humor + intimidade foi o maior CTR medido no canal de referência (~10%)** e tem 3 travas:
autoironia sobre o próprio feito · riso JUNTO, nunca do espectador · **concreto**, porque piada que
exige decodificação não é piada no feed. [REFERÊNCIA — a direção; n=1, ~300 views, fase de bolha]

**Delegue ao agente `yt-comportamento-humano`:** mande o tema, o mapa do pasto da Fase 1 e o
mecanismo do último vídeo; peça **um mecanismo primário nomeado, com status e n**, o secundário
subordinado (ou NENHUM), e **3 a 6 traduções de imagem concretas**. Mecanismo sem tradução de imagem
é enfeite acadêmico e volta.
**Quem decide:** o `yt-packaging-chefe`, com o parecer na mão.

## FASE 3 — CONCEITOS DIVERGENTES + GATE DE DIVERGÊNCIA

Escreva **3 a 5 conceitos**, cada um com: mecanismo, **eixo de divergência declarado** (luminância ·
física · silhueta · cor · material) e o número do pasto contra o qual ele diverge. Antes do conceito
visual, se ainda não existe par título+thumb aprovado, rode o modo CONCEITO da skill
`youtube-thumbnail-lab` (conceito em 1 frase, régua de corte do Sprint).

**Delegue ao agente `yt-design-thumb`** — ele é o dono do gate, e ele reprova em duas passagens:
1. **contra o pasto** — conceito sem eixo de divergência declarado e mensurável **não entra**;
2. **entre os irmãos** — dois conceitos com a mesma distribuição de massa são um só; reprova-se o
   **lote**, não a peça.

⚠️ O vício com o sinal trocado também reprova: **divergir em bando para o oposto do default** (na
referência, 6 de 8 "divergindo" por subtrair o rosto — numa casa com 1 caso em 72). O braço que
quase ninguém tenta e que você deve exigir no lote: **manter o rosto grande e divergir em TODO o
resto** — centro-x < 0,35, rosto > 60% da altura, texto por cima do rosto, luz de baixo vinda de um
prático no quadro, expressão fora do repertório de tutorial.

🔴 **Se nenhum conceito sobrevive ao gate, a IDEIA MORRE AQUI.** É o filtro mais barato que existe:
custa menos que um roteiro escrito.
**Quem decide:** `yt-design-thumb` reprova; o `yt-packaging-chefe` escolhe entre os sobreviventes.
Acione o `yt-comportamento-espectador` quando a dúvida for *"esse par traz o público certo?"* — ele
tem **VETO sobre clique que não vira permanência**.

## FASE 4 — O ESQUELETO COTADO, SEMPRE (saída, não entrada)

Do mecanismo saem, **nesta ordem**: máximo global (o rosto, se `vetos.md` o exige) → nível 2 (o
herói-objeto que carrega o mecanismo) → nível 3 (campo/apoio) → física (apoiado, **sombra de
contato**, horizonte ~70%) → luminância (onde está a massa clara) → matéria (objeto físico ≥35% do
quadro) → texto (2 linhas, na tipografia de `arquetipo.md`/`identidade-visual.md`; na ausência, o
padrão dos vencedores de nicho é CAIXA ALTA em grotesca **condensada** — o arquétipo do canal vence a
skill `youtube-thumbnail-lab` em tipografia). **Só agora** isso vira zonas.

🔴 **A zona TEXTO é uma RESERVA que o prompt declara** — não uma sobra onde o texto é carimbado
depois. Num lote reprovado da referência ela caía **89,7% dentro da caixa da cabeça** em 9 de 9
prompts, e o `zonas.json` justificava por escrito como "assinatura do conceito". Não é assinatura, é
colisão: cabelo é textura, não placa. **O rosto vai para o lado OPOSTO ao texto.** A zona TEXTO ocupa
**≥18% do quadro**.

> ⚠️ **Não confunda com "o texto nunca pode tocar matéria".** Isso foi testado e **é falso**: 9 de
> 24 vencedores do nicho e 5 de 16 capas publicadas do canal de referência punham o lettering por
> cima de matéria. Sobrepor não é o defeito — **sobrepor sem dispositivo** é. A regra: **acima de ~50
> de luminância sob o texto, blinde sempre** (contorno pesado ou barra sólida de marca-texto). Fundo
> escuro e liso aguenta glifo mais leve; textura e brilho, não.

⛔ **Luminância não é eixo de anomalia.** Alvos de rail como `brilho@200 50-55`, `contraste ≥85`
(inatingível — o máximo de um lote inteiro foi 83,9) e `massa clara ≤14` foram enterrados na
referência: a capa que o dono aprovou batia **0 de 3**, e os glifos de um lettering aprovado somavam
**10,7 pontos** de massa clara sozinhos — o teto de 14% **proíbe aritmeticamente** o texto grande que
decide o clique. Divirja em composição e mecanismo, e mire o brilho/contraste do canal, não abaixo.

```bash
$PY $S/esqueleto_thumb.py packaging/<slug>/zonas.json
# → packaging/_thumbs/<slug>/esqueleto.png  +  esqueleto.md (a ficha)
```

`zonas.json` — coordenadas em **frações de 1280×720** (0–1), para o layout não quebrar se o alvo
mudar; a legenda é desenhada **FORA** da área da thumb para as cotas não mentirem:

```json
{
  "slug": "meu-video",
  "zonas": [
    {"nome":"ROSTO","x":0.58,"y":0.18,"w":0.38,"h":0.74,"nota":"máximo global; olho na lente, boca aberta"},
    {"nome":"TEXTO","x":0.04,"y":0.08,"w":0.50,"h":0.28,"nota":"2 linhas, condensada CAIXA ALTA"},
    {"nome":"OBJETO","x":0.06,"y":0.44,"w":0.44,"h":0.48,"nota":"apoiado, sombra de contato, ≥35% do quadro"}
  ],
  "ficha": {"camera":"85mm f/1.8, altura dos olhos","luz":"key 45° + rim na cor de acento","profundidade":"bokeh de práticos quentes","tipografia":"grotesca condensada, CAIXA ALTA"}
}
```

**Critério:** a ficha responde câmera, luz, profundidade e tipografia. O canto inferior direito
(carimbo de duração do YouTube) fica vazio de coisa essencial.
**Quem decide:** o `yt-packaging-chefe` assina o esqueleto antes de qualquer geração.

## FASE 4.5 — O TEXTO DE CAPA (fase própria, e ela BLOQUEIA a geração)

Sem esta fase, o texto que decide o clique sai de improviso no meio de outra e volta reprovado — no
canal de referência, com *"péssimo, não tem brilho nenhum"*. Texto de capa morno é pior que errado:
o errado se corrige, o morno passa no gate e morre no feed. O lettering entra no prompt (FASE 5),
então **sem texto fechado não se gera imagem**.

**Escolha explicitamente UM dos quatro registros.** Se você não consegue nomear qual, o texto ainda
não existe:
1. **tensão/contradição** — o modelo: `ELE SUMIU. / ELA NÃO.`
2. **humor + autoironia** — o de maior CTR medido na referência
3. **status/tribo** — o público comprando *"sei o que os outros não sabem"*
4. **concreto/número que o vídeo paga**

**Quantidade antes de qualidade:** 4 ângulos × 15 opções = **60**, abatidas para **6**. Uma proposta
única e bem-comportada é o caminho mais curto para o morno — e evitar todos os vetos produz
afirmação calma, que passa no gate e morre no feed.

**Os dois testes, antes de mostrar:**
- **voz alta:** *"isso faria alguém parar de rolar?"* Hesitou = morno, abate.
- **do genérico:** troque o tema por "dropshipping". Se a linha ainda funciona, ela não é deste vídeo.

**Quem decide: o dono do canal, sempre** — texto de capa e título são dele. Seu trabalho é entregar
6 com brilho, cada uma com o registro nomeado e o risco declarado — não uma tese defendida.
Saída: `packaging/<slug>/TEXTO-DE-CAPA.md`.

## FASE 5 — GERAR: modelos via API, todas as variantes guardadas

Prompt **em INGLÊS**, anexando a ficha do esqueleto; o texto da capa vai entre aspas, no idioma do
canal.
🔴 **O arquivo é `PROMPT.md`, nunca `.txt`** — o vault é um Obsidian e `.txt` não indexa: o prompt
some. O `.md` leva cabeçalho (vídeo, conceito, comando) e **o prompt em si vai num bloco de código**
— o `gerar_thumb.py` extrai o primeiro bloco e ignora o resto, então o cabeçalho nunca contamina o
modelo de imagem.
🔴 **Omissão em prompt = o DEFAULT do modelo, e o default é a mediana de mercado (o genérico).**
Proibir não basta — a checklist precisa de **AFIRMAÇÕES**: `object RESTING on the desk with a contact
shadow, horizon at ~70%`, nunca `don't float`.

### 🔴 O LETTERING VAI NO PROMPT — e é ele que organiza o quadro

A regra antiga *"texto tipográfico NÃO vai no prompt"* nasceu quando modelo de imagem errava letra, e
produziu no canal de referência 17 capas reprovadas em bloco: proibido no prompt, o lettering virava
carimbo de PIL em fonte de sistema, chapado, num canto que a composição nunca reservou. **Medido no
lote reprovado × a capa que o dono aprovou:**

| | lote reprovado | aprovada | capas publicadas |
|---|---|---|---|
| área do bloco de texto | 6,7–9,4% | **21,7%** | — |
| cap-height a 200px | 9,4–12,0px | **15,9–18,5px** | — |
| níveis de hierarquia de tamanho | 1,00–1,04× | **4,1×** | ≥2 níveis |
| lettering chapado, sem dispositivo | **3 de 3** | 0 | 0 de 16 |

A foto, sozinha, era **estatisticamente igual** à da aprovada. **O que faltou foi o lettering, não a
fotografia.**

**Todo prompt leva um bloco `THE LETTERING`**, com a string exata, e um bloco de campo reservado.
Modelo forte em lettering: `gemini-3-pro-image`. Se ele escorregar num acento, corrige-se por `--ref`
sobre a própria imagem — nunca se volta a carimbar por fora.

```
COMPOSITION AND THE RESERVED TEXT COLUMN.
The <LEFT> band, from <x0>% to <x1>% of the frame width and from <y0>% to <y1>% of the frame
height, is a RESERVED LETTERING FIELD: it contains only dark, out-of-focus background and
nothing else. No face, no hair, no hand, no object and no bright highlight may enter this
rectangle. Everything physical is pushed out of it.

THE LETTERING.
Rendered inside the image as real graphic-design typography, occupying the reserved field, in
TWO left-aligned lines set in a HEAVY CONDENSED GROTESQUE display face, ALL CAPS, very tight
letter-spacing, in the style of Archivo Black or Anton. The type is the second-largest presence
in the frame after the face.
Line 1, cap height about 12% of the frame height, pure white:
<LINHA 1 EM CAIXA ALTA>
Line 2, directly beneath it, cap height about 14% of the frame height:
<LINHA 2 EM CAIXA ALTA>
In line 2 the words <X> and <Y> are pure white and the word <ÂNCORA> is the accent color <HEX de identidade-visual.md>.
Every glyph carries real depth: a crisp dark outline roughly 4 pixels thick, a hard drop shadow
offset down and to the right, and a subtle top-lit bevel so the letterforms feel physically
embossed above the photograph. Correct accents for the channel's language. The lettering is
clean, perfectly legible and never overlaps the face, the hair or the object.
```

**Os quatro pisos do lettering** (abaixo de qualquer um, o `yt-design-thumb` reprova):
- **cap-height ≥ 15px quando reduzido a 200px** de largura;
- **área do bloco ≥ 18%** do quadro;
- **hierarquia de TAMANHO ≥ 2,5×** entre a maior e a menor linha — cor **não** é hierarquia (as
  reprovadas hierarquizavam só por cor e deram razão 1,00×);
- **um dispositivo de separação, sempre**: contorno pesado + sombra dura, ou barra sólida de
  marca-texto, ou bevel/gradiente metálico. Lettering chapado sem dispositivo: **0 de 16** capas
  boas, **3 de 3** reprovadas na referência.

🔴 **Luminária física visível no quadro, não "tela fora de foco".** 7 de 9 prompts de um lote
pediram *"an out-of-focus screen glowing"* e **0 de 9** pediram uma luminária real — o resultado foi
fundo morto. Peça `one visible practical lamp glowing hot at the <edge>` e `LARGE, bright, generous
bokeh orbs`, para o fundo ler como profundidade luminosa.

> ⚙️ **Credenciais.** `gerar_thumb.py` lê `$YTG_CONFIG_DIR/.env.images` (fora do vault, `chmod
> 600`), com `OPENAI_API_KEY` e `GEMINI_API_KEY`. Sem elas o script sai com `falta OPENAI_API_KEY` /
> `falta GEMINI_API_KEY`. Se o Gemini devolver `429 RESOURCE_EXHAUSTED` em **todos** os modelos, a
> chave é válida mas falta **billing** no projeto do Google AI Studio.

```bash
$PY $S/gerar_thumb.py \
  --slug <slug> --prompt-file packaging/<slug>/PROMPT.md \
  --ref assets/rosto/foto-base.png \
  --modelos gemini-3-pro-image,nano-banana-pro-preview,gpt-image-2 --n 2
```

**Leitura dos modelos** (medida num canal de referência; remeça quando trocar de versão):

| eixo | tende a vencer | nota |
|---|---|---|
| **rosto grande + expressão** | `gpt-image-2` | entrega o rosto dominante e a boca aberta; o gemini tende a deixar o rosto pequeno e distante |
| **lettering e relevo** | `gpt-image-2` | contorno mais grosso, marca-texto mais convincente, pele com especular |
| **semelhança do cabelo** | `gemini-3-pro-image` | o gpt tende a alisar cabelo com textura |
| **brilho do quadro** | `gemini-3-pro-image` | o gpt tende a escurecer |

🔴 **Não confie numa ordem de modelos medida num eixo só, nem sobre imagem cortada:** pedir `1536x1024`
(3:2) e cortar para 16:9 joga fora **33% da altura**; o script pede `1792x1024`, corte de **1,6%**.

**Regra prática:** gere nos DOIS. `gpt-image-2` para o par rosto+lettering, `gemini-3-pro-image`
quando o cabelo tiver que fechar. `chatgpt-image-latest` existe na API e é o modelo do ChatGPT web,
mas exige **verificação de organização** em platform.openai.com/settings/organization/general.

- **Nenhuma variante é descartada.** Cada PNG sai com `.json` irmão (modelo, prompt, refs, carimbo,
  assinatura). O motor recusa gerar o mesmo prompt duas vezes sem `--refazer`.
- **Foto-base** sai das **próprias capas publicadas**, nunca de frame de Shorts (legenda queimada
  contamina o gerador).
- 🔴 **PAR MÍNIMO É EDIÇÃO:** para variar UMA variável, rode com `--ref <a-imagem-do-controle>`
  (`images/edits`) e mude só o parágrafo daquela variável. **Regerar com prompt "quase igual" devolve
  outra pose e outra expressão — duas variáveis mudando, e o teste vira inatribuível.**

**Quem decide:** ninguém aprova aqui. Gerar não é aprovar.

## FASE 5.5 — O LOOP DE LAPIDAÇÃO

🔴 **Gerar não é o fim, é o primeiro rascunho.** O que um humano faz por fora, no ChatGPT, e que um
motor que entrega o primeiro lote e para não faz: **olhar o resultado e mandar corrigir, muitas
vezes, até lapidar.** A diferença nunca foi o modelo sozinho; é a **ausência do loop**.

### A ordem, que separa as variáveis

1. **Mecanismo e conceitos** (FASES 2–3).
2. **Esqueletos** das possibilidades que saíram dos conceitos (FASE 4).
3. **Imagem-base SEM texto — já pensada com o vão do texto** (o campo reservado do prompt).
   Escolhe-se a fotografia vencedora **antes** de gastar iteração em lettering.
4. **Encaixar o texto** na base escolhida, via `--ref` sobre ela.
5. **Lapidar em ciclos** (abaixo).
6. **Auditoria decide** (FASE 6).

**Por que a base vem antes do texto:** pedir foto+texto de uma vez faz cada regeração mudar tudo ao
mesmo tempo, e nada é atribuível. Fixando a base e editando com `--ref`, cada ciclo mexe em **uma**
variável. É a regra 5 aplicada ao refino.

### O ciclo (repita até a auditoria aprovar ou 2 ciclos não melhorarem nada)

```bash
# 1. MEDIR o que dá para medir
$PY $S/auditar_thumb.py packaging/_thumbs/<slug>/<atual>.png

# 2. OLHAR o que não dá: recorte a caixa do texto, amplie 2x, e confira relevo, fonte e acento
# 3. CORRIGIR por EDIÇÃO — nunca regerando do zero
$PY $S/gerar_thumb.py --slug <slug> \
  --prompt-file packaging/<slug>/PROMPT-ciclo-N.md \
  --ref packaging/_thumbs/<slug>/<atual>.png \
  --modelos gpt-image-2 --n 2 --refazer
```

**O prompt do ciclo N descreve só o DELTA**, não a capa inteira: *"keep everything identical;
increase the cap height of line 1 to 15% of frame height and thicken the dark outline"*. Prompt
inteiro reescrito = capa nova = ciclo perdido.

**Os seis aspectos que cada ciclo audita** (nomeie qual está corrigindo — um por ciclo):
iluminação · elementos e composição · texto (a redação) · tipografia (fonte, peso, caixa) · relevo e
legibilidade · fidelidade do rosto.

**Quem decide:** o `yt-design-thumb` reprova por aspecto e o `yt-packaging-chefe` escolhe qual
corrigir primeiro. **Registre cada ciclo** — `PROMPT-ciclo-N.md` + a imagem — porque a sequência é o
que ensina o motor; um lote sem histórico de ciclos não deixa lição.

## FASE 6 — TESTE DE RAIL a 200px (o único gate que aprova capa)

🔴 **O gate tem régua automática, validada contra veredito humano** no canal de referência (aprova as
capas publicadas e a que o dono aprovou por fora, reprova as 3 que ele rejeitou — **8 de 8**):

```bash
$PY $S/auditar_thumb.py packaging/_thumbs/<slug>/*.png
```

Pisos: **cap ≥15px a 200px · área ≥18% · hierarquia ≥2,5×**. `cama > 50` avisa que o texto caiu
sobre matéria clara — aí contorno pesado ou barra de marca-texto deixa de ser opção.
⚠️ **O script não julga relevo** (contorno/sombra/bevel): duas métricas foram tentadas e as duas
falharam a calibração. Isso se confere no zoom, com o olho.

```bash
$PY $S/pasto.py rail packaging/_thumbs/<slug>/<variante>.png --ids <id1,id2,id3,id4> --n 4
# → packaging/_thumbs/_rail/<variante>-rail200.png  + brilho, delta da mediana do pasto e a vizinha
#   de brilho mais próximo
```

A candidata entra **no meio da coluna VERTICAL**, com as vizinhas reais em volta. Vertical porque o
feed empilha: **empilhado o olho compara mancha; lado a lado ele compara detalhe**.

⚠️ **200px é o piso real do rail** (regime de viewport 1024–1240). 250px era 25% otimista; `168×94`
existe no payload e **não é renderizado em superfície nenhuma**. Toda régua de px é inválida se não
declarar **largura E ALTURA** da janela — e **nunca meça layout por `resize`**.

Confira no PNG, não no número: **altura de glifo** legível a 200px · **nada informacional em
ciano/azul** · nenhum **empate** de saliência · o máximo global continua o máximo global.
Veredito por vizinha: **SALTA | DESAPARECE**, nomeando a vizinha da qual você não a distingue.

🔴 **GATE HUMANO — quem aprova é o dono do canal, olhando o PNG.** O delta de brilho contra a mediana
do pasto é evidência, não veredito. **O texto da capa e o título são dele.**

## FASE 7 — TÍTULO E TAGS

**Título — a régua é POSIÇÃO, não comprimento.** Só os **~29 primeiros caracteres** aparecem sempre
(janela 1024); no pior caso o corte é em **@19**. A **promessa inteira tem que caber ali**; a cauda só
categoriza. Comprimento nunca foi a restrição.

- **Cláusula de transferência obrigatória** (o que o espectador ganha/passa a ter: grátis, posse,
  dinheiro, status); **o token é livre**.
- **Dêitico é caractere jogado fora** ("essa", "esse"): aponta para uma capa que a 200px ainda não
  foi decodificada.
- **Parêntese fechando** mediu 2,2× na referência — não gaste com piada (a piada é da capa; um
  parêntese no char 79–98 ninguém do rail lê).
- **Fora (ou só como braço de teste):** frame de economia, 1ª pessoa (0,63× na referência), query de
  busca crua como manchete (0/42 usavam lá; quem usava fazia 0,34×), construção literária, token
  saturado do cluster em fadiga, e qualquer token que o acervo do canal mediu abaixo de 1× dentro da
  era. **O termo não some — MIGRA** para descrição, chapters e tags, onde é indexado de graça.
- Escreva a **tabela de corte**: o que cai em @19, @29 e @47. Se a promessa não está fechada em @29,
  o título está errado, por mais bonito que seja inteiro.

**Tags:** são **conjunto**, não ordem (`videos.list` devolve alfabético — "1ª tag = cluster" é
inverificável). São **higiene de categorização, não frente de alcance** quando a busca é minoria da
entrega (meça na Fase 1). Ponha ali os termos-mãe que você tirou da manchete.

**Delegue ao `yt-plataforma`** qualquer afirmação sobre entrega, superfície, janela ou A/B — ele é o
freio contra folclore ("tag traz alcance", "isso reseta o algoritmo", "o CTR decidiu o A/B").
**Quem decide:** o dono assina o título. O `yt-packaging-chefe` entrega a tabela de corte e a
conformidade. Gravar título/descrição/tags no vídeo é com `youtube-geo-growth` ou `youtube-launch-ready`.

## FASE 8 — PRÉ-REGISTRO E FECHAMENTO DE LINHA

**O pré-registro se escreve ANTES do vídeo existir e ANTES de qualquer dado**, em
`packaging/<slug>/PRE-REGISTRO.md`. Ele tem que conter:

1. **Os braços**, numa escada monotônica (nenhuma divergência → **uma** variável → todas). O Test &
   Compare tem **3 slots e compara só entre eles** — não existe baseline externa, então **a capa da
   casa ocupa um slot**, e o controle é a casa REAL (calibre o brilho dele contra a mediana medida do
   pasto, não contra a impressão de "está com cara de canal").
2. **Modo `Thumbnail only`.** Testar título e capa juntos varia duas coisas e destrói a atribuição.
   ⚠️ Sem vencedor claro, o YouTube serve a **primeira opção subida** → suba o controle primeiro.
3. **O critério, escrito antes do dado:** métrica = **watch time share**, com o piso de impressões no
   braço menor, a **potência** (o piso detecta o efeito procurado?) e o que cada resultado faz mudar.
   Um critério que se move depois de ver o número é justificativa.
4. **A regra de leitura:** só se lê quando **o YouTube declarar o experimento concluído** (*Winner /
   Performed Same / Inconclusive*); "Inconclusive" é resultado válido, nunca empate favorável.
   **Encerrar manualmente ao ver a diferença (*optional stopping*) invalida o teste** — vira
   observação, não achado. Nada se compara entre superfícies diferentes (CTR de browse ~9% ×
   sugeridos ~2,6% na referência).
5. **O que o teste NÃO responde** — escrito explicitamente, para ninguém colher conclusão que ele não
   plantou.
6. **O confound checado**: o braço divergente não pode se apoiar num objeto saturado (troque o objeto
   do cluster por um do mesmo tema que não esteja no pasto — na referência, essa troca ainda
   **melhorou** a anomalia: +10,9 → +31,4 de brilho contra a mediana).

**Fechar a linha no `packaging/LEDGER.md`:** data · vídeo · título publicado · conceito de capa ·
P·B·V · **CTR (Studio, à mão)** · descoberta (`traffic.py <videoId> <dias>`) · Test & Compare ·
**lição**. E a pergunta que fecha tudo:

> **Qual régua isso confirma ou derruba?** Se muda alguma coisa, a correção vai para
> `packaging/REGUAS.md` (régua · status · n · janela · data · comando) — não fica só no placar.
> **Um achado que não muda um arquivo não aconteceu.**

**Quem decide:** o `yt-packaging-chefe` fecha a linha; o dono dá o veredito sobre a lição.

---

## Os 5 agentes — quem chamar, com qual pergunta

| Agente | Chame quando | A pergunta que você manda |
|---|---|---|
| **`yt-packaging-chefe`** | sempre — ele rege o Sprint e **decide** quando dois discordam | "embale este vídeo" / "quem ganha nesta divergência?" |
| **`yt-comportamento-humano`** | Fase 2 e sempre que a pergunta for **por que alguém clicaria** | "qual mecanismo, com status e tradução de imagem?" |
| **`yt-design-thumb`** | Fase 3 (antes de gerar) e Fase 6 (depois) — dono do gate e do rail | "esse conceito diverge do pasto? sobrevive a 200px?" |
| **`yt-comportamento-espectador`** | quando o par entra no gate — **veto** sobre clique sem permanência | "esse par traz o público certo e ele fica?" |
| **`yt-plataforma`** | toda afirmação sobre entrega, superfície, janela, A/B ou Analytics | "isso faz o YouTube entregar mais? quem disse tem lastro?" |

## Fora do runbook: autópsia e repaginação

- **"O vídeo morreu, por quê?"** → Fase 1 (o pasto da época) + `traffic.py` + `bin/yt analytics
  <videoId>` e o diagnóstico do `yt-design-thumb` sobre a capa. Procure **empate de saliência**, logo
  de terceiro que morre a 200px, frame de perda, segundo passo de raciocínio e "é o molde". Feche
  linha no LEDGER com a lição.
- **"Vale trocar a capa depois?"** → se o browse do canal é recurso de janela (na referência, 97,2%
  dele ia para vídeo com ≤13 dias), **depois do dia 14 não há browse a recuperar** — a troca tardia é
  a **segura** e a de **menor teto** (move só busca e sugeridos). A única forma de testar capa **com
  browse na mesa** é o A/B nativo, dentro da janela.
- **Título de vídeo com tração fica travado** — nesse caso a recapa carrega a promessa sozinha.
