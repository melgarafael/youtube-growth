import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp, countUp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, Pilula, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const cartaoVidroSchema = z.object({
  rotulo: z.string().default(""),
  titulo: z.string(),
  sub: z.string().default(""),
  pilula: z.string().default(""),
  valor: z.number().optional(),
  prefixo: z.string().default(""),
  sufixo: z.string().default(""),
  lado: z.enum(["dir", "esq"]).default("dir"),
  topo: z.number().default(150),
  entra: z.number().default(4),
  sai: z.number().optional(),
  perigo: z.boolean().optional(),
  telaClara: z.boolean().optional(),
  durF: z.number().default(120),
  transparent: z.boolean().optional(),
  borrao: z.boolean().default(true),
  amostras: z.number().default(5),
});
type Props = z.infer<typeof cartaoVidroSchema>;

const Conteudo: React.FC<Props> = ({
  rotulo, titulo, sub, pilula, valor, prefixo, sufixo, lado, topo, entra, sai, perigo, telaClara, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const cor = perigo ? VIDRO.perigo : VIDRO.acento;
  const fim = sai ?? durF - 12;
  const k = transparent ? 1 : 1.7;
  const largura = 700 * k;

  const mov = deslize(frame, { entra, sai: fim, de: lado });
  const brilho = interpolate(frame - entra, [4, 30], [0, 1], { ...clamp, easing: DESLIZE });
  const linha = (i: number) => deslize(frame, { entra: entra + 5 + i * 4, dur: 16, de: "baixo", dist: 26 });
  const dec = valor === undefined ? 0 : (String(valor).split(".")[1] ?? "").length;
  const num = valor === undefined ? "" : prefixo +
    countUp(frame, entra + 8, 34, valor).toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + sufixo;

  return (
    <AbsoluteFill>
      {transparent ? null : <Fundo frame={frame} cor={cor} />}
      <div style={{
        position: "absolute", width: largura,
        ...(transparent
          ? { top: topo, [lado === "dir" ? "right" : "left"]: 90 }
          : { top: "50%", left: "50%", marginLeft: -largura / 2, marginTop: -210 * k }),
        transform: mov.transform,
      }}>
        <Vidro brilho={brilho} raio={30 * k} densidade={telaClara ? 0.86 : 0.58} style={{ opacity: mov.opacity, padding: `${40 * k}px ${44 * k}px ${46 * k}px` }}>
          {rotulo ? <div style={linha(0)}><Rotulo cor={cor} corpo={28 * k}>{rotulo}</Rotulo></div> : null}
          {valor !== undefined ? (
            <div style={{ ...linha(1), fontFamily: SANS, fontWeight: 800, fontSize: 132 * k, lineHeight: 1.05,
              color: cor, marginTop: 14 * k, letterSpacing: -3 * k, textShadow: `0 0 ${50 * k}px ${cor}66`,
              fontVariantNumeric: "tabular-nums" }}>{num}</div>
          ) : null}
          <div style={{ ...linha(2), fontFamily: SANS, fontWeight: valor === undefined ? 800 : 700,
            fontSize: (valor === undefined ? 62 : 40) * k, lineHeight: 1.12, color: VIDRO.tinta,
            marginTop: (valor === undefined ? 18 : 6) * k, letterSpacing: -1 * k }}>{titulo}</div>
          {sub ? <div style={{ ...linha(3), fontFamily: SANS, fontWeight: 500, fontSize: 32 * k, lineHeight: 1.3,
            color: VIDRO.apagado, marginTop: 12 * k }}>{sub}</div> : null}
        </Vidro>
        {pilula ? (
          <div style={{ position: "absolute", top: -26 * k, right: -22 * k,
            ...deslize(frame, { entra: entra + 14, sai: fim, dur: 16, de: "cima", dist: 30 }) }}>
            <Pilula cor={cor} corpo={34 * k} style={{ transform: "rotate(4deg)" }}>{pilula}</Pilula>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const MotionCartaoVidro: React.FC<Props> = (p) =>
  p.borrao ? <Borrao amostras={p.amostras}><Conteudo {...p} /></Borrao> : <Conteudo {...p} />;

export const cartaoVidroDefaults: Props = {
  rotulo: "", titulo: "título", sub: "", pilula: "", prefixo: "", sufixo: "", lado: "dir", topo: 150,
  entra: 4, durF: 120, borrao: true, amostras: 5,
};
