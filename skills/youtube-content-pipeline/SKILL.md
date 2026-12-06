---
name: youtube-content-pipeline
description: Pipeline de pautas e calendário editorial para o canal do usuário. Use quando precisar decidir O QUE gravar e QUANDO — transformar os benchmarks de concorrentes numa fila de pautas priorizada por oportunidade (lacuna de negócio no topo), amarrar cada pauta a uma oferta e a uma meta de retenção, e distribuir num calendário com cadência fixa, rotulando cada slot como PROVADO ou TESTE antes de gravar. Consistência é a alavanca — sai do "gravo o que der na cabeça" para um sistema. Consome as saídas do youtube-benchmark; alimenta o youtube-video-oferta-map.
---

# Pipeline de pautas — o sistema de "o que gravar e quando"

Consistência é palavra-chave. Esta skill tira a decisão de pauta do achismo:
benchmark → fila priorizada → pauta desenvolvida (ângulo + título + oferta) → calendário.

## Quando usar
- "o que eu gravo essa semana / esse mês?"
- "monta o calendário editorial"
- "qual a próxima pauta de maior alavanca?"

## Pré-requisito
Ter ao menos um relatório do `youtube-benchmark` em `benchmark/<tema>-<data>/`. Sem dado de
nicho, não há fila. Quanto mais benchmarks (temas variados), mais rica a consolidação.

> A invocação abaixo usa `$YTG_CONFIG_DIR` (setado pela skill `connect`) e `<plugin>` = a
> raiz onde o plugin `youtube-growth` foi instalado. Se `$YTG_CONFIG_DIR` não estiver no
> shell, rode primeiro `connect` ou exporte-a apontando para o config dir do canal.

## Fluxo

