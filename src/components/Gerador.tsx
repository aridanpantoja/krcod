/** @jsxImportSource preact */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { JSX } from "preact";
import { CAMPOS_INICIAIS, TIPOS, gerarConteudo, type Campos, type Tipo } from "../lib/conteudo.ts";
import { ESTILO_INICIAL, avisos as avisosDe, desenhar, type Estilo, type Olhos, type Pontos } from "../lib/desenho.ts";
import { FORMATOS, MEDIDAS, montarPlaca, medirAproximado, type Formato, type Medir } from "../lib/placa.ts";
import { embutirFontes } from "../lib/fontes.ts";
import type { Dicionario } from "../i18n/pt.ts";
import type { TipoChave } from "../lib/pix.ts";
import { Icone } from "./icones.tsx";

const CHAVE_SALVA = "krcod:v2";
const CORES_QR = ["#1E2328", "#1F3FD1", "#0E6B4F", "#B42318", "#6B3FA0", "#9A5B00"];
const CORES_PLACA = { etiqueta: "#FFD43B", branco: "#FFFFFF", tinta: "#1E2328" } as const;
type CorNome = keyof typeof CORES_PLACA | "personalizada";

interface Salvo {
  campos: Campos;
  estilo: Estilo;
  formato: Formato;
  nome: string;
  titulos: Partial<Record<Tipo, string>>;
  instrucoes: Partial<Record<Tipo, string>>;
  detalhes: boolean;
  marca: boolean;
  corPlaca: CorNome;
  corPersonalizada: string;
}

const INICIAL: Salvo = {
  campos: CAMPOS_INICIAIS,
  estilo: ESTILO_INICIAL,
  formato: "a5",
  nome: "",
  titulos: {},
  instrucoes: {},
  detalhes: true,
  marca: true,
  corPlaca: "etiqueta",
  corPersonalizada: "#2E7D5B",
};

const OBRIGATORIOS: Record<Tipo, string[]> = {
  pix: ["chave", "nome", "cidade"],
  whatsapp: ["telefone"],
  wifi: ["rede", "senha"],
  avaliacao: ["link"],
  instagram: ["usuario"],
  link: ["url"],
  contato: ["nome"],
  texto: ["texto"],
};

function textoSobre(fundo: string): string {
  const h = fundo.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (l + 0.05) / 0.05 > 1.05 / (l + 0.05) ? "#1E2328" : "#FFFFFF";
}

function rastrear(evento: string, props: Record<string, string> = {}) {
  const w = window as unknown as { krcod?: (e: string, p: Record<string, string>) => void };
  w.krcod?.(evento, props);
}

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

let canvasMedida: CanvasRenderingContext2D | null = null;
const medirCanvas: Medir = (texto, fonte, tam, peso) => {
  canvasMedida ??= document.createElement("canvas").getContext("2d");
  if (!canvasMedida) return medirAproximado(texto, fonte, tam, peso);
  canvasMedida.font = `${peso} 100px ${fonte}`;
  return (canvasMedida.measureText(texto).width / 100) * tam;
};

function Campo(props: { id: string; rotulo: string; dica?: string; erro?: string; children: JSX.Element }) {
  return (
    <div class={"campo" + (props.erro ? " com-erro" : "")}>
      <label for={props.id}>{props.rotulo}</label>
      {props.children}
      {props.erro ? (
        <p class="erro" id={props.id + "-erro"} role="alert">
          {props.erro}
        </p>
      ) : props.dica ? (
        <p class="dica" id={props.id + "-dica"}>
          {props.dica}
        </p>
      ) : null}
    </div>
  );
}

