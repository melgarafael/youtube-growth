# MotionAMoedaSoPousaNoAceso

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 8.8s (264 frames a 30 fps) · **impactFrame:** 196

## A coisa que ela desenha
a MOEDA que só pousa no que ficou aceso: o cliente paga, e o pagamento escorrega da máquina apagada e assenta na laje que não apaga

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotulo`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionAMoedaSoPousaNoAceso.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionAMoedaSoPousaNoAceso out/MotionAMoedaSoPousaNoAceso.mov \
  --props=../../../biblioteca-motions/MotionAMoedaSoPousaNoAceso/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
