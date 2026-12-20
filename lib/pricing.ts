import { CONFIG } from "./config";
import { tableValue } from "./prices";

const pad = (n: number) => String(n).padStart(2, "0");

export function brDate(now = new Date()) {
  const s = new Intl.DateTimeFormat("en-CA", {
    timeZone: CONFIG.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}

export function endOfDayBR(y: number, m: number, d: number) {
  return new Date(`${y}-${pad(m)}-${pad(d)}T23:59:59-03:00`);
}

const normText = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function isFreeShipping(city?: string | null) {
  if (!city) return false;
  return CONFIG.freeShippingCities.map(normText).includes(normText(city));
}

const money = (n: number) => {
  const r = CONFIG.roundStep;
  const v = r > 0 ? Math.round(n / r) * r : n;
  return Math.round(v * 100) / 100;
};

export type QuoteOk = {
  ok: true;
  size: string;
  qty: number;
  billedQty: number;
  deliveredQty: number;
  table: number;
  shipping: number;
  fullPrice: number;
  todayPrice: number;
  bf: boolean;
  bfEligible: boolean;
  // Prévia do upsell (só quando elegível e ainda não aplicado)
  offer: { price: number; delivered: number; billed: number } | null;
};
export type QuoteErr = { ok: false; reason: "min" | "custom" };
export type QuoteResult = QuoteOk | QuoteErr;

// Preço do upsell = preço do pedido normal + extra fixo (sempre rende mais que o pedido original).
function bundlePrice(normalPrice: number): number {
  return money(normalPrice + CONFIG.bundle.extra);
}

// ÚNICA função de cálculo do sistema (roda só no servidor).
export function buildQuote(a: { size: string; qty: number; bf: boolean; freeShipping?: boolean }): QuoteResult {
  let qty = Number(a.qty);
  if (!Number.isFinite(qty) || qty < CONFIG.minQty) return { ok: false, reason: "min" };
  qty = Math.ceil(qty / CONFIG.qtyStep) * CONFIG.qtyStep;
  if (qty > CONFIG.maxQty) return { ok: false, reason: "custom" };

  const B = CONFIG.bundle;
  const bfEligible = B.enabled && qty >= B.min && qty <= B.max;
  const useBf = a.bf && bfEligible;

  const table = tableValue(a.size, qty);
  if (table === null) return { ok: false, reason: "custom" };

  const normalShipping = a.freeShipping ? 0 : CONFIG.shipping;
  const normalToday = money(table + normalShipping);
  const bp = bfEligible ? bundlePrice(normalToday) : null;

  const shipping = useBf ? 0 : normalShipping;
  const todayPrice = useBf ? (bp as number) : normalToday;
  // Âncora: o valor cheio fica sempre claramente acima do valor real (hoje), em qualquer tamanho de pedido.
  const base = table + shipping;
  const anchor = Math.max(base + CONFIG.fullPriceExtra, base * (1 + CONFIG.fullPricePct));
  const fullPrice = useBf ? todayPrice : Math.ceil(anchor / 10) * 10;

  return {
    ok: true,
    size: a.size,
    qty,
    billedQty: qty,
    deliveredQty: useBf ? B.deliveredQty : qty,
    table,
    shipping,
    fullPrice,
    todayPrice,
    bf: useBf,
    bfEligible,
    offer: bp === null || useBf ? null : { price: bp, delivered: B.deliveredQty, billed: qty },
  };
}
