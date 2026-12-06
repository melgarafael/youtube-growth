# MotionPortaDaVps

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.77s (113 frames a 30 fps) · **impactFrame:** 101

## A coisa que ela desenha
as TRÊS credenciais saindo do usuário e sendo travadas num núcleo só — a fenda de 6 pontos acende inteira e a porta CONTINUA FECHADA

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `estado`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionPortaDaVps.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionPortaDaVps out/MotionPortaDaVps.mov \
  --props=../../../biblioteca-motions/MotionPortaDaVps/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
