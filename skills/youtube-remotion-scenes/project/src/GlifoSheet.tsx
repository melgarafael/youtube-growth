import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { KIN } from "./fx";
import { Glifo, GLIFOS } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const glifoSheetSchema = z.object({
  cor: z.string(),
  tam: z.number(),
  colunas: z.number(),
  durF: z.number(),
});
type Props = z.infer<typeof glifoSheetSchema>;

export const GlifoSheet: React.FC<Props> = ({ cor, tam, colunas, durF: _durF }) => {

  const nomes = [...GLIFOS, "naoExisteEsteGlifo", "Régua"];
  const cols = Math.max(1, colunas);
  const rows = Math.ceil(nomes.length / cols);
  const cw = 1920 / cols;
  const ch = (1080 - 28) / rows;

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {nomes.map((nome, i) => {
          const cx = (i % cols) * cw + cw / 2;
          const cy = Math.floor(i / cols) * ch + ch / 2;
          return (
            <g key={nome}>
              <Glifo nome={nome} cor={cor} tam={tam} x={cx} y={cy - 12} />
              <text
                x={cx}
                y={cy + tam / 2 + 12}
                textAnchor="middle"
                fontFamily={SANS}
                fontWeight={600}
                fontSize={19}
                fill={KIN.ink}
              >
                {nome}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const glifoSheetDefaults: Props = {
  cor: KIN.gold,
  tam: 96,
  colunas: 9,
  durF: 30,
};
