// Embute as fontes da placa (base64) no SVG exportado, para o PNG, o SVG e o PDF saírem iguais à prévia
// em qualquer computador. Só roda quando a pessoa exporta: a página não paga por isso.
import bricolage from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url";
import bricolageExt from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-ext-wght-normal.woff2?url";
import atkinson400 from "@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2?url";
import atkinson700 from "@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2?url";

let cache: Promise<string> | null = null;

async function base64(url: string): Promise<string> {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function embutirFontes(): Promise<string> {
  cache ??= Promise.all([bricolage, bricolageExt, atkinson400, atkinson700].map(base64)).then(
    ([b, be, a4, a7]) =>
      `@font-face{font-family:'Bricolage Grotesque Variable';font-weight:200 800;src:url(data:font/woff2;base64,${b}) format('woff2')}` +
      `@font-face{font-family:'Bricolage Grotesque Variable';font-weight:200 800;unicode-range:U+0100-024F;src:url(data:font/woff2;base64,${be}) format('woff2')}` +
      `@font-face{font-family:'Atkinson Hyperlegible';font-weight:400;src:url(data:font/woff2;base64,${a4}) format('woff2')}` +
      `@font-face{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(data:font/woff2;base64,${a7}) format('woff2')}`,
  );
  return cache.catch(() => {
    cache = null;
    return "";
  });
}
