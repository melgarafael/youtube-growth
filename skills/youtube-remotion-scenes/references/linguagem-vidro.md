# LINGUAGEM v2 — VIDRO (acento único · vidro líquido · deslize)

_Linguagem padrão das cenas novas, decidida num canal de referência depois de medir um vídeo
público de edição com vidro líquido e o fluxo aberto github.com/LeiteZ/fluxo-de-edicao (MIT).
Código: `project/src/vidro.tsx` · tokens: `project/src/marca.ts` · cena-modelo: `MotionVidro`._

> **A paleta é do canal do usuário, não do kit.** O ciano `#3FE0F0` e as fontes Geist/Geist Mono
> são só o PADRÃO de fábrica. As cores e fontes vêm de `project/src/marca.ts`, que
> `scripts/aplicar_marca.py <vault>/identidade-visual.md` gera a partir do bloco YAML de tokens
> do vault (rode de novo sempre que a identidade mudar). Chave com `_(a definir)_` ou ausente
> fica no padrão. Mapeamento:
>
> | chave em identidade-visual.md | token em marca.ts (`VIDRO.*`) | uso |
> |---|---|---|
> | `fundo` | `bg` | centro do fundo de cena cheia |
> | `fundo_2` | `bg2` | borda do fundo **e base do cartão de vidro** |
> | `texto` | `tinta` | texto principal |
> | `texto_suave` | `apagado` | texto secundário |
> | `acento` | `acento` | O acento. Único. |
> | `apoio` | `acentoFundo` | borda, glow, atmosfera — nunca texto que carrega informação |
> | `alerta` | `perigo` | só "o caminho errado" |
> | — | `tintaSobreAcento` | calculado: o de maior contraste sobre o acento |
> | `fonte_titulo` / `fonte_texto` / `fonte_mono` | `SANS` (= título) / `FONTE_TEXTO` / `MONO` | família do Google Fonts; o script confere se existe e escolhe pesos que ela tem |
> | `fonte_display_thumb` | `FONTE_DISPLAY_THUMB` | só referência — capa não é motion |
>
> **Regra de código:** cena nova usa `VIDRO.*` e `comAlfa(VIDRO.acento, a)` (ambos de `./vidro`)
> — **nunca hex literal**. Hex chumbado não acompanha a marca do usuário.
> VIDRO pressupõe fundo escuro e cartão escuro translúcido; se a marca for clara, preencha também
> `fundo_2` claro (o cartão passa a ser claro) e confira o contraste num still antes de renderizar.

Esta carta decide **como a cena se parece e se move**. O **que** ela mostra continua sendo da
`doutrina-protagonista.md` (a cena desenha a coisa que ele diz) e **onde/quanto** editar, da
`direcao-cinematografica.md`. As cenas antigas (kinetic, `fx.tsx`) seguem rodando; **cena nova
nasce daqui**. Misturar as duas linguagens no mesmo vídeo é defeito — ver §7.

## 1. As quatro trocas

| antes (kinetic) | agora (vidro) | por quê |
|---|---|---|
| 4 acentos (dourado, ciano, verde, vermelho) | **1 acento** (`VIDRO.acento`; padrão ciano `#3FE0F0`) | um acento vira assinatura; quatro viram enfeite |
| pancada: flash + tremida + ricochete | **deslize**: entra borrado, assenta longo, sai atravessando | a referência não tem um flash nem uma tremida em 8:45 |
| scrim ou cartão chapado | **vidro líquido** que desfoca o que está atrás | o desfoque faz o cartão ler como parte da imagem |
| fundo chapado na cena cheia | **fundo com profundidade** (brilho, poeira, barras desfocadas) | cena cheia parada continua viva |

## 2. Cor
- **O acento é a única cor.** `VIDRO.acento` no que importa (o número, a palavra-chave, o ponto do
  rótulo, a pílula). Todo o resto é branco, cinza-azulado ou vidro.
- **`VIDRO.perigo` (vermelho) não é segunda cor de marca.** Só aparece para "o caminho errado":
  o erro, o vilão do vídeo, o que o apresentador recomenda NÃO fazer. Se a cena não é sobre o vilão, não
  tem vermelho.
- As cores extras do kinetic legado (dourado, verde-dinheiro, vermelho-YT) não entram em cena nova.
- Esta decisão vale para a EDIÇÃO. Capa/thumb segue a identidade visual do canal (thumbnail-lab).

## 3. Movimento — deslize
Curvas em `vidro.tsx`: `DESLIZE` (entra rápido, assenta longo, **sem overshoot**), `SAIDA`
(acelera para fora), `PASSEIO` (deslocamento dentro da cena).

| o quê | quanto | regra |
|---|---|---|
| entrada de elemento | ~15-18 frames | opacidade resolve nos primeiros 35% do caminho |
| saída | ~8-10 frames, mais rápida que a entrada | **atravessa**: continua na direção em que entrou |
| cascata entre irmãos | 3-4 frames | o próximo começa antes de o anterior assentar |
| texto no ritmo da fala | 6-12 frames por palavra | a palavra entra NA palavra (tempo da transcrição) |
| câmera/deriva | 1,5-3,5 s | lenta por baixo de entradas rápidas — o contraste é a fluidez |
| leitura | segura 1-1,5 s depois da última palavra | letreiro não sai colado na fala |

- **Borrão de movimento real** (`<Borrao>`, Remotion 4.0.545): o conteúdo é amostrado em frações
  de frame. O componente filho precisa chamar `useCurrentFrame()` dentro dele. Custo medido: uma
  cena de 4 s foi de 15 s para 33 s de render (2,2×). Alpha preservado em ProRes 4444.
