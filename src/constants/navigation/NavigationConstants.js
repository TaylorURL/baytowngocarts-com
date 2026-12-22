import { UNLIMITED_WRISTBAND_SPECIAL } from "../promos/SpecialConstants.js";

/* An item with a `panel` opens a disclosure listing its sections. A link's `state.section` is the id
   to bring into view when its address has no hash. */
export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Pricing",
    href: "/pricing",
    panel: {
      links: [
        {
          label: "Individual Racing",
          href: "/pricing?tab=individual",
          state: { section: "pricing-tab-individual" },
          description: "One race or a bundle of up to 50.",
        },
        {
          label: "Party Packages",
          href: "/pricing?tab=parties",
          state: { section: "pricing-tab-parties" },
          description: "Private room, 20 wristbands, staff-run races.",
        },
        {
          label: "Bounce House",
          href: "/pricing?tab=bounce",
          state: { section: "pricing-tab-bounce" },
          description: "Weekday and weekend bounce rates.",
        },
        ...(UNLIMITED_WRISTBAND_SPECIAL.isOffered
          ? [
              {
                label: "Unlimited Wristband",
                href: "/pricing",
                description: UNLIMITED_WRISTBAND_SPECIAL.title,
              },
            ]
          : []),
      ],
    },
  },
  {
    label: "Events",
    href: "/events",
    panel: {
      links: [
        {
          label: "Birthday Parties",
          href: "/events#parties",
          description: "Room for 60, twenty wristbands included.",
        },
        {
          label: "Corporate Outings",
          href: "/events#groups",
          description: "Private heats, bracket or open format.",
        },
      ],
    },
  },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];
