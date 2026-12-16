import type { Tipo } from "../lib/conteudo.ts";

export type Idioma = "pt" | "en";
export interface Pagina {
  slug: string; // "" = página inicial do idioma
  tipo: Tipo;
  titulo: string; // <title>
  descricao: string;
  h1: string;
  intro: string;
  faq: [string, string][];
}

const comunsPt: [string, string][] = [
  ["É grátis mesmo?", "Sim. Sem cadastro, sem limite de códigos e sem marca d'água. O krcod.com no rodapé da placa é opcional e sai com um clique."],
  ["O QR Code expira?", "Não. O conteúdo vai direto dentro do código, sem passar por um servidor do KRCOD. Ele funciona enquanto o destino existir: a chave Pix, o número, a rede ou a página."],
  ["Qual arquivo mando para a gráfica?", "O SVG, que é vetor e não perde qualidade em nenhum tamanho, ou o PDF que sai em \"Imprimir ou salvar PDF\". O PNG serve para redes sociais e documentos."],
  ["O que eu digito fica salvo em algum lugar?", "Só no seu navegador, para você voltar depois e continuar de onde parou. Nada do que você digita é enviado para o KRCOD."],
];

const comunsEn: [string, string][] = [
  ["Is it really free?", "Yes. No sign-up, no limits and no watermark. The krcod.com footer on the sign is optional and goes away with one click."],
  ["Do the QR codes expire?", "No. The content lives inside the code itself, with no KRCOD server in between. It works as long as the destination exists."],
  ["Which file should I send to the print shop?", "The SVG, which is vector and stays sharp at any size, or the PDF from \"Print or save PDF\". PNG is best for social media and documents."],
  ["Is what I type stored anywhere?", "Only in your own browser, so you can pick up where you left off. Nothing you type is sent to KRCOD."],
];

