# MotionQuemCarregaOSistema

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 13.6s (408 frames a 30 fps) · **impactFrame:** 251

## A coisa que ela desenha
quem SEGURA o sistema: um corpo horizontal apoiado em SETE pontos que não são dele — um deles tem nome e veio de fora do quadro, e cresceu mais que os outros — e o que acontece com o corpo quando os outros seis somem

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotulo`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionQuemCarregaOSistema.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionQuemCarregaOSistema out/MotionQuemCarregaOSistema.mov \
  --props=../../../biblioteca-motions/MotionQuemCarregaOSistema/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
