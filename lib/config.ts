export const CONFIG = {
  brand: "Érius",
  assistantName: "Ana",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "5519900000000",

  // Precisa bater com as chaves de lib/prices.ts
  sizes: ["2x2", "3x3", "4x4", "5x5", "6x6", "8x8", "10x10"],

  shipping: 30,
  // Cidades dentro do raio de frete grátis (escreva o nome da cidade, ex.: "Casa Branca").
  // Vazio = ninguém tem frete grátis (exceto no upsell).
  freeShippingCities: [] as string[],
  fullPriceExtra: 20, // valor cheio = (tabela + frete) + o MAIOR entre este extra e fullPricePct
  fullPricePct: 0.15, // ex.: 0.15 = o cheio fica pelo menos 15% acima do valor de hoje (âncora visível em pedido grande)
  roundStep: 0, // 0 = centavos; 5 = arredonda de 5 em 5 reais

  minQty: 150,
  qtyStep: 50,
  maxQty: 1000,

  // Upsell (condição especial): quem pede de min a max leva deliveredQty unidades por (preço do pedido + extra).
  // Ex.: 200 un por R$ 80 -> 300 un por R$ 115. Sem data: vale sempre. Para desligar, enabled: false.
  // bonusQty: unidades grátis por fechar hoje (já incluídas em deliveredQty). Ex.: 300 pagas + 50 bônus = 350.
  bundle: { enabled: true, min: 150, max: 299, deliveredQty: 350, bonusQty: 50, extra: 35 },

  timezone: "America/Sao_Paulo",
};
