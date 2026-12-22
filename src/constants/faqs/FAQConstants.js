import { CONTACT_INFO } from "../businesses/BusinessConstants.js";
import {
  STRIPE_PARTY_PACKAGES,
  STRIPE_PRODUCTS,
} from "../checkout/StripeConstants.js";
import { UNLIMITED_WRISTBAND_SPECIAL } from "../promos/SpecialConstants.js";

const [SINGLE_TICKET] = STRIPE_PRODUCTS;
const LARGEST_BUNDLE = STRIPE_PRODUCTS.at(-1);
const [PARTY] = STRIPE_PARTY_PACKAGES;
const priceOf = (id) =>
  STRIPE_PARTY_PACKAGES.find((item) => item.id === id).price.replace(".00", "");

/* Every answer that says what a party includes also says who is on the track. */
const SHARED_TRACK = `Your group shares the track with public riders. Racing together, without the public in your heats, adds ${priceOf("prod_party_race_together")}, and a private track for 2 hours adds ${priceOf("prod_party_private_track")}.`;

/* Text that is only true while the unlimited wristband is sold. */
const { isOffered } = UNLIMITED_WRISTBAND_SPECIAL;
const ifOffered = (text) => (isOffered ? text : "");
const entriesIfOffered = (...entries) => (isOffered ? entries : []);

/* FAQ_SECTIONS drives the topic rail, the headings and the anchors. Questions are grouped by
   what the reader is doing (planning a trip, checking a rule), not by who owns the answer. */

export const FAQ_SECTIONS = [
  {
    id: "visiting",
    label: "Visiting",
    heading: "Visiting",
  },
  {
    id: "racing",
    label: "Racing",
    heading: "Racing",
  },
  {
    id: "pricing",
    label: "Pricing",
    heading: "Pricing",
  },
  {
    id: "events",
    label: "Events",
    heading: "Parties and events",
  },
  {
    id: "rules",
    label: "Rules",
    heading: "Rules and policies",
  },
];

