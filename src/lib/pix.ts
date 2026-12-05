// Pix copia e cola (BR Code estático), conforme o Manual de Padrões para Iniciação do Pix do Banco Central:
// EMV MPM com o GUI br.gov.bcb.pix e CRC16/CCITT-FALSE no campo 63.

export type TipoChave = "cpf" | "cnpj" | "telefone" | "email" | "aleatoria";

export interface DadosPix {
  tipoChave: TipoChave;
  chave: string;
  nome: string;
  cidade: string;
  valor?: string; // "12,50" ou "12.50"; vazio = quem paga digita
  descricao?: string;
  identificador?: string; // txid; vazio = ***
}

const so = (s: string) => s.replace(/\D/g, "");

export function crc16(texto: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const campo = (id: string, valor: string) => id + String(valor.length).padStart(2, "0") + valor;

/** Tira acento e o que o padrão não aceita no nome e na cidade (só ASCII imprimível). */
export function limparTexto(s: string, max: number): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cpfValido(cpf: string): boolean {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  for (const t of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(cpf[i]) * (t + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(cpf[t])) return false;
  }
  return true;
}

function cnpjValido(cnpj: string): boolean {
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
  const pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  for (const t of [12, 13]) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(cnpj[i]) * pesos[i + 13 - t];
    const dv = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (dv !== Number(cnpj[t])) return false;
  }
  return true;
}

/** Devolve a chave no formato do DICT, ou um erro em texto. */
export function normalizarChave(tipo: TipoChave, chave: string): { ok: true; chave: string } | { ok: false; erro: string } {
  const c = chave.trim();
  switch (tipo) {
    case "cpf": {
      const d = so(c);
      return cpfValido(d) ? { ok: true, chave: d } : { ok: false, erro: "cpf" };
    }
    case "cnpj": {
      const d = so(c);
      return cnpjValido(d) ? { ok: true, chave: d } : { ok: false, erro: "cnpj" };
    }
    case "telefone": {
      // aceita "091…", "0xx91…" (prefixo de operadora) e "+55…"
      let d = so(c).replace(/^0+/, "");
      if (d.startsWith("55") && (d.length === 12 || d.length === 13)) d = d.slice(2);
      return d.length === 10 || d.length === 11 ? { ok: true, chave: "+55" + d } : { ok: false, erro: "telefone" };
    }
    case "email": {
      const e = c.toLowerCase();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 77 ? { ok: true, chave: e } : { ok: false, erro: "email" };
    }
    case "aleatoria": {
      const e = c.toLowerCase();
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(e) ? { ok: true, chave: e } : { ok: false, erro: "aleatoria" };
    }
  }
}

export function valorPix(valor?: string): string | null {
  if (!valor || !valor.trim()) return "";
  let t = valor.trim().replace(/^R\$\s*/i, "");
  t = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t; // "1.234,56" ou "12,50"; sem vírgula, ponto é decimal
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const v = Number(t);
  if (v <= 0 || v > 9_999_999_999) return null;
  return v.toFixed(2);
}

export function payloadPix(d: DadosPix): { ok: true; payload: string } | { ok: false; erro: string } {
  const chave = normalizarChave(d.tipoChave, d.chave);
  if (!chave.ok) return chave;
  const nome = limparTexto(d.nome, 25);
  const cidade = limparTexto(d.cidade, 15);
  if (!nome) return { ok: false, erro: "nome" };
  if (!cidade) return { ok: false, erro: "cidade" };
  const valor = valorPix(d.valor);
  if (valor === null) return { ok: false, erro: "valor" };
  const txid = (d.identificador || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  let conta = campo("00", "br.gov.bcb.pix") + campo("01", chave.chave);
  const desc = limparTexto(d.descricao || "", 99 - conta.length - 4);
  if (desc) conta += campo("02", desc);
  const corpo =
    campo("00", "01") +
    campo("26", conta) +
    campo("52", "0000") +
    campo("53", "986") +
    (valor ? campo("54", valor) : "") +
    campo("58", "BR") +
    campo("59", nome) +
    campo("60", cidade) +
    campo("62", campo("05", txid)) +
    "6304";
  return { ok: true, payload: corpo + crc16(corpo) };
}
