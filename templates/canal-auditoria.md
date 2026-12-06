# 🔎 Auditoria do canal — {{canal_nome}}

> Os números do canal e o que eles mandam fazer. Gerada no onboarding (fase de
> enriquecimento) a partir de `bin/yt whoami` + `bin/yt recent` + `bin/yt channel`.
> Re-rode periodicamente e atualize a data. _Auditado em: {{auditoria_data}}._

<!-- Regra: só número lido (API, Studio, yt-dlp). Estimativa vai marcada como estimativa.
     Nunca invente média ou percentual para preencher a tabela. -->

## Números-âncora
- **Inscritos:** {{inscritos}} · **Vídeos:** {{total_videos}} · **Views totais:** {{views_totais}}
- **Média de views por vídeo (amostra):** {{media_views}}
- **Alcance por inscrito:** {{alcance_por_inscrito}}
<!-- Alcance por inscrito = views médias ÷ inscritos. Canal saudável entrega views na casa
     do nº de inscritos nos primeiros dias; muito abaixo disso = alcance estrangulado
     (CTR, retenção ou categorização — ver playbook-publicacao.md, Fase 0). -->

## Top performers (o que replicar)
<!-- Tabela | Views | Duração | Vídeo | ID | com os 5 maiores. -->
{{top_videos}}

## O que dilui (evitar ou segregar)
<!-- Vídeos muito abaixo da mediana E fora do tema central. Não é juízo do conteúdo:
     é sinal de que confunde o algoritmo sobre o nicho e pede playlist/canal próprio. -->
{{o_que_dilui}}

## Padrões (evidência)
<!-- 3 a 5 padrões, cada um com o número que o sustenta. Ex.: "tutorial vertical específico
     + tema quente vence abstrato: top 3 são todos assim". -->
{{padroes}}

## As 3 alavancas 80/20 (prioridade)
{{alavancas}}

## Estado do retrofit de GEO
<!-- Quais vídeos já ganharam capítulos reais + descrição-resposta + legenda corrigida
     (metodo-geo.md). Liste os IDs feitos e o que falta. -->
{{retrofit}}

## Relacionado
- [[_INDEX|🧠 Índice do vault]] · [[metas|Metas]] · [[perfil-canal|Perfil do canal]]