export default function Gerador({ t, tipoInicial }: { t: Dicionario; tipoInicial: Tipo }) {
  const [tipo, setTipo] = useState<Tipo>(tipoInicial);
  const [s, setS] = useState<Salvo>(INICIAL);
  const [tocados, setTocados] = useState<Record<string, boolean>>({});
  const [carregado, setCarregado] = useState(false);
  const [fontesProntas, setFontesProntas] = useState(0);
  const [aviso, setAviso] = useState("");
  const [mostrarNave, setMostrarNave] = useState(false);
  const [erroLogo, setErroLogo] = useState("");
  const inputLogo = useRef<HTMLInputElement>(null);

  // volta de onde parou (só no navegador)
  useEffect(() => {
    try {
      const bruto = localStorage.getItem(CHAVE_SALVA);
      if (bruto) {
        const salvo = JSON.parse(bruto) as Partial<Salvo>;
        setS({
          ...INICIAL,
          ...salvo,
          campos: Object.fromEntries(TIPOS.map((k) => [k, { ...CAMPOS_INICIAIS[k], ...(salvo.campos?.[k] ?? {}) }])) as unknown as Campos,
          estilo: { ...ESTILO_INICIAL, ...(salvo.estilo ?? {}) },
        });
      }
    } catch {
      /* armazenamento indisponível ou corrompido: começa do zero */
    }
    // Quem digitou antes do JavaScript carregar (celular com rede lenta) não perde o que escreveu.
    const jaDigitado: Record<string, string> = {};
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(".formulario input, .formulario textarea").forEach((el) => {
      const m = el.id.match(/^c-([a-z]+)-([a-zA-Z]+)$/);
      if (m && m[1] === tipoInicial && el.type !== "checkbox" && el.value.trim()) jaDigitado[m[2]] = el.value;
    });
    if (Object.keys(jaDigitado).length)
      setS((a) => ({ ...a, campos: { ...a.campos, [tipoInicial]: { ...a.campos[tipoInicial], ...jaDigitado } } }));
    setCarregado(true);
    document.fonts?.ready.then(() => setFontesProntas((n) => n + 1));
  }, []);

  useEffect(() => {
    if (!carregado) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(CHAVE_SALVA, JSON.stringify(s));
      } catch {
        // logo grande demais para o armazenamento: salva sem ele
        try {
          localStorage.setItem(CHAVE_SALVA, JSON.stringify({ ...s, estilo: { ...s.estilo, logo: undefined } }));
        } catch {
          /* sem armazenamento */
        }
      }
    }, 300);
    return () => clearTimeout(id);
  }, [s, carregado]);

  const campos = s.campos[tipo];
  const resultado = useMemo(() => gerarConteudo(tipo, campos), [tipo, campos]);
  const valido = resultado.ok;
  const conteudo = resultado.ok ? resultado.conteudo : "https://krcod.com";
  // sem conteúdo válido, a placa já aparece com as cores dela e um QR cinza de exemplo (que não é para imprimir)
  const desenho = useMemo(
    () => desenhar(conteudo, valido ? s.estilo : { ...s.estilo, cor: "#C4C6BF", corOlhos: "", logo: undefined }),
    [conteudo, s.estilo, valido],
  );

  const corFundoPlaca = s.corPlaca === "personalizada" ? s.corPersonalizada : CORES_PLACA[s.corPlaca];
  const cor = { fundo: corFundoPlaca, texto: textoSobre(corFundoPlaca) };

  const detalhes = useMemo(() => {
    if (!s.detalhes) return [];
    const d = t.detalhe;
    const c = s.campos;
    switch (tipo) {
      case "pix": {
        const l = c.pix.chave.trim() ? [`${d.chave}: ${c.pix.chave.trim()}`] : [];
        if (c.pix.valor.trim()) l.push(`${d.valor}: R$ ${c.pix.valor.trim()}`);
        return l;
      }
      case "wifi":
        return [c.wifi.rede && `${d.rede}: ${c.wifi.rede}`, c.wifi.seguranca !== "nopass" && c.wifi.senha && `${d.senha}: ${c.wifi.senha}`].filter(Boolean) as string[];
      case "whatsapp":
        return c.whatsapp.telefone.trim() ? [`${d.whatsapp}: ${c.whatsapp.telefone.trim()}`] : [];
      case "instagram":
        return c.instagram.usuario.trim() ? ["@" + c.instagram.usuario.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "")] : [];
      case "link":
        return resultado.ok ? [resultado.conteudo.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")] : [];
      case "contato":
        return c.contato.telefone.trim() ? [c.contato.telefone.trim()] : [];
      default:
        return [];
    }
  }, [tipo, s.campos, s.detalhes, resultado, t]);

  // O que ainda falta: obrigatórios vazios primeiro, depois o primeiro campo preenchido que está errado.
  const c0 = campos as unknown as Record<string, string | boolean>;
  const rotuloDe = (campo: string) =>
    String(tipo === "contato" && campo === "nome" ? t.campos.contatoNome : (t.campos as unknown as Record<string, string>)[campo] ?? campo).replace(/ \(.*\)$/, "");
  const faltando = OBRIGATORIOS[tipo].filter((k) => {
    if (tipo === "wifi" && k === "senha" && c0.seguranca === "nopass") return false;
    if (tipo === "contato" && k === "nome" && String(c0.empresa ?? "").trim()) return false;
    return !String(c0[k] ?? "").trim();
  });
  const situacao: { estado: "pronto" | "falta" | "erro"; texto: string } = valido
    ? { estado: "pronto", texto: t.situacao.pronto }
    : faltando.length
      ? { estado: "falta", texto: t.situacao.falta + faltando.map(rotuloDe).join(", ") }
      : !resultado.ok && !tocados[tipo + resultado.campo]
        ? { estado: "falta", texto: t.situacao.completar + rotuloDe(resultado.campo) }
        : { estado: "erro", texto: !resultado.ok ? ((t.erros as Record<string, string>)[resultado.erro] ?? t.vazio) : "" };

  const nomeSugerido = tipo === "pix" ? s.campos.pix.nome.trim() : tipo === "contato" ? s.campos.contato.empresa.trim() : "";
  const textos = {
    titulo: s.titulos[tipo] ?? t.padroes[tipo].titulo,
    nome: s.nome || nomeSugerido,
    instrucao: s.instrucoes[tipo] ?? t.padroes[tipo].instrucao,
    detalhes,
    marca: s.marca,
  };

  const medir = carregado ? medirCanvas : medirAproximado;
  // fontesProntas força nova medida quando as fontes terminam de carregar
  const placa = useMemo(
    () => montarPlaca(s.formato, desenho, textos, cor, medir),
    [s.formato, desenho, JSON.stringify(textos), cor.fundo, carregado, fontesProntas],
  );

  const listaAvisos = avisosDe(s.estilo);

  const muda = <K extends keyof Salvo>(k: K, v: Salvo[K]) => setS((a) => ({ ...a, [k]: v }));
  const mudaCampo = (k: string, v: string | boolean) =>
    setS((a) => ({ ...a, campos: { ...a.campos, [tipo]: { ...a.campos[tipo], [k]: v } } }));
  const mudaEstilo = <K extends keyof Estilo>(k: K, v: Estilo[K]) => setS((a) => ({ ...a, estilo: { ...a.estilo, [k]: v } }));

  const erroDe = (campo: string) => {
    if (resultado.ok || resultado.campo !== campo) return undefined;
    const vazio = !String((campos as unknown as Record<string, string>)[campo] ?? "").trim();
    if (!tocados[tipo + campo] || vazio) return undefined;
    return (t.erros as Record<string, string>)[resultado.erro] ?? (t.erros as Record<string, string>)[campo];
  };
  const tocar = (campo: string) => () => setTocados((a) => ({ ...a, [tipo + campo]: true }));

  function entrada(campo: string, rotulo: string, opts: { ph?: string; dica?: string; tipoInput?: string; modo?: string; auto?: string; area?: boolean; max?: number } = {}) {
    const id = `c-${tipo}-${campo}`;
    const erro = erroDe(campo);
    const valor = (campos as unknown as Record<string, string>)[campo] ?? "";
    const comum = {
      id,
      value: valor,
      placeholder: opts.ph,
      maxLength: opts.max,
      autoComplete: opts.auto ?? "off",
      "aria-invalid": erro ? true : undefined,
      "aria-describedby": erro ? id + "-erro" : opts.dica ? id + "-dica" : undefined,
      onInput: (e: Event) => mudaCampo(campo, (e.currentTarget as HTMLInputElement).value),
      onBlur: tocar(campo),
    };
    return (
      <Campo id={id} rotulo={rotulo} dica={opts.dica} erro={erro}>
        {opts.area ? <textarea {...comum} rows={3} /> : <input {...comum} type={(opts.tipoInput ?? "text") as "text"} inputMode={opts.modo as "text" | undefined} spellcheck={false} />}
      </Campo>
    );
  }

  function seletor<T extends string>(id: string, rotulo: string, valor: T, opcoes: Record<T, string>, aoMudar: (v: T) => void) {
    return (
      <Campo id={id} rotulo={rotulo}>
        <select id={id} value={valor} onChange={(e) => aoMudar((e.currentTarget as HTMLSelectElement).value as T)}>
          {(Object.keys(opcoes) as T[]).map((k) => (
            <option value={k} key={k}>
              {opcoes[k]}
            </option>
          ))}
        </select>
      </Campo>
    );
  }

  function formulario() {
    const c = t.campos;
    switch (tipo) {
      case "pix": {
        const p = s.campos.pix;
        return (
          <>
            <div class="linha">
              {seletor("c-pix-tipoChave", c.tipoChave, p.tipoChave, c.tiposChave as Record<TipoChave, string>, (v) => mudaCampo("tipoChave", v))}
              {entrada("chave", c.chave, {
                ph: c.chavePh[p.tipoChave],
                modo: p.tipoChave === "email" ? "email" : p.tipoChave === "aleatoria" ? "text" : "numeric",
                tipoInput: p.tipoChave === "email" ? "email" : p.tipoChave === "telefone" ? "tel" : "text",
              })}
            </div>
            {entrada("nome", c.nome, { dica: c.nomeDica, max: 40, auto: "organization" })}
            <div class="linha">
              {entrada("cidade", c.cidade, { max: 30, auto: "address-level2" })}
              {entrada("valor", c.valor, { ph: "0,00", modo: "decimal" })}
            </div>
            <p class="dica solta">{c.valorDica}</p>
            {entrada("descricao", c.descricao, { max: 40 })}
          </>
        );
      }
      case "whatsapp":
        return (
          <>
            {entrada("telefone", c.telefone, { ph: c.telefonePh, dica: c.telefoneDica, tipoInput: "tel", modo: "tel", auto: "tel" })}
            {entrada("mensagem", c.mensagem, { ph: c.mensagemPh, area: true, max: 500 })}
          </>
        );
      case "wifi": {
        const w = s.campos.wifi;
        return (
          <>
            {entrada("rede", c.rede, { max: 32 })}
            {seletor("c-wifi-seguranca", c.seguranca, w.seguranca, c.segurancas, (v) => mudaCampo("seguranca", v))}
            {w.seguranca !== "nopass" && entrada("senha", c.senha, { max: 63 })}
            <label class="marcar">
              <input type="checkbox" checked={w.oculta} onChange={(e) => mudaCampo("oculta", (e.currentTarget as HTMLInputElement).checked)} />
              {c.oculta}
            </label>
          </>
        );
      }
      case "avaliacao":
        return entrada("link", c.link, { ph: c.linkPh, dica: c.linkDica, tipoInput: "url", modo: "url" });
      case "instagram":
        return entrada("usuario", c.usuario, { ph: c.usuarioPh });
      case "link":
        return entrada("url", c.url, { ph: c.urlPh, dica: c.urlDica, tipoInput: "url", modo: "url" });
      case "contato":
        return (
          <>
            <div class="linha">
              {entrada("nome", c.contatoNome, { auto: "name" })}
              {entrada("empresa", c.empresa, { auto: "organization" })}
            </div>
            <div class="linha">
              {entrada("telefone", c.telefone, { ph: c.telefonePh, tipoInput: "tel", modo: "tel", auto: "tel" })}
              {entrada("email", c.email, { tipoInput: "email", modo: "email", auto: "email" })}
            </div>
            {entrada("site", c.site, { tipoInput: "url", modo: "url", auto: "url" })}
            {entrada("endereco", c.endereco, { auto: "street-address" })}
          </>
        );
      case "texto":
        return entrada("texto", c.texto, { area: true, max: 1200 });
    }
  }

  async function lerLogo(arquivo?: File) {
    setErroLogo("");
    if (!arquivo) return;
    if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(arquivo.type) || arquivo.size > 2 * 1024 * 1024) {
      setErroLogo(t.aparencia.logoErro);
      return;
    }
    const url = await new Promise<string>((ok) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.readAsDataURL(arquivo);
    });
    if (arquivo.type === "image/svg+xml") return mudaEstilo("logo", url);
    // reduz para no máximo 512 px: o logo ocupa ~1/4 do QR e assim cabe no armazenamento local
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, 512 / Math.max(img.width, img.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.width * escala);
    cv.height = Math.round(img.height * escala);
    cv.getContext("2d")?.drawImage(img, 0, 0, cv.width, cv.height);
    mudaEstilo("logo", cv.toDataURL("image/png"));
  }

  const nomeArquivo = (ext: string) => `krcod-${tipo}-${s.formato}.${ext}`;

  async function svgFinal() {
    if (s.formato === "qr") return desenho.svg.replace("<svg ", `<svg width="1024" height="1024" `);
    return montarPlaca(s.formato, desenho, textos, cor, medirCanvas, await embutirFontes());
  }

  function depoisDeBaixar(formatoArquivo: string) {
    setAviso(t.acoes.baixado);
    setMostrarNave(true);
    rastrear("qr_exportado", { tipo, formato: s.formato, arquivo: formatoArquivo });
    setTimeout(() => setAviso(""), 2500);
  }

  async function baixarSvg() {
    baixar(new Blob([await svgFinal()], { type: "image/svg+xml;charset=utf-8" }), nomeArquivo("svg"));
    depoisDeBaixar("svg");
  }

  async function baixarPng() {
    const svg = await svgFinal();
    const [wmm, hmm] = MEDIDAS[s.formato];
    // placa em 300 dpi; QR sozinho em 1200 px
    const [w, h] = s.formato === "qr" ? [1200, 1200] : [Math.round((wmm / 25.4) * 300), Math.round((hmm / 25.4) * 300)];
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, w, h);
    cv.toBlob((b) => {
      if (!b) return;
      baixar(b, nomeArquivo("png"));
      depoisDeBaixar("png");
    }, "image/png");
  }

  async function imprimir() {
    const [w, h] = MEDIDAS[s.formato];
    const svg = (await svgFinal()).replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${w}mm" height="${h}mm"`);
    let area = document.getElementById("impressao");
    if (!area) {
      area = document.createElement("div");
      area.id = "impressao";
      document.body.append(area);
    }
    area.innerHTML = `<style>@page{size:${w}mm ${h}mm;margin:0}</style>` + svg;
    rastrear("qr_exportado", { tipo, formato: s.formato, arquivo: "imprimir" });
    setMostrarNave(true);
    window.print();
  }

  async function copiarPix() {
    if (!resultado.ok) return;
    await navigator.clipboard.writeText(resultado.conteudo);
    setAviso(t.acoes.copiado);
    rastrear("pix_copiado");
    setTimeout(() => setAviso(""), 2500);
  }

  const [wmm, hmm] = MEDIDAS[s.formato];
  const a = t.aparencia;
  const balcaoRef = useRef<HTMLDivElement>(null);
  const listaTiposRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lista = listaTiposRef.current;
    const marcado = lista?.querySelector<HTMLElement>(".tipo:has(input:checked)");
    if (lista && marcado && lista.scrollWidth > lista.clientWidth) lista.scrollLeft = marcado.offsetLeft - lista.offsetLeft - 16;
  }, []);
  const verPlaca = () => {
    balcaoRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    balcaoRef.current?.focus({ preventScroll: true });
  };
  // No celular, as partes de ajuste fino começam fechadas: primeiro o essencial.
  const [abertoAparencia, setAbertoAparencia] = useState(true);
  const [abertoTextos, setAbertoTextos] = useState(true);
  useEffect(() => {
    if (matchMedia("(max-width: 1000px)").matches) {
      setAbertoAparencia(false);
      setAbertoTextos(false);
    }
  }, []);
  const [balcaoVisivel, setBalcaoVisivel] = useState(true);
  useEffect(() => {
    if (!balcaoRef.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setBalcaoVisivel(e.isIntersecting || e.boundingClientRect.top < 0), { threshold: 0.15 });
    io.observe(balcaoRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <div class="gerador">
      <div class="coluna">
      <div class="editor">
        <fieldset class="tipos">
          <legend class="rotulo-passo">
            <span class="num" aria-hidden="true">1</span>
            {t.passoConteudo}
          </legend>
          <div class="lista-tipos" ref={listaTiposRef}>
            {TIPOS.map((k) => (
              <label class={"tipo" + (k === tipo ? " ativo" : "")} key={k}>
                <input
                  type="radio"
                  name="tipo"
                  value={k}
                  checked={k === tipo}
                  onChange={() => {
                    setTipo(k);
                    rastrear("tipo_escolhido", { tipo: k });
                  }}
                />
                <Icone nome={k} />
                <span>{t.tipos[k]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div class="formulario">{formulario()}</div>

      </div>

      <section class="bloco aparencia" aria-labelledby="titulo-aparencia">
        <details class="aparencia-dobra" open={abertoAparencia} onToggle={(e) => setAbertoAparencia((e.currentTarget as HTMLDetailsElement).open)}>
        <summary class="rotulo-passo" id="titulo-aparencia">
          <span class="num" aria-hidden="true">2</span>
          <span class="passo-nome">{t.passoAparencia}</span>
          <span class="passo-resumo">{t.aparenciaResumo}</span>
        </summary>
        <div class="aparencia-corpo">

        <div class="grupo" role="radiogroup" aria-label={a.pontos}>
          <span class="rotulo">{a.pontos}</span>
          <div class="amostras">
            {(Object.keys(a.formasPontos) as Pontos[]).map((p) => (
              <button type="button" role="radio" aria-checked={s.estilo.pontos === p} class="amostra" onClick={() => mudaEstilo("pontos", p)} key={p} title={a.formasPontos[p]}>
                <Icone nome={"pontos-" + p} />
                <span>{a.formasPontos[p]}</span>
              </button>
            ))}
          </div>
        </div>

        <div class="grupo" role="radiogroup" aria-label={a.olhos}>
          <span class="rotulo">{a.olhos}</span>
          <div class="amostras">
            {(Object.keys(a.formasOlhos) as Olhos[]).map((o) => (
              <button type="button" role="radio" aria-checked={s.estilo.olhos === o} class="amostra" onClick={() => mudaEstilo("olhos", o)} key={o} title={a.formasOlhos[o]}>
                <Icone nome={"olhos-" + o} />
                <span>{a.formasOlhos[o]}</span>
              </button>
            ))}
          </div>
        </div>

        <div class="grupo">
          <span class="rotulo" id="rot-cor">{a.cor}</span>
          <div class="cores" role="radiogroup" aria-labelledby="rot-cor">
            {CORES_QR.map((c) => (
              <button type="button" role="radio" aria-checked={s.estilo.cor.toUpperCase() === c} class="cor" style={{ "--c": c }} onClick={() => mudaEstilo("cor", c)} key={c} aria-label={c} />
            ))}
            <label class="cor livre" title={a.cor}>
              <input type="color" value={s.estilo.cor} onInput={(e) => mudaEstilo("cor", (e.currentTarget as HTMLInputElement).value.toUpperCase())} aria-label={a.cor} />
            </label>
          </div>
        </div>

        <div class="linha">
          <div class="grupo">
            <label class="rotulo" for="cor-olhos">{a.corOlhos}</label>
            <div class="cor-com-opcao">
              <input id="cor-olhos" type="color" value={s.estilo.corOlhos || s.estilo.cor} onInput={(e) => mudaEstilo("corOlhos", (e.currentTarget as HTMLInputElement).value.toUpperCase())} />
              {s.estilo.corOlhos && (
                <button type="button" class="link-botao" onClick={() => mudaEstilo("corOlhos", "")}>
                  {a.mesmaCor}
                </button>
              )}
            </div>
          </div>
          <div class="grupo">
            <label class="rotulo" for="fundo-qr">{a.fundo}</label>
            <div class="cor-com-opcao">
              <input id="fundo-qr" type="color" value={s.estilo.fundo === "transparente" ? "#FFFFFF" : s.estilo.fundo} onInput={(e) => mudaEstilo("fundo", (e.currentTarget as HTMLInputElement).value.toUpperCase())} />
              <label class="marcar">
                <input type="checkbox" checked={s.estilo.fundo === "transparente"} onChange={(e) => mudaEstilo("fundo", (e.currentTarget as HTMLInputElement).checked ? "transparente" : "#FFFFFF")} />
                {a.transparente}
              </label>
            </div>
          </div>
        </div>

        <div class="grupo grupo-logo">
          <span class="rotulo">{a.logo}</span>
          <div class="logo-linha">
            {s.estilo.logo && <img class="logo-mini" src={s.estilo.logo} alt="" width={44} height={44} />}
            <button type="button" class="botao secundario" onClick={() => inputLogo.current?.click()}>
              {s.estilo.logo ? a.logoTrocar : a.logoBotao}
            </button>
            {s.estilo.logo && (
              <button type="button" class="link-botao" onClick={() => mudaEstilo("logo", undefined)}>
                {a.logoTirar}
              </button>
            )}
            <input ref={inputLogo} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => lerLogo((e.currentTarget as HTMLInputElement).files?.[0])} />
          </div>
          {erroLogo ? <p class="erro" role="alert">{erroLogo}</p> : <p class="dica">{a.logoDica}</p>}
          {s.estilo.logo && (
            <label class="faixa">
              {a.tamanhoLogo}
              <input type="range" min="0.15" max="0.28" step="0.01" value={s.estilo.logoEscala} onInput={(e) => mudaEstilo("logoEscala", Number((e.currentTarget as HTMLInputElement).value))} />
            </label>
          )}
        </div>
        </div>
        </details>
      </section>
      </div>

      <div class="barra-qr" data-estado={situacao.estado} hidden={balcaoVisivel}>
        <span class="barra-qr-codigo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: desenho.svg }} />
        <p class="barra-qr-texto" aria-live="polite">{situacao.texto}</p>
        <button type="button" class="barra-qr-botao" onClick={verPlaca}>
          {valido ? t.situacao.baixar : t.situacao.ver}
        </button>
      </div>

      <section class="saida" aria-labelledby="titulo-saida">
        <h2 class="rotulo-passo" id="titulo-saida">
          <span class="num" aria-hidden="true">3</span>
          {t.passoSaida}
        </h2>
        <div class="formatos" role="radiogroup" aria-labelledby="titulo-saida">
          {FORMATOS.map((f) => (
            <button type="button" role="radio" aria-checked={s.formato === f} class="formato" onClick={() => muda("formato", f)} key={f}>
              {t.formatos[f]}
            </button>
          ))}
        </div>
        <p class="dica formato-dica">{t.formatoDica[s.formato]}</p>

        <div class={"balcao formato-" + s.formato} ref={balcaoRef} id="previa-placa" tabIndex={-1}>
          <div
            class="previa"
            style={{ aspectRatio: `${wmm} / ${hmm}` }}
            role="img"
            aria-label={valido ? `${t.tipos[tipo]}: ${t.formatos[s.formato]}` : t.vazio}
            dangerouslySetInnerHTML={{ __html: placa }}
          />
        </div>

        <p class="situacao" data-estado={situacao.estado}>{situacao.texto}</p>

        {s.formato !== "qr" && (
          <details class="textos-placa" open={abertoTextos} onToggle={(e) => setAbertoTextos((e.currentTarget as HTMLDetailsElement).open)}>
            <summary>{t.placa.titulo}, {t.placa.nome.toLowerCase()}, {t.placa.cor.toLowerCase()}</summary>
            <div class="linha">
              <Campo id="placa-titulo" rotulo={t.placa.titulo}>
                <input id="placa-titulo" value={textos.titulo} maxLength={60} onInput={(e) => setS((x) => ({ ...x, titulos: { ...x.titulos, [tipo]: (e.currentTarget as HTMLInputElement).value } }))} />
              </Campo>
              <Campo id="placa-nome" rotulo={t.placa.nome} dica={!s.nome && nomeSugerido ? t.placa.nomeAuto : undefined}>
                <input id="placa-nome" value={s.nome} placeholder={nomeSugerido || t.placa.nomePh} maxLength={50} onInput={(e) => muda("nome", (e.currentTarget as HTMLInputElement).value)} />
              </Campo>
            </div>
            <Campo id="placa-instrucao" rotulo={t.placa.instrucao}>
              <input id="placa-instrucao" value={textos.instrucao} maxLength={110} onInput={(e) => setS((x) => ({ ...x, instrucoes: { ...x.instrucoes, [tipo]: (e.currentTarget as HTMLInputElement).value } }))} />
            </Campo>
            <div class="grupo">
              <span class="rotulo" id="rot-cor-placa">{t.placa.cor}</span>
              <div class="cores" role="radiogroup" aria-labelledby="rot-cor-placa">
                {(Object.keys(CORES_PLACA) as (keyof typeof CORES_PLACA)[]).map((k) => (
                  <button type="button" role="radio" aria-checked={s.corPlaca === k} class="cor" style={{ "--c": CORES_PLACA[k] }} onClick={() => muda("corPlaca", k)} key={k} aria-label={t.placa.cores[k]} title={t.placa.cores[k]} />
                ))}
                <label class={"cor livre" + (s.corPlaca === "personalizada" ? " marcada" : "")} title={t.placa.cores.personalizada}>
                  <input
                    type="color"
                    value={s.corPersonalizada}
                    aria-label={t.placa.cores.personalizada}
                    onInput={(e) => setS((x) => ({ ...x, corPlaca: "personalizada", corPersonalizada: (e.currentTarget as HTMLInputElement).value.toUpperCase() }))}
                  />
                </label>
              </div>
            </div>
            <label class="marcar">
              <input type="checkbox" checked={s.detalhes} onChange={(e) => muda("detalhes", (e.currentTarget as HTMLInputElement).checked)} />
              {t.placa.detalhes}
            </label>
            <label class="marcar">
              <input type="checkbox" checked={s.marca} onChange={(e) => muda("marca", (e.currentTarget as HTMLInputElement).checked)} />
              {t.placa.marca}
            </label>
          </details>
        )}

        {listaAvisos.length > 0 && (
          <ul class="avisos">
            {listaAvisos.map((k) => (
              <li key={k}>{(t.avisos as Record<string, string>)[k]}</li>
            ))}
          </ul>
        )}

        <div class="acoes">
          <button type="button" class="botao" disabled={!valido} onClick={baixarPng}>
            {t.acoes.png}
          </button>
          <button type="button" class="botao secundario" disabled={!valido} onClick={baixarSvg}>
            {t.acoes.svg}
          </button>
          <button type="button" class="botao secundario" disabled={!valido} onClick={imprimir}>
            {t.acoes.imprimir}
          </button>
          {tipo === "pix" && (
            <button type="button" class="botao secundario" disabled={!valido} onClick={copiarPix}>
              {t.acoes.copiarPix}
            </button>
          )}
        </div>
        <p class="confirmacao" role="status" aria-live="polite">
          {aviso}
        </p>
        <p class="dica">{t.testar}</p>

        {mostrarNave && (
          <aside class="nave">
            <h3>{t.nave.titulo}</h3>
            <p>{t.nave.texto}</p>
            <a class="botao secundario" href={t.nave.whatsapp} target="_blank" rel="noopener" data-evento="nave_clique">
              {t.nave.botao}
            </a>
          </aside>
        )}
      </section>

    </div>
  );
}
