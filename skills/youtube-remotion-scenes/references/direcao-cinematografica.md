# CARTA DO DIRETOR — a linha, o respiro e o orçamento

_Cravada em 2026-11-11 a partir do vídeo do Breno Perrucho com o editor Gabriel Saab
(`LK1GKHCdNAA`): o que eles ENSINAM sobre edição + o que a edição deles FAZ, medido quadro a
quadro._

Esta carta decide **onde** e **quanto** editar. O **que** a cena mostra continua sendo da
`doutrina-protagonista.md` (a cena desenha a coisa que ele diz) — essa lei não muda e vence.

## 1. A linha de pesca (o modelo mental)

Capa e título são a isca. Os primeiros 30s são a fisgada. **O peixe vai embora depois da
fisgada** — e de dois jeitos opostos:

| defeito | o que é | como o canal comete |
|---|---|---|
| **linha frouxa** | tempo demais sem estímulo novo; a curva inclina para zero | vãos de 100-240s sem cena nenhuma (medido nos EDLs de 14 e 16/set) |
| **linha rebentada** | corte a cada meio segundo, efeito em toda frase, zoom sem parar; cansa | enxame que vira confete; cenas que parecem aleatórias (comentário real do público) |

*"Quando você muda o estímulo, o foco reseta."* O trabalho é **alternância de padrões**.

Isto **não afrouxa o piso que o dono do canal cravou** (densidade de motion é medida, não sentida:
cobertura de 30%, enxame cheio, nenhum buraco de 90s — entregar pouco é preguiça). A carta
acrescenta o que faltava ao piso: um **teto** (rajada sem respiro cansa), a **variedade** (dez
cenas do mesmo tipo não resetam a atenção dez vezes) e o **custo** (um vão se fecha primeiro com
o que é barato). O `checar_ritmo.py` mede piso e teto na mesma passada.

## 2. As réguas (medidas na referência, 32min, 475 trocas)

| o quê | referência | régua do canal |
|---|---|---|
| plano típico | mediana 2,2s · 90% abaixo de 9s | em câmera, nada parado além de **30s**; em tela, **75s** |
| respiro | 20% do TEMPO em planos acima de 20s | depois de rajada vem calma; máx. **5 cenas em 30s** fora do hook |
| cobertura | inserts e motion dominam o corpo | **≥ 30%** do vídeo com estímulo (cena, prova, diagrama ou punch-in) |
| hook 0-30s | **7 trocas**, cada uma de um TIPO diferente | variedade vence contagem: nunca dois estímulos do mesmo tipo seguidos |
| corpo | 17-18 trocas/min | densidade na frente; 1º terço ≥ último terço |
| bloco de venda/conexão | cai para **8,8/min**, planos de 30-45s | o CTA é calmo de propósito: rosto, olho no olho, quase sem motion |

## 3. O cardápio de estímulos (do mais barato ao mais caro)

Preencha a linha de cima para baixo. Só desça um degrau quando o de cima não resolve.

| custo | estímulo | quando | ferramenta |
|---|---|---|---|
| zero | **pausa de tensão** antes da fala-chave | 1 a cada ~2,5min, no máximo | `detect_cuts.py --respiro` (skill youtube-auto-cut) |
| zero | **punch-in** (reenquadrar o footage) | câmera parada > 30s; região da tela que ele cita | `punch_in.py` |
| baixo | **prova** (print real, clipe de terceiro com o rosto dele em miniatura) | toda citação de manchete, número, pessoa | `MotionProva` |
| baixo | **cena da biblioteca** (mp4 pronto) | a fala bate 100% com a cena | `biblioteca-motions/INDEX.md` |
| baixo | **rótulo de conceito** (≤3 palavras que ele pronuncia, ao lado do rosto) | quando ele NOMEIA um conceito ou anuncia uma parte | `MotionLettering` (uso raro) |
| médio | **diagrama contínuo** (um desenho só, que se constrói por 30-60s) | toda explicação abstrata longa | `MotionDiagramaFlow` |
| alto | **cena nova ★★** | os 3-5 picos do argumento + o hook | Remotion, `fx.tsx` |
| alto, pago | **cena-metáfora filmada por IA** | a metáfora-mãe do vídeo, quando não dá para gravar | skill `higgsfield-generate` — GATE (custa dinheiro) |

Três leituras que a referência confirma e o canal ainda erra:

- **Explicação abstrata é UM diagrama longo, não dez overlays curtos.** O trecho mais "parado"
  da referência (56s) é um diagrama contínuo se construindo. Um desenho que evolui segura mais
  que confete — e custa uma cena, não dez.
