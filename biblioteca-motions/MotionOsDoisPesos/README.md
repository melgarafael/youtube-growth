# MotionOsDoisPesos

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.5s (375 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
os PESOS do preço numa balança — R$ 200/mês de um CRM alugado esmagando um prato, R$ 29 no outro; e depois a MESMA máquina com dois preços diferentes, separados só por onde você entra

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `rotuloGrande`, `rotuloVerde`, `rotuloTerceiro`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionOsDoisPesos.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionOsDoisPesos out/MotionOsDoisPesos.mov \
  --props=../../../biblioteca-motions/MotionOsDoisPesos/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
