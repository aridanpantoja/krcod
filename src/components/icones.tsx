/** @jsxImportSource preact */
// Ícones desenhados para o KRCOD (traço de 1,75 em grade de 24). Genéricos de propósito: nada de logo de marca.
const tracos: Record<string, string> = {
  pix: "M12 3.5 20.5 12 12 20.5 3.5 12Z M12 8.5 15.5 12 12 15.5 8.5 12Z",
  whatsapp: "M4.5 19.5l1.2-3.6A7.5 7.5 0 1 1 8.6 18.6Z M9 9.5c.3 2.2 2.3 4.4 4.8 5",
  wifi: "M3.5 9.5a12 12 0 0 1 17 0 M6.5 12.7a7.6 7.6 0 0 1 11 0 M9.5 15.8a3.4 3.4 0 0 1 5 0 M12 19h.01",
  avaliacao: "M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 15.9l-4.9 2.7 1.1-5.3-4-3.7 5.4-.6Z",
  instagram: "M7.5 4h9A3.5 3.5 0 0 1 20 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5v-9A3.5 3.5 0 0 1 7.5 4Z M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z M16.8 7.2h.01",
  link: "M10 14a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1-1",
  contato: "M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z M9.5 9.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M6.5 16.5a3.2 3.2 0 0 1 6 0 M14.5 10h3 M14.5 13h3",
  texto: "M5 6.5V5h14v1.5 M12 5v14 M9.5 19h5",
};

// Amostras de forma (preenchidas) para os botões de estilo
const amostras: Record<string, string> = {
  "pontos-quadrado": "M4 4h7v7H4Z M13 4h7v7h-7Z M4 13h7v7H4Z",
  "pontos-arredondado": "M6 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M15 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M6 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z",
  "pontos-bolinha": "M7.5 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z M16.5 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z M7.5 13a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z",
  "pontos-fluido": "M7.5 4H20v3.5A3.5 3.5 0 0 1 16.5 11H11v5.5A3.5 3.5 0 0 1 7.5 20 3.5 3.5 0 0 1 4 16.5v-9A3.5 3.5 0 0 1 7.5 4Z",
  "olhos-quadrado": "M3 3h18v18H3Z M5.5 5.5v13h13v-13Z M9 9h6v6H9Z",
  "olhos-arredondado": "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Z M8.5 5.5a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-7a3 3 0 0 0-3-3Z M10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3A1.5 1.5 0 0 1 10.5 9Z",
  "olhos-circulo": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
};

export function Icone({ nome }: { nome: string }) {
  const amostra = amostras[nome];
  return (
    <svg class="icone" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      {amostra ? (
        <path d={amostra} fill="currentColor" fill-rule="evenodd" />
      ) : (
        <path d={tracos[nome]} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      )}
    </svg>
  );
}
