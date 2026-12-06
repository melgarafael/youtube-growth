# MotionOVaoDaSenhaFecha

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 3.2s (96 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a peça comprida chegando com um SEGMENTO POSTIÇO no meio — a cunha de outra caixa que tem de ser arrancada — e o vão sendo fechado pelo dente certo, enchendo mais uma pauta do bloco de notas

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: nenhum (cena sem texto).
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOVaoDaSenhaFecha.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOVaoDaSenhaFecha out/MotionOVaoDaSenhaFecha.mov \
  --props=../../../biblioteca-motions/MotionOVaoDaSenhaFecha/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
