/* Business details are copied here (keep in step with src/constants) because functions can't import from src. */

export const SITE_URL = "https://baytowngokarts.com";
export const ASSETS = `${SITE_URL}/images/email`;

export const BUSINESS = {
  name: "Speedway 146",
  phone: "(281) 722-4468",
  phoneTel: "tel:+12817224468",
  address: "6750 TX-146, Baytown, TX 77523",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=6750+TX-146+Baytown+TX+77523",
  hours: [
    ["Friday", "5:00 PM – 10:30 PM"],
    ["Saturday – Sunday", "10:30 AM – 10:30 PM"],
  ],
  // November opens Thursday too, through the 30th on the track's clock.
  november: {
    row: ["Thursday (November)", "5:00 PM – 10:30 PM"],
    from: 20261101,
    through: 20261130,
  },
  social: [
    ["Facebook", "https://www.facebook.com/p/Speedway146-61575710985956/"],
    ["Instagram", "https://www.instagram.com/Speedway146/"],
    ["TikTok", "https://www.tiktok.com/@Speedway146"],
  ],
};

export const COLORS = {
  asphalt950: "#07080a",
  asphalt900: "#0e0f12",
  asphalt700: "#22252c",
  asphalt400: "#7a7f8a",
  asphalt300: "#b0b5bf",
  line: "#e7eaef",
  page: "#f4f5f8",
  chalk: "#fbfbf8",
  race600: "#dc1f28",
  race500: "#e11d2a",
  caution: "#f2c100",
};

export const DISPLAY =
  "'Bebas Neue', Impact, 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";
export const BODY = "Barlow, 'Helvetica Neue', Helvetica, Arial, sans-serif";

/* What the pricing page shows for each id the cart carries. */
export const PRODUCTS: Record<
  string,
  { name: string; detail: string; price: number }
> = {
  prod_single_kart_1: {
    name: "1 Ticket",
    detail: "Single 5-min race",
    price: 13.99,
  },
  prod_single_kart_4: {
    name: "4 Tickets",
    detail: "4 races · 5 min each",
    price: 51.99,
  },
  prod_single_kart_8: {
    name: "8 Tickets",
    detail: "8 races · 5 min each",
    price: 87.99,
  },
  prod_single_kart_15: {
    name: "15 Tickets",
    detail: "15 races · 5 min each",
    price: 149.99,
  },
  prod_single_kart_25: {
    name: "25 Tickets",
    detail: "25 races · 5 min each",
    price: 224.99,
  },
  prod_single_kart_35: {
    name: "35 Tickets",
    detail: "35 races · 5 min each",
    price: 297.99,
  },
  prod_single_kart_50: {
    name: "50 Tickets",
    detail: "50 races · 5 min each",
    price: 399.99,
  },
  prod_party_all_access: {
    name: "All-Access Family Race Party",
    detail: "20 wristbands, 2hr racing, 3hr party room",
    price: 699.0,
  },
  prod_party_bounce_upgrade: {
    name: "Bounce House + Game Tables",
    detail: "Party upgrade add-on",
    price: 150.0,
  },
  prod_party_race_together: {
    name: "Race Together Upgrade",
    detail: "Your group races together",
    price: 150.0,
  },
  prod_party_private_track: {
    name: "Private Track (2 Hours)",
    detail: "Exclusive track access",
    price: 700.0,
  },
};
