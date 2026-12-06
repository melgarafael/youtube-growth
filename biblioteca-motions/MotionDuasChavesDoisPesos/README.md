# MotionDuasChavesDoisPesos

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.73s (82 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
as DUAS chaves do MESMO projeto com PODERES diferentes — uma vazada e leve (qualquer um segura), uma maciça e lacrada (abre tudo) — entrando nas pautas 1 e 2 do bloco de notas

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionDuasChavesDoisPesos.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionDuasChavesDoisPesos out/MotionDuasChavesDoisPesos.mov \
  --props=../../../biblioteca-motions/MotionDuasChavesDoisPesos/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
