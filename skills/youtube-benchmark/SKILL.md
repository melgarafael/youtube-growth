---
name: youtube-benchmark
description: Benchmark de concorrentes no YouTube para o canal do usuário. Use quando quiser descobrir o que está funcionando no nicho do canal — quais temas estão subindo agora, que fórmulas de título e padrões de thumbnail se repetem, e onde há lacuna de tema (oportunidade). Dado antes de achismo — ranqueia por views/dia (velocidade) e por outlier (views÷inscritos, ≥5x = o packaging estourou independente do tamanho do canal), baixa as thumbs dos top para análise visual e extrai padrões de SEO e de FORMATO. Também VETA tema (cemitério) e varre fora do nicho atrás de formato. Gera um relatório acionável com 3 recomendações na voz do canal.
---

# YouTube Benchmark — o que está funcionando no nicho

Descobre padrões acionáveis dos concorrentes e traz para o canal do usuário.
Parte determinística (dado) via API + julgamento (thumbs, formato, recomendações) via agente.

## Quando usar
- "o que está bombando no meu nicho agora?"
- "que título/thumbnail usar no próximo vídeo?"
- "tem tema quente sem bom vídeo? (lacuna = oportunidade)"
- "esse tema vale a pena ou já morreu?" (o benchmark também veta)

## Pré-requisito
Canal conectado pela skill `connect` (token OAuth vivo). A MESMA credencial —
`search.list`/`videos.list`/`channels.list` leem dados públicos de qualquer canal com
ela. **Não precisa de API key separada.** Confirme com `bin/yt whoami`; se falhar, rode
a skill `connect` para reautorizar.

> As invocações abaixo usam `$YTG_CONFIG_DIR` (setado pela skill `connect`) e
> `<plugin>` = a raiz onde o plugin `youtube-growth` foi instalado. Se
> `$YTG_CONFIG_DIR` não estiver no shell, rode primeiro `connect` ou exporte-a
> apontando para o config dir do canal.

⚠️ Quota: 10.000 unid/dia no projeto. `search.list` custa ~100 por keyword. O
script tem `--max-keywords` (default 12) e `--per-keyword` para conter. Espace
rodadas grandes.

## Fluxo

1. **Keywords** — pegue de `perfil-canal.md` / `canal-auditoria.md` no vault, ou dos
   temas que o usuário quer explorar. Concreto vence abstrato.

