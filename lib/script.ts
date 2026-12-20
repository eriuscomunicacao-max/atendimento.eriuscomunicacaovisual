import { CONFIG } from "./config";

// Cada fala tem "audio". Vazio = só texto. Na fase 2: audio: "/audio/intro-1.mp3"
export type Line = { text: string; audio?: string };

export const greeting = (d = new Date()) => {
  const h = d.getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
};

const A = CONFIG.assistantName;
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const S = {
  intro: (g: string): Line[] => [
    { text: `${g}! Aqui é a ${A}, da ${CONFIG.brand}. Vou iniciar o seu atendimento.`, audio: "" },
    { text: "Como posso te chamar?", audio: "" },
  ],
  askPhone: (n: string): Line[] => [
    { text: `Prazer, ${n}!`, audio: "" },
    { text: "Me passa seu WhatsApp? Se a conexão cair, eu consigo te chamar pra continuar de onde parou.", audio: "" },
  ],
  askSize: (n: string): Line[] => [
    { text: `Perfeito, ${n}. Sobre as etiquetas, qual tamanho você precisa hoje?`, audio: "" },
  ],
  askQty: (): Line[] => [{ text: "Boa escolha. E qual a quantidade que você precisa?", audio: "" }],
  minQty: (n: number): Line[] => [
    {
      text: `O pedido mínimo é de ${CONFIG.minQty} unidades, e a diferença de valor de ${n} pra ${CONFIG.minQty} é bem pequena. Qual quantidade você prefere?`,
      audio: "",
    },
  ],
  round: (from: number, to: number): Line[] => [
    { text: `Trabalhamos em múltiplos de ${CONFIG.qtyStep}, então ajustei de ${from} para ${to} unidades.`, audio: "" },
  ],
  askCep: (): Line[] => [{ text: "Me passe seu CEP para ver se está dentro do raio de frete grátis, por favor.", audio: "" }],
  calc: (): Line[] => [{ text: "Só um minutinho que eu vou calcular...", audio: "" }],
  bundleOffer: (n: string, qty: number, o: { price: number; delivered: number; billed: number }, cur: number): Line[] => {
    const diff = Math.round((o.price - cur) * 100) / 100;
    const how =
      diff <= 0.01
        ? `pelo mesmo valor, ${brl(o.price)}`
        : `por apenas ${brl(diff)} a mais (${brl(o.price)} no total)`;
    return [
      { text: `Antes de fechar, ${n}: tenho uma condição especial pro seu pedido.`, audio: "" },
      { text: CONFIG.bundle.bonusQty > 0 ? `Em vez de ${qty} unidades, você leva ${o.delivered - CONFIG.bundle.bonusQty} e ainda ganha +${CONFIG.bundle.bonusQty} de bônus por fechar hoje (${o.delivered} no total), com frete grátis, ${how}.` : `Em vez de ${qty} unidades, você leva ${o.delivered}, com frete grátis, ${how}.`, audio: "" },
    ];
  },
  bundlePush: (n: string, qty: number, o: { price: number; delivered: number }, cur: number): Line[] => {
    const u0 = cur / qty;
    const u1 = o.price / o.delivered;
    const pct = Math.round((1 - u1 / u0) * 100);
    return [
      { text: `Só pra você ver a diferença, ${n}: no pedido atual cada etiqueta sai por ${brl(u0)}. Nessa condição sai por ${brl(u1)}.`, audio: "" },
      { text: pct > 0 ? `Cada etiqueta fica ${pct}% mais barata, e você não paga frete. Quer garantir?` : "Você leva mais etiquetas e não paga frete. Quer garantir?", audio: "" },
    ];
  },
  recalc: (): Line[] => [{ text: "Só um instante, vou recalcular...", audio: "" }],
  finish: (n: string): Line[] => [
    { text: `Fechado, ${n}! Seu orçamento está pronto. Toque no botão abaixo para confirmar e enviar a arte no WhatsApp.`, audio: "" },
  ],
  custom: (): Line[] => [
    { text: "Esse caso pede um orçamento personalizado. Toque no botão abaixo para continuar no WhatsApp com o que você já informou.", audio: "" },
  ],
};
