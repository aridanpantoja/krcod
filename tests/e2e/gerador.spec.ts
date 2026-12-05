import { test, expect, type Page } from "@playwright/test";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

// Leitor principal: ZXing (a base dos leitores do Android). O jsQR, mais rígido, fica de reserva.
const req = createRequire(import.meta.url);
const zxing = await import("zxing-wasm/reader");
const wasm = readFileSync(req.resolve("zxing-wasm/reader/zxing_reader.wasm"));
zxing.prepareZXingModule({ overrides: { wasmBinary: wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) as ArrayBuffer }, fireImmediately: true });

async function lerPng(buf: Buffer): Promise<string | null> {
  const [zx] = await zxing.readBarcodes(new Blob([new Uint8Array(buf)]), { formats: ["QRCode"] });
  if (zx?.text) return zx.text;
  const png = PNG.sync.read(buf);
  const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return r ? new TextDecoder().decode(new Uint8Array(r.binaryData)) : null;
}

async function lerPrevia(page: Page): Promise<string | null> {
  await page.waitForTimeout(150);
  return lerPng(await page.locator(".previa").screenshot());
}

async function soQr(page: Page) {
  await page.getByRole("radio", { name: /Só o QR|QR only/ }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

const casos: [string, string, Record<string, string>, string][] = [
  ["Pix", "/qr-code-pix/", { "#c-pix-chave": "(91) 99238-0153", "#c-pix-nome": "Açaí da Praça", "#c-pix-cidade": "Castanhal", "#c-pix-valor": "12,50" }, "PIX"],
  ["WhatsApp", "/qr-code-whatsapp/", { "#c-whatsapp-telefone": "(91) 99238-0153", "#c-whatsapp-mensagem": "Olá! Vim pela placa" }, "https://wa.me/5591992380153?text=Ol%C3%A1!%20Vim%20pela%20placa"],
  ["Wi-Fi", "/qr-code-wifi/", { "#c-wifi-rede": "Loja Centro", "#c-wifi-senha": "senha-forte-1" }, "WIFI:T:WPA;S:Loja Centro;P:senha-forte-1;;"],
  ["Avaliação", "/qr-code-avaliacao-google/", { "#c-avaliacao-link": "https://g.page/r/CTeste123/review" }, "https://g.page/r/CTeste123/review"],
  ["Instagram", "/qr-code-instagram/", { "#c-instagram-usuario": "@navelabz" }, "https://instagram.com/navelabz"],
  ["Cardápio", "/qr-code-cardapio/", { "#c-link-url": "navelabz.com.br/cardapio" }, "https://navelabz.com.br/cardapio"],
];

for (const [nome, url, campos, esperado] of casos) {
  test(`${nome}: o QR da prévia lê o conteúdo certo, na placa e sozinho`, async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    await page.goto(url);
    for (const [sel, v] of Object.entries(campos)) await page.fill(sel, v);
    const naPlaca = await lerPrevia(page);
    await soQr(page);
    const sozinho = await lerPrevia(page);
    for (const lido of [naPlaca, sozinho]) {
      if (esperado === "PIX") {
        expect(lido).toMatch(/^000201.*br\.gov\.bcb\.pix.*\+5591992380153.*540512\.50.*5913Acai da Praca6009Castanhal.*6304[0-9A-F]{4}$/);
      } else expect(lido).toBe(esperado);
    }
    expect(erros).toEqual([]);
  });
}

async function abrirAparencia(page: Page) {
  const dobra = page.locator(".aparencia-dobra");
  if (!(await dobra.evaluate((d) => (d as HTMLDetailsElement).open))) await dobra.locator("summary").click();
}

test("Todos os estilos de pontos e cantos continuam legíveis", async ({ page }) => {
  await page.goto("/qr-code-cardapio/");
  await page.fill("#c-link-url", "https://krcod.com/teste-de-estilo");
  await soQr(page);
  await abrirAparencia(page);
  for (const pontos of ["Fluido", "Quadrado", "Arredondado", "Bolinha"]) {
    await page.locator(`[aria-label="Pontos"]`).getByRole("radio", { name: pontos, exact: true }).click();
    for (const olhos of ["Arredondado", "Quadrado", "Redondo"]) {
      await page.locator(`[aria-label="Cantos"]`).getByRole("radio", { name: olhos, exact: true }).click();
      expect(await lerPrevia(page), `${pontos} + ${olhos}`).toBe("https://krcod.com/teste-de-estilo");
    }
  }
});

test("Com logo no centro o QR continua legível", async ({ page }) => {
  await page.goto("/qr-code-cardapio/");
  await page.fill("#c-link-url", "https://krcod.com/com-logo");
  await soQr(page);
  await abrirAparencia(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "logo.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" rx="2" fill="#1F3FD1"/></svg>') });
  await expect(page.locator(".previa image")).toHaveCount(1);
  expect(await lerPrevia(page)).toBe("https://krcod.com/com-logo");
});

test("Erro aparece só depois de sair do campo e explica como corrigir", async ({ page }) => {
  await page.goto("/qr-code-pix/");
  await page.selectOption("#c-pix-tipoChave", "cpf");
  await page.fill("#c-pix-chave", "111.111.111-11");
  await expect(page.locator(".erro")).toHaveCount(0);
  await page.locator("#c-pix-chave").blur();
  await expect(page.locator("#c-pix-chave-erro")).toContainText("CPF não é válido");
  await expect(page.getByRole("button", { name: "Baixar PNG" })).toBeDisabled();
});

test("Baixar PNG da placa (300 dpi) e do QR, e o SVG", async ({ page }) => {
  await page.goto("/qr-code-wifi/");
  await page.fill("#c-wifi-rede", "Cafe");
  await page.fill("#c-wifi-senha", "12345678");
  const [placa] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Baixar PNG" }).click()]);
  expect(placa.suggestedFilename()).toBe("krcod-wifi-a5.png");
  const bufPlaca = readFileSync((await placa.path())!);
  const png = PNG.sync.read(bufPlaca);
  expect([png.width, png.height]).toEqual([1748, 2480]);
  expect(await lerPng(bufPlaca)).toBe("WIFI:T:WPA;S:Cafe;P:12345678;;");
  await expect(page.locator(".nave")).toBeVisible();
  const [svg] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Baixar SVG" }).click()]);
  const texto = readFileSync((await svg.path())!, "utf8");
  expect(texto).toMatch(/^<svg[^>]+width="148mm" height="210mm"/);
  expect(texto).toContain("@font-face");
  await soQr(page);
  const [qr] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Baixar PNG" }).click()]);
  expect(await lerPng(readFileSync((await qr.path())!))).toBe("WIFI:T:WPA;S:Cafe;P:12345678;;");
});

test("O que foi digitado volta depois de recarregar", async ({ page, context }) => {
  await page.goto("/qr-code-instagram/");
  await page.fill("#c-instagram-usuario", "@navelabz");
  await page.waitForTimeout(500);
  const outra = await context.newPage();
  await outra.goto("/qr-code-instagram/");
  await expect(outra.locator("#c-instagram-usuario")).toHaveValue("@navelabz");
});

test("Versão em inglês e troca de idioma", async ({ page }) => {
  await page.goto("/en/wifi-qr-code/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Wi-Fi QR code");
  await expect(page.locator('link[hreflang="pt-BR"]')).toHaveAttribute("href", "https://krcod.com/qr-code-wifi/");
  await page.getByRole("link", { name: "Português" }).first().click();
  await expect(page).toHaveURL(/\/qr-code-wifi\/$/);
});

test("Páginas sem rolagem horizontal no celular", async ({ page }) => {
  for (const url of ["/", "/qr-code-pix/", "/en/", "/qr-code-contato/"]) {
    await page.goto(url);
    const largura = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(largura, url).toBeLessThanOrEqual(0);
  }
});

test("Diz o que falta enquanto a pessoa preenche", async ({ page }) => {
  await page.goto("/qr-code-pix/");
  const situacao = page.locator(".situacao");
  await expect(situacao).toHaveText("Falta preencher: Chave Pix, Nome de quem recebe, Cidade");
  await page.fill("#c-pix-chave", "(91) 99238-0153");
  await page.fill("#c-pix-nome", "Acai da Praca");
  await expect(situacao).toHaveText("Falta preencher: Cidade");
  await page.fill("#c-pix-cidade", "Castanhal");
  await expect(situacao).toHaveAttribute("data-estado", "pronto");
});

test("Celular: a barra mostra o QR ao vivo sem cobrir o campo do WhatsApp", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no celular");
  await page.goto("/qr-code-whatsapp/");
  const campo = page.locator("#c-whatsapp-telefone");
  await campo.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(300);
  const barra = page.locator(".barra-qr");
  await expect(barra).toBeVisible();
  await expect(barra).toContainText("Falta preencher: Número do WhatsApp com DDD");
  // o campo inteiro continua tocável: nada fica por cima dele
  const caixa = (await campo.boundingBox())!;
  for (const x of [caixa.x + 10, caixa.x + caixa.width - 10]) {
    const alvo = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [x, caixa.y + caixa.height / 2]);
    expect(alvo).toBe("c-whatsapp-telefone");
  }
  await campo.tap();
  await campo.pressSequentially("091 99238-0153");
  await expect(barra).toHaveAttribute("data-estado", "pronto");
  expect(await lerPng(await page.locator(".barra-qr-codigo").screenshot())).toBe("https://wa.me/5591992380153");
  await barra.getByRole("button", { name: "Baixar" }).click();
  await expect(barra).toBeHidden();
  await expect(page.locator(".balcao")).toBeInViewport();
});
