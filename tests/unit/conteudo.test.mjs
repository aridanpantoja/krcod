import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { crc16, payloadPix, normalizarChave } from "../../src/lib/pix.ts";
import { gerarConteudo, CAMPOS_INICIAIS } from "../../src/lib/conteudo.ts";
import { matriz, desenhar, ESTILO_INICIAL, avisos } from "../../src/lib/desenho.ts";

function decodificar(conteudo, nivel = "M") {
  const m = matriz(conteudo, nivel);
  const px = 6, mg = 4, lado = (m.n + 2 * mg) * px;
  const dados = new Uint8ClampedArray(lado * lado * 4).fill(255);
  for (let l = 0; l < m.n; l++) for (let c = 0; c < m.n; c++) if (m.escuro(l, c))
    for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
      const i = (((l + mg) * px + y) * lado + (c + mg) * px + x) * 4;
      dados[i] = dados[i + 1] = dados[i + 2] = 0;
    }
  const r = jsQR(dados, lado, lado);
  assert.ok(r, "o QR não foi lido");
  return new TextDecoder().decode(new Uint8Array(r.binaryData));
}

test("CRC16/CCITT-FALSE: valor de conferência e exemplo do manual do BCB", () => {
  assert.equal(crc16("123456789"), "29B1");
  assert.equal(crc16("00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304"), "1D3D");
});

test("Pix: payload completo, acento removido, valor e CRC no fim", () => {
  const r = payloadPix({ tipoChave: "email", chave: "Contato@Exemplo.com.br", nome: "Açaí da Esquina", cidade: "Castanhal", valor: "1.234,50", descricao: "Mesa 4" });
  assert.ok(r.ok);
  assert.match(r.payload, /^000201/);
  assert.ok(r.payload.includes("0014br.gov.bcb.pix0122contato@exemplo.com.br0206Mesa 4"));
  assert.ok(r.payload.includes("54071234.50"));
  assert.ok(r.payload.includes("5915Acai da Esquina6009Castanhal"));
  assert.equal(r.payload.slice(-4), crc16(r.payload.slice(0, -4)));
  assert.equal(decodificar(r.payload), r.payload);
});

test("Pix: chaves validadas", () => {
  assert.deepEqual(normalizarChave("cpf", "529.982.247-25"), { ok: true, chave: "52998224725" });
  assert.equal(normalizarChave("cpf", "111.111.111-11").ok, false);
  assert.deepEqual(normalizarChave("cnpj", "11.222.333/0001-81"), { ok: true, chave: "11222333000181" });
  assert.equal(normalizarChave("cnpj", "11.222.333/0001-80").ok, false);
  assert.deepEqual(normalizarChave("telefone", "(91) 99238-0153"), { ok: true, chave: "+5591992380153" });
  assert.equal(normalizarChave("aleatoria", "123e4567-e12b-12d1-a456-426655440000").ok, true);
  assert.equal(payloadPix({ tipoChave: "cpf", chave: "123", nome: "x", cidade: "y" }).ok, false);
});

test("WhatsApp, Wi-Fi, Instagram, avaliação, link, contato e texto", () => {
  const c = (t, v) => gerarConteudo(t, { ...CAMPOS_INICIAIS[t], ...v });
  assert.deepEqual(c("whatsapp", { telefone: "91 99238-0153", mensagem: "Olá! Quero pedir" }), { ok: true, conteudo: "https://wa.me/5591992380153?text=Ol%C3%A1!%20Quero%20pedir" });
  assert.equal(c("whatsapp", { telefone: "123" }).ok, false);
  for (const tel of ["91992380153", "(91) 99238-0153", "+55 91 99238-0153", "55 91 99238-0153", "091 99238-0153", "0xx91 99238-0153", "(091) 3721-1234".replace("3721-1234", "99238-0153")])
    assert.equal(c("whatsapp", { telefone: tel, mensagem: "" }).conteudo, "https://wa.me/5591992380153", tel);
  assert.equal(c("whatsapp", { telefone: "99238-0153", mensagem: "" }).ok, false, "sem DDD");
  assert.equal(c("whatsapp", { telefone: "123456789012", mensagem: "" }).ok, false, "12 dígitos sem 55");
  assert.deepEqual(c("wifi", { rede: "Loja;1", senha: "senha:forte" }), { ok: true, conteudo: String.raw`WIFI:T:WPA;S:Loja\;1;P:senha\:forte;;`});
  assert.equal(c("wifi", { rede: "Loja", senha: "curta" }).ok, false);
  assert.deepEqual(c("wifi", { rede: "Aberta", seguranca: "nopass" }), { ok: true, conteudo: "WIFI:T:nopass;S:Aberta;;" });
  assert.deepEqual(c("instagram", { usuario: "@navelabz" }), { ok: true, conteudo: "https://instagram.com/navelabz" });
  assert.deepEqual(c("instagram", { usuario: "https://www.instagram.com/navelabz/?hl=pt" }), { ok: true, conteudo: "https://instagram.com/navelabz" });
  assert.equal(c("avaliacao", { link: "https://g.page/r/CXyz123/review" }).ok, true);
  assert.equal(c("avaliacao", { link: "ChIJN1t_tDeuEmsRUsoyG83frY4" }).conteudo, "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4");
  assert.equal(c("avaliacao", { link: "https://exemplo.com" }).ok, false);
  assert.deepEqual(c("link", { url: "navelabz.com.br/cardapio" }), { ok: true, conteudo: "https://navelabz.com.br/cardapio" });
  assert.equal(c("link", { url: "javascript:alert(1)" }).ok, false);
  const v = c("contato", { nome: "Ana; Souza", empresa: "Ateliê", telefone: "91988887777", email: "ana@x.com" });
  assert.ok(v.ok && v.conteudo.includes(String.raw`FN:Ana\; Souza`) && v.conteudo.includes("TEL;TYPE=CELL:+5591988887777"));
  assert.equal(decodificar(v.conteudo), v.conteudo);
  assert.equal(c("texto", { texto: "  " }).ok, false);
});

test("Acentos e emoji sobrevivem à ida e volta", () => {
  const t = "Cardápio de São João 🌽 — pamonha, canjica e açaí";
  assert.equal(decodificar(t), t);
  assert.equal(decodificar(t, "H"), t);
});

test("SVG: logo sobe a correção para H, olhos e fundo presentes; avisos de contraste", () => {
  const sem = desenhar("https://krcod.com", ESTILO_INICIAL);
  const com = desenhar("https://krcod.com", { ...ESTILO_INICIAL, logo: "data:image/png;base64,AAAA" });
  assert.ok(com.n > sem.n, "com logo o QR fica maior (nível H)");
  assert.match(com.svg, /<image href="data:image\/png/);
  assert.match(sem.svg, /^<svg[^>]+viewBox="0 0 \d+ \d+"/);
  assert.deepEqual(avisos(ESTILO_INICIAL), []);
  assert.ok(avisos({ ...ESTILO_INICIAL, cor: "#DDDDDD" }).includes("contraste"));
  assert.ok(avisos({ ...ESTILO_INICIAL, cor: "#FFFFFF", fundo: "#000000" }).includes("invertido"));
});
