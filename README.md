# KRCOD

Gerador gratuito de QR Code para negócios locais, com placas prontas para imprimir. **https://krcod.com**

Pix, WhatsApp com mensagem pronta, Wi-Fi, avaliação no Google, Instagram, cardápio ou link, cartão de contato (vCard)
e texto. Você escolhe o formato dos pontos e dos cantos, as cores e o logo, e baixa o QR ou uma placa (A5, A4,
display de mesa 10×15 ou adesivo 10×10) em PNG de 300 dpi, SVG vetorial ou PDF.

- **Sem cadastro e sem servidor.** Tudo roda no navegador: o que a pessoa digita não sai dele. O conteúdo vai dentro
  do código, sem link intermediário, então o QR não expira.
- **Pix no padrão do Banco Central.** BR Code estático (EMV MPM, `br.gov.bcb.pix`, CRC16/CCITT-FALSE), com chave
  validada (CPF e CNPJ com dígito verificador, celular, e-mail e chave aleatória) e Pix copia e cola.
- **Português e inglês**, com uma página por tipo de QR (`/qr-code-pix/`, `/en/wifi-qr-code/`…).

Um produto da [Nave Labz](https://navelabz.com.br), estúdio de sites de Castanhal (PA), feito por
[Aridan Pantoja](https://github.com/aridanpantoja).

## Como rodar

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # gera dist/
pnpm test       # testes de unidade (node:test) + ponta a ponta (Playwright, desktop e celular)
```

## Como é feito

| Parte | Onde |
|---|---|
| Conteúdo de cada tipo (Pix, Wi-Fi, vCard…) | `src/lib/conteudo.ts`, `src/lib/pix.ts` |
| Desenho do QR em SVG (pontos, cantos, logo, contraste) | `src/lib/desenho.ts` (matriz pelo `qrcode-generator`) |
| Placas para imprimir, em milímetros | `src/lib/placa.ts`, fontes embutidas na exportação em `src/lib/fontes.ts` |
| Interface (ilha Preact) | `src/components/Gerador.tsx` |
| Páginas, textos e SEO | `src/data/paginas.ts`, `src/data/secoes.ts`, `src/i18n/`, `src/layouts/Base.astro` |
| Medição (PostHog sem custo na abertura, via proxy `/ingest`) | `src/components/Medicao.astro`, `vercel.json` |

Stack: Astro 7 (estático) com uma ilha Preact, Bricolage Grotesque e Atkinson Hyperlegible hospedadas no próprio site,
deploy na Vercel com CSP e HSTS.

Os testes leem cada QR gerado com o ZXing (o mesmo motor dos leitores do Android), conferem o payload do Pix contra o
exemplo do manual do Banco Central e abrem os arquivos exportados.

## Licença

MIT. "QR Code" é marca registrada da Denso Wave.
