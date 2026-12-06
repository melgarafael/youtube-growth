---
name: youtube-blessing-radar
description: Radar de parcerias "bênção" para o canal do usuário. Use quando o objetivo for encontrar, avaliar ou propor parcerias comissionadas — "que produto abençoar?", "monta a shortlist de parceiros", "prepara a proposta/mídia kit pra marca X", "quanto vale um deal com Y?". Inventaria (via API) as ferramentas/domínios que já aparecem nos vídeos do canal, aplica a régua da bênção (6 critérios + filtro de acesso), estima o spread de cada candidato, gera o mídia kit com dados reais e conduz o outreach com cadência. É a parte comercial do modelo "bênção" virada em mecanismo — o criador não precisa prospectar na mão.
---

# YouTube Blessing Radar — a parte comercial do modelo "bênção"

No modelo "bênção", o canal cresce audiência e **abençoa produtos validados de terceiros**,
com comissão sobre LTV/recorrente — receita sem produto próprio. Esta skill transforma a
parte comercial (que a maioria dos criadores nunca opera por disciplina própria) em
máquina: inventário → régua → shortlist → proposta → cadência. A doutrina completa (tese,
tensões, régua) está em `<plugin>/docs/doutrina/modelo-monetizacao-bencao.md` — **ler antes
de qualquer proposta**. As metas e a comissão-âncora do canal estão em `metas.md` do vault.

> Invocações usam `$YTG_CONFIG_DIR` (setado pela skill `connect`) e `<plugin>` = raiz do
> plugin. Rode de dentro do vault do canal; as saídas vão para `parcerias/`.

## Quando usar
- "que produto/ferramenta a gente deveria abençoar?"
- "monta a shortlist de parceiros" / "roda o radar"
- "prepara proposta/mídia kit pra <marca>"
- Nova pauta em produção que cita ferramenta paga → checar se vira bênção.

Não use para: definir a pauta (a pauta NUNCA nasce da marca — `youtube-content-pipeline`),
escrever o CTA do vídeo (`youtube-video-oferta-map`), nem medir receita
(`youtube-revenue-tracking`).

## Pré-requisito
Canal conectado pela skill `connect` (confira com `bin/yt whoami`). O script reusa a
credencial do `yt.py` do plugin — **nunca passar `scopes=` ao carregar o token** (regrava o
arquivo e apaga os escopos de Analytics).

## Fluxo

1. **Inventariar (o script faz o dado duro):**
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-blessing-radar/scripts/radar.py inventory
   ```
   Varre todos os vídeos do canal e extrai os **domínios linkados nas descrições**
   (parceiros atuais + ferramentas já citadas), com nº de vídeos e views acumuladas. Saída:
   `parcerias/inventario.json` + tabela no stdout. É o seed: **o melhor candidato a bênção é
   o que o canal já usa de graça.**

2. **Completar o funil de candidatos (julgamento do agente):**
   - Ferramentas que aparecem nos tutoriais/transcrições **sem link** na descrição (dinheiro
     na mesa — o canal já abençoa e não cobra).
   - O que a audiência pergunta nos comentários e o que `youtube-trend-radar` /
     `youtube-benchmark` mostram subindo no nicho (ferramenta quente = bênção quente).

3. **Aplicar a régua da bênção** — os 6 critérios da doutrina (usaria no próprio fluxo?
   retenção/recompra? comissão recorrente/LTV? serve ao público do canal? entra em pauta que
   já venceria sozinha? preço digno?). Falhou em UM critério, sai da shortlist.
   **Filtro de ACESSO, antes de tudo:** nome grande não é bom conteúdo. Produto fechado que
   não deixa gravar o painel nem falar de preço rende vídeo morto, por maior que seja a marca
   — **o critério é acesso ao que pode ser mostrado**. Se não dá para abrir o produto, o
   painel e a fatura na tela, não vira bênção (fonte:
   `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §C).

