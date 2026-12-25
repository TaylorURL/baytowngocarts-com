import {
  ASSETS,
  BUSINESS,
  SITE_URL,
} from "../../constants/emails/MailConstants.ts";
import {
  type Block,
  type Content,
  type EmailInput,
  ORDER_KIND,
  SIGNUP_KIND,
} from "../../models/emails/Mail.ts";
import {
  formatDay,
  knownLines,
  novemberOpen,
  openDays,
  siteUrl,
} from "./MailFormatUtility.ts";

function hoursBlock(now: Date): Block {
  const november = novemberOpen(now);
  return {
    type: "hours",
    rows: november
      ? [BUSINESS.november.row, ...BUSINESS.hours]
      : BUSINESS.hours,
    note: november
      ? "Closed Monday to Wednesday in November. Holiday hours vary."
      : "Closed Monday to Thursday. Holiday hours vary.",
  };
}

const ADDRESS_FINE =
  "One use, on an account with this email address. It doesn't stack with the group discount.";

const HEROES = {
  track: {
    src: `${ASSETS}/track.jpg`,
    alt: "Two drivers lined up in their karts at Speedway 146",
  },
  driver: {
    src: `${ASSETS}/driver.jpg`,
    alt: "A young driver at the wheel at Speedway 146",
  },
};

