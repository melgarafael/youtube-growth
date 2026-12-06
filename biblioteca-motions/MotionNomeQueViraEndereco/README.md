# MotionNomeQueViraEndereco

**Modo:** `partial` — overlay com alfa (vai por cima do vídeo) · **Duração:** 12.6s (378 frames a 30 fps) · **impactFrame:** 12

## A coisa que ela desenha
a LIGAÇÃO QUE AINDA NÃO EXISTE entre um nome e uma máquina: a placa do domínio pendurada com o fio morto no vazio, até o cunho do registro fazer a ponte e o feixe TRAVAR na laje da VPS

## Props
- `props.json` traz um conjunto de valores que já foi ao ar (tempos em frames, zona, cores, textos).
- Tempo: `durF` (duração), `impactFrame` e as chaves `f*`/`b*` são os frames de cada batida — sincronize com a fala.
- Textos editáveis: `glifoA`.
- Cores: as chaves `cor*` (troque pelos tokens do seu canal se a cena for kinetic; as cenas VIDRO já leem `project/src/marca.ts`).

## Como renderizar
O componente vive em `skills/youtube-remotion-scenes/project/src/MotionNomeQueViraEndereco.tsx` (com os módulos que ele importa,
já registrado no `Root.tsx`). O `.tsx` desta pasta é cópia de consulta.

```bash
cd skills/youtube-remotion-scenes/project
npx remotion render src/index.ts MotionNomeQueViraEndereco out/MotionNomeQueViraEndereco.mov \
  --props=../../../biblioteca-motions/MotionNomeQueViraEndereco/props.json --concurrency=${YTG_RENDER_CONCURRENCY:-2} \
  --codec=prores --prores-profile=4444
```