1. **Consolidar em fila** (parte determinística):
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-content-pipeline/scripts/pipeline.py \
     --benchmarks benchmark --out drafts/fila-pautas.md
   ```
   Lê todos os `dados.json` dos benchmarks, agrupa por tema e **prioriza por oportunidade**:
   lacuna de negócio no topo (busca sem oferta forte) → casos concretos verticais →
   construção por último (competido). Gera `drafts/fila-pautas.md`. As listas de termos de
   eixo no script estão calibradas para um nicho de negócio em PT-BR; ajuste ao vocabulário
   do canal se o nicho for outro.

2. **Desenvolver as pautas do topo** (julgamento — a parte que vale). Para cada pauta,
   preencher os slots:
   - **Ângulo (voz e ângulo do canal):** virar o eixo de _aprender_ para o resultado que o
     canal promete (`perfil-canal.md`, `arquetipo.md`). Do "como fazer X" → "como
     transformar X no resultado que interessa ao público do canal". Concreto vence abstrato.
   - **Título:** fórmula que costuma vencer dentro e fora do nicho: **número + resultado
     concreto + tensão/especificidade** ("7 coisas que separam quem cobra R$500 de quem
     cobra R$5.000"). Roubar a mecânica que vence, trocar o objeto. `youtube-benchmark` tem
     as fórmulas reais; `youtube-packaging` e `youtube-thumbnail-lab` amarram título+capa.
   - **Esqueleto de roteiro (a craft que segura):** todo vídeo segue o esqueleto de
     `<plugin>/docs/doutrina/metodo-canal.md` §5 — cold open (interrupção) → autoridade-stake
     em 1 frase → promessa de N itens → cada item com story + número + **analogia física** →
     CTA-ponte. **E o §5.5 (ENXERTO NARRATIVO) por cima disso, sempre** — hook-acusação,
     dívida plantada no minuto 1 e paga bem depois, erro do sistema preservado como tensão.
     A **máquina de analogias** é obrigatória: nenhuma ideia abstrata sem metáfora concreta
     ao lado. O plano completo e gravável sai da skill `youtube-video-planner`.
   - **Oferta amarrada:** chamar a skill `youtube-video-oferta-map` — cada vídeo → UMA
     oferta do canal (ver `metas.md`) com resultado explícito.
   - **Meta de retenção:** o gargalo real do canal (meta em `metas.md`). Definir formato
     **curto e denso** com meta acima da mediana do canal; evitar o vídeo/live muito longo
     como peça de descoberta (clipar em cortes verticais específicos).

3. **Distribuir no calendário** (`drafts/calendario-editorial.md`): cadência FIXA (a
   consistência importa mais que o volume). Sugestão de arranque: **1 vídeo de descoberta
   por semana** (pauta do topo da fila) + cortes/lives conforme a rotina. Balancear os
   eixos: a maioria em caso concreto (a fórmula que traz tração) + 1 de negócio puro por
   mês (constrói a autoridade da clareira). **Todo slot entra no calendário já rotulado
   PROVADO ou TESTE** — ver a carteira abaixo; o rótulo é escrito antes de gravar, nunca
   depois de ver o resultado.

4. **Ao publicar cada pauta:** seguir `<plugin>/docs/doutrina/playbook-publicacao.md` — o
   ritual de subir (não-listado 30-60 min, configs do upload, distribuição multi-formato
   Comunidade + Shorts, o que nunca fazer no lançamento). A fila decide O QUE gravar; o
   playbook, COMO publicar. Vídeo já agendado → skill `youtube-launch-ready`.

## A carteira: todo slot é PROVADO ou TESTE (rotulado ANTES de gravar)
O calendário não é uma fila de vídeos — é uma **carteira**. O dono do Canal Foco (2M
seguidores): *"a gente tem os vídeos que a gente acha que sabe que vão performar. A gente
não sabe nada, mas tem aquelas outras que a gente não faz a menor ideia, que é teste"*
(fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §Canal Foco [08:01]).

O valor não está no percentual da divisão — está na **rotulagem prévia**:
- **PROVADO** = a fórmula já medida NO canal do usuário (o que `canal-auditoria.md` mostra
  que traz tração). É o slot que paga o mês — alcance previsível e oferta amarrada.
- **TESTE** = formato ainda não medido neste canal: bastidor da operação real, série sobre
  um projeto, comparativo de 5 ferramentas, vídeo com convidado.

Por que rotular antes: um vídeo rotulado TESTE que floppa **não abala a confiança nem
contamina a leitura do canal** — ele nasceu como experimento pago. Sem rótulo, todo flop
vira crise de estratégia e o canal para de arriscar exatamente quando precisaria arriscar.

## Protocolo de flop (a patologia é reagir)
*"a gente vai errar e a gente tem que estar em paz em flopar ideias, porque só assim que a
gente vai acertar o próximo. Fazer do canal um laboratório, realmente, não só uma fórmula
de bolo"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §Canal Foco [16:11]).
O canal deles, com quase 2M de seguidores, tem vídeo que os sócios amam e que não bateu 30
mil views.

- **TESTE abaixo do baseline:** NÃO trocar o packaging do canal, NÃO abandonar o cluster
  que já funciona, NÃO mudar a estratégia. Registrar no `packaging/LEDGER.md` o que foi
  testado e seguir o calendário como estava.
- **PROVADO abaixo do baseline:** aí sim abre investigação — os 3 números do Studio (CTR,
  impressões, retenção) separam embalagem, entrega e conteúdo: CTR baixo com impressão
  normal = embalagem; impressão baixa = entrega; retenção baixa = conteúdo/arranque.

A tensão que isso resolve: "dado antes de achismo" continua valendo, mas **um ponto de dado
não é dado** — reagir a um TESTE isolado é achismo com número em cima. O diagnóstico serve
ao que já era previsível; o laboratório serve ao que não era.

## O gate pós-gravação (o VETO que falta DEPOIS de gravar)
O packaging já tem VETO **antes** do roteiro (`<plugin>/docs/doutrina/metodo-packaging.md`).
Falta o gate **depois de gravar**: o Canal Foco tem vídeo gravado que nunca foi ao ar —
custo afundado de milhares de reais e 30 convidados (fonte:
`<plugin>/docs/doutrina/aprendizado-youtube-br.md` §Canal Foco). **Custo afundado não obriga
a publicar.**

Régua: **se a demonstração não funcionou de forma convincente na tela, o vídeo não sobe.**
Ele vira material de comunidade/post (o texto ainda paga o motor GEO) e o slot é preenchido
com a próxima pauta da fila.

Isso **não** contradiz "Mozart, não Monet" (`<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md`
§D6 — publicar imperfeito vence não publicar). São eixos diferentes: Mozart é sobre
**acabamento** (edição tosca, take torto, luz feia — sobe assim mesmo, a data trava antes da
edição). Este gate é sobre a **promessa não ter sido paga**: o título prometeu um resultado
e na tela ele não aconteceu. Acabamento feio o público perdoa; promessa não paga queima
reputação — e reputação é o ativo que sustenta a oferta e os patrocínios.

## Gravar em bloco: produção simultânea por AMBIENTE
João Curry roda 5-6 vídeos ao mesmo tempo e colhe hoje material que vai ao ar em 4 meses
(fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §Curry). Muitas vezes o gargalo
não é câmera — é **ambiente**: cenário montado, ferramenta configurada, convidado presente,
material preparado. Remontar ambiente depois custa mais que gravar a mais agora.

- **Toda vez que o ambiente estiver montado** para gravar um vídeo, grave TAMBÉM, no mesmo
  bloco: 60 s de *"o erro mais comum aqui"* (vira Short), 2 min de *"quanto isso custa"*
  (vídeo de monetização — e o gancho natural de uma oferta ou patrocínio), e **o teste que
  quebra** (o erro na tela é prova, não descarte).
- **Agrupar por ambiente:** tudo que depende do mesmo ambiente entra no mesmo bloco, mesmo
  o que só vai ao ar meses depois.

## A régua de priorização (por que a fila é essa ordem)
Ligada às metas do canal (`metas.md`): alcance vem de **descoberta** (tema que estoura),
receita vem de **amarrar oferta**. Por isso: caso concreto vertical (tração comprovada) e
lacuna de negócio (clareira) ganham da construção genérica ("curso do zero"), que é onde o
nicho já se mata. Cada pauta escolhida move Alcance **e** Monetização — nunca só uma.

**E a maioria das ideias não deve virar vídeo.** *"De 1 milhão de ideias de conteúdo que
você tem, nem 1000 têm que virar vídeo"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md`
§Curry [19:55]). Ideia que não sustenta um vídeo — comparativo, novidade de versão, tabela
de custo, pegadinha de configuração — não morre: vira **post/artigo**. E isso não é prêmio
de consolação: no jogo GEO **o texto É o produto** para ChatGPT/Perplexity
(`<plugin>/docs/doutrina/metodo-geo.md`) — a mesma ideia paga o outro motor, e um artigo
citado por IA entrega o leitor direto no link com UTM. Regra: **decidir o CANAL (vídeo,
Short, post, material da comunidade) antes do formato**; a fila só carrega o que
sobreviveu a essa escolha, e o resto sai da fila sem culpa.

