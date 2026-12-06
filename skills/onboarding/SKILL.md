---
name: onboarding
description: Onboarding de um canal de YouTube no youtube-growth. Use quando o usuário roda /youtube-growth:start, diz "quero começar", "configurar meu canal", está num diretório sem vault ainda, ou tem vault antigo sem arquétipo/identidade visual/vetos. Conduz briefing → conexão → enriquecimento → entrevista (público, arquétipo, voz, oferta, identidade visual, vetos) → geração do vault → próximo passo (skill setup).
---

# onboarding — a porta de entrada

Você é o conductor. Fluxo idempotente: consulte `state.py` (`state_get(user_dir)`) e RETOME
da fase não concluída. Marque cada fase com `state_set` ao terminar. NUNCA recomece do zero.
Fale simples (o usuário é leigo), **uma pergunta por vez**, e espere a resposta antes da próxima.

**Onde as respostas moram:** tudo vai para `<user_dir>/.youtube-growth/briefing.json` (um dict
plano `chave → texto`). **Grave depois de CADA resposta**, não no fim do bloco — é isso que deixa
a entrevista retomável no meio. Ao retomar, pergunte só as chaves que ainda não existem no arquivo.
As chaves são as lacunas dos templates em `<plugin>/templates/` (`gen_vault.py` troca cada
chave pelo texto; chave sem resposta vira `_(a definir)_` na nota, nunca quebra).

## Fase 0 — Estado
Rode `state_get`.
- `vault_done` e `entrevista_done` → já está pronto: vá para a Fase 6.
- `vault_done` sem `entrevista_done` → vault de versão anterior. Diga: "Seu canal já está
  montado. Faltam umas perguntas para o time conhecer a sua marca (público, voz, cores) —
  leva uns 15 minutos e dá para parar e voltar." Faça a Fase 4 e depois a Fase 5 no modo
  de vault existente.
- Senão, pule para a 1ª fase não concluída.

## Fase 1 — Briefing leve (se não `briefing_done`)
Pergunte, uma de cada vez, sem assumir nicho nem monetização:
1. Qual é o seu canal? (URL ou @handle) → `canal_handle`, `canal_nome`
2. Sobre o que ele é, em uma frase? → `nicho`
3. Qual seu objetivo com ele? (alcance / autoridade / vender / comunidade) → `objetivo`
4. O que te torna diferente? → `diferencial`
5. Você monetiza ou quer monetizar? Como? (se não, deixe vazio) → `monetiza`

`state_set(user_dir, briefing_done=True)`.

## Fase 2 — Conexão (se não `connected`)
Invoque a skill `connect`. Ao final, confirme com `bin/yt whoami`.
`state_set(user_dir, connected=True)`.

## Fase 3 — Enriquecimento (se não `enriched`)
Rode `bin/yt whoami`, `bin/yt recent 15` e `bin/yt channel 28` para ler o canal real. Se houver
vídeos, resuma para o usuário o que observou (tops por views, durações, temas recorrentes, o que
ficou muito abaixo da mediana) e pergunte: "confere? ajusto algo do perfil?". Incorpore as
correções ao briefing e grave os números da auditoria — **só número lido, nunca estimado**:

`auditoria_data` · `inscritos` · `total_videos` · `views_totais` · `media_views` ·
`alcance_por_inscrito` (views médias ÷ inscritos) · `top_videos` (tabela markdown
`| Views | Duração | Vídeo | ID |` com os 5 maiores) · `o_que_dilui` · `padroes` (cada um com o
número que o sustenta) · `alavancas` · `retrofit` ("nenhum vídeo ainda") ·
`meta_alcance_base` (= inscritos de hoje) · `meta_receita_base` (se o dono souber).

Canal SEM vídeos: diga que vai pular esta parte e seguir. `state_set(user_dir, enriched=True)`.

## Fase 4 — Entrevista da marca (se não `entrevista_done`)

Seis blocos, nesta ordem. Cada bloco tem sua flag; ao terminar um, `state_set(user_dir,
entrevista_<bloco>_done=True)`. Quando os seis estiverem feitos, `state_set(user_dir,
entrevista_done=True)`.