4. **Estimar o spread** de cada finalista. Conta: `comissão × vendas/mês plausíveis`
   (calibrar pelas views dos vídeos onde a ferramenta aparece e pela conversão observada no
   `youtube-revenue-tracking`). A âncora é a comissão da melhor parceria ativa do canal
   (`metas.md`). Priorizar **recorrente** (assinatura/SaaS/infra = spread mensal = MRR sem
   produto).

5. **Gerar o mídia kit e a proposta:**
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-blessing-radar/scripts/radar.py media-kit
   ```
   Completar `parcerias/midia-kit-dados.md` com retenção/demografia (`bin/yt channel`,
   Studio) e o case da parceria ativa. Escrever a proposta com
   `references/proposta-template.md` — na voz do canal, pedindo **fixo + variável no LTV**
   (nunca fixo baixo único; na dúvida entre dois valores, o maior).

   **O deal não precisa ser comissão — leve QUATRO formatos à mesa, nunca um:** *"pode ser
   você falando teu produto aqui, me dando link de afiliado, pode ser a gente sendo sócio em
   alguma coisa, pode ser a gente criando conteúdo junto"* (fonte:
   `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §D, [43:30]). Ordem de preferência:
   comissão recorrente no LTV > sociedade/rev-share > co-criação de conteúdo > **permuta**.
   Permuta é o **primeiro degrau**, não consolo: o insumo que os vídeos do canal já queimam
   todo mês (licença, crédito, equipamento, infra) zerado por permuta é margem antes de
   existir contrato — e é o "sim" mais fácil de aprovar do lado de lá. Isso **não** afrouxa a
   âncora: onde há dinheiro na mesa, o pedido continua sendo fixo + variável.

6. **Registrar o pipeline** em `parcerias/PIPELINE.md`: um bloco por parceiro com estado
   (`candidato → contato → proposta → negociação → ativo/descartado`), critérios da régua
   avaliados e spread estimado. Parceria ativa → entra na esteira do
   `youtube-revenue-tracking` (comissão tratada como MRR).

7. **Cobrar o direito de rebelar-se — o one-pager pós-vídeo:**
   Casey Neistat teve controle criativo total da Nike porque fez anúncio **de graça** para
   eles antes: *"if you're not willing to do the work without getting paid a hundred times,
   then chances are you're never going to find the opportunity to do the work and get paid
   for it"* (`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §D5). Todo vídeo que
   ensina a usar uma ferramenta já é um anúncio grátis para o fabricante. Falta **converter
   isso em prova negociável**.
   O mecanismo corporativo (Youshaei, que trabalhou dentro do YouTube e do Instagram): *"it's
   not just the manager you're talking to at the brand who has to approve your idea — it's
   their boss and their boss's boss, and everyone is honestly just covering their ass. It's
   not that they don't believe in creators — they don't want to be fired. If something goes
   wrong they just want to justify why they took that risk, and the best way to do that is
   to show your past work"* (idem §D5).
   **AÇÃO, até 48h depois de todo vídeo que abençoa um produto:** mandar ao fabricante um
   one-pager com **views, cliques no link, conversões geradas e os comentários de quem usou**.
   Não é pedir patrocínio — é dar ao seu contato a munição para justificar internamente o
   risco de fechar com você. Todo one-pager enviado vira linha no `PIPELINE.md`, mesmo sem
   resposta — é esse histórico que sustenta a proposta do mês 3 do outreach.

## O outreach — etapa de produção, não sorte

Régua de quem fecha com convidado inacessível, traduzida para o fabricante (fonte:
`<plugin>/docs/doutrina/aprendizado-youtube-br.md` §B, João Curry):

- **Não fale com a pessoa — fale com o braço direito.** *"eu não vou chegar direto da
  pessoa, eu chego no braço direito, chego no social mídia da pessoa"* [54:08]. Na prática:
  **parcerias, comunidade, DevRel, o time de afiliados** — nunca o CEO. Quem responde a
  comunidade às 23h é quem carrega sua proposta para dentro.
