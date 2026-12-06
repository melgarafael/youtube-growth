import React from "react";
import { CARD, CardWire } from "./painelCrm";

export const PEDIDO = {

  w: 200,
  h: Math.round((200 / CARD.w) * CARD.h),

  k: 200 / CARD.w,

  sw: 3,
} as const;

export const CardPedido: React.FC<{
  cx: number;
  cy: number;
  cor: string;
  lit: number;
  esc?: number;
  op?: number;
  held?: number;
  rot?: number;
  sw?: number;
}> = ({ cx, cy, cor, lit, esc = 1, op = 1, held = 0, rot = 0, sw = PEDIDO.sw }) => (
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${PEDIDO.k * esc})`}>
    <CardWire
      x={-CARD.w / 2}
      y={-CARD.h / 2}
      color={cor}
      lit={lit}
      op={op}
      sw={sw}
      held={held}
    />
  </g>
);
