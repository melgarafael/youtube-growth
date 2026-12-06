# Método GEO — Otimização de vídeos do YouTube para citação por IA

Como transformar metadados de um vídeo para que ele seja (a) mostrado pelo algoritmo
do YouTube e (b) **citado** por ChatGPT, Perplexity e Google AI Overviews. Base:
pesquisa 2026 + resultados aplicados num canal de referência de tecnologia (~27k inscritos).

## A tese central
**Quase nenhum motor de IA assiste ao vídeo.** ChatGPT/Claude leem só o texto ao redor
(transcrição, descrição, chapters, páginas que embutem o vídeo). Perplexity/Google AIO
extraem *segmentos* via chapters + schema. Logo: **a palavra é o produto, o vídeo é a
entrega.** Otimizar metadados de texto É otimizar para IA.

## Split de citação (onde focar) — dados 2026
| Motor | Share das citações de vídeo | Premia |
|---|---|---|
| Perplexity | 38,7% | Recência (<90 dias) + densidade de citações |
| Google AI Overviews | 36,6% | Engajamento + watch time |
| Google AI Mode | 19,6% | Match semântico da transcrição |
| ChatGPT | 4,4% | Long-form; cita a *página de texto* que embute o vídeo |
| Copilot / Gemini | <1% | Ignoram vídeo |

Perplexity + Google = ~95%. Citação por **segmento/timestamp é quase exclusiva do
Google** → chapters são arquitetura de conteúdo, não enfeite.

## As 5 alavancas (aplicar em cada vídeo)

### 1. Chapters reais (superfície de citação)
- **Sempre extrair a transcrição primeiro** (`transcript.py`) e cortar os capítulos
  nas **viradas reais de assunto** — nunca inventar timestamps.
- Formato: **5–7 chapters** para 12–15 min; **8–10** para 25–60 min. Cada ~1,5–3 min.
- **Título do chapter = a pergunta que alguém digita, respondida.** É o rótulo que a
  IA exibe como fonte. Ruim: `02:15 Configuração`. Bom: `02:15 Como estruturar
  a cobrança recorrente do seu serviço`.
- Na descrição: mín. 3 timestamps, o 1º em `00:00`, ordem crescente. Isso ativa a
  barra de capítulos do YouTube (leva alguns minutos para processar).
- Vídeo editado a partir de um bruto longo: o horário do capítulo sai da transcrição do
  **master publicado**, não do bruto — ancore cada capítulo numa frase falada e ache a
  frase no SRT final.

### 2. Descrição = ativo de indexação (não rodapé)
- **1ª–2ª linha = bloco-resposta**: 2–3 frases que respondem sozinhas à intenção de
  busca do vídeo, com a keyword primária natural. É o que ChatGPT/Google leem como
  meta-description. Nunca abrir com link.
- Depois: CTAs/links do usuário, seção "O que você vai ver" (expansão semântica com
  vocabulário natural, sem stuffing), depois os CAPÍTULOS.
- Campo aceita 5.000 caracteres — usar bem (e não estourar: a API recusa).

### 3. Título = clique + busca
- Keyword na frente, gancho no fim (YouTube corta ~60 chars na busca/mobile).
- `(Passo a passo)` no fim gasta caractere sem gerar clique — isso é trabalho do
  chapter. Preferir gancho de dor/benefício.
- **Não trocar título de vídeo com tração** (reseta o aprendizado do algoritmo). Para
  ganho de CTR sem risco, testar só a thumbnail (A/B no Studio).

### 4. Tags
- 15–20 tags, keyword primária + variações + entidades (nomes de ferramentas,
  produto). Limite prático ~500 caracteres somados — e o orçamento conta aspas e
  vírgulas que a API acrescenta em tag com espaço (450 caracteres "visíveis" podem
  virar 520).

### 5. Legenda corrigida (maior impacto de citação isolado)
- Auto-caption erra os termos técnicos (ex.: "HTTB request", "Super Base"). Quando a
  IA cita com o termo errado, perde autoridade. Subir legenda corrigida (`bin/yt set-caption`)
  ou ao menos garantir os termos certos nos chapters/descrição.

## Entrega algorítmica (Browse/Suggested) — a lacuna que trava vídeo BOM

GEO/SEO acima é sobre ser **achado** (busca) e **citado** (IA). Mas a distribuição do YouTube
(home + "a seguir") é outro sistema — e costuma ser o **gargalo real**. A pior métrica é vídeo
com CTR e retenção ótimos que o YouTube **não entrega**.

**Caso medido** (canal de referência, Analytics API, `insightTrafficSourceType`): o canal vivia
~80% da bolha de inscritos, com `BROWSE_FEATURES`=0. Mesmo 8,9% de CTR não fez o YouTube empurrar
pra fora. Meça a mesma coisa no SEU canal antes de concluir o diagnóstico.

**O mecanismo:** o algoritmo de distribuição olha **categorização** antes de CTR — "esse vídeo
é de qual cluster de espectadores?". Só empurra quando CONFIA que sabe pra quem mostrar. Confiança =
(1) coerência temática com o canal, (2) match com os vídeos-vizinhos (título+1ªs tags+**transcrição**,
os primeiros segundos pesam), (3) sinais textuais fortes do nicho, (4) playlist/cards ligando o cluster.