- **Tela compartilhada tem um ponto focal.** Fundo escuro, rosto pequeno e FIXO no canto,
  aproximação na região citada com o resto borrado/escurecido, e um marcador (círculo, seta,
  numeração). O zoom tem motivo: ele aponta para o que a boca está dizendo. Zoom sem alvo é o
  "zoom estranho" de que o público reclamou.
- **A metáfora-mãe volta.** A pescaria aparece no início do bloco, some, e retorna três vezes.
  Uma cena-mãe que reaparece amarra o vídeo e amortiza o custo de construí-la.

## 4. Tensão e respiro

*"Um editor iniciante vai querer tirar todas as pausas."* A pausa antes de algo importante faz o
espectador perceber que vem coisa — e dá tempo de absorver o que veio antes.

- O corte de silêncio continua agressivo (a régua medida do canal não muda). O que entra é a
  **exceção aprovada**: até ~1 pausa de tensão a cada 2,5min, de até 0,9s, escolhida entre as
  candidatas que o `detect_cuts.py` (skill youtube-auto-cut) lista (pausa depois de pergunta ou anúncio).
- **Nenhuma cena cai em cima do respiro.** A pausa é o estímulo; cobrir com motion a desfaz.
- **Som:** efeito em toda frase é linha rebentada. Segue a decisão do dono do canal (no canal de referência: master sem SFX).
- Na referência o bloco do Saab abre com ~20s de imagem e música **sem fala nenhuma** (pausa de
  4,7s): o respiro mais longo do vídeo está logo antes da parte mais densa.

## 5. Transições

Corte seco é o padrão — é o que as tiras da referência mostram na imensa maioria das 475
trocas. Transição "com efeito" aparece só onde o **assunto** muda, e sempre com função:

| virada | transição |
|---|---|
| nova parte do vídeo | cartão de seção em fundo escuro (o roteiro das partes, com a atual acesa) |
| novo lugar/cenário | borrão de movimento de um plano para o outro |
| dentro de um diagrama | afasta para mostrar o todo → aproxima na peça seguinte |
| entra o conceito | o footage desfoca e o nome do conceito assenta por cima |

Transição decorativa entre duas falas do mesmo assunto não existe. Se não há virada, é corte.

## 6. A abertura (o que a edição deve à promessa)

A intro precisa de **gancho** (uma contradição), **prova** e **diferencial**. A hierarquia da
prova, da mais fraca para a imbatível: repetir a pergunta do título → mostrar que vai acontecer
→ **antecipar 1-2s do melhor momento do vídeo**. O que o editor faz com isso:

1. **Teaser do resultado:** ache no corpo o plano que paga a promessa (o sistema rodando, o
   número na tela) e insira 1-2s dele dentro dos primeiros 30s. É prova, e é o estímulo mais
   forte do hook.
2. **Sinal de esforço:** edição visivelmente cuidada no arranque é, ela mesma, diferencial.
3. **Enxame por variedade:** a lei do enxame segue (6-7 batidas em 13s, uma por fala); o que
   entra é que cada batida é de um TIPO (prova, desenho, punch-in, teaser, rótulo). Dois do
   mesmo tipo em sequência = refazer. É a variedade que tira a cara de "animação aleatória".

## 7. O fim

A terceira moeda do YouTube é o **tempo de sessão no canal**. A referência termina apontando o
próximo vídeo, sem despedida. O último plano do master é a tela final com o vídeo seguinte; nada
de motion depois dela.

## 8. O orçamento (como editar gastando pouco)

1. **Script antes de modelo.** `medir_edicao.py` (skill youtube-learn-from-videos), `classificar_footage.py`, `checar_ritmo.py`,
   `validar_edl.py` e `achar_ancora.py` respondem com números. Só abra imagem para decidir o que
   número não decide.
2. **Tira antes de frame.** Uma tira de 30 quadros custa o mesmo que um frame solto.
3. **Contexto por índice.** Leia esta carta + `doutrina-protagonista.md` + o `MEMORY.md`
   (o índice). Abra uma memória `feedback-*` ou uma RODADA de `doutrina-cenas.md` só quando a
   linha do índice toca a tarefa da vez (`grep` pelo título). Ler as 185 memórias inteiras custa
   mais que editar o vídeo.
4. **Esforço máximo só onde decide:** o mapa de cenas e as cenas ★★. Transcrição, âncoras,
   validação, render e montagem são mecânicos — um agente só, sem time.
5. **Ordem de preenchimento:** corte → respiros → teaser → punch-ins → provas → biblioteca →
   diagramas → cenas novas. O `checar_ritmo.py` roda depois de cada degrau; quando ele se cala,
   pare de adicionar.
