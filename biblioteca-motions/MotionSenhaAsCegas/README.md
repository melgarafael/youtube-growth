# MotionSenhaAsCegas

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 5.7s (171 frames a 30 fps) · **impactFrame:** 123

## A coisa que ela desenha
a senha como a única peça que entra SEM LUZ (ela não aparece na tela quando você digita) — e é ela que gira a maçaneta e acende a máquina do outro lado

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionSenhaAsCegas.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionSenhaAsCegas out/MotionSenhaAsCegas.mov \
  --props=../../../biblioteca-motions/MotionSenhaAsCegas/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