/* What an email of each kind says, as blocks to lay out. */
export function contentFor(input: EmailInput): Content {
  const items = knownLines(input.items);
  const offer = input.offer ?? null;
  const percent = offer?.percentOff ?? 10;
  const now = input.now ?? new Date();
  const signoff =
    "Questions about racing or a party? Just reply. Your message goes straight to the track.";
  const accountReason =
    "You're getting this because you have an account at baytowngokarts.com.";
  const checkoutReason =
    "You're getting this because you started a checkout at baytowngokarts.com.";

  switch (input.kind) {
    case ORDER_KIND: {
      const order = input.order;
      if (!order) throw new Error("an order confirmation needs its order");
      const tickets = order.items.some((item) =>
        /ticket/i.test(item.product_name),
      );
      return {
        subject: `Order confirmed: ${order.number}`,
        preheader:
          "Thanks for your order. Bring this email and a valid ID to the gate.",
        hero: HEROES.track,
        eyebrow: "Order confirmed",
        heading: "You're all set",
        blocks: [
          {
            type: "p",
            text: "Thanks for your order. Here's what you bought. Bring this email and a valid ID to the gate, and sign the waiver at the front desk before you race.",
          },
          { type: "order", order },
          ...(tickets
            ? [
                {
                  type: "p",
                  text: "Each race ticket is one 5-minute race on the track.",
                } as Block,
              ]
            : []),
          {
            type: "button",
            label: "View my purchases",
            url: `${SITE_URL}/dashboard`,
          },
          hoursBlock(now),
        ],
        signoff,
        reason:
          "You're getting this because you placed an order at baytowngokarts.com.",
      };
    }
    case SIGNUP_KIND:
      return {
        subject: `Your ${percent}% off code for Speedway 146`,
        preheader: offer
          ? `Your code is ${offer.code}: ${percent}% off race tickets and party packages online, good through ${formatDay(offer.expiresAt)}.`
          : `${percent}% off race tickets and party packages at Speedway 146.`,
        hero: HEROES.track,
        eyebrow: "Thanks for signing up",
        heading: `Here's ${percent}% off`,
        blocks: [
          {
            type: "p",
            text: `Welcome to Speedway 146. Your code takes ${percent}% off race tickets and party packages when you book online.`,
          },
          ...(offer
            ? [
                {
                  type: "offer",
                  offer,
                  url: siteUrl("/pricing", null, offer.code),
                  fine: ADDRESS_FINE,
                } as Block,
              ]
            : []),
          {
            type: "p",
            text: "Tap the button and the code goes on your cart. When you check out, sign in or create an account with this same email address and the discount comes off.",
          },
          hoursBlock(now),
        ],
        signoff,
        reason:
          "You're getting this because you signed up for Speedway 146 emails at baytowngokarts.com.",
      };
    case "checkout_reminder":
      return {
        subject: "Your races are still on the grid",
        preheader:
          "We saved your Speedway 146 cart. Finish checking out in under a minute.",
        hero: HEROES.track,
        eyebrow: "Your cart is saved",
        heading: "Still on the starting line?",
        blocks: [
          {
            type: "p",
            text: "You were one step from the track. Everything you picked is still in your cart, so you can pick up right where you left off.",
          },
          { type: "cart", items },
          {
            type: "button",
            label: "Finish my order",
            url: siteUrl("/cart", items),
          },
        ],
        signoff,
        reason: checkoutReason,
      };
    case "checkout_offer":
      return {
        subject: `Here's ${percent}% off your races`,
        preheader: offer
          ? `Tap once and ${percent}% comes off your cart. Good through ${formatDay(offer.expiresAt)}.`
          : `${percent}% off your Speedway 146 cart.`,
        hero: HEROES.track,
        eyebrow: "A little push to the finish",
        heading: `${percent}% off. Your cart's waiting.`,
        blocks: [
          {
            type: "p",
            text: `Still deciding? We'll make it easy. Tap the button and ${percent}% comes off the races and packages in your cart, no code to type.`,
          },
          ...(offer
            ? [
                {
                  type: "offer",
                  offer,
                  url: siteUrl("/cart", items, offer.code),
                } as Block,
              ]
            : []),
          { type: "cart", items },
        ],
        signoff,
        reason: checkoutReason,
      };
    case "first_race":
      return {
        subject: "Your first lap at Speedway 146",
        preheader:
          "Grab wristbands online and go straight to the track. 2.5 hours of unlimited racing is $49.99.",
        hero: HEROES.driver,
        eyebrow: "Welcome to Speedway 146",
        heading: "Ready for your first race?",
        blocks: [
          {
            type: "p",
            text: "Thanks for joining. Buy your wristbands online, skip the line at the window, and get straight to racing on Baytown's outdoor track.",
          },
          { type: "special" },
          {
            type: "button",
            label: "See race prices",
            url: siteUrl("/pricing"),
          },
          hoursBlock(now),
        ],
        signoff,
        reason: accountReason,
      };
    case "come_back":
      return {
        subject: "The track's been quiet without you",
        preheader: `Speedway 146 is open ${openDays(now)}. Bigger bundles bring races down to $8 each.`,
        hero: HEROES.driver,
        eyebrow: "We miss you out here",
        heading: "Time for a rematch?",
        blocks: [
          {
            type: "p",
            text: "It's been a while since your last race. Round up the crew and settle the score. Our bigger ticket bundles bring each race down to as little as $8.",
          },
          { type: "special" },
          {
            type: "button",
            label: "Book your next race",
            url: siteUrl("/pricing"),
          },
          hoursBlock(now),
        ],
        signoff,
        reason: accountReason,
      };
    case "come_back_offer":
      return {
        subject: `${percent}% off your next race at Speedway 146`,
        preheader: offer
          ? `Tap to claim ${percent}% off your next online order, good through ${formatDay(offer.expiresAt)}.`
          : `${percent}% off your next Speedway 146 order.`,
        hero: HEROES.track,
        eyebrow: "Welcome-back deal",
        heading: `Come back for ${percent}% off`,
        blocks: [
          {
            type: "p",
            text: `We'd love to see you back on the track. Tap below, pick your races, and ${percent}% comes off at checkout.`,
          },
          ...(offer
            ? [
                {
                  type: "offer",
                  offer,
                  url: siteUrl("/pricing", null, offer.code),
                } as Block,
              ]
            : [
                {
                  type: "button",
                  label: "See race prices",
                  url: siteUrl("/pricing"),
                } as Block,
              ]),
          hoursBlock(now),
        ],
        signoff,
        reason: accountReason,
      };
  }
}
