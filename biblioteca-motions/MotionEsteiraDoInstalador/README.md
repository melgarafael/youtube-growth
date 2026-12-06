# MotionEsteiraDoInstalador

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 4.4s (132 frames a 30 fps) · **impactFrame:** 106

## A coisa que ela desenha
o instalador como uma ESTEIRA: a cada pergunta uma ficha vazia desce pela calha, e uma tecla enche a ficha; a fila anda sozinha

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `estado`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionEsteiraDoInstalador.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionEsteiraDoInstalador out/MotionEsteiraDoInstalador.mov \
  --props=../../../biblioteca-motions/MotionEsteiraDoInstalador/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
