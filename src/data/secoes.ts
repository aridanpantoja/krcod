import type { Tipo } from "../lib/conteudo.ts";
import type { Formato } from "../lib/placa.ts";

interface Secoes {
  nav: { tipos: string; formatos: string; perguntas: string; criar: string };
  tipos: { titulo: string; sub: string; cards: Record<Tipo, [string, string]>; exemplo: Record<Tipo, string> };
  formatos: { titulo: string; sub: string; itens: [Exclude<Formato, "qr">, string, string][] };
  faq: string;
  nave: { titulo: string; texto: string };
  rodape: { produto: string; tiposCol: string; naveCol: string; naveLinks: [string, string][]; idiomaCol: string };
}

export const SECOES: Record<"pt" | "en", Secoes> = {
  pt: {
    nav: { tipos: "Tipos de QR", formatos: "Formatos", perguntas: "Perguntas", criar: "Criar QR Code" },
    tipos: {
      titulo: "Um QR Code para cada canto do seu negócio.",
      sub: "Do caixa à mesa, da porta ao balcão. Cada tipo tem a sua placa pronta, com o texto certo para o cliente entender na hora.",
      cards: {
        pix: ["Pix no caixa", "Com ou sem valor, no padrão do Banco Central. Também gera o Pix copia e cola."],
        wifi: ["Wi-Fi sem digitar senha", "O cliente entra na rede pela câmera, no iPhone e no Android."],
        whatsapp: ["WhatsApp com mensagem pronta", "A conversa abre com o seu número e o texto que você escolheu."],
        avaliacao: ["Avaliação no Google", "Leva direto para as estrelas do seu Perfil da Empresa."],
        instagram: ["Instagram", "Abre o seu perfil no app, pronto para seguir."],
        link: ["Cardápio ou link", "Cardápio, catálogo, site ou a sua localização no Maps."],
        contato: ["Cartão de contato", "Salva nome, telefone e e-mail na agenda do cliente."],
        texto: ["Texto", "Um recado, um cupom, uma instrução. Até 1.200 caracteres."],
      },
      exemplo: {
        pix: "Açaí da Praça",
        wifi: "Café da Esquina",
        whatsapp: "Ateliê Bordados",
        avaliacao: "Barbearia do Centro",
        instagram: "Doces da Vó",
        link: "Lanchonete Boa Vista",
        contato: "Oficina do Zé",
        texto: "Loja da Rua",
      },
    },
    formatos: {
      titulo: "Quatro formatos, prontos para a gráfica ou para a impressora de casa.",
      sub: "PNG em 300 dpi, SVG vetorial e PDF pelo botão de imprimir. As medidas abaixo estão na mesma escala.",
      itens: [
        ["a4", "Placa A4", "21 × 29,7 cm. Parede e vitrine."],
        ["a5", "Placa A5", "14,8 × 21 cm. Display de acrílico no balcão."],
        ["mesa", "Display de mesa", "10 × 15 cm. Mesa e balcão pequeno."],
        ["adesivo", "Adesivo", "10 × 10 cm. Porta, vidro e caixa."],
      ],
    },
    faq: "Perguntas frequentes",
    nave: {
      titulo: "Quer que o QR abra um site seu? A Nave Labz faz.",
      texto: "O KRCOD é feito pela Nave Labz, estúdio de sites de Castanhal (PA). A gente faz o site, o cardápio digital ou o catálogo com pedido pelo WhatsApp que o seu QR pode abrir.",
    },
    rodape: {
      produto: "QR Code grátis para negócios locais, sem cadastro. O que você digita não sai do seu navegador.",
      tiposCol: "Tipos de QR Code",
      naveCol: "Nave Labz",
      naveLinks: [["Site da Nave Labz", "https://navelabz.com.br/?utm_source=krcod&utm_medium=referral"], ["Instagram", "https://instagram.com/navelabz"]],
      idiomaCol: "Idioma",
    },
  },
  en: {
    nav: { tipos: "QR types", formatos: "Formats", perguntas: "Questions", criar: "Make a QR code" },
    tipos: {
      titulo: "A QR code for every corner of your business.",
      sub: "From the register to the table, from the door to the counter. Each type comes with a ready sign and the right words for customers.",
      cards: {
        pix: ["Pix (Brazil)", "Brazil's instant payment, with or without an amount, following the Central Bank standard."],
        wifi: ["Wi-Fi without typing", "Guests join the network with their camera, on iPhone and Android."],
        whatsapp: ["WhatsApp, message ready", "The chat opens with your number and the text you chose."],
        avaliacao: ["Google review", "Goes straight to the stars on your Business Profile."],
        instagram: ["Instagram", "Opens your profile in the app, ready to follow."],
        link: ["Menu or link", "Menu, catalog, website or your Maps location."],
        contato: ["Contact card", "Saves name, phone and email to the customer's phone."],
        texto: ["Text", "A note, a coupon, an instruction. Up to 1,200 characters."],
      },
      exemplo: {
        pix: "Açaí da Praça",
        wifi: "Corner Coffee",
        whatsapp: "Stitch Studio",
        avaliacao: "Main St. Barber",
        instagram: "Grandma's Sweets",
        link: "Good View Diner",
        contato: "Joe's Garage",
        texto: "Street Shop",
      },
    },
    formatos: {
      titulo: "Four formats, ready for the print shop or your home printer.",
      sub: "300 dpi PNG, vector SVG, and PDF from the print button. Sizes below are drawn to the same scale.",
      itens: [
        ["a4", "A4 sign", "21 × 29.7 cm. Walls and windows."],
        ["a5", "A5 sign", "14.8 × 21 cm. Acrylic counter stand."],
        ["mesa", "Table tent", "10 × 15 cm (4×6 in). Tables and small counters."],
        ["adesivo", "Sticker", "10 × 10 cm (4×4 in). Doors, glass and registers."],
      ],
    },
    faq: "Questions",
    nave: {
      titulo: "Want your QR to open a site of your own? Nave Labz builds it.",
      texto: "KRCOD is made by Nave Labz, a web studio from Castanhal, Brazil. We build the website, digital menu or WhatsApp catalog your QR can open.",
    },
    rodape: {
      produto: "Free QR codes for small businesses, no sign-up. What you type never leaves your browser.",
      tiposCol: "QR code types",
      naveCol: "Nave Labz",
      naveLinks: [["Nave Labz website", "https://navelabz.com.br/?utm_source=krcod&utm_medium=referral"], ["Instagram", "https://instagram.com/navelabz"]],
      idiomaCol: "Language",
    },
  },
};
