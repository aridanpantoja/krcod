// Desenha o QR como SVG (vetor puro): pontos, "olhos" (os três quadrados dos cantos), cores e logo no centro.
import qrcode from "qrcode-generator";

// Texto em UTF-8 de verdade (o padrão da biblioteca corta acento).
(qrcode as unknown as { stringToBytes: (s: string) => number[] }).stringToBytes = (s: string) => [...new TextEncoder().encode(s)];

export type Pontos = "quadrado" | "arredondado" | "bolinha" | "fluido";
export type Olhos = "quadrado" | "arredondado" | "circulo";

export interface Estilo {
  pontos: Pontos;
  olhos: Olhos;
  cor: string;
  corOlhos: string; // "" = mesma cor
  fundo: string; // "transparente" = sem fundo
  margem: number; // em módulos; o padrão do QR pede 4
  logo?: string; // data URL
  logoEscala: number; // fração do lado do QR (0.15 a 0.28)
}

export const ESTILO_INICIAL: Estilo = {
  pontos: "fluido",
  olhos: "arredondado",
  cor: "#1E2328",
  corOlhos: "",
  fundo: "#FFFFFF",
  margem: 4,
  logoEscala: 0.22,
};

export interface Matriz {
  n: number;
  escuro: (l: number, c: number) => boolean;
}

export function matriz(conteudo: string, nivel: "L" | "M" | "Q" | "H"): Matriz {
  const qr = qrcode(0, nivel);
  qr.addData(conteudo, "Byte");
  qr.make();
  const n = qr.getModuleCount();
  return { n, escuro: (l, c) => l >= 0 && c >= 0 && l < n && c < n && qr.isDark(l, c) };
}

const r2 = (x: number) => Math.round(x * 1000) / 1000;

/** Retângulo com raio próprio em cada canto (sup-esq, sup-dir, inf-dir, inf-esq). */
function retangulo(x: number, y: number, w: number, h: number, [a, b, c, d]: number[]): string {
  return (
    `M${r2(x + a)} ${r2(y)}H${r2(x + w - b)}` +
    (b ? `A${b} ${b} 0 0 1 ${r2(x + w)} ${r2(y + b)}` : "") +
    `V${r2(y + h - c)}` +
    (c ? `A${c} ${c} 0 0 1 ${r2(x + w - c)} ${r2(y + h)}` : "") +
    `H${r2(x + d)}` +
    (d ? `A${d} ${d} 0 0 1 ${r2(x)} ${r2(y + h - d)}` : "") +
    `V${r2(y + a)}` +
    (a ? `A${a} ${a} 0 0 1 ${r2(x + a)} ${r2(y)}` : "") +
    "Z"
  );
}

function olho(x: number, y: number, forma: Olhos): string {
  // anel 7x7 (desenhado como dois contornos com fill-rule evenodd) + miolo 3x3
  if (forma === "circulo") {
    const c = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    return c(x + 3.5, y + 3.5, 3.5) + c(x + 3.5, y + 3.5, 2.5) + c(x + 3.5, y + 3.5, 1.5);
  }
  const [ra, rb, rc] = forma === "arredondado" ? [2.2, 1.5, 1] : [0, 0, 0];
  return (
    retangulo(x, y, 7, 7, [ra, ra, ra, ra]) +
    retangulo(x + 1, y + 1, 5, 5, [rb, rb, rb, rb]) +
    retangulo(x + 2, y + 2, 3, 3, [rc, rc, rc, rc])
  );
}

export interface Desenho {
  svg: string; // documento completo
  corpo: string; // só o miolo, para aninhar na placa
  lado: number; // tamanho do viewBox (módulos + margens)
  n: number;
}