- **A mensagem abre com o DADO e o valor PARA O OUTRO, nunca com o pedido.** "X mil pessoas
  do seu público viram seu produto funcionando no meu canal, Y clicaram" abre porta. "Tenho
  interesse numa parceria" não abre nada.
- **Sem resposta em 2 meses: APAGUE a mensagem antiga e mande outra, com ângulo novo.**
  *"passou dois meses, você não respondeu. Vai lá, apaga a mensagem e manda outra nova"*
  [55:13]. Cadência:
  - **mês 1** — o valor do público (quem assiste e o que compra);
  - **mês 3** (apaga, remanda) — resultado concreto de um vídeo recente sobre um
    **concorrente** deles;
  - **mês 5** (apaga, remanda) — *"já fiz o conteúdo/integração com o seu produto, quer ver?"*.
- Cada toque vira estado com data no `parcerias/PIPELINE.md`. A cadência só existe se
  alguém segurar o relógio — e esse alguém é esta skill, não o criador.

## Gates humanos (invioláveis)
- **Enviar proposta / contatar marca = ação externa → sempre aprovação do dono do canal
  antes.**
- A marca **nunca** escolhe ou altera pauta, título ou opinião. Produto que piorou sai do
  portfólio — a confiança da audiência é o colateral.
- Preço: proposta abaixo da âncora (`metas.md`) precisa de justificativa explícita, não de
  desconto silencioso.
- **Formato NOVO não recebe patrocinador antes de provar que funciona:** *"tem conteúdo que
  eu quero que ele dê certo antes da marca se meter, porque se ele der certo com a marca se
  metendo, ele já nasce viciado"* (`aprendizado-youtube-br.md` §C, [34:12]). Os **2
  primeiros episódios** de qualquer série nova rodam sem contrato e sem link de afiliado,
  medindo retenção e comentários. Isso adia spread no curto prazo — é o preço de saber se o
  formato vende sem a muleta da marca.
- **Pauta imposta é veto.** Se o parceiro proíbe o assunto que motivou o vídeo — o custo
  real, a comparação com o concorrente —, o vídeo não acontece. **Declarar por escrito a
  razão do vídeo ANTES de fechar**: é mais barato descobrir o veto no e-mail do que na
  edição.
- **Nunca ceder corte final.** O Canal Foco cedeu poder de veto de publicação a um convidado
  UMA vez em quase 80 vídeos e quase perdeu o vídeo. No contrato, separar **aprovação de
  MENÇÃO/CLAIM** (legítimo: preço, nome de plano, claim técnico) de **aprovação de CORTE**
  (nunca).
- **"Vídeo bom" e "vídeo bom PARA O YOUTUBE" são coisas diferentes — e o patrocinador
  raramente entende isso.** Quando pedirem "mostra o painel completo, fala dos 12 planos":
  só entra na tela o que a audiência já quer ver; o resto vai para a descrição.
- **Recusar dinheiro é o que mantém o acesso valioso** (`aprendizado-youtube-br.md` §E):
  "qualquer um senta aqui" mata o produto. Não se vende espaço no vídeo; o critério de qual
  produto é abençoado é **público e técnico** — escreva o do canal em `vetos.md`. É o "não"
  publicado que faz o "sim" valer a comissão cheia.

## Arquivos
- `scripts/radar.py` — `inventory` (domínios linkados em todos os vídeos) e `media-kit`
  (números reais do canal em MD).
- `references/proposta-template.md` — esqueleto da proposta comercial.
- Saídas vivas (no vault): `parcerias/inventario.json` · `parcerias/midia-kit-dados.md` ·
  `parcerias/PIPELINE.md`.
- Doutrina: `<plugin>/docs/doutrina/modelo-monetizacao-bencao.md` · lições-fonte (em
  `<plugin>/docs/doutrina/`): `aprendizado-podcast-curry-joao.md` · `aprendizado-youtube-br.md`
  (§B outreach, §C travas, §D formatos de deal, §E recusar dinheiro) ·
  `aprendizado-masterclass-gringa.md` (§D5 ganhe o direito de rebelar-se).
