// Which products each storefront login shows. Shared by the catalog, the
// product route guard and the layout's menu drawer so all three always agree.
import { isSafetyProduct } from "./hvac";

// Electrical portal: shows ONLY these SKUs (the small Electrical-division lineup).
// Add/replace the Electrical SKU codes here — order is preserved in the grid.
// MN-36 = Carhartt FR Rigby Pants (104204), MN-37 = Carhartt FR Full Zip Hoodie
// (104982) — renamed off the old MNFR- prefix to match the catalog's MN- numbering.
// The FR Dearborn LS Tee (100235) isn't in the catalog yet — add it to the DB,
// then drop its SKU in here.
// Display order: T-Shirts, Sweaters, Pants, Headwear (desktop moves the pants
// second with CSS — see kit-panel.css).
export const ELECTRICAL_SKUS: string[] = ["MNK-1", "MNK-2", "MNK-5", "MNK-3"];
export const ELECTRICAL_SKU_SET = new Set(ELECTRICAL_SKUS);

// Gift-ONLY products (portals ∋ "gift" but not "service") stay out of the Service
// catalog; a product tagged ["service","gift"] (e.g. the MN hats) shows in both.
// Milestone Awards (gift) name/price for products SHARED with another portal —
// the DB row stays as the other portal shows it; the gift portal shows these
// (cards, product page, tab title, related items, and so the cart/checkout).
export const GIFT_OVERRIDES: Record<string, { name?: string; price?: number }> = {
};
export const giftNamed = <T extends { sku: string; name: string; price: number }>(p: T, loginType: string | null | undefined): T =>
  loginType === "gift" && GIFT_OVERRIDES[p.sku] ? { ...p, ...GIFT_OVERRIDES[p.sku] } : p;

export const isGiftOnly = (p: { portals?: string[] }): boolean =>
  !!p.portals?.includes("gift") && !p.portals.includes("service");

// Milestone Awards (gift) relabels the SWAG category as "Accessories".
export const portalCatKey = (loginType: string | null | undefined, cat: string): string | null =>
  loginType === "gift" && cat === "SWAG" ? "cat.Accessories" : null;

// Is a SKU part of the given login's catalogue lineup? Mirrors `baseProducts` in
// the product catalog, as a pure function the route guard and menu reuse —
// keeping direct-URL access in lockstep with what each login can browse.
export const isSkuInLineup = (
  loginType: string | null,
  product: { sku: string; category: string; portals?: string[] },
): boolean => {
  const { sku, category } = product;
  if (loginType === "electrical")
    return !!product.portals?.includes("electrical") || ELECTRICAL_SKUS.includes(sku);
  if (loginType === "tech") return category === "Work Wear";
  if (loginType === "hvac") return isSafetyProduct(sku); // HVAC login: the FR-workwear lineup
  // Gift (Milestone Awards): ONLY products flagged portals ∋ "gift" (DB-driven).
  if (loginType === "gift") return !!product.portals?.includes("gift");
  // Clothing / Service (default): everything except FR, Electrical-only and Gift-only SKUs.
  return category !== "Flame Resistant" && !ELECTRICAL_SKUS.includes(sku) && !isGiftOnly(product);
};

// Electrical portal ordering rules: no prices shown anywhere, no PO number, and
// every order is the same kit — each product's quantity is fixed (adding it
// again replaces its line; the cart has no +/- for it).
// No longer a kit: this is a regular ordering site, so no product has a fixed
// quantity (was vests 2, gloves 3, glasses 2, helmet 1) and nothing is required
// in the cart. Put SKUs back in here to return to fixed-kit ordering.
/** True while the site sells one fixed kit; false = regular quantity ordering. */
export const KIT_MODE: boolean = false;
export const ELECTRICAL_FIXED_QTY: Record<string, number> = {};
/** Logins that never see prices (cards, product page, cart, checkout, email). */
export const hidesPrices = (loginType: string | null | undefined): boolean =>
  loginType === "tech" || loginType === "electrical";
/** Logins that check out without a PO number. */
// Kit site: a PO number is required on every order.
export const poOptional = (_loginType: string | null | undefined): boolean => false;
/** Fixed order quantity for a SKU on this login, or null when it's free. */
export const fixedQtyFor = (loginType: string | null | undefined, sku: string | undefined): number | null =>
  loginType === "electrical" && sku ? ELECTRICAL_FIXED_QTY[sku] ?? null : null;

// Every Electrical order is the complete kit: all four items, at the fixed
// quantities above. Short labels for the "still to add" note.
export const ELECTRICAL_KIT_LABELS: Record<string, string> = {
  "MNK-1": "2 Vests",
  "MNK-2": "3 Gloves",
  "MNK-3": "2 Glasses",
  "MNK-5": "1 Helmet",
};
/** Kit items still missing from the cart (labels), or [] when complete / not a kit login. */
export const kitMissing = (loginType: string | null | undefined, skus: (string | undefined)[]): string[] =>
  loginType === "electrical"
    ? Object.keys(ELECTRICAL_FIXED_QTY).filter((s) => !skus.includes(s)).map((s) => ELECTRICAL_KIT_LABELS[s])
    : [];

// Electrical orders all ship to Modern Niagara Toronto (shown read-only at
// checkout and enforced by the order action). "Attn" shows on the checkout's
// Ship To only — the order / confirmation email carry just the street.
export const ELECTRICAL_SHIP_TO = {
  label: "Modern Niagara - Toronto",
  attn: "Attn: Laurie Sousa",
  street: "8125 Highway 50",
  address1: "8125 Highway 50",
  city: "Vaughan",
  province: "ON",
  postal: "L4H 4S6",
};
/** Electrical order-summary order: shirts, pants, hoodie, cap. */
export const ELECTRICAL_SUMMARY_ORDER = ["MNK-1", "MNK-2", "MNK-5", "MNK-3"];