export const PAGINAS: Record<Idioma, Pagina[]> = {
  pt: [
    {
      slug: "",
      tipo: "pix",
      titulo: "KRCOD: QR Code grátis para o seu negócio, pronto para imprimir",
      descricao: "Crie QR Code de Pix, WhatsApp, Wi-Fi, avaliação no Google e cardápio, com a sua cor e o seu logo. Sai pronto em placa A5, A4, display de mesa ou adesivo. Grátis e sem cadastro.",
      h1: "QR Code para o seu negócio, pronto para imprimir.",
      intro: "Pix, WhatsApp, Wi-Fi, avaliação no Google e cardápio, com a sua cor e o seu logo. Escolha o tipo, preencha, e baixe o QR ou a placa para o balcão.",
      faq: [
        ["Que tipos de QR Code dá para criar?", "Pix (com ou sem valor), WhatsApp com mensagem pronta, Wi-Fi, link para avaliar no Google, Instagram, link ou cardápio, cartão de contato e texto."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-pix",
      tipo: "pix",
      titulo: "QR Code Pix grátis, com ou sem valor | KRCOD",
      descricao: "Gere o QR Code Pix da sua chave (celular, CPF, CNPJ, e-mail ou aleatória), com ou sem valor, e imprima a placa \"Pague com Pix\" para o caixa. Também gera o Pix copia e cola.",
      h1: "QR Code Pix para o caixa, com ou sem valor.",
      intro: "Use um QR Code Pix estático no caixa. Deixe o valor em branco para o cliente digitar o total ou fixe o valor para cobrar sempre a mesma quantia. Baixe em PNG ou SVG, imprima a placa ou salve-a em PDF. O gerador também fornece o Pix Copia e Cola.",
      faq: [
        ["O QR Code Pix estático vale para sempre?", "Sim. Ele funciona enquanto a chave estiver cadastrada no seu banco. Se você trocar de chave, gere um código novo."],
        ["Com valor ou sem valor?", "Sem valor, quem paga digita o total: é o melhor para a placa do caixa. Com valor, o código sempre cobra aquele valor, o que serve para um produto, uma taxa fixa ou uma mesa."],
        ["Como sei que o pagamento caiu?", "Pelo app do seu banco, como em qualquer Pix. O KRCOD não recebe, não vê e não intermedia pagamentos."],
        ["É seguro deixar a placa no balcão?", "O código só contém a sua chave e os dados que você digitou, e quem paga vê o seu nome antes de confirmar. Cole a placa num lugar à vista, para ninguém trocar por outra."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-whatsapp",
      tipo: "whatsapp",
      titulo: "QR Code do WhatsApp com mensagem pronta | KRCOD",
      descricao: "Crie um QR Code que abre a conversa no WhatsApp do seu negócio com a mensagem já escrita. Funciona com WhatsApp comum e Business. Grátis.",
      h1: "QR Code que abre o seu WhatsApp com a mensagem pronta.",
      intro: "Use o QR do WhatsApp para receber pedidos, agendamentos ou orçamentos. Informe o número e, se quiser, escreva uma mensagem inicial que o cliente pode editar antes de enviar.",
      faq: [
        ["Precisa ter WhatsApp Business?", "Não. Funciona com qualquer número de WhatsApp, comum ou Business."],
        ["O cliente pode mudar a mensagem?", "Pode. Ela chega escrita na caixa de texto e a pessoa edita antes de enviar."],
        ["Dá para saber que o cliente veio do QR?", "Sim, use uma mensagem própria do QR, como \"Vim pela placa da loja\". Assim você reconhece quem chegou por ali."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-wifi",
      tipo: "wifi",
      titulo: "QR Code do Wi-Fi para clientes | KRCOD",
      descricao: "Crie o QR Code do Wi-Fi da sua loja, restaurante ou consultório: o cliente aponta a câmera e entra na rede sem digitar a senha. Placa pronta para imprimir.",
      h1: "QR Code do Wi-Fi: o cliente entra sem digitar a senha.",
      intro: "Coloque o QR do Wi-Fi na recepção ou na mesa para facilitar a conexão à rede de visitantes. Informe o nome e a senha da rede. Se a senha mudar, gere um código novo.",
      faq: [
        ["Funciona no iPhone e no Android?", "Sim. A câmera do iPhone lê QR de Wi-Fi desde o iOS 11, e a do Android desde a versão 10. Em celulares mais antigos, use um app leitor de QR."],
        ["Se eu mudar a senha do Wi-Fi?", "O código guarda a senha, então gere e imprima um novo. Os aparelhos que já entraram precisam da senha nova."],
        ["Mostro a senha escrita na placa?", "É opcional. Escrita, ajuda quem não consegue ler o código; sem ela, a placa fica mais limpa."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-avaliacao-google",
      tipo: "avaliacao",
      titulo: "QR Code para avaliação no Google | KRCOD",
      descricao: "Crie o QR Code que abre direto a tela de avaliar o seu negócio no Google. Placa \"Avalie a gente no Google\" pronta para o balcão ou a mesa.",
      h1: "QR Code que leva o cliente direto para avaliar você no Google.",
      intro: "Faça uma placa para o balcão com o link de avaliação do seu Perfil da Empresa no Google. Ao ler o QR, o cliente abre a tela de avaliação do seu negócio.",
      faq: [
        ["Onde acho o link de avaliação?", "No Google, abra o seu Perfil da Empresa, toque em \"Pedir avaliações\" (ou \"Receber mais avaliações\") e copie o link. Ele começa com g.page/r/."],
        ["Posso dar brinde ou desconto em troca de avaliação?", "Não. A política do Google proíbe oferecer benefício em troca de avaliação, e as avaliações podem ser removidas. Peça com educação, no momento em que o cliente está satisfeito."],
        ["E se eu não tiver Perfil da Empresa?", "Crie em business.google.com, de graça. Sem ele, o seu negócio não aparece no Google Maps."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-instagram",
      tipo: "instagram",
      titulo: "QR Code do Instagram | KRCOD",
      descricao: "Crie um QR Code que abre o perfil do seu negócio no Instagram, com a sua cor e o seu logo. Placa \"Siga a gente\" pronta para imprimir.",
      h1: "QR Code que abre o Instagram do seu negócio.",
      intro: "Informe o @ do seu negócio e imprima uma placa para a vitrine ou o balcão. O QR abre o perfil público do Instagram para o cliente seguir.",
      faq: [
        ["Abre no aplicativo?", "Sim. Se o Instagram estiver instalado, o celular abre o perfil no app; se não, abre no navegador."],
        ["Posso usar o QR do próprio Instagram?", "Pode, mas ele tem o visual do Instagram e não sai em placa. Aqui você escolhe a cor e o logo, e imprime pronto."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-cardapio",
      tipo: "link",
      titulo: "QR Code para cardápio digital | KRCOD",
      descricao: "Crie o QR Code do cardápio do seu restaurante, lanchonete ou açaiteria e imprima o display de mesa pronto. Funciona com qualquer link: site, PDF ou catálogo.",
      h1: "QR Code para o cardápio, pronto para o display de mesa.",
      intro: "Cole o link público do cardápio, seja uma página ou um PDF, e imprima o display 10×15 ou a placa A5. Se atualizar o cardápio no mesmo endereço, o QR impresso continua funcionando.",
      faq: [
        ["Se eu mudar o cardápio, preciso de outro QR?", "Não, se o endereço continuar o mesmo. Atualize a página ou o arquivo no mesmo link e o QR impresso continua valendo."],
        ["Ainda não tenho cardápio digital. E agora?", "Um PDF no Google Drive com link público já funciona. Para um cardápio com fotos e pedido pelo WhatsApp, a Nave Labz, que faz o KRCOD, monta um para você."],
        ...comunsPt,
      ],
    },
    {
      slug: "qr-code-contato",
      tipo: "contato",
      titulo: "QR Code de contato (cartão de visita digital) | KRCOD",
      descricao: "Crie um QR Code que salva o seu contato no celular do cliente: nome, telefone, e-mail, site e endereço. Bom para cartão de visita e balcão.",
      h1: "QR Code que salva o seu contato no celular do cliente.",
      intro: "Coloque o QR vCard no cartão de visita para o cliente salvar seu nome, telefone, e-mail e site na agenda. Baixe em SVG para incluir na arte que vai para a gráfica.",
      faq: [
        ["Funciona em qualquer celular?", "Sim. O formato é o vCard, lido pela câmera do iPhone e do Android."],
        ["Dá para pôr no cartão de visita?", "Dá. Baixe o SVG e mande para a gráfica junto com a arte do cartão. Deixe pelo menos 2 cm de lado para o código."],
        ...comunsPt,
      ],
    },
  ],
  en: [
    {
      slug: "",
      tipo: "whatsapp",
      titulo: "KRCOD: free QR codes for small businesses, ready to print",
      descricao: "Make WhatsApp, Wi-Fi, Google review, menu and contact QR codes with your color and logo. Download the QR or a ready-to-print counter sign. Free, no sign-up.",
      h1: "QR codes for your business, ready to print.",
      intro: "WhatsApp, Wi-Fi, Google reviews, menus and Pix, with your color and your logo. Pick a type, fill it in, and download the QR or a counter sign.",
      faq: [
        ["Which QR codes can I make?", "WhatsApp with a pre-filled message, Wi-Fi, Google review link, Instagram, link or menu, contact card, plain text and Pix (Brazil's instant payment)."],
        ...comunsEn,
      ],
    },
    {
      slug: "whatsapp-qr-code",
      tipo: "whatsapp",
      titulo: "WhatsApp QR code with a pre-filled message | KRCOD",
      descricao: "Make a QR code that opens a WhatsApp chat with your business, message already typed. Works with regular WhatsApp and WhatsApp Business. Free.",
      h1: "A QR code that opens your WhatsApp with the message ready.",
      intro: "Use a WhatsApp QR code for orders, bookings, or quotes. Enter your number and optionally add a message customers can edit before sending.",
      faq: [
        ["Do I need WhatsApp Business?", "No. It works with any WhatsApp number, regular or Business."],
        ["Can customers change the message?", "Yes. It arrives typed in the text box and they can edit it before sending."],
        ...comunsEn,
      ],
    },
    {
      slug: "wifi-qr-code",
      tipo: "wifi",
      titulo: "Wi-Fi QR code for your guests | KRCOD",
      descricao: "Make a Wi-Fi QR code for your shop, café or office: guests scan and join without typing the password. Print-ready sign included.",
      h1: "Wi-Fi QR code: guests join without typing the password.",
      intro: "Put a Wi-Fi QR code on a table or at reception so guests can join your network without typing the password. Make a new code if the password changes.",
      faq: [
        ["Does it work on iPhone and Android?", "Yes. The iPhone camera reads Wi-Fi codes since iOS 11, and Android since version 10. Older phones need a QR reader app."],
        ["What if I change the password?", "The code stores the password, so make and print a new one."],
        ...comunsEn,
      ],
    },
    {
      slug: "google-review-qr-code",
      tipo: "avaliacao",
      titulo: "Google review QR code | KRCOD",
      descricao: "Make a QR code that opens the Google review screen for your business. Includes a print-ready \"Review us on Google\" sign.",
      h1: "A QR code that takes customers straight to your Google review.",
      intro: "Make a counter sign with the review link from your Google Business Profile. Customers can scan the QR code to open the review screen for your business.",
      faq: [
        ["Where do I find the review link?", "Open your Google Business Profile, tap \"Ask for reviews\" and copy the link. It starts with g.page/r/."],
        ["Can I offer a discount for reviews?", "No. Google's policy forbids incentives for reviews, and such reviews can be removed. Ask kindly, right when the customer is happy."],
        ...comunsEn,
      ],
    },
    {
      slug: "instagram-qr-code",
      tipo: "instagram",
      titulo: "Instagram QR code | KRCOD",
      descricao: "Make a QR code that opens your business Instagram profile, with your color and logo. Print-ready \"Follow us\" sign included.",
      h1: "A QR code that opens your business Instagram.",
      intro: "Enter your business handle and print a sign for your shop window or counter. The QR code opens your public Instagram profile so customers can follow it.",
      faq: [
        ["Does it open in the app?", "Yes. If Instagram is installed, the phone opens the profile in the app; otherwise it opens in the browser."],
        ...comunsEn,
      ],
    },
    {
      slug: "menu-qr-code",
      tipo: "link",
      titulo: "Menu QR code for restaurants | KRCOD",
      descricao: "Make a QR code for your restaurant or café menu and print a ready table tent. Works with any link: website, PDF or catalog.",
      h1: "A menu QR code, ready for the table tent.",
      intro: "Paste a public menu link, such as a web page or PDF, and print a table tent or A5 sign. You can update the menu at the same address and keep using the printed QR code.",
      faq: [
        ["If I change the menu, do I need a new QR?", "No, as long as the address stays the same. Update the page or file at the same link and the printed QR keeps working."],
        ...comunsEn,
      ],
    },
    {
      slug: "vcard-qr-code",
      tipo: "contato",
      titulo: "Contact QR code (vCard) | KRCOD",
      descricao: "Make a QR code that saves your contact to the customer's phone: name, phone, email, website and address.",
      h1: "A QR code that saves your contact to any phone.",
      intro: "Put a vCard QR code on your business card so customers can save your name, phone, email, and website. Download an SVG to add to your print design.",
      faq: [
        ["Does it work on every phone?", "Yes. It uses the vCard format, read by the iPhone and Android cameras."],
        ...comunsEn,
      ],
    },
    {
      slug: "pix-qr-code",
      tipo: "pix",
      titulo: "Pix QR code generator (Brazil) | KRCOD",
      descricao: "Make a static Pix QR code for Brazil's instant payment system, with or without an amount, following the Central Bank standard.",
      h1: "Pix QR code for Brazil's instant payments.",
      intro: "Use a static Pix QR code to accept payments in Brazil. Leave the amount blank so the customer enters the total, or set it for a fixed price. Download a PNG or SVG, print the sign or save it as a PDF. You can also copy the Pix payment code.",
      faq: [
        ["What is Pix?", "Brazil's instant payment system, run by the Central Bank. Payers scan the code in their banking app and the money arrives in seconds."],
        ["Does KRCOD handle the payment?", "No. The code only holds your key and details; the payment goes straight to your bank account."],
        ...comunsEn,
      ],
    },
  ],
};

/** Mesma página no outro idioma, pelo tipo (para o link de troca de idioma e o hreflang). */
export function equivalente(idioma: Idioma, slug: string): string {
  const pag = PAGINAS[idioma].find((p) => p.slug === slug);
  const outro: Idioma = idioma === "pt" ? "en" : "pt";
  const alvo = slug === "" ? PAGINAS[outro][0] : PAGINAS[outro].find((p) => p.slug !== "" && p.tipo === pag?.tipo);
  const base = outro === "pt" ? "/" : "/en/";
  return alvo && alvo.slug ? base + alvo.slug + "/" : base;
}
