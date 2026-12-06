# A LEI DO PROTAGONISTA — a cena REPRESENTA o que ele está dizendo

_Cravada em 2026-08-25, depois da segunda reprovação do dono do canal no mesmo vídeo. Esta lei vem
ANTES de qualquer outra deste repositório. Quando ela conflitar com outra regra, ela ganha._

## A reprovação, na palavra dele

> *"Os textos de TODOS os motions estão totalmente sem nexo. Parece alguém com dislexia
> escrevendo. É literalmente como se fossem ECOS, nada a ver com o que está sendo falado. E os
> motions não servem pra ser eco, eles servem pra ser um GANCHO DE ATENÇÃO, um gancho de
> retenção. As cenas precisam aparecer como PROTAGONISTA do que está sendo falado."*

E a direção, com o exemplo que resolve tudo:

> *"Eu estou falando 'nesse sistema aqui a gente desenvolve agentes de IA vivos'. Nesse momento
> apareceria na tela uma animação de agentes de IA em grafos, mandando sinais um pro outro,
> representando o agente de IA dentro de um sistema vivo."*

## O diagnóstico: TEXTO é eco; DESENHO é protagonista

O defeito não era escolher a frase errada — era **escrever frase**. Uma frase na tela chega ao
espectador DEPOIS que o ouvido já recebeu a informação: ela só pode repetir (pantomima) ou
divergir (aleatório). Nos dois casos ela fica *atrás* da fala. É isso que soa como eco.

O desenho chega ao mesmo tempo e por outro canal. Ele **mostra a coisa** enquanto a boca
**nomeia a coisa**. Aí o motion vira o que ele tem que ser: o gancho que segura o olho.

| ele diz | ❌ ECO (o que eu fiz) | ✅ PROTAGONISTA (o certo) |
|---|---|---|
| "agentes de IA vivos num sistema" | card escrito `AGENTES VIVOS` | um GRAFO de agentes trocando sinais, nós acendendo em cascata |
| "a IA respondia em blocos gigantes" | `BOLHA: VEM 600 · DEIXE 200` | um balão ENORME de texto que se PARTE em balões curtos |
| "ela abre um caso e chama a consultora" | `A IA ESCALA PRO HUMANO` | a conversa BIFURCA: um ramo sai da linha e vai para um avatar humano |
| "cadência de 2h, 24h, 72h e 7 dias" | `CADÊNCIA NÃO É MANDAR OI 4×` | uma linha do tempo com 4 pulsos disparando em intervalos crescentes |
| "o roteador lê a intenção e distribui" | `DIGITE 1 — VENDAS` | a mensagem chega, o nó do roteador PULSA e dispara para 3 agentes |
| "615 estrelas, 20 contribuidores" | `3.600 h` | estrelas caindo num contador + avatares se ligando ao repo |

## AS SEIS REGRAS

**1. Desenhe a COISA, não a frase.** Antes de projetar qualquer cena, responda: *"que objeto,
sistema ou processo ele está descrevendo agora?"* — e desenhe **esse** objeto em movimento. Se a
resposta for "um conceito abstrato", procure a metáfora física do conceito. Nunca a palavra.

**2. Texto é EXCEÇÃO, e quando existe é RÓTULO, não frase.** Permitido: nomear uma peça do
desenho (`ROTEADOR`, `2h`, `R$ 40.000`, `NVMe 4`) — três palavras no máximo, colado no elemento
que nomeia. Proibido: frase, aforismo, tese, trocadilho, "carimbo conceitual", qualquer coisa que
se leia como legenda. **Se a cena precisa de uma frase para se explicar, o desenho falhou.**

**3. Zero entidade que não sai da boca dele.** Marca, número, nome ou dado que ele não pronuncia
no vídeo INTEIRO não entra — nem em rótulo. (Grep na transcrição completa, não só na janela.)

**4. Sincronia de CONSTRUÇÃO, não de pico.** O desenho se monta enquanto ele descreve: cada peça
nasce no beat da palavra que a nomeia. O espectador vê a frase virar imagem em tempo real. Isso
substitui a lógica antiga de "cena entra, dá um pico, sai".

**5. Nada em silêncio.** Cena que cai em trecho sem fala não tem o que representar. Se o enxame
precisa de densidade ali, ela é a continuação do desenho da frase anterior — o mesmo objeto ainda
vivo, não um objeto novo.

**6. O enxame de abertura é um teaser das FALAS.** Cada cena dos primeiros segundos é a
representação visual de uma frase dele, na ordem em que ele as diz. Densidade continua sendo lei;
o que muda é que agora cada cena mostra a coisa em vez de escrever sobre ela.

## OS DOIS TESTES (rodar antes de renderizar, sempre)

**Teste do MUDO.** Corte o som e olhe a cena. *Um estranho consegue dizer sobre o que ele está
falando?* Se a resposta depende de ler texto, a cena é eco.

**Teste do ECO.** Leia em voz alta a frase que ele diz e, em seguida, só o texto da cena. *Soou
como a mesma coisa dita duas vezes, ou como uma segunda voz falando por cima?* Qualquer um dos
dois: morreu. O texto tem que soar como **etiqueta de uma peça do desenho** — ou não existir.

## O que isto REVOGA

- Revoga a leitura da anti-pantomima que me levou a **inventar frases diferentes da fala** para
  fugir da redundância. A anti-pantomima continua valendo para TEXTO (não legende), e deixa de
  valer como pressão para divergir: a cena agora acompanha a fala pelo DESENHO.
  (a cena encena o que a fala diz; o enxame não inventa argumento, carimba a fala.)
- Revoga o padrão "lettering como cena". `MotionLettering` deixa de ser cena e vira recurso raro,
  reservado a uma frase-soco que ele de fato DIZ com aquelas palavras.
- Mantém intactas as leis de composição (não cobrir a boca, corredor medido, scrim, piso de
  legibilidade, sem sobreposição, cache por conteúdo) — elas são sobre onde a cena pousa, não
  sobre o que ela diz.
