# MotionOsDoisPrimeirosPassos

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.2s (126 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
os dois primeiros degraus da instalação: um servidor que passa a EXISTIR (contratar) e uma porta que passa a ABRIR (entrar) — dois estados da mesma máquina, não dois itens de lista

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOsDoisPrimeirosPassos.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOsDoisPrimeirosPassos out/MotionOsDoisPrimeirosPassos.mov \
  --props=../../../biblioteca-motions/MotionOsDoisPrimeirosPassos/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
