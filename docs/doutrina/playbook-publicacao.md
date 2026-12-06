# Playbook de Publicação — o ritual de subir um vídeo do jeito certo

O que fazer **no momento de publicar e logo depois** — a etapa entre "vídeo gravado" e
"algoritmo entregando". A `youtube-content-pipeline` decide O QUE e QUANDO gravar; este
playbook cobre o COMO PUBLICAR. Complementa `metodo-geo.md` (texto/citação) e
`metodo-canal.md` (doutrina de conteúdo).

**Fonte:** engenharia reversa dos 9 vídeos de maior tração de um canal público de YouTube
growth (30 vídeos, top ~1,1M views), cruzada com a doutrina do kit e com o que foi medido
num canal de referência de tecnologia (~27k inscritos). **Curadoria com opinião:** o canal-fonte
é *faceless/dark* — táticas de configuração e ritual são universais e entram; táticas de
manipulação (conta fake, dublagem IA) são **rejeitadas** porque queimam a reputação de um canal
de autoridade (ver seção "Rejeitado"). Onde três fontes convergem, virou regra; onde é opinião
de um vídeo só, está marcado.

---

> **Upload pela API (`bin/yt upload`) nasce com MONETIZAÇÃO DESLIGADA.** A Data API não lê nem grava
> anúncios. Depois de todo upload: Studio → vídeo → Monetização = **Ativada** (mid-rolls automáticos) + Verificações
> (questionário de adequação). Prevenção: Studio → Configurações → Padrões de upload → Monetização = Ativada.

## Fase 0 — NASCER CATEGORIZADO (o pré-requisito de ENTREGA)

> A pior métrica possível é **baixa entrega apesar de bom CTR/retenção** — vídeo bom que o
> YouTube não distribui. No canal de referência, mediu-se ~80% do tráfego vindo da bolha de
> inscritos e `BROWSE_FEATURES`=0. O algoritmo só empurra pra descoberta quando **CONFIA que
> sabe pra quem mostrar**. Essa confiança é a CATEGORIZAÇÃO, e ela se decide ANTES do CTR. Todo
> vídeo tem que nascer com TODOS os sinais apontando pro mesmo cluster — senão trava, e aí precisa
> ressuscitar (Fase 5). Prevenir > remediar.

**Checklist de categorização (antes de publicar):**
- [ ] **Título com os termos-mãe do cluster na FRENTE** (os termos do seu nicho, registrados em
      `perfil-canal.md`), gancho depois. Empilhar entidades categoriza mais forte que uma frase
      abstrata de impacto. (No canal de referência, um título re-categorizado subiu impressões
      de 1.000 para 1.400 em 10 min.)
- [ ] **1ª tag = o cluster do canal**, NÃO um termo genérico. Entidades do nicho (ferramentas,
      marcas, nomes técnicos) cedo.
- [ ] **1ª linha da descrição lidera com o cluster** — é resposta indexável E sinal de categorização.
- [ ] **Hook (0-13s) dentro do cluster:** gancho de fora (uma manchete, uma empresa) só se o nicho
      aparecer FORTE nos primeiros segundos junto (a demo, o termo-mãe) — a transcrição categoriza,
      e os primeiros segundos pesam. Uma manchete de empresa sozinha nos 13s iniciais categoriza
      como "negócios", não como o seu nicho.