/** O nível de correção sobe para H quando há logo (o logo cobre parte dos módulos). */
export function desenhar(conteudo: string, e: Estilo): Desenho {
  const m = matriz(conteudo, e.logo ? "H" : "M");
  const { n } = m;
  const lado = n + 2 * e.margem;
  const emOlho = (l: number, c: number) => (l < 7 && c < 7) || (l < 7 && c >= n - 7) || (l >= n - 7 && c < 7);

  // área do logo, em módulos, centrada e com folga de meio módulo
  let logo: { x: number; y: number; s: number } | null = null;
  if (e.logo) {
    let s = Math.round(n * Math.min(0.28, Math.max(0.15, e.logoEscala)));
    if ((n - s) % 2) s += 1;
    const o = (n - s) / 2;
    logo = { x: o, y: o, s };
  }
  const sobLogo = (l: number, c: number) => !!logo && l >= logo.y - 0.5 && l < logo.y + logo.s + 0.5 && c >= logo.x - 0.5 && c < logo.x + logo.s + 0.5;
  const ativo = (l: number, c: number) => m.escuro(l, c) && !emOlho(l, c) && !sobLogo(l, c);

  let d = "";
  for (let l = 0; l < n; l++) {
    for (let c = 0; c < n; c++) {
      if (!ativo(l, c)) continue;
      const x = c + e.margem;
      const y = l + e.margem;
      if (e.pontos === "quadrado") d += `M${x} ${y}h1v1h-1Z`;
      else if (e.pontos === "bolinha") d += `M${x + 0.02} ${y + 0.5}a0.48 0.48 0 1 0 0.96 0a0.48 0.48 0 1 0 -0.96 0Z`;
      else if (e.pontos === "arredondado") d += retangulo(x + 0.02, y + 0.02, 0.96, 0.96, [0.3, 0.3, 0.3, 0.3]);
      else {
        const cima = ativo(l - 1, c), baixo = ativo(l + 1, c), esq = ativo(l, c - 1), dir = ativo(l, c + 1);
        const r = 0.5;
        d += retangulo(x, y, 1, 1, [!cima && !esq ? r : 0, !cima && !dir ? r : 0, !baixo && !dir ? r : 0, !baixo && !esq ? r : 0]);
      }
    }
  }
  const mg = e.margem;
  const olhos = olho(mg, mg, e.olhos) + olho(mg + n - 7, mg, e.olhos) + olho(mg, mg + n - 7, e.olhos);
  const corOlhos = e.corOlhos || e.cor;
  const fundo = e.fundo === "transparente" ? "" : `<rect width="${lado}" height="${lado}" fill="${e.fundo}"/>`;
  let img = "";
  if (logo && e.logo) {
    const x = logo.x + mg, y = logo.y + mg, s = logo.s;
    const placa = e.fundo === "transparente" ? "#FFFFFF" : e.fundo;
    img =
      `<rect x="${x - 0.5}" y="${y - 0.5}" width="${s + 1}" height="${s + 1}" rx="1.2" fill="${placa}"/>` +
      `<image href="${e.logo}" x="${x + 0.25}" y="${y + 0.25}" width="${s - 0.5}" height="${s - 0.5}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const corpo = fundo + `<path fill="${e.cor}" d="${d}"/>` + `<path fill="${corOlhos}" fill-rule="evenodd" d="${olhos}"/>` + img;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" shape-rendering="geometricPrecision">${corpo}</svg>`;
  return { svg, corpo, lado, n };
}

// ---- contraste (WCAG) para avisar quando o leitor pode falhar ----
function lum(hex: string): number {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((x) => x + x) : [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
  const [r, g, b] = v.map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Avisos de leitura: "contraste" (cores parecidas) e "invertido" (QR claro em fundo escuro, que alguns leitores não leem). */
export function avisos(e: Estilo): string[] {
  const fundo = e.fundo === "transparente" ? "#FFFFFF" : e.fundo;
  const lista: string[] = [];
  for (const cor of new Set([e.cor, e.corOlhos || e.cor])) {
    if (contraste(cor, fundo) < 3.5) lista.push("contraste");
    else if (lum(cor) > lum(fundo)) lista.push("invertido");
  }
  if (e.margem < 2) lista.push("margem");
  return [...new Set(lista)];
}
