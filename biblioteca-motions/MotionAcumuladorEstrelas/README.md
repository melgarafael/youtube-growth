# MotionAcumuladorEstrelas

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 2.17s (65 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a BACIA das estrelas com a marca das MIL gravada no lábio, ACIMA do nível — a seta medindo o vão que falta — e, atrás da comporta FECHADA, o pacote de SaaS já montado em contorno, esperando

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `estado`, `scrimRet`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAcumuladorEstrelas.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAcumuladorEstrelas out/MotionAcumuladorEstrelas.mov \
  --props=../../../biblioteca-motions/MotionAcumuladorEstrelas/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
