import { PAGINAS } from "../data/paginas.ts";

export const GET = () => {
  const linhas = [
    "# KRCOD",
    "",
    "> Gerador gratuito de QR Code para negócios locais, sem cadastro, que roda só no navegador. Feito pela Nave Labz, estúdio de desenvolvimento de sites de Castanhal (PA), Brasil.",
    "",
    "O KRCOD cria QR Code de Pix (BR Code estático no padrão do Banco Central, com ou sem valor, e Pix copia e cola), WhatsApp com mensagem pronta, Wi-Fi, link de avaliação no Google, Instagram, link ou cardápio, cartão de contato (vCard) e texto. Personaliza formato dos pontos e dos cantos, cores e logo no centro, e exporta o QR ou uma placa pronta para imprimir (A5, A4, display de mesa 10x15 e adesivo 10x10) em PNG, SVG ou PDF. O conteúdo vai dentro do próprio código, sem link intermediário, então o QR não expira. Os dados digitados não saem do navegador.",
    "",
    "Free QR code generator for small businesses (English version at https://krcod.com/en/): WhatsApp, Wi-Fi, Google review, Instagram, menu, vCard and Pix, with print-ready signs.",
    "",
    "## Páginas",
    ...PAGINAS.pt.map((p) => `- [${p.h1.replace(/\.$/, "")}](https://krcod.com/${p.slug ? p.slug + "/" : ""}): ${p.descricao}`),
    "",
    "## English",
    ...PAGINAS.en.map((p) => `- [${p.h1.replace(/\.$/, "")}](https://krcod.com/en/${p.slug ? p.slug + "/" : ""}): ${p.descricao}`),
    "",
    "## Quem faz",
    "- [Nave Labz](https://navelabz.com.br/): sites, cardápios digitais e sistemas para negócios locais, em Castanhal (PA) e todo o Brasil.",
    "- [Código-fonte (MIT)](https://github.com/aridanpantoja/krcod), por Aridan Pantoja.",
    "",
  ];
  return new Response(linhas.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
