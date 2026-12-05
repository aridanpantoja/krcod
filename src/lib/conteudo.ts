// Monta o texto que vai dentro do QR para cada tipo. Tudo puro e testável; nada sai do navegador.
import { payloadPix, type TipoChave } from "./pix.ts";

export type Tipo = "pix" | "whatsapp" | "wifi" | "avaliacao" | "instagram" | "link" | "contato" | "texto";
export const TIPOS: Tipo[] = ["pix", "whatsapp", "wifi", "avaliacao", "instagram", "link", "contato", "texto"];

export interface Campos {
  pix: { tipoChave: TipoChave; chave: string; nome: string; cidade: string; valor: string; descricao: string };
  whatsapp: { telefone: string; mensagem: string };
  wifi: { rede: string; senha: string; seguranca: "WPA" | "WEP" | "nopass"; oculta: boolean };
  avaliacao: { link: string };
  instagram: { usuario: string };
  link: { url: string };
  contato: { nome: string; empresa: string; telefone: string; email: string; site: string; endereco: string };
  texto: { texto: string };
}

export const CAMPOS_INICIAIS: Campos = {
  pix: { tipoChave: "telefone", chave: "", nome: "", cidade: "", valor: "", descricao: "" },
  whatsapp: { telefone: "", mensagem: "" },
  wifi: { rede: "", senha: "", seguranca: "WPA", oculta: false },
  avaliacao: { link: "" },
  instagram: { usuario: "" },
  link: { url: "" },
  contato: { nome: "", empresa: "", telefone: "", email: "", site: "", endereco: "" },
  texto: { texto: "" },
};

/** Resultado: o conteúdo pronto, ou o nome do campo com problema (o texto do erro vem do dicionário). */
export type Resultado = { ok: true; conteudo: string } | { ok: false; campo: string; erro: string };

const digitos = (s: string) => s.replace(/\D/g, "");

/** Telefone em formato internacional sem "+". Sem DDI, assume Brasil (55). */
export function telefoneInternacional(t: string): string | null {
  const bruto = t.trim();
  let d = digitos(bruto);
  if (!d) return null;
  if (bruto.startsWith("+")) return d.length >= 8 && d.length <= 15 ? d : null;
  // "091 99238-0153" e "0xx91 99238-0153": o zero de discagem não entra no link
  d = d.replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  else if (!(d.startsWith("55") && (d.length === 12 || d.length === 13))) return null;
  return d.length >= 12 && d.length <= 15 ? d : null;
}

export function normalizarUrl(u: string): string | null {
  let s = u.trim();
  if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
  try {
    const url = new URL(s);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

const escWifi = (s: string) => s.replace(/([\;,:"])/g, "\\$1");
const escVcard = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

const LINKS_AVALIACAO = /(^|\.)(g\.page|google\.[a-z.]+|goo\.gl|maps\.app\.goo\.gl)$/i;

export function gerarConteudo<T extends Tipo>(tipo: T, c: Campos[T]): Resultado {
  switch (tipo) {
    case "pix": {
      const p = c as Campos["pix"];
      const r = payloadPix({ ...p, valor: p.valor });
      if (r.ok) return { ok: true, conteudo: r.payload };
      const campo = ["cpf", "cnpj", "telefone", "email", "aleatoria"].includes(r.erro) ? "chave" : r.erro;
      return { ok: false, campo, erro: r.erro === campo ? campo : "chave_" + r.erro };
    }
    case "whatsapp": {
      const w = c as Campos["whatsapp"];
      const tel = telefoneInternacional(w.telefone);
      if (!tel) return { ok: false, campo: "telefone", erro: "telefone" };
      const msg = w.mensagem.trim();
      return { ok: true, conteudo: `https://wa.me/${tel}${msg ? "?text=" + encodeURIComponent(msg) : ""}` };
    }
    case "wifi": {
      const w = c as Campos["wifi"];
      if (!w.rede.trim()) return { ok: false, campo: "rede", erro: "rede" };
      if (w.seguranca !== "nopass" && !w.senha) return { ok: false, campo: "senha", erro: "senha" };
      if (w.seguranca === "WPA" && w.senha.length < 8) return { ok: false, campo: "senha", erro: "senha_curta" };
      const senha = w.seguranca === "nopass" ? "" : `P:${escWifi(w.senha)};`;
      return { ok: true, conteudo: `WIFI:T:${w.seguranca};S:${escWifi(w.rede)};${senha}${w.oculta ? "H:true;" : ""};` };
    }
    case "avaliacao": {
      const a = c as Campos["avaliacao"];
      const bruto = a.link.trim();
      // Place ID colado direto (ChIJ…): monta o link oficial de "escrever avaliação".
      if (/^ChIJ[\w-]{10,}$/.test(bruto))
        return { ok: true, conteudo: `https://search.google.com/local/writereview?placeid=${bruto}` };
      const url = normalizarUrl(bruto);
      if (!url || !LINKS_AVALIACAO.test(new URL(url).hostname)) return { ok: false, campo: "link", erro: "avaliacao" };
      return { ok: true, conteudo: url };
    }
    case "instagram": {
      const i = c as Campos["instagram"];
      const u = i.usuario.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
      if (!/^[A-Za-z0-9._]{1,30}$/.test(u)) return { ok: false, campo: "usuario", erro: "instagram" };
      return { ok: true, conteudo: `https://instagram.com/${u}` };
    }
    case "link": {
      const url = normalizarUrl((c as Campos["link"]).url);
      return url ? { ok: true, conteudo: url } : { ok: false, campo: "url", erro: "url" };
    }
    case "contato": {
      const k = c as Campos["contato"];
      if (!k.nome.trim() && !k.empresa.trim()) return { ok: false, campo: "nome", erro: "nome_contato" };
      const tel = k.telefone.trim() ? telefoneInternacional(k.telefone) : "";
      if (tel === null) return { ok: false, campo: "telefone", erro: "telefone" };
      const site = k.site.trim() ? normalizarUrl(k.site) : "";
      if (site === null) return { ok: false, campo: "site", erro: "url" };
      const nome = k.nome.trim() || k.empresa.trim();
      const linhas = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:;${escVcard(nome)};;;`,
        `FN:${escVcard(nome)}`,
        k.empresa.trim() && `ORG:${escVcard(k.empresa.trim())}`,
        tel && `TEL;TYPE=CELL:+${tel}`,
        k.email.trim() && `EMAIL:${escVcard(k.email.trim())}`,
        site && `URL:${site}`,
        k.endereco.trim() && `ADR;TYPE=WORK:;;${escVcard(k.endereco.trim())};;;;`,
        "END:VCARD",
      ].filter(Boolean);
      return { ok: true, conteudo: linhas.join("\n") };
    }
    case "texto": {
      const t = (c as Campos["texto"]).texto;
      return t.trim() ? { ok: true, conteudo: t } : { ok: false, campo: "texto", erro: "texto" };
    }
  }
  return { ok: false, campo: "", erro: "tipo" };
}
