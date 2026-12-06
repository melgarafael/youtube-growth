# MotionAMaquinaSeMontaSozinha

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.4s (132 frames a 30 fps) · **impactFrame:** 98

## A coisa que ela desenha
a MÁQUINA se montando sozinha do outro lado enquanto o e-mail não chega — a espera que está produzindo alguma coisa

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAMaquinaSeMontaSozinha.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAMaquinaSeMontaSozinha out/MotionAMaquinaSeMontaSozinha.mov \
  --props=../../../biblioteca-motions/MotionAMaquinaSeMontaSozinha/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
