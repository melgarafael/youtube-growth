# Config do Lançador (regras e constantes)

Os VALORES do canal (links fixos, padrão de UTM, emojis, slug de material) moram no vault do
canal do usuário — `perfil-canal.md` e `metas.md`, seção de links/ofertas. Este arquivo guarda as
REGRAS que valem para qualquer canal. Se o vault não tiver a seção de links, pergunte ao dono UMA
vez e registre lá (nunca aqui).

## Links FIXOS (sempre entram na descrição, sem perguntar)
Leia de `perfil-canal.md`/`metas.md`. Tipicamente:
- **Patrocinador / afiliado** — link de afiliado do parceiro do canal.
  - **NUNCA colocar UTM em link de afiliado** — o parceiro já tem rastreador de origem próprio, e
    parâmetro extra pode quebrar a atribuição da comissão.
- **Oferta própria** (comunidade, curso, produto, landing) — **UTM OBRIGATÓRIA** (ver abaixo). Sem
  UTM o dono perde a atribuição da venda ao vídeo.

## ⚠️ UTM — REGRA FIXA (o erro mais recorrente do lançador)
**Todo link de propriedade do canal leva UTM. A exceção é link de afiliado** (rastreador próprio).
Links de terceiros que não aceitam atribuição (Notion público, GitHub, site de ferramenta) vão crus.

**Use o padrão que o canal JÁ usa** — abra a descrição de 2-3 vídeos recentes (`bin/yt get <id>`)
e copie o formato exato; não invente outro. Se o canal ainda não tem padrão, proponha:
```
?utm_source=youtube&utm_medium=<VIDEO_ID>&utm_id=organico
```
O `utm_medium` = **ID do vídeo** é o que permite saber qual vídeo trouxe a venda. Registre o
padrão escolhido no vault.

## ⚠️ ORDEM DOS BLOCOS DA DESCRIÇÃO (outro erro recorrente)
**A régua NÃO é "links antes dos capítulos" — é DISTÂNCIA ATÉ A DOBRA: o 1º link tem que cair
antes do caractere ~250.** Num canal de referência, cumprir "links antes dos capítulos" ainda
empurrou o 1º link para o caractere 2.690, porque sete parágrafos de texto GEO cabiam antes dele —
e o dono reclamou que os links tinham sumido.
```
1. 1ª FRASE resposta-indexável (~150 chars, lidera com o termo-mãe do cluster) ← só ELA no topo
2. LINKS  ← cada um com EMOJI na frente, já no char ~150
3. corpo GEO inteiro (o resto do 1º parágrafo + todos os outros)
4. ⏱️ CAPÍTULOS
5. fecho (CTA de inscrição)
6. hashtags
```
**Por que isso não custa GEO:** os motores de resposta leem a descrição inteira — a posição do
bloco não muda a citabilidade. O que precisa estar no topo é a **1ª frase**, que é o snippet da
busca e o sinal de categorização. O resto pode descer sem perder nada (conferir por contagem de
palavras antes de gravar: o corpo tem que sair idêntico, só reposicionado).
**Legenda de link é curta.** Cada caractere de legenda empurra o link SEGUINTE para baixo da
dobra — o preço e o diferencial cabem em uma linha, o parágrafo explicativo não.
**Emoji na frente de cada link** (defina o código do canal no vault, ex.: 👉 patrocinador ·
📚 material · 💻 repositório · 🤝 comunidade · ▶ outro vídeo do canal). Link cru sem emoji vira
parede de texto e ninguém clica.

## Link do MATERIAL do vídeo
Se o canal entrega material (checklist, template, prompt), prefira uma **página de captura
própria** (cadastro leve, uma vez só) em vez de link direto para o documento — vira lista de
contatos. O slug/chave de cada material sai do dono; se ainda não existir, pergunte. A página
precisa EXISTIR antes de o link ir para a descrição (ver "Verificar link" abaixo). Para montar o
material, ver a skill `youtube-notion-material`.

## Defaults de snippet
- `categoryId`: `27` (Educação) — ajuste ao nicho do canal (ex.: `28` Ciência e tecnologia).
- `defaultLanguage` / `defaultAudioLanguage`: o idioma do canal (ex.: `pt-BR`).
- Título: máx **100 chars** (a API rejeita acima).
- **Descrição: máx 5.000 chars** — a API rejeita acima. Corpo GEO longo + 20 capítulos + links
  estoura fácil (uma versão real saiu com 6.993 e não subiu). Medir ANTES de gravar.
- **Tags: o orçamento de 500 chars NÃO é a soma dos textos** — a API conta **aspas** em toda tag
  com espaço e as **vírgulas** entre elas. Fórmula real:
  `soma(len(tag) + 2 se tem espaço) + (n-1)`. Num caso real, 25 tags "de 454 chars" davam **524**
  e a API devolveu `invalidTags` (mensagem inútil: "invalid video keywords", não fala de tamanho).
  Cortar até ≤ 500 por ESSA conta, sacrificando primeiro a tag genérica/duplicada.