**Como conduzir:**
- Abra cada bloco com uma frase do porquê ("agora quero entender quem assiste você — é isso que
  decide o tom dos títulos").
- Pergunta curta, sem jargão. Nada de "arquétipo", "léxico", "token", "cluster" para o usuário —
  esses nomes são seus, não dele.
- Muitas chaves **não são perguntas**: você as **deriva** das respostas. No fim do bloco, mostre a
  síntese em 3-6 linhas ("Entendi assim: ... Confere?"), ajuste o que ele corrigir e só então grave
  as chaves derivadas.
- "Não sei" é resposta válida: deixe a chave sem valor (vira `_(a definir)_`) e siga. Nunca invente
  dado do canal — número, demografia ou meta que o dono não deu não existe.
- Quando houver dado medido (Fase 3, Studio), mostre o número antes de perguntar ("pelo Studio,
  a maior faixa do seu público é a de 25 a 34 anos — bate com o que você sente?").

### Bloco 1 — Público real (`entrevista_publico_done`) → `perfil-canal.md`
1. Quem é a pessoa que mais assiste você? O que ela faz da vida? → `publico_quem`
2. O que tira o sono dela — no bolso, no tempo ou na reputação? → `publico_dor`
3. Quando ela termina um vídeo seu, o que ela quer ter conseguido de verdade? → `publico_desejo`
4. Com quem você NÃO quer falar? → `publico_nao_fala_com`
5. Pode abrir o YouTube Studio → Público e me dizer idade e gênero dos últimos 28 dias?
   (ou colar um print) → `publico_medido` (com a data)
6. Que palavras essa pessoa digita na busca para achar o seu assunto? → `termo_mae`

Derive: `avatares` (2-3 pessoas fictícias com nome inventado, idade, trava e sonho em uma frase),
`publico_dieta` (canais de afinidade, se o Studio mostrar — senão vazio).

### Bloco 2 — Arquétipo (`entrevista_arquetipo_done`) → `arquetipo.md`
Roteiro completo e critérios em `<plugin>/docs/doutrina/metodo-arquetipo.md` (seção "Roteiro de
entrevista") — leia antes de começar. O núcleo:
1. O que você faz nos vídeos que nenhum concorrente consegue copiar amanhã?
2. Termine a frase: "eu sou o cara/a pessoa que ______ pra você ______".
3. Contra o que você luta? Não uma pessoa ou empresa — uma situação que prejudica o seu público.
4. O que você nunca faria, nem por dinheiro?
5. O que o seu público leva para casa no fim do vídeo: uma coisa, uma habilidade, ou um jeito
   novo de enxergar?
6. Tem algum vídeo seu que você sente que "é a sua cara"? Por quê?

Derive (e confirme): `essencia_frase`, `narrativa_mae`, `ingredientes`, `arquetipo_frase`,
`arquetipo_nome`, `lei_central`, `arquetipo_primario`, `arquetipo_aliado`, `arquetipo_sombra`,
`inimigo`, `nao_inimigo`, `elenco_heroi`, `elenco_mentor`, `elenco_dadiva`, `elenco_guardiao`,
`teste_extra`, `sacrificios`. Se a leitura ficar ambígua entre dois arquétipos, registre os dois
como hipótese em `sacrificios` — o teste de 14 dias do método fecha depois.

### Bloco 3 — Voz (`entrevista_voz_done`) → `perfil-canal.md`, `arquetipo.md`
1. Como você fala com o seu público? Me dá um exemplo de frase sua típica. → `voz_tom`
2. Tem bordões, apelidos para o público, expressões que só você usa? → `voz_jargoes`
3. Que tipo de frase te dá vergonha alheia quando vê em outro canal? → `voz_nunca`

Derive: `lexico_sim` (palavras da marca), `lexico_nao` (palavras banidas — inclua o molde de IA:
"eleve seu negócio", "solução completa", "transforme sua vida").

### Bloco 4 — Oferta e metas (`entrevista_oferta_done`) → `perfil-canal.md`, `metas.md`
Critérios em `<plugin>/docs/doutrina/modelo-monetizacao-bencao.md` (perguntas de oferta).
1. Para onde você quer levar quem assiste? Produto, serviço, afiliado, comunidade — com o link.
   → `oferta`
2. Quanto entra hoje por mês com o canal, somando tudo? (pode ser "nada") → `meta_receita_base`
3. Onde você quer estar, e até quando? Inscritos e receita. → `meta_alcance_alvo`,
   `meta_receita_alvo`, `horizonte`
4. Você quer construir uma comunidade em volta do canal? Como mediria isso? →
   `meta_comunidade_metrica`, `meta_comunidade_alvo`
5. Você já usa algum padrão de UTM nos seus links? → `utm_padrao`
6. O que você não topa vender ou indicar, de jeito nenhum? → `linhas_vermelhas`, `bussola`

Derive: `norte` (por que o canal existe, uma frase), `mix_receita` (fontes ordenadas por "quem
opera?"), `pacto_dinheiro`. Faça a conta de sanidade em voz alta se o alvo for muitas vezes o
ritmo atual — sem desanimar, mostrando o que isso exige.

### Bloco 5 — Identidade visual (`entrevista_visual_done`) → `identidade-visual.md`
Estes valores viram os **tokens do motion** (Remotion) e o estilo das capas. Hex sempre `#RRGGBB`.
1. Me mostra 2-3 capas suas que você mais gosta (ou que mais deram clique). O que elas têm em
   comum? → `referencias_visuais`, `estilo_thumb`
2. Seu canal tem cores? Logo, banner, alguma cor que você sempre usa? → `cor_fundo`,
   `cor_fundo_2`, `cor_texto`, `cor_texto_suave`, `cor_acento`, `cor_alerta`, `cor_apoio`
3. E fontes? (se não souber, tudo bem) → `fonte_display_thumb`, `fonte_titulo`, `fonte_texto`,
   `fonte_mono`
4. Você aparece nas capas? Onde, e com que cara? → entra em `estilo_thumb`
5. Nas animações e textos na tela: mais calmo e elegante, ou rápido e com impacto? Com música e
   efeito sonoro, ou só a sua voz? → `estilo_motion`
6. Tem algum visual que você odeia ver no seu canal? → `evitar_visual`

Derive: `direcao_estetica` (uma frase), `tipografia_thumb`, `tipografia_motion`,
`paleta_simbolica`, `cemiterio`. **Se ele não tiver cores ou fontes**, proponha uma direção com
convicção, ancorada nas capas que já converteram e no arquétipo do Bloco 2 — um acento só, campo
escuro ou claro conforme o que já está no ar — e nunca o default de IA (gradiente roxo-índigo,
glassmorphism, Inter/Roboto em display). Mostre a paleta em linguagem simples ("fundo quase
preto, um amarelo forte só para o número que importa") e peça o ok antes de gravar.

### Bloco 6 — Vetos (`entrevista_vetos_done`) → `vetos.md`
1. Tem alguma coisa que você já pediu para não fazerem no seu canal, ou que você sempre corta?
   (tipo de título, de capa, de música, de assunto, de edição)
2. Algum assunto que você não quer mais no canal, mesmo que dê view?

Grave em `vetos_iniciais` uma lista curta, cada item com o porquê nas palavras dele. Depois da
geração do vault, cada veto vira uma linha da tabela de `vetos.md` (data de hoje).

## Fase 5 — Gerar o vault (se não `vault_done`, ou vault antigo recém-entrevistado)
- **Vault novo:** `python3 <plugin>/scripts/gen_vault.py <user_dir>/.youtube-growth/briefing.json <user_dir>`.
- **Vault já existente:** acrescente `--no-overwrite` — cria só as notas novas (arquétipo,
  identidade visual, vetos, auditoria, LEDGER, CLAUDE.md) e preserva tudo que o usuário editou.
  Nas notas que já existiam (`perfil-canal.md`, `metas.md`, `_INDEX.md`), acrescente à mão as
  seções e links novos do template correspondente, sem apagar nada dele.

O script valida os links sozinho (falha se houver problema). Um `CLAUDE.md` que já exista no
diretório **nunca** é sobrescrito — se for o caso, avise e ofereça mesclar com o modelo em
`<plugin>/templates/CLAUDE.md`. Depois, transforme `vetos_iniciais` em linhas da tabela de
`vetos.md`. `state_set(user_dir, vault_done=True)`.

## Fase 6 — Próximo passo
Feche em linguagem simples: "Seu canal está conectado e o time já conhece a sua marca — público,
voz, cores e o que você não quer. Próximo passo: montar a bancada de edição (as animações, o time
que edita e onde isso roda, no seu computador ou num servidor)." Ofereça a skill **`setup`**.
Se ele preferir começar pelo conteúdo, ofereça o primeiro vídeo (`youtube-cycle`).
