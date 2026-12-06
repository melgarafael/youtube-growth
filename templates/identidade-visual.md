# 🎨 Identidade visual — {{canal_nome}}

> Direção estética para thumbs, cenas de motion (Remotion) e lettering. Os **tokens** abaixo
> alimentam a skill `youtube-remotion-scenes` e a `youtube-thumbnail-lab` — mude aqui, muda
> em todo lugar. Regra de precedência: **COR** segue o que já está no ar (continuidade);
> **FORMA** (composição, tipografia, geometria) segue a doutrina (`metodo-arquetipo.md`).

<!-- Preenchido pelo onboarding (entrevista, bloco visual). Hex sempre no formato #RRGGBB.
     Se o dono não souber, proponha uma direção a partir das capas que já converteram no
     canal dele — nunca o default de IA (roxo-índigo, glass, Inter). -->

## A direção (uma frase)
{{direcao_estetica}}

**Referências que o dono aprovou:** {{referencias_visuais}}

## Tokens (fonte da verdade do motion)

```yaml
# lidos pela skill youtube-remotion-scenes — não renomeie as chaves
fundo:        "{{cor_fundo}}"        # campo principal (≥70% da área)
fundo_2:      "{{cor_fundo_2}}"      # meio do gradiente / cartão
texto:        "{{cor_texto}}"        # texto sobre o fundo
texto_suave:  "{{cor_texto_suave}}"  # secundário
acento:       "{{cor_acento}}"       # UM acento, escasso (≤12% do quadro): o número, a palavra-chave
alerta:       "{{cor_alerta}}"       # exclusivo do inimigo/erro (ex.: preço riscado)
apoio:        "{{cor_apoio}}"        # borda/glow/atmosfera — nunca em texto que carrega informação
fonte_display_thumb: "{{fonte_display_thumb}}"  # capa: lê a 200px
fonte_titulo:        "{{fonte_titulo}}"         # títulos de cena/slide: lê a 30cm
fonte_texto:         "{{fonte_texto}}"
fonte_mono:          "{{fonte_mono}}"           # só onde uma máquina emitiu o caractere
```

## Tipografia
<!-- Duas réguas opostas: a THUMB é lida no rail a ~200px (pede display pesada, curta,
     alto contraste); a CENA/SLIDE é lida a 30cm (pede legibilidade e respiro). Uma regra
     de documento vazando para a capa reprova capas em bloco. -->
- **Thumb:** {{tipografia_thumb}}
- **Cena de motion / slide:** {{tipografia_motion}}

## Estilo de thumb
<!-- Composição que já converteu NESTE canal (benchmark acha o tema; a forma vem do que
     converteu aqui). Rosto sim/não e posição, objeto-herói, quantas linhas de texto,
     gesto, registro emocional. -->
{{estilo_thumb}}

## Estilo de motion
<!-- Como as cenas se movem: física (spring suave × corte seco), ritmo, transições,
     se há trilha/efeito sonoro, se respeita reduced-motion, overlay com alpha. -->
{{estilo_motion}}

## O que EVITAR (o cemitério visual do canal)
<!-- Default de IA (gradiente roxo→índigo, glassmorphism, robô humanoide, cérebro de
     circuitos, Inter/Roboto em display) + o que o dono já recusou (registre também em vetos). -->
{{evitar_visual}}

## Relacionado
- [[_INDEX|🧠 Índice do vault]] · [[arquetipo|Arquétipo]] · [[vetos|Vetos]] · [[thumbnail-lab/_MOC|🖼️ Thumbnails]]
