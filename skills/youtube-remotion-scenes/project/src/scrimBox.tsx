import React from "react";

export const ScrimBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fadeL: number;
  fadeR: number;
  fadeT: number;
  fadeB: number;
  op: number;
}> = ({ x, y, w, h, fadeL, fadeR, fadeT, fadeB, op }) => {
  if (op <= 0.005) return null;
  const l = (fadeL / w) * 100;
  const r = 100 - (fadeR / w) * 100;
  const t = (fadeT / h) * 100;
  const b = 100 - (fadeB / h) * 100;
  const c = (a: number) => `rgba(7,9,14,${a})`;
  const mask =
    `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgb(0,0,0) ${t}%, ` +
    `rgb(0,0,0) ${b}%, rgba(0,0,0,0) 100%)`;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        pointerEvents: "none",
        background:
          `linear-gradient(to right, ${c(0)} 0%, ${c(op)} ${l}%, ` +
          `${c(op)} ${r}%, ${c(0)} 100%)`,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
};
