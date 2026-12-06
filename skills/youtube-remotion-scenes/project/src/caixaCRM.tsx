export const CAIXA_CRM = {

  w: 150,
  h: 100,
  raio: 3,
  stroke: 3,
  gavetas: 3,

  banda: [0.1, 0.95] as [number, number],

  vao: 0.035,

  insetX: 0.045,

  registros: { x: 18, y0: 66, dy: 11, larguras: [104, 78, 118] as number[], stroke: 2.4 },
};

export type CaixaBox = { x: number; y: number; w: number; h: number };

export const gavetaRect = (k: number, b: CaixaBox) => {
  const [t0, t1] = CAIXA_CRM.banda;
  const vao = CAIXA_CRM.vao * b.h;
  const alt = ((t1 - t0) * b.h - vao * (CAIXA_CRM.gavetas - 1)) / CAIXA_CRM.gavetas;
  const inset = CAIXA_CRM.insetX * b.w;
  return {
    x: b.x + inset,
    y: b.y + t0 * b.h + k * (alt + vao),
    w: b.w - 2 * inset,
    h: alt,
  };
};

