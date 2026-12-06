# MotionOSistemaOperacionalDeVendas

**Modo:** `full` — tela cheia (sem alfa) · **Duração:** 9.8s (294 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
o corpo do sistema DEIXANDO DE SER UM DEPÓSITO E VIRANDO UM SISTEMA OPERACIONAL: um núcleo que doca no barramento e passa a ESCALONAR trabalho por todas as baias — e, no fim, uma faixa HUMANA que entra no mesmo escalonamento, lado a lado com o agente

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `fase`, `humanoDe`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOSistemaOperacionalDeVendas.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOSistemaOperacionalDeVendas out/MotionOSistemaOperacionalDeVendas.mp4 \
  --props=../../../biblioteca-motions/MotionOSistemaOperacionalDeVendas/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=h264 --pixel-format=yuv420p
```