- [ ] **Thumb do CLUSTER:** ícones reconhecíveis do nicho + gancho de **posse/ruptura, NUNCA
      promessa de resultado** genérica ("resolve sozinho" é clichê invisível). A fórmula que
      funcionou no canal de referência foi "esforço + dádiva" (*"levei 1 ano pra fazer, agora é
      seu"*) — teste no seu. O estilo do canal mora em `identidade-visual.md`; o laboratório é a
      skill `youtube-thumbnail-lab`.
- [ ] **Playlist do cluster FORTE** — adicionar à playlist temática com os vídeos-irmãos (não uma
      playlist vazia). É o grafo de relação que o Suggested usa.
- [ ] **Cards + tela final pros IRMÃOS do mesmo cluster** (não vídeo aleatório).

## Fase 1 — Antes de exportar / subir
- **Nome do arquivo = título do vídeo.** Sinal barato de SEO; o YouTube lê o filename no
  upload. Renomeie o export antes de arrastar. (esforço baixo, ganho marginal)
- **Título com keyword na frente + gancho de dor no fim** (já é doutrina — `metodo-geo.md`).
  O título e a thumbnail carregam o clique; para canal ainda sem audiência massiva, é o
  que decide se alguém entra.
- **Thumbnail: 2-3 variações.** O YouTube testa (teste A/B nativo). Não subir uma só se dá
  pra subir duas.
- **Varredura de PII no master** (`politica-pii-em-tela.md` §3) — obrigatória em qualquer vídeo
  que mostre CRM, inbox, lista de contatos, terminal ou painel.
- **O arquivo que sobe é o arquivo citado?** Confira nome e duração do master contra o que o
  plano diz — duas versões na mesma pasta é como o vídeo errado vai ao ar.

## Fase 2 — No upload (a regra de ouro)
- **Publicar como NÃO LISTADO por 30-60 min antes de tornar público.** *Regra inviolável.*
  "Upload 100%" ≠ "processado". Se você torna público no seco, o YouTube entrega em baixa
  qualidade (360p) e mal indexado, e o motor de arranque (primeiras horas) queima com entrega
  ruim. Deixa de molho, depois torna público. (3 fontes convergem)
- **Descrição:** transcrição resumida + otimizada (já é doutrina GEO) + links + 3-5
  hashtags relevantes (não 10-20 — isso é coisa de Short; em vídeo longo confunde).
- **Playlist:** adicionar o vídeo a uma playlist temática no upload.
- **Tela final:** UMA sugestão de vídeo só (duas confundem e derrubam o clique).
- **Cards:** um card de playlist em ~10s (antes do cérebro pensar "próximo vídeo") e outro
  no meio, quando o vídeo engatou.

### Configurações do vídeo (checar em cada upload)
| Config | Valor | Por quê |
|---|---|---|
| Feito para crianças | **NÃO** | "Sim" joga pro YouTube Kids → some dos recomendados |
| Conteúdo alterado/sintético (IA) | **depende — responda com honestidade** | Marcar "sim" derruba views, mas a pergunta é se o vídeo finge ser pessoa/evento real. Usar IA como ferramenta (motion, legenda, edição) não é isso → NÃO. Rosto, voz ou cena realista gerada por IA → SIM |
| Capítulos automáticos | **DESATIVADO** | A IA do YouTube bagunça os chapters e prejudica retenção. Usar chapters manuais reais (já é doutrina) |
| Remixes de Shorts | **ATIVADO** | Deixa outros reagirem/remixarem = visibilidade grátis se um canal grande pegar |
| Publicar no feed + notificar inscritos | **ATIVADO** | Desativar = pedir pro próprio público não ver. "Falso guru" manda desativar |
| Dublagem automática | **DESATIVADO** | Dublagem IA é ruim e recomenda pro público errado → derruba CTR |

## Fase 3 — Logo depois de publicar (distribuição multi-formato)
O YouTube recompensa quem usa TODAS as ferramentas (longo + Shorts + Comunidade). Isso é o
"circuito interno de tráfego" — cada formato vira porta de entrada pro mesmo vídeo.
- **Post na aba Comunidade** com o link do vídeo. O YouTube entrega posts na home até de
  não-inscritos. Máx. 1 post / 3 dias.
- **1-2 Shorts como isca:** cortar um trecho curioso, CTA "veja o completo". Fura a bolha e
  traz público novo pro longo (no canal-fonte, foi o que ressuscitou vídeos parados).
  - **A cadência certa é ESCALONADA: D+2, D+4 e D+7 — não no dia do lançamento.** João Curry:
    *"daqui a dois dias ele vê um corte, vê outro, vê outro"*. Os cortes **não canibalizam o
    longo — eles o vendem dias depois**, quando o empurrão inicial já esfriou
    (`aprendizado-youtube-br.md` §C3). Cada Short mostra um momento **diferente**.
  - Os trechos não se descobrem aqui: os **5-8 momentos-corte** são marcados no plano ANTES de
    gravar. Se na hora de cortar nenhum trecho funciona isolado, isso é diagnóstico do vídeo,
    não da edição.
- **Responder os primeiros comentários** na 1ª hora (satisfação/engajamento = empurrão).

## Fase 4 — O que NUNCA fazer depois de publicar
- **NÃO disparar o link pra rede pessoal** (família, grupo de mensagens, stories). *Regra
  contra-intuitiva e importante.* Eles não são o público-alvo: clicam por educação, assistem
  20-40s e saem → retenção despenca e o algoritmo aprende o público ERRADO, travando o
  vídeo por meses. Views de fora do YouTube pesam menos. **Exceção:** mandar para alguém que
  genuinamente é do nicho (raro — costuma ser <2% do círculo). Deixe o algoritmo achar o
  público.
  > **Contestado por um canal de 2M — e a regra fica de pé.** O dono do Canal Foco faz o oposto:
  > dispara story, link, TikTok e pede aos sócios que compartilhem, para "acelerar a leitura do
  > algoritmo" — e **admite na cara que é embasado em nada**. A variável que ele não considera é a
  > **qualidade** do tráfego: a rede dos sócios dele *é* público-alvo (todo mundo consome
  > experimento social); a rede pessoal de um criador de nicho, em geral, não é. Onde há dado
  > medido em contrário, ele vence. **O que é transportável:** amplificar em canais de **NICHO** —
  > comunidades e grupos onde o seu público real está — onde o espectador atraído tem o perfil
  > certo e ajuda a categorizar o vídeo em vez de confundi-lo (`aprendizado-youtube-br.md` §F1).
- **NÃO trocar título/thumbnail nas ~2 primeiras semanas** (já é doutrina: não mexer em
  vídeo com tração — reseta o teste). Depois de estabilizar, aí sim pode repensar a thumb.
- **NÃO ficar obcecado com Analytics nos primeiros 2-3 dias.** Latência real da API +
  ansiedade. Focar em CTR e tempo de exibição, o resto é ruído no curto prazo.
- **NÃO deletar vídeo que floppou.** Vídeos viralizam dias/semanas depois; deletar mata o
  pico futuro e o histórico do canal.
- **NÃO tirar do ar um vídeo agendado ou publicado pelo dono sem pedido explícito dele.**
  Agente que "arruma" privando o vídeo original queima o lançamento.
- **NÃO comprar views nem impulsionar com Ads.** Traz público aleatório que confunde o
  algoritmo sobre quem é seu público (Ads de vídeo serve empresa, não criador).

## Fase 5 — Reviver / RE-CATEGORIZAR um vídeo travado

**A distinção que evita contradição com a Fase 4:** vídeo COM tração → não mexer no título
(reseta). Vídeo **TRAVADO / abaixo da linha de "desempenho normal"** (o oposto de tração) →
**re-categorizar JÁ**, mesmo recém-publicado. O aprendizado do algoritmo ainda é raso e a janela
crítica de distribuição é AGORA — quanto antes, melhor.

**Caso medido (canal de referência):** vídeo abaixo da média, entrega travada apesar de CTR e
retenção bons. Depois do protocolo abaixo: impressões 1.000→1.400 em 10 min → 3,9 mil no 1º dia,
a curva **rompeu a linha da média pra cima**. CTR 5,2%→6,9% (com a thumb do cluster) mesmo com
impressões disparando. Um caso só — trate como hipótese forte, não lei.

**Protocolo de re-categorização:**
1. **Medir:** fontes de tráfego do vídeo (Studio ou Analytics API, `insightTrafficSourceType`) →
   separa DESCOBERTA (Browse+Suggested+Search) da bolha. Sinal de travado: descoberta <15-20% e
   `BROWSE_FEATURES`=0 → é categorização, não CTR.
2. **Re-alinhar os sinais textuais ao cluster** (a Fase 0, agora corretiva): título com termo-mãe
   na frente, 1ª tag = cluster, 1ª linha da descrição no cluster.
3. **Playlist temática forte** — adicionar o vídeo + os irmãos do nicho (grafo de relação).
4. **Thumb do cluster** — se estiver descasada do novo ângulo, refazer JUNTO do título (senão
   empurra impressão e perde no clique).
5. **Cards + tela final** pros irmãos.
6. **Distribuição multi-formato** (Comunidade + Shorts) + **nunca disparar pra rede pessoal**.
7. **Medir de novo em 24-48h:** a descoberta subiu? A curva rompeu a média? (a API tem lag; o
   Studio mostra em tempo real).

> **Trocar título durante um teste A/B de thumbnail (Test & Compare) é bloqueado pela API**
> (`UPDATE_TITLE_NOT_ALLOWED_DURING_TEST_AND_COMPARE`). Encerrar o teste primeiro; a propagação
> leva ~3 min. Categorização (título) > A/B de thumb quando o gargalo é entrega.

**Reviver vídeo ANTIGO parado** (sem ser re-categorização recente — no canal-fonte, um vídeo foi
de 48 para 100 mil views assim):
1. **Pesquisar o próprio título** na busca do YouTube. Ninguém procura → o algoritmo não recomenda.
   Achar um vídeo que JÁ viralizou no tema e reescrever título/thumb na mecânica dele (sem copiar).
2. **Distribuição multi-formato** (Comunidade + Shorts apontando pro vídeo).
3. Dar tempo — a curva sobe gradual.

## Setup one-time do canal (fazer uma vez, vale pra sempre)
Em Estúdio → Configurações → Canal, e em Padrões de envio:
- **Keywords/tags do CANAL** (não do vídeo): 95% deixa vazio. É onde o algoritmo aprende do
  que o canal trata. Termos amplos do nicho + frases específicas que o seu público busca.
  Espionar as keywords dos concorrentes do nicho (extensões tipo vidIQ) e replicar as que
  fazem sentido.
- **Descrição padrão de upload:** apresentação do canal + links fixos + hashtags do tema.
- **Tags padrão de upload:** 5-7 tags que representam o canal.
- **Monetização padrão = Ativada** (ver o aviso do topo).
- **Moderação de comentários:** básica + marcar "reter comentários com links e hashtags"
  (barra spam de bot/aposta que suja o engajamento).

## Rejeitado (não usar — queima a reputação de um canal de autoridade)
- **Reassistir o próprio vídeo em conta secundária + auto-curtir** para inflar retenção
  inicial. É manipulação de métrica com conta fake. Não compensa o risco reputacional/de
  plataforma. O caminho honesto é Shorts + Comunidade.
- **Dublagem automática / legenda IA em vários idiomas** só por alcance. Se o público é de
  um idioma só, dublagem IA é ruim e recomenda pro público errado. (Legenda **manual** em
  inglês pode ajudar GEO/citação — decidir caso a caso, não por padrão.)

---
**Regra-mãe do playbook (3 fontes convergem):** *tema/trend pesa mais que perfeição
técnica.* Um vídeo com CTR/retenção só medianos sobre tema quente supera um tecnicamente
impecável sobre tema morto. Some a isso **consistência de nicho** (não trocar de assunto —
o algoritmo agrupa o canal por tema) e **frequência** (≥1 vídeo/semana; quem some é
esquecido). **Emenda:** nenhum vídeo sobe abaixo do padrão que o canal já sabe fazer só para
cumprir a data — quando bater o conflito, corta-se o **escopo**, nunca a verificação.

## Relacionado
- `metodo-geo.md` · `metodo-canal.md` · `politica-pii-em-tela.md`