export const FAQS = [
  {
    section: "visiting",
    question: "What are your hours?",
    answer:
      "Friday through Sunday. Friday, 5:00 PM to 10:30 PM. Saturday and Sunday, 10:30 AM to 10:30 PM. Closed Monday through Thursday. Holiday hours vary, so check our Google page for the current schedule.",
  },
  {
    section: "visiting",
    question: "Are you open on Thursdays?",
    answer: "No. We are open Friday through Sunday.",
  },
  {
    section: "visiting",
    question: "Where are you located?",
    answer: "6750 TX-146, Baytown, TX 77523.",
  },
  {
    section: "visiting",
    question: "Do I need a reservation?",
    answer: `No. Walk-ins are welcome, and you can buy race tickets${ifOffered(" and wristbands")} at the Ticket House.`,
  },
  {
    section: "visiting",
    question: "How do I know the track is open to the public?",
    answer: `Check our social media or our Google listing before you drive out, or call ahead on ${CONTACT_INFO.phone}. A private event can take the track out of public hours.`,
  },
  {
    section: "visiting",
    question: "What payment methods do you take?",
    answer:
      "Cash, all major credit cards, and digital payments depending on availability. Card transactions carry a 4% service fee, so cash saves you 4%. Every price is before tax.",
  },
  {
    section: "visiting",
    question: "What should I wear?",
    answer:
      "We highly recommend closed-toe shoes. Avoid loose clothing. Long hair must be tied back, and we have hair ties if you need one. The track is outdoors, so expect dust and dirt.",
  },
  {
    section: "visiting",
    question: "Can we bring outside food or drinks?",
    answer: `Not during public hours. Policies vary for private events, so call ${CONTACT_INFO.phone} to ask about yours.`,
  },
  {
    section: "visiting",
    question: "Do you run karts in the rain?",
    answer:
      "In light rain we keep running. In heavy rain we pause karting for safety.",
  },
  {
    section: "visiting",
    question: "Are pets allowed?",
    answer: "Yes, as long as your pet stays leashed and you clean up after it.",
  },

  {
    section: "racing",
    question: "How long is each race?",
    answer: `Five minutes, and one race ticket gets you one race. If a kart breaks down or there is a caution, the timer stops, so every racer gets the full five minutes of track time.${ifOffered(" A wristband is unlimited racing for 2.5 hours from the moment it is issued.")}`,
  },
  {
    section: "racing",
    question: "Is there a minimum age to drive a kart?",
    showsHeights: true,
    answer:
      "No, but we suggest a minimum age of five for anyone riding alone. Karts go by height: 53 inches or taller for Adult Karts, 40 inches or taller for Kiddie Karts. On a Double-Seater the driver must be 53 inches or taller and the passenger 33 inches or taller. Pregnant women and people with medical conditions cannot race, whatever their age or height.",
  },
  {
    section: "racing",
    question: "Do you have double-seater karts?",
    answer:
      'We have one double-seater kart. The driver must be 53" or taller and the passenger 33" or taller. There is no separate double-seater ticket: exchange two race tickets at the front desk for one double-seater heat.',
  },
  {
    section: "racing",
    question: "Do kids and adults race together?",
    answer: "No. Kids race with kids and adults race with adults.",
  },
  {
    section: "racing",
    question: "Are helmets required?",
    answer:
      "No, but we always recommend one. We do not provide helmets, so bring your own if you want to wear one. We provide safety glasses for every rider.",
  },
  {
    section: "racing",
    question: "What safety gear do you provide?",
    answer:
      "Safety glasses, for every rider. We do not provide helmets, so bring your own if you want one. We highly recommend closed-toe shoes, and long hair must be tied back.",
  },
  {
    section: "racing",
    question: "Is racing safe for beginners?",
    answer:
      "Yes. Our team gives a full safety briefing before every ride, and the karts are geared at different speeds for different experience levels.",
  },
  {
    section: "racing",
    question: "What happens if a kart breaks down mid-race?",
    answer:
      "The timer stops, so you keep your full five minutes. We bring you safely into the pit and either put you in another kart straight away, if one is free, or into the next race to finish your time.",
  },

  {
    section: "pricing",
    question: "Is tax included in your prices?",
    answer: "No. Every price is before tax, which is added at checkout.",
  },
  ...entriesIfOffered(
    {
      section: "pricing",
      question: "Do you offer unlimited riding passes?",
      answer:
        "Yes, 2.5 hours of unlimited riding. The clock starts when the wristband is issued.",
    },
    {
      section: "pricing",
      question: "How much is an unlimited racing wristband?",
      answer:
        "$49.99 plus tax per person for 2.5 hours of unlimited racing, from the moment your wristband is issued. Any day we are open.",
    },
  ),
  {
    section: "pricing",
    question: "Do you offer family deals or bundle packages?",
    answer: `Yes. Race tickets cost less each in a bundle, from ${SINGLE_TICKET.perRace} for one down to ${LARGEST_BUNDLE.perRace} each for ${LARGEST_BUNDLE.tickets}. The ${PARTY.name} package is ${priceOf(PARTY.id)} plus tax: 20 racing wristbands, 2 hours of organized racing and 3 hours in the private party room, which fits up to 60 guests. ${SHARED_TRACK}`,
  },
  {
    section: "pricing",
    question: "Do you offer discounts for large groups?",
    answer: "Yes. Groups of 15 or more save 10% on race sales.",
  },
  {
    section: "pricing",
    question: "Do you offer gift vouchers?",
    answer: "Yes. You can buy gift vouchers at the track.",
  },

  {
    section: "events",
    question: "How do I book a private event or party?",
    answer: `Call ${CONTACT_INFO.phone}. That covers birthdays, family outings, corporate events and team-building.`,
  },
  {
    section: "events",
    question: "How big is the party room, and what is included?",
    answer: `The private party room fits up to 60 people and includes 20 wristbands for racing. You can buy extra wristbands on the day. ${SHARED_TRACK}`,
  },
  {
    section: "events",
    question: "Is a deposit required?",
    answer: "Yes. A 20% deposit of the total balance holds your date and time.",
  },
  {
    section: "events",
    question: "How early can we arrive to decorate?",
    answer: "Thirty minutes before your booking.",
  },
  {
    section: "events",
    question: "Do you offer catering?",
    answer: `Yes, onsite catering packages. Call ${CONTACT_INFO.phone} for menu options and pricing.`,
  },
  {
    section: "events",
    question: "What is your cancellation policy?",
    answer:
      "To get a deposit refund, give us seven business days' notice. You also need to reconfirm your event 24 hours ahead.",
  },
  {
    section: "events",
    question: "Do you offer off-site bounce house rentals?",
    answer: `Yes, including setup. Call ${CONTACT_INFO.phone} for units and pricing.`,
  },

  {
    section: "rules",
    question: "Do riders need to sign a waiver?",
    answer:
      "Yes, in person at the front desk before entering the track, so there is nothing to print or bring. Anyone under 18 needs a parent or legal guardian to sign for them.",
  },
  {
    section: "rules",
    question: "What safety rules do riders need to follow?",
    answer:
      "The rules are posted before the track entrance, and our team briefs every rider before they ride. Breaking them can mean temporary removal, suspension, or a permanent ban where other people are put at risk.",
  },
  {
    section: "rules",
    question: "Can pregnant women or people with medical conditions race?",
    answer:
      "No. It is your responsibility to tell our staff about any restriction or concern.",
  },
  {
    section: "rules",
    question: "Can race tickets be used on another day?",
    answer:
      "Yes, within seven days, as long as you speak to the front desk before you leave.",
  },
  ...entriesIfOffered({
    section: "rules",
    question: "Can unlimited wristbands be used another day?",
    answer:
      "No. Unlimited passes do not roll over, and the time keeps running if you leave the premises.",
  }),
  {
    section: "rules",
    question: "Do you refund weather interruptions?",
    answer: `No.${ifOffered(" Unlimited passes also cannot be moved to a different day.")}`,
  },
];