- **Um protagonista por vez.** Em cada instante, um elemento chama a atenção; o resto assenta.
- **Nada se move em linha reta** além de deriva e do que segue um progresso (barra, contagem).
- **Proibido em cena nova:** `useImpact`, `Flash` de quadro inteiro, tremida, `Ricochet`, mola com
  overshoot. Flash, se existir, fica no próprio elemento — de quadro inteiro sobre o apresentador
  parece defeito.

## 4. Vidro líquido
`<Vidro>`: translúcido na cor de `fundo_2`, fio de luz no topo, o acento refratado na base, reflexo que varre
na entrada (`brilho`), raio grande, sombra longa e macia.

- **O desfoque do fundo tem dois caminhos.** Cena cheia: o `backdrop-filter` desfoca o `<Fundo>`
  (os dois estão na mesma composição). Overlay: o Remotion não enxerga o footage — marque a cena
  com `"glass": true` no EDL e a montagem (`build_video.py`) desfoca o vídeo usando o alpha do
  próprio cartão como máscara.
- **Nenhum ancestral do `<Vidro>` pode ter `opacity < 1`** (isola o grupo e o desfoque some).
  Opacidade vai no `style` do próprio vidro; no pai, só `transform`.
- **Tela clara pede vidro denso.** `telaClara: true` (densidade 0,86). Medido sobre página branca:
  texto secundário 6,5:1, branco 12:1, ciano 8:1 (piso 4,5:1) — com a paleta padrão; com a do canal, meça de novo.
- **Onde o cartão pode ficar** (reconcilia com a regra "overlay é scrim, não card", que segue
  valendo): só no **terço vazio** do quadro — nunca sobre boca, mãos ou o rosto. Sobre o corpo
  dele, continua sendo scrim. Em screencast com a bolha da câmera, o cartão vai do lado oposto à
  bolha (`camera.py --rostos <video>` diz o lado).
- Poucos componentes, muito repetidos: o mesmo cartão em estados diferentes vale mais que dez
  desenhos diferentes. Rótulo em `MONO`, título em `SANS` — duas fontes (as do canal, via marca.ts).

## 5. Fundo com profundidade
`<Fundo>`: três planos à deriva — brilho ao fundo, poeira no meio (a de longe menor e
desfocada), barras desfocadas na frente, sempre na periferia. Nada atravessa a área de
interesse. O que continua se movendo depois que tudo entrou tem motivo; não é flutuar por flutuar.

## 6. Câmera casada com a cena (`scripts/camera.py`)
Roda sobre o footage já cortado, antes de montar os overlays.
- **Base automática em trecho de câmera:** a cada corte o plano alterna aberto ↔ fechado (é o que
  disfarça o jump cut); deriva lenta por baixo; no plano fechado os olhos ficam a ~35% da altura.
- **Antes de cena cheia:** `antecipa` — a câmera acelera para dentro do rosto nos últimos 0,22 s.
- **Depois da cena:** `chega` — volta ainda andando e freia em 0,5 s.
- **Cartão lateral:** `lateral` — o rosto vai para o terço oposto só enquanto o cartão está na tela.
- **Palavra de ápice:** `punch` — entra um pouco acima e assenta em 0,3 s.
- **Sob cena cheia a câmera não aparece:** não planeje movimento ali.
- Nunca salto de escala no meio de um take visível; todo movimento parte de onde a câmera está;
  nunca mostrar a borda do quadro (o script trava e avisa).
- **Em screencast não existe "seguir o rosto":** lá o zoom é o punch-in com alvo
  (`punch_in.py`, a região que a boca cita).

## 7. Ofício — o que os bons editores fazem igual
Do `oficio-motion.md` do repositório fluxo-de-edicao (medido em referências profissionais) e dos clássicos.
São tendências; regra absoluta faz todo vídeo sair igual.
- **O conteúdo decide a animação.** A forma visual nasce do que está sendo explicado; se o
  conceito serviria para qualquer vídeo, refaça.
- **Antecipação e continuação** (Disney, *The Illusion of Life*): o movimento se prepara antes e
  não morre seco depois. É o `antecipa`/`chega` da câmera e a cascata das entradas.
- **Câmera fluida:** o que mais parece amador é a câmera "truncada" — vários movimentos que
  começam e terminam parados em sequência. Um emenda no outro.
- **A regra dos seis de Walter Murch** (*In the Blink of an Eye*) para decidir um corte, em ordem
  de peso: emoção, história, ritmo, para onde o olho está indo, plano bidimensional, espaço
  tridimensional. Corte que serve a emoção vence corte tecnicamente limpo.
- **Variar a forma da troca.** Nunca a mesma transição duas vezes seguidas.
- **Feedback de qualidade geral ("básico", "sem vida") pede refazer a cena, não retocar.**
- **Não misturar linguagens:** as cenas prontas da `biblioteca-motions` são kinetic. Num vídeo em
  vidro, reusar uma delas quebra a unidade — reconstrua em vidro ou deixe de fora.
_(As citações de Disney e Murch são de livro, não auditadas com página; trate como princípio, não
como citação literal.)_

## 8. O que NÃO copiamos da referência
- **O verde** — é a cor do cenário dele.
- **SFX em cada movimento** — decisão do canal de referência: master sem efeito sonoro (o dono do canal decide no seu).
- **O fim calmo** (3-5 trocas por minuto) — a régua de ritmo do canal é a da carta do diretor.
