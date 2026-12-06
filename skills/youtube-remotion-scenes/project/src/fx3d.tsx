// fx3d — o kit 3D do canal. CSS 3D REAL (perspective + preserve-3d), sem three.js:
// determinístico, renderiza rápido e cobre o que os arquétipos de cena pedem (planos,
// camadas, profundidade, travessia de câmera). Herda a assinatura de peso do fx.tsx —
// as 8 regras continuam valendo; aqui entram só as primitivas de espaço.
//
// O que separa "3D de verdade" de "div rotacionada" (as 4 leis deste kit):
//  1. ESPESSURA — todo plano leva faces laterais. Sem isso o olho lê papel, não objeto.
//  2. LUZ DIRECIONAL — a face clareia/escurece conforme o ângulo. É o que dá volume.
//  3. PROFUNDIDADE DE CAMPO — blur proporcional à distância em Z. É o que vende a ilusão.
//  4. PARALAXE COERENTE — tudo compartilha a MESMA perspectiva (uma câmera só por cena).
import React from "react";
import { interpolate } from "remotion";
import { clamp } from "./fx";

// ── A câmera ──────────────────────────────────────────────────────────────────
// perspective menor = lente mais larga (distorção forte, drama). Maior = tele (achatado).
// 900 é o "normal" do canal; 620 para travessias; 1500 para composições calmas.
export const Stage3D: React.FC<{
  perspective?: number;
  originX?: number; // % — para onde a câmera "olha"
  originY?: number;
  rotX?: number; // inclinação da cena inteira (graus)
  rotY?: number;
  z?: number; // dolly: >0 aproxima
  children: React.ReactNode;
}> = ({ perspective = 900, originX = 50, originY = 50, rotX = 0, rotY = 0, z = 0, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      perspective: `${perspective}px`,
      perspectiveOrigin: `${originX}% ${originY}%`,
      transformStyle: "preserve-3d",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformStyle: "preserve-3d",
        transform: `translateZ(${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
      }}
    >
      {children}
    </div>
  </div>
);

// ── Profundidade de campo ─────────────────────────────────────────────────────
// Plano focal em focusZ; quanto mais longe, mais blur. Teto baixo (8px) — blur alto
// come o texto e no 4K vira mancha.
export function depthBlur(z: number, focusZ = 0, strength = 0.006, max = 8): number {
  return Math.min(max, Math.abs(z - focusZ) * strength);
}

// Escala aparente por profundidade (para elementos que não estão no mesmo preserve-3d).
export function depthScale(z: number, perspective = 900): number {
  return perspective / Math.max(1, perspective - z);
}

// ── Luz direcional fake ───────────────────────────────────────────────────────
// A face "olhando" para a luz (rotY = lightAngle) clareia. Retorna 0..1.
export function faceLight(rotY: number, lightAngle = -28): number {
  const d = Math.cos(((rotY - lightAngle) * Math.PI) / 180);
  return interpolate(d, [-1, 1], [0.42, 1], clamp);
}

// ── O plano com corpo (a primitiva-mãe) ───────────────────────────────────────
// Um card 3D com espessura real: face frontal + N faces laterais finas. `depth` em px.
export const Plane3D: React.FC<{
  x?: number;
  y?: number;
  z?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  w: number;
  h: number;
  depth?: number;
  radius?: number;
  bg: string;
  border?: string;
  glow?: string;
  opacity?: number;
  focusZ?: number;
  blurOverride?: number;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({
  x = 0, y = 0, z = 0, rotX = 0, rotY = 0, rotZ = 0,
  w, h, depth = 10, radius = 18, bg, border, glow, opacity = 1,
  focusZ = 0, blurOverride, shadow = true, children,
}) => {
  const light = faceLight(rotY);
  const blur = blurOverride ?? depthBlur(z, focusZ);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        opacity,
        filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
      }}
    >
      {/* faces laterais — a ESPESSURA (lei 1). Direita e base bastam para o olho. */}
      <div
        style={{
          position: "absolute", right: 0, top: 0, width: depth, height: h,
          background: `linear-gradient(90deg, rgba(0,0,0,0.55), rgba(0,0,0,0.85))`,
          transform: `rotateY(90deg) translateZ(${depth / 2}px) translateX(${depth / 2}px)`,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          position: "absolute", left: 0, bottom: 0, width: w, height: depth,
          background: `linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0.9))`,
          transform: `rotateX(-90deg) translateZ(${depth / 2}px) translateY(${depth / 2}px)`,
          borderRadius: 2,
        }}
      />
      {/* face frontal — luz direcional (lei 2) por cima do bg */}
      <div
        style={{
          position: "absolute", inset: 0, borderRadius: radius, background: bg,
          border: border ? `2px solid ${border}` : undefined,
          boxShadow: [
            shadow ? "0 26px 60px rgba(0,0,0,0.62)" : "",
            glow ? `0 0 34px ${glow}` : "",
          ].filter(Boolean).join(", ") || undefined,
          overflow: "hidden",
        }}
      >
        {children}
        {/* verniz de luz: clareia a face conforme o ângulo */}
        <div
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: `linear-gradient(${115 + rotY}deg, rgba(255,255,255,${0.16 * light}), rgba(255,255,255,0) 46%, rgba(0,0,0,${0.30 * (1 - light)}))`,
          }}
        />
      </div>
    </div>
  );
};

// ── Painel de overlay (a solução para cena LONGA sobre footage de câmera) ────
// Cena 3D longa em mode:"full" apaga o apresentador — 7s de tela cheia sobre alguém falando
// é o erro que a regra "nunca duas fulls coladas" existe para evitar (e uma full de 7s é pior
// que duas de 1s). Quando `transparent`, a cena passa a viver DENTRO de um painel: o footage
// continua em volta, o rosto permanece na tela, e o 3D acontece numa faixa.
// Mesmo princípio já validado no MotionDiagramaFlow (RODADA 6).
export const Panel3D: React.FC<{
  active: boolean;              // = transparent
  color: string;
  opacity?: number;
  scale?: number;               // compensa o painel ser menor que a tela
  inset?: { left: string; right: string; top: string; bottom: string };
  children: React.ReactNode;
}> = ({ active, color: _color, opacity = 0.86, scale = 0.62, inset, children }) => {
  if (!active) return <>{children}</>;
  // O scrim começa em 50% mas é TRANSPARENTE no topo — só escurece de verdade a partir de
  // ~63% da tela, abaixo da linha da boca (medida no footage: boca em ~52%). Como não há
  // borda, não existe "linha de corte" atravessando o apresentador.
  const i = inset ?? { left: "0%", right: "0%", top: "50%", bottom: "0%" };
  return (
    <div
      style={{
        position: "absolute", left: i.left, right: i.right, top: i.top, bottom: i.bottom,
        overflow: "hidden",
        // SCRIM, não CARD. A 1ª versão era um retângulo opaco com borda e raio: sobre o
        // apresentador ele cortava as mãos ao meio e lia como "card colado por cima".
        // Um gradiente sem borda escurece o fundo o bastante para o motion ficar legível
        // e não tem contorno para denunciar. É o que editor sênior usa (scrim/lower-third).
        background: "linear-gradient(180deg, rgba(9,11,15,0) 0%, rgba(9,11,15,0.55) 26%, "
          + `rgba(9,11,15,${opacity}) 62%, rgba(9,11,15,${opacity}) 100%)`,
      }}
    >
      {/* o conteúdo é montado para a tela inteira; aqui ele é reduzido para caber na faixa
          sem que cada cena precise saber que está num painel. */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${scale})`,
        transformOrigin: "center center" }}>
        {children}
      </div>
    </div>
  );
};

