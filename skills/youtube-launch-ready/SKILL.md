---
name: youtube-launch-ready
description: Deixa um vídeo JÁ AGENDADO no canal do usuário pronto para arrancar a todo vapor na data programada, num único acionamento. Acha o vídeo agendado via API, baixa ou gera a transcrição do master publicado, analisa o conteúdo, insere os links fixos do canal (lidos do vault) e pergunta os links extras citados na fala, gera título, descrição, chapters e tags otimizados (SEO e GEO, CTR, alcance, distribuição), roda verificação adversarial por benchmark (benchmark mais um crítico que tenta refutar), entrega o prompt de thumb (via youtube-thumbnail-lab, sem gerar imagem), para num GATE único de aprovação do dono, e então grava todos os metadados e sobe a legenda limpa, com backup antes e releitura depois. Use quando o usuário disser "já programei o vídeo, deixa pronto", "otimiza o vídeo agendado", "roda o lançador", "prepara o vídeo pra publicar". Não edita o vídeo em si (isso é a skill youtube-remotion-scenes) nem mexe na data agendada.
---

# YouTube Launch Ready — o Lançador do vídeo agendado

## Propósito
Empacotar, num acionamento só, todo o protocolo de otimização de metadado de um vídeo **já
agendado**: da análise do conteúdo à gravação verificada, deixando o vídeo pronto para performar
quando a data chegar. Orquestra as skills que já existem — `youtube-geo-growth` (operar a API),
`youtube-benchmark` (o dado do nicho), `youtube-thumbnail-lab` (o prompt da capa) — e adiciona os
links fixos do canal e o passe adversarial.

## Quando usar
Quando já existe um vídeo **agendado** (privado com `publishAt` futuro) e o dono quer deixá-lo
otimizado e blindado. NÃO é para editar o vídeo em si, nem para vídeos já públicos com tração
(nesse caso, só propor, nunca gravar título).

## Pré-requisitos
- Conexão viva: `bin/yt whoami` (se falhar, rode a skill `connect`).
- `$YTG_CONFIG_DIR/.venv/bin/mlx_whisper` (`"$YTG_CONFIG_DIR/.venv/bin/pip" install mlx-whisper`,
  Apple Silicon) + `ffmpeg`/`ffprobe` no PATH — para o fallback de transcrição.
- Ler `references/config.md` (regras de links, UTM, ordem da descrição, orçamento de tags,
  rubrica adversarial, handoff da thumb).
- Ler no vault: `perfil-canal.md` e `metas.md` (links fixos, ofertas, padrão de UTM, público),
  `identidade-visual.md` (direção da capa) e, se existir, `transcript-fixes.json`.

## Runbook (parar SÓ no GATE único)

### 1. Achar o vídeo agendado
`bin/yt recent 10` → pegar o item `private` com `publishAt` futuro. Se houver mais de um, escolher
o de data mais próxima e confirmar com o dono em 1 linha. Guardar `videoId`, `publishAt`, duração.

### 2. Backup
`bin/yt get <id> > "$YTG_CONFIG_DIR/backup/<id>.json"`. **Nunca gravar sem isso.**

### 3. Transcrição do vídeo publicado (timestamps reais)
Se o vídeo já tem legenda no YouTube: `"$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/scripts/transcript.py <id>`.
No caso normal (agendado, sem legenda ainda):
```bash
"$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-launch-ready/scripts/get_transcript.py <id> \
  [--master <arquivo>] [--search <pasta>]
```
Ele **acha o master local casando pela duração** da API (varre `~/Downloads`, `~/Desktop`,
`~/Movies`, `drafts/renders`), extrai o áudio, transcreve com mlx_whisper e **limpa os erros de
nome próprio** (lista universal + `transcript-fixes.json` do vault). Saída em `drafts/lancamento/`:
`<id>.clean.srt` + `<id>.windows.txt` (janelas de 45 s para achar as viradas).
- Se não achar o master, pedir ao dono a pasta (`--search`) ou o arquivo (`--master`).
- **Releia o `.clean.srt` inteiro atrás de nome próprio errado** (marca, ferramenta, nome do
  criador). Todo erro novo vira par em `transcript-fixes.json` (`[["regex", "substituição"]]`).

### 4. Analisar conteúdo + resolver links
Ler as janelas: promessa/gancho, viradas de assunto (→ chapters), tema (→ benchmark).
- **Links fixos** (sempre): os do vault (patrocinador/afiliado, oferta própria) — ver `config.md`.
- **Links extras:** varrer a transcrição por ferramentas/sites citados que peçam link e não estejam
  nos fixos. Para cada um sem URL conhecida, **perguntar ao dono** antes de inserir. Nunca inventar.

