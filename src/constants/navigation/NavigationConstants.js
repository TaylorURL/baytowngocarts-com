/* An item with a `panel` opens a disclosure listing its sections. */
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
          description: "One race or a bundle of up to 50.",
        },
        {
          label: "Party Packages",
          href: "/pricing?tab=parties",
          description: "Private room, 20 wristbands, staff-run races.",
        },
        {
          label: "Bounce House",
          href: "/pricing?tab=bounce",
          description: "Weekday and weekend bounce rates.",
        },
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
          href: "/events",
          description: "Room for 60, twenty wristbands included.",
        },
        {
          label: "Corporate Outings",
          href: "/contact",
          description: "Private heats, bracket or open format.",
        },
      ],
    },
  },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];