// ── Piso reflexivo (ancora os objetos no espaço; sem chão, tudo flutua sem peso) ──
export const Floor3D: React.FC<{ y?: number; color?: string; size?: number }> = ({
  y = 320, color = "#4DD0E1", size = 2600,
}) => (
  <div
    style={{
      position: "absolute", left: "50%", top: "50%", width: size, height: size,
      marginLeft: -size / 2, marginTop: -size / 2,
      transform: `translate3d(0, ${y}px, 0) rotateX(90deg)`,
      background: `radial-gradient(closest-side, ${color}1E, transparent 70%)`,
      backgroundImage: `radial-gradient(closest-side, ${color}1E, transparent 70%),
        linear-gradient(${color}12 1px, transparent 1px),
        linear-gradient(90deg, ${color}12 1px, transparent 1px)`,
      backgroundSize: "100% 100%, 90px 90px, 90px 90px",
    }}
  />
);

// ── Poeira de profundidade (partículas em Z — dão escala ao espaço) ───────────
export const Dust3D: React.FC<{ frame: number; count?: number; color?: string; span?: number }> = ({
  frame, count = 26, color = "#4DD0E1", span = 1600,
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      // determinístico (nunca Math.random — o render não pode variar entre passadas)
      const sx = ((i * 137) % 200) / 100 - 1;
      const sy = ((i * 89) % 200) / 100 - 1;
      const z = -span + ((i * 211) % span) + ((frame * 2.2 + i * 17) % span);
      const zz = ((z + span) % span) - span;
      const op = interpolate(zz, [-span, -span * 0.5, 0], [0, 0.5, 0], clamp);
      return op <= 0.01 ? null : (
        <div
          key={i}
          style={{
            position: "absolute", left: "50%", top: "50%", width: 5, height: 5, borderRadius: "50%",
            background: color, boxShadow: `0 0 10px ${color}`, opacity: op,
            transform: `translate3d(${sx * 900}px, ${sy * 520}px, ${zz}px)`,
          }}
        />
      );
    })}
  </>
);

// ── Keyframes de câmera (dolly/orbit dirigidos) ───────────────────────────────
// shots: [{at, z, rotX, rotY, originX, originY}] — interpola entre os shots com ease.
export type Shot = { at: number; z?: number; rotX?: number; rotY?: number; originX?: number; originY?: number };

export function cameraAt(frame: number, shots: Shot[], easing?: (t: number) => number) {
  if (shots.length === 0) return { z: 0, rotX: 0, rotY: 0, originX: 50, originY: 50 };
  const pick = (k: keyof Omit<Shot, "at">, dflt: number) => {
    const pts = shots.map((s) => s[k] ?? dflt);
    return interpolate(frame, shots.map((s) => s.at), pts, { ...clamp, easing });
  };
  return {
    z: pick("z", 0),
    rotX: pick("rotX", 0),
    rotY: pick("rotY", 0),
    originX: pick("originX", 50),
    originY: pick("originY", 50),
  };
}
