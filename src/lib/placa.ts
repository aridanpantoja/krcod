// A placa para imprimir: título, nome do negócio, o QR num cartão claro e a instrução de uso. Tudo em milímetros.
import type { Desenho } from "./desenho.ts";

export type Formato = "qr" | "a5" | "a4" | "mesa" | "adesivo";
export const FORMATOS: Formato[] = ["qr", "a5", "a4", "mesa", "adesivo"];

/** Largura e altura em mm. O "qr" usa 80 mm só para a impressão. */
export const MEDIDAS: Record<Formato, [number, number]> = {
  qr: [80, 80],
  a5: [148, 210],
  a4: [210, 297],
  mesa: [100, 150],
  adesivo: [100, 100],
};

export interface TextosPlaca {
  titulo: string;
  nome: string;
  instrucao: string;
  detalhes: string[]; // linhas como "Chave Pix: (91) 99238-0153"
  marca: boolean; // rodapé "krcod.com"
}

export interface CorPlaca {
  fundo: string;
  texto: string;
}

export const FONTE_TITULO = "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif";
export const FONTE_TEXTO = "'Atkinson Hyperlegible', system-ui, sans-serif";

export type Medir = (texto: string, fonte: string, tamanho: number, peso: number) => number;

/** Sem canvas (no servidor), estima pela média de largura dos caracteres. */
export const medirAproximado: Medir = (t, _f, tam) => t.length * tam * 0.56;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function quebrar(texto: string, largura: number, medir: Medir, fonte: string, tam: number, peso: number, maxLinhas: number): string[] {
  const palavras = texto.trim().split(/\s+/).filter(Boolean);
  const linhas: string[] = [];
  let atual = "";
  for (const p of palavras) {
    const teste = atual ? atual + " " + p : p;
    if (medir(teste, fonte, tam, peso) <= largura || !atual) atual = teste;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  if (linhas.length > maxLinhas) {
    const corte = linhas.slice(0, maxLinhas);
    corte[maxLinhas - 1] = corte[maxLinhas - 1].replace(/\s*\S*$/, "") + "…";
    return corte;
  }
  return linhas;
}

/** Ajusta o tamanho do título para caber em até 2 linhas na largura. */
function tituloAjustado(texto: string, largura: number, medir: Medir, base: number) {
  for (let tam = base; tam >= base * 0.6; tam -= base * 0.05) {
    const linhas = quebrar(texto, largura, medir, FONTE_TITULO, tam, 700, 99);
    if (linhas.length <= 2) return { linhas, tam };
  }
  const tam = base * 0.6;
  return { linhas: quebrar(texto, largura, medir, FONTE_TITULO, tam, 700, 2), tam };
}

export function montarPlaca(
  formato: Formato,
  qr: Desenho,
  textos: TextosPlaca,
  cor: CorPlaca,
  medir: Medir = medirAproximado,
  estiloEmbutido = "",
): string {
  const [w, h] = MEDIDAS[formato];
  const qrSvg = (x: number, y: number, s: number) =>
    `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 ${qr.lado} ${qr.lado}" shape-rendering="geometricPrecision">${qr.corpo}</svg>`;
  const abre = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">` + (estiloEmbutido ? `<style>${estiloEmbutido}</style>` : "");
  if (formato === "qr") return abre + qrSvg(0, 0, w) + "</svg>";

  const curto = formato === "adesivo";
  const pad = w * (curto ? 0.08 : 0.1);
  const util = w - 2 * pad;
  const tTitulo = w * (curto ? 0.085 : 0.1);
  const tNome = w * (curto ? 0.055 : 0.062);
  const tTexto = w * (curto ? 0.045 : 0.052);
  let y = pad;
  let svg = abre + `<rect width="${w}" height="${h}" fill="${cor.fundo}"/>`;

  // título
  const tit = textos.titulo.trim() ? tituloAjustado(textos.titulo, util, medir, tTitulo) : { linhas: [], tam: tTitulo };
  for (const linha of tit.linhas) {
    y += tit.tam * 0.92;
    svg += `<text x="${w / 2}" y="${y}" text-anchor="middle" font-family="${esc(FONTE_TITULO)}" font-weight="700" font-size="${tit.tam}" letter-spacing="${-tit.tam * 0.02}" fill="${cor.texto}">${esc(linha)}</text>`;
    y += tit.tam * 0.12;
  }
  // nome do negócio
  if (textos.nome.trim()) {
    y += tNome * (tit.linhas.length ? 1.35 : 1);
    const [l] = quebrar(textos.nome, util, medir, FONTE_TEXTO, tNome, 700, 1);
    svg += `<text x="${w / 2}" y="${y}" text-anchor="middle" font-family="${esc(FONTE_TEXTO)}" font-weight="700" font-size="${tNome}" fill="${cor.texto}">${esc(l)}</text>`;
  }

  // rodapé: instrução, detalhes e marca, de baixo para cima
  const rod: { texto: string; tam: number; peso: number; opac: number }[] = [];
  const linhasInstr = textos.instrucao.trim() ? quebrar(textos.instrucao, util, medir, FONTE_TEXTO, tTexto, 400, 2) : [];
  for (const l of linhasInstr) rod.push({ texto: l, tam: tTexto, peso: 400, opac: 1 });
  for (const d of curto ? textos.detalhes.slice(0, 1) : textos.detalhes)
    for (const l of quebrar(d, util, medir, FONTE_TEXTO, tTexto, 700, 1)) rod.push({ texto: l, tam: tTexto, peso: 700, opac: 1 });
  const altRod = rod.reduce((a, r) => a + r.tam * 1.35, 0);
  const tMarca = tTexto * 0.62;
  const altMarca = textos.marca ? tMarca * 2.2 : 0;

  // QR no cartão claro, no espaço que sobra
  const topoQr = y + (tit.linhas.length || textos.nome.trim() ? pad * 0.75 : 0);
  const baseQr = h - pad - altRod - altMarca - (rod.length ? pad * 0.55 : 0);
  const cartao = Math.min(util, baseQr - topoQr);
  const xC = (w - cartao) / 2;
  const yC = topoQr + (baseQr - topoQr - cartao) / 2;
  const folga = cartao * 0.06;
  svg += `<rect x="${xC}" y="${yC}" width="${cartao}" height="${cartao}" rx="${cartao * 0.06}" fill="#FFFFFF"/>`;
  svg += qrSvg(xC + folga, yC + folga, cartao - 2 * folga);

  let yr = yC + cartao + (rod.length ? pad * 0.55 : 0);
  for (const r of rod) {
    yr += r.tam * 1.1;
    svg += `<text x="${w / 2}" y="${yr}" text-anchor="middle" font-family="${esc(FONTE_TEXTO)}" font-weight="${r.peso}" font-size="${r.tam}" fill="${cor.texto}">${esc(r.texto)}</text>`;
    yr += r.tam * 0.25;
  }
  if (textos.marca)
    svg += `<text x="${w / 2}" y="${h - pad * 0.55}" text-anchor="middle" font-family="${esc(FONTE_TEXTO)}" font-size="${tMarca}" fill="${cor.texto}" fill-opacity="0.6">krcod.com</text>`;
  return svg + "</svg>";
}