### 5. Gerar os metadados ótimos
Aplicar o método GEO/SEO (`<plugin>/docs/doutrina/metodo-geo.md`, regras em `config.md`):
- **Título** (≤100 chars): dor de topo no gancho + keywords de ranqueamento na frente; cunha de
  baixa competição no texto/tags se não couber no título.
- **Descrição:** 1ª linha = resposta indexável; técnica nomeada para GEO; bloco de LINKS antes do
  caractere ~250; bloco de CAPÍTULOS com **timestamps reais**; CTA; hashtags.
- **Tags** (≤500 pela conta da API, ver `config.md`): nicho provado + cunha + dor de topo.

> **CATEGORIZAÇÃO / ENTREGA (a Fase 0 de `<plugin>/docs/doutrina/playbook-publicacao.md` —
> pré-requisito de o vídeo RODAR, não só ser achado). A pior métrica é entrega baixa apesar de
> bom CTR:**
> - **Título com os termos-mãe do cluster na FRENTE** — empilhar entidades categoriza mais forte
>   que uma frase só. Sem o termo-mãe, o vídeo perde o cluster do canal.
> - ⚠️ **A ORDEM DAS TAGS NÃO É VERIFICÁVEL:** a `videos.list` devolve as tags em **ordem
>   alfabética**, não na ordem enviada (conferido em dois vídeos; num deles a tag do cluster era
>   alfabeticamente a 1ª por coincidência, o que fez a regra parecer verificada quando nunca foi).
>   Mandar a tag do cluster primeiro não custa nada, mas **a categorização não pode se apoiar
>   nisso** — tem que vir do que É verificável: título, 1ª linha da descrição, hashtags, playlist
>   e cards. Nunca reportar "1ª tag = X ✓" relendo da API: você está lendo alfabético.
> - **1ª linha da descrição lidera com o cluster** (dupla função: resposta indexável + sinal de
>   categorização).
> - **Playlist temática FORTE** — adicionar à playlist do cluster com os vídeos-irmãos (no Studio).
> - **Cards + tela final** para os irmãos do mesmo cluster (no Studio).
> - Medir depois: `bin/yt analytics <id>` (descoberta × bolha de inscritos).

### 6. Verificação adversarial (Benchmark + 1 crítico)
Rodar/atualizar `youtube-benchmark` do tema e um **passe crítico que tenta refutar** o
título/thumb com o dado (rubrica em `config.md`). Iterar até passar.

### 7. Thumb (prompt, não imagem)
Chamar `youtube-thumbnail-lab` para gerar o **prompt de geração** da capa (identidade de
`identidade-visual.md`, contraste com o nicho, hook de dor/desejo). Guardar para o GATE.

### 8. GATE ÚNICO
Mostrar ao dono, numa tacada: **título final + descrição (com chapters e links) + o prompt de
thumb**, e o resumo do que o crítico adversarial apontou/corrigiu. Esperar o OK. Sempre parar
aqui, mesmo em modo autônomo — no mínimo o título e a thumb são do dono.

### 9. Gravar + legenda + verificar
Depois do OK:
- Conferir **cada link** pelo `<title>` renderizado (comando em `config.md`) — 200 não prova nada.
- `bin/yt set-snippet <id> <snippet.json>` (título, descrição, tags, categoria, idioma).
- `bin/yt set-caption <id> drafts/lancamento/<id>.clean.srt` — **sempre** subir a legenda limpa
  (grande alavanca de GEO; a auto-legenda do YouTube erra nome próprio). O `bin/yt` atual sobe no
  idioma `pt` e cria uma faixa nova a cada envio — não reenvie à toa.
- **Legenda em segundo idioma (opcional, se o público pede):** traduzir o `.clean.srt` já
  corrigido mantendo blocos e timestamps, e subir no Studio (o `bin/yt` ainda não aceita outro
  idioma).
- **Verificar relendo** `bin/yt get <id>` — confirmar título, chapters, links, tags. Só então
  "pronto".
- **Nunca tocar no `publishAt`.** A thumb o dono sobe no Studio quando tiver o PNG.

## Loop de aprendizado
Quando o dono corrigir algo (um erro novo de transcrição, uma preferência de título, um link),
registrar no vault (lições do canal) E, se for erro sistemático de transcrição, adicionar o par
em `transcript-fixes.json`. Objetivo: nunca receber a mesma correção duas vezes.

## O que NÃO fazer
- Não editar o vídeo/áudio (é `youtube-remotion-scenes`). Não mudar a data agendada.
- Não gravar título de vídeo com tração. Não inventar links nem slugs. Não estimar timestamp de chapter.
- Não subir legenda sem limpar os nomes próprios.