## Pós-gravação — o que o dono faz no Studio
- **Tela final e cards:** a API não monta; o dono faz no Studio. Avise a posição ocupada por
  overlay do vídeo (ex.: QR no canto superior direito nos últimos ~20 s) para não colidir.
- **Monetização:** upload/edição por API não liga anúncios — confira no Studio.

## Regras de copy herdadas (não reinventar)
- Falar na moeda do público (o desejo descrito em `perfil-canal.md`), nunca no genérico
  "aprenda X".
- **Dor de TOPO** no gancho (larga, que qualquer um do público sente), não dor de fundo/mecanismo
  (que só quem já tem o produto sente).
- Canal pequeno ganha na **cunha**: keyword de alta demanda + baixa competição no idioma do canal
  no texto/tags mesmo quando não cabe no título. Ver `youtube-benchmark` +
  `<plugin>/docs/doutrina/metodo-geo.md`.
- 1ª linha da descrição = **resposta indexável** (o que ChatGPT/Perplexity citam).
- Chapters = **perguntas buscáveis** em timestamp REAL. Nunca estimar.

## Detecção de links extras (passo 4 do runbook)
Varrer a transcrição por menções a ferramentas/sites/produtos que peçam link e NÃO estejam nos
fixos. Padrões comuns: "link na descrição", "o gist", "o tweet", nomes de app. Para cada um sem
URL conhecida: **perguntar ao dono** o endereço antes de inserir. Nunca inventar URL.

## Verificação adversarial (Benchmark + 1 crítico)
1. Rodar/atualizar o benchmark do nicho do vídeo (skill `youtube-benchmark`): top vídeos por
   **views/dia**, fórmulas de título (frequência de palavras), tags recorrentes, padrão de thumb.
2. **1 passe crítico que tenta REFUTAR** o título/thumb propostos. O crítico responde, com o dado:
   - O título lidera com keyword que um canal do TAMANHO deste consegue rankear, ou é head term
     de canal grande?
   - A dor do gancho é de topo (larga) ou de fundo (só quem já tem o produto sente)?
   - A thumb contrasta com o padrão do nicho no feed, ou some junto (ex.: todas escuras → fazer clara)?
   - Falta alguma keyword de alto valor/baixa competição (cunha) que caiba no texto/tags?
   - Promete algo que o vídeo NÃO entrega (checar contra a transcrição)?
3. Se o crítico refuta algum ponto, **iterar** o metadado e repassar. Só seguir quando passar.
   Para um júri completo de packaging, acione a skill `youtube-packaging`.

## Thumb — handoff (NÃO gerar imagem aqui)
A skill **não** gera imagem. Chamar a skill **`youtube-thumbnail-lab`** para produzir o
**prompt de geração** da capa, na identidade de `identidade-visual.md`. Entregar esse prompt no
GATE. Com o PNG pronto, o dono sobe no Studio (o `bin/yt` do plugin ainda não tem `set-thumb`).

## ⚠️ VERIFICAR LINK ANTES DE GRAVAR — regra dura
Erro real num canal de referência: um link de material foi publicado sem nunca ser aberto. A
página não existia, e o vídeo prometia o material duas vezes na fala. "Nunca inventar URL" não
basta: o domínio era real, o **slug** é que foi inventado — e o resultado é o mesmo 404.

**O detalhe que engana:** site SPA (Next/Vercel e afins) costuma devolver **HTTP 200 mesmo para
página inexistente** — o 404 é renderizado no cliente. Checar status code dá falso negativo.
**O sinal confiável é o `<title>` renderizado** (ex.: "Página não encontrada").

```bash
curl -sL --max-time 25 -A "Mozilla/5.0" "<URL>" | grep -oE "<title[^>]*>[^<]*"
```
Rodar em **todo** link antes do `set-snippet`, e de novo **depois** de gravar.
⚠️ Alguns domínios (claude.ai, plataformas de afiliado) devolvem **403 para bot** — é bloqueio,
não 404; confira esses no navegador.

## Operação segura (herda de youtube-geo-growth)
- **Backup antes de gravar** (`$YTG_CONFIG_DIR/backup/<id>.json`). `set-snippet` sobrescreve.
- **Verificar relendo** (`bin/yt get <id>`) antes de dizer "pronto".
- **Nunca tocar no `publishAt`** — o dono já agendou; a skill só otimiza metadado.
- **Não trocar título de vídeo COM tração** (reseta o algoritmo). Vídeo agendado ainda não tem
  tração → gravar à vontade. Em vídeo já público com views, só propor, não gravar título.