## Padrões de tema que costumam gravar velocidade
Padrões observados nos maiores canais de nichos de tecnologia. Teste no SEU nicho antes de
tratar como lei:
- **Newsjacking de lançamento = motor de views/hora.** Lançamento relevante no nicho (versão
  nova de ferramenta, produto, regra, evento) → gravar em **<48 h** "o que muda para quem
  [o público do canal]". Tenha um template de reação pronto. O corte é sempre o ângulo do
  público do canal, nunca a resenha genérica (o nicho todo faz a resenha; o ângulo próprio
  é a clareira). Para detectar o lançamento a tempo, use a skill `youtube-trend-radar`.
- **"X morreu → Y" (troca de ferramenta/método)** — quando o nicho está migrando, o vídeo
  que nomeia a migração pega a busca dos dois lados.
- **Meta-narrativa de sistema** — reposicionar o how-to como "o sistema que rege seu
  [negócio/rotina]" em vez de "como fazer uma peça".
- **Give-away como gancho** — entregar o artefato real (template, arquivo, checklist) no
  vídeo → funil para a oferta do canal (skill `youtube-notion-material`).

## Toda regra de formato tem prazo de validade (revisão trimestral)
Curry, sobre uma decisão que era ótima em 2019 e envelheceu: *"lá em 2019 era a melhor
escolha, dado como funcionava, mas nessa época não existia, não era tão... tava engatinhando
o vídeo curto vertical"* (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md` §Curry [07:01]).

Uma vez por trimestre, cada regra **estrutural** do canal leva a mesma pergunta — *"isso
ainda é verdade neste trimestre?"*: duração-alvo, formato principal, abertura, cadência, o
corte de Shorts. Regra que passa sem revalidação vira superstição. Anote a data da última
revalidação ao lado dela; num nicho que muda a cada poucas semanas, regra de 18 meses sem
revisão é dívida, não doutrina. Isso vale para regras de FORMATO — os princípios
invioláveis (backup antes de gravar, chapters com timestamp real, nunca disparar o link
para a rede pessoal no lançamento) não entram nessa revisão.

## Arquivos
- `scripts/pipeline.py` — consolida benchmarks → `drafts/fila-pautas.md`.
- `drafts/fila-pautas.md` — a fila viva (regerar quando houver benchmark novo).
- `drafts/calendario-editorial.md` — o calendário com cadência e rótulos PROVADO/TESTE (manter à mão).