2. **Coletar** (o script faz o dado duro):
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-benchmark/scripts/benchmark.py collect \
     --keywords "keyword A,keyword B,keyword C" \
     --per-keyword 12 --top 20 --out benchmark --own-handle @docanal
   ```
   Saída em `benchmark/<slug>-<data>/`: `dados.json` (top + TODOS os coletados, para
   tirar mediana por tema), `thumbs/*.jpg`, `RELATORIO.md`. Shorts são excluídos (outro
   jogo). O stdout imprime o caminho.

   **As DUAS réguas — e o que cada uma mede:**
   - **views/dia (velocidade)** — o que ARRANCA agora. É o default (`--sort velocidade`).
   - **views÷inscritos (outlier)** — o que o **PACKAGING** fez, independente do tamanho
     do canal. Régua do método: **≥5x = outlier**, estudar o par título+thumb. View
     absoluta premia canal grande; o múltiplo isola o efeito da embalagem (fonte:
     `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C3). Canal com inscritos
     ocultos sai com `—`, nunca com número inventado.

   **O "algoritmo desligado"** — `--order relevance` (default) traz o que o YouTube
   *escolhe* te mostrar, já filtrado pela bolha. `--order viewCount` traz o que de fato
   acumulou view naquele termo. **É de lá que saem os outliers:**
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-benchmark/scripts/benchmark.py collect \
     --keywords "keyword A,keyword B" \
     --order viewCount --sort outlier --days 180 --per-keyword 20 --top 25 --out benchmark
   ```
   `--days N` corta o hit antigo que o `viewCount` puxa. O `RELATORIO.md` traz a coluna
   **`outlier`**, uma seção **OUTLIERS (≥5x)** e a **mediana de caracteres dos títulos**
   (a régua de comprimento do cluster).

   ⚠️ **Rodada sem NENHUM outlier ≥5x** = uma de duas coisas: o tema está saturado (só
   canal grande performa) ou a busca veio com `--order relevance`. Rode de novo com
   `--order viewCount` ANTES de concluir qualquer coisa.

   ⚠️ **`--lang`/`--region` são DICA, não filtro.** A busca volta com canal estrangeiro
   no meio; o `dados.json` traz `lang` e `country` por vídeo para você separar o mercado
   do canal do resto antes de tirar conclusão.

   Para analisar **canais específicos** (não por keyword), use o `channel_scan.py`:
   ```bash
   "$YTG_CONFIG_DIR/.venv/bin/python" \
     <plugin>/skills/youtube-benchmark/scripts/channel_scan.py \
     --handles "@canalA,@canalB" --per-channel 15 --out benchmark/ref.json
   ```

3. **Julgar as thumbs** (o agente faz) — abrir as imagens de `thumbs/` (Read) e
   anotar: rosto/sem rosto, texto grande, cor dominante, contraste, número.
   Comparar com as thumbs atuais do canal (`bin/yt recent`).

4. **Anotar o FORMATO** — tema, título e thumb não bastam. O **formato** é o que de fato
   viaja entre mercados: *"Se você vai falar sobre inteligência artificial, você vai
   pesquisar todos os outlines de inteligência artificial que tem na gringa"* — dono do
   Canal Foco (fonte: `<plugin>/docs/doutrina/aprendizado-youtube-br.md`, Canal Foco
   [32:44]). O **assunto** o nicho inteiro já cobre; o **outline** de como se conta é o
   que ainda não chegou. Para cada top da tabela, marcar qual é:
   **build-along · teardown · "eu testei por 30 dias" · comparativo lado a lado ·
   screencast sem rosto · bastidor de operação**. O formato que se repete no topo vale
   mais que a pauta que se repete — pauta o concorrente copia em uma semana, formato leva
   meses.

5. **Escrever as 3 recomendações** — preencher a seção final do `RELATORIO.md`.
   Cada rec ancorada num DADO da tabela (tema-lacuna, fórmula de título, padrão de
   thumb, formato). Na **voz e no ângulo do canal do usuário** (`perfil-canal.md`,
   `arquetipo.md`). Anti-slop.

## Onde procurar a LACUNA
O ouro não está em imitar o top — está no que o top NÃO cobre. Se todos os top de um
tema atacam o mesmo ângulo (ex.: "curso para iniciantes, grátis"), o ângulo diferente do
canal do usuário é uma clareira. Dado > achismo.

## O sinal mais forte: repetição entre NICHOS
Um formato que aparece em **3 nichos diferentes** é aposta melhor que um hit isolado no
seu. MrBeast: *"if I see something going viral across multiple formats all across
YouTube — beauty channels, gaming channels, everyone was doing videos where they'd
compare something cheap to something expensive — then it's like, okay, that seems to be
something people really like"* (fonte: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C3).
Volume dentro do nicho mede saturação; repetição entre nichos mede o que a cabeça humana
gosta — e isso não expira. Traduza o motor para o tema do canal (o "barato vs. caro" de
beleza e games vira "a versão de R$0 vs. a de R$5.000 no seu tema: alguém percebe a
diferença?").

## O benchmark também VETA (gate negativo)
Nick DiGiovanni: *"10 people have tried to make a video trying the best burgers in the
world and no one seems to be that interested in it — so that might not be worth the
time"* (fonte: `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C3). Tema tentado
várias vezes sem tração **não é clareira, é cemitério**: alguém já pagou a conta da
produção e ninguém apareceu. Anotar isso na rodada poupa dezenas de horas de gravação e
edição — o veto é a entrega mais barata que este benchmark faz. A distinção que importa:
**clareira** = ninguém cobriu o ângulo; **cemitério** = muita gente cobriu e ninguém
assistiu. Use a mediana por tema dos `rows` do `dados.json` (não só o top) para separar
os dois.

## Tensão registrada: benchmark FILTRA, não GERA tema
O tema mais provado do nicho é justamente o que o criador já faria sozinho — propor isso
como "descoberta" não agrega. O outlier score não muda isso. As duas coisas convivem assim:
- **Benchmark de DENTRO do nicho = filtro.** Só devolve o óbvio. Serve para validar ou
  matar um tema que já está na mesa, e para tirar de lá o formato, a fórmula de título e
  o padrão de thumb. Nunca chega com a pauta.
- **Outlier de FORA do nicho + tradução de 3% = gerador.** Pegue o outlier num nicho que
  não é o seu e mude **gênero, era ou mídia** (fonte:
  `<plugin>/docs/doutrina/aprendizado-masterclass-gringa.md` §C5). É daí que sai o tema que o
  criador **não chegaria sozinho em 5 minutos** — esse é o teste.

Na prática: rode `--order viewCount` também em termos de FORA do cluster (nichos
vizinhos, negócios, mercado estrangeiro com `--lang en --region US`) e traga **o formato,
não o assunto**. Clareira forte quase nunca tem benchmark forte dentro do próprio nicho —
se tivesse, já não seria clareira.

## Arquivos
- `scripts/benchmark.py` — coletor + ranqueador (velocidade/outlier) + downloader de thumbs + relatório (por keyword). `selfcheck` testa o denominador do outlier.
- `scripts/channel_scan.py` — top vídeos de canais específicos (por @handle).
- Saídas em `benchmark/<slug>-<data>/`.