**Alavancas de entrega (somam às 5 de GEO):**
- **Título com o termo-mãe do nicho SEMPRE** (o termo que o seu público digita para achar o seu
  assunto — registre-o em `perfil-canal.md`) — mesmo com gancho de dor. Sem ele, o vídeo perde o
  cluster onde o canal tem audiência.
- **1ª tag = o cluster do canal**, não um termo genérico. Entidades do nicho (ferramentas, marcas,
  nomes técnicos) cedo.
- **Hook dentro do cluster:** gancho de fora do nicho (uma manchete, uma empresa) só se o nicho
  aparecer FORTE nos primeiros segundos junto (a demo, o termo-mãe) — senão a transcrição categoriza errado.
- **Playlist temática** com os vídeos-irmãos do nicho = grafo de relação forte pro Suggested.
- **Cards + tela final** pros irmãos do mesmo nicho (via Studio).
- **Não disparar o link pra rede pessoal no lançamento** — ensina o algoritmo que a audiência é a bolha.

**Medir:** fontes de tráfego por vídeo no Studio (Alcance → Fontes de tráfego) ou pela Analytics
API com a dimensão `insightTrafficSourceType` (`bin/yt analytics <videoId> <dias>` dá só o agregado
de views/retenção). Meta de referência:
descoberta (Browse+Suggested+Search) acima de ~20-30% do tráfego.

## Regras de UTM (ao mexer em links)
- **Seguir o padrão que o usuário já usa.** Exemplo de padrão:
  `?utm_source=youtube&utm_medium=<video_id>&utm_id=organico`. Registre o padrão do canal em
  `perfil-canal.md`.
- **Só ADICIONAR onde não existe.** Onde já há UTM, **manter intacto** (não quebrar
  histórico de tracking).
- **Só em domínios do próprio usuário.** Links de afiliado de terceiros (eles têm rastreador
  próprio), repositórios, páginas de terceiros e convites de grupo: **não tocar** — UTM ali não
  mede nada e pode atrapalhar o afiliado.
- Preservar o destino (domínio + path). Se o link já tem `?`, usar `&`.

## Distribuição (multiplicador de citação)
Vídeo embutido em domínio de alta confiança entra no índice de citação mais rápido.
Por vídeo long-form: (1) página-companheira no domínio do usuário (embed + transcrição
+ schema VideoObject/Clip); (2) post insight-first no Reddit relevante (link só quando
pedirem nos comentários); (3) artigo no LinkedIn com deep-links de timestamp.

## Anti-slop (o que NÃO fazer)
- Chapters genéricos ("Passo 3", "Introdução") ou com timestamp estimado/errado.
- Descrição que abre com link.
- Título com keyword stuffing ou verbo fraco na frente.
- Copy de molde ("Eleve seu negócio", "Solução completa").
- Reescrever descrição de vídeo com tração jogando fora os CTAs que convertem —
  **aumentar, não substituir**: preservar links e voz do usuário.

## Fluxo de trabalho por vídeo (resumo operacional)
1. `bin/yt get <id>` → backup em `$YTG_CONFIG_DIR/backup/<id>.json`.
2. `transcript.py <id>` → ler a transcrição consolidada.
3. Cortar chapters nas viradas reais; escrever bloco-resposta + "o que você vai ver".
4. Aplicar UTM pela regra (só onde falta, domínio próprio).
5. Vídeo existente: `bin/yt update-desc`. Vídeo novo/agendado: `bin/yt set-snippet` (título+desc+tags).
6. `bin/yt get` de volta para verificar (lembrar do cache de alguns segundos).
7. Opcional: `bin/yt set-caption` com legenda corrigida.

### Checklist ANTES de gravar a descrição (rodar sempre — os erros abaixo se repetem)

- [ ] **UTM em todo link de domínio próprio?** No padrão do canal. Afiliado e terceiros ficam crus.
      Sem UTM no link da oferta, a venda do vídeo fica sem atribuição.
- [ ] **LINKS ficam ACIMA dos CAPÍTULOS?** O link precisa estar antes da dobra. Bloco de
      capítulos empurrado para cima enterra o link que converte.
- [ ] **Cada link tem um marcador visual na frente?** (ex.: 👉 oferta/patrocinador · 📚 material ·
      💻 repositório · ▶ outro vídeo). Link cru vira parede de texto.
- [ ] 1ª linha é resposta-indexável e lidera com o termo-mãe do cluster.
- [ ] Chapters com timestamp REAL da transcrição (nunca estimado), 1º em `00:00`.
- [ ] Editou uma descrição que o dono do canal já mexeu? **Ler o estado atual pela API e preservar** —
      `set-snippet` sobrescreve tudo; nunca regravar a versão antiga por cima da edição dele.

## Relacionado
- `metodo-canal.md` (conteúdo) · `playbook-publicacao.md` (publicação) · skill `youtube-geo-growth` (a operação pela API).
