import { useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "../../hooks/toasts/useToast.js";
import { BOUNCE_PRICING } from "../../constants/attractions/BounceConstants.js";
import {
  STRIPE_PRODUCTS,
  STRIPE_PARTY_PACKAGES,
} from "../../constants/checkout/StripeConstants.js";
import { parsePriceString } from "../../utils/pricing/PricingUtility.js";
import { useCart } from "../../hooks/carts/useCart";
import useHydrated from "../../hooks/rendering/useHydrated.js";
import PageHero from "../../components/layout/PageHero.jsx";
import BouncePanel from "../../components/pricing/BouncePanel.jsx";
import PartyPanel from "../../components/pricing/PartyPanel.jsx";
import QuantityStepper from "../../components/pricing/QuantityStepper.jsx";
import SelectionBar from "../../components/pricing/SelectionBar.jsx";
import TabButton from "../../components/pricing/TabButton.jsx";
import TicketsPanel from "../../components/pricing/TicketsPanel.jsx";
import Wing from "../../components/ui/Wing.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import {
  SHARE_IMAGE,
  SITE_URL,
  productSchema,
} from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Go-Kart Prices & Party Packages | Speedway 146 Baytown",
  description:
    "Race ticket prices, group rates and party packages at Speedway 146 in Baytown. Buy online or pay at the gate.",
  canonical: "/pricing",
  robots: "index, follow",
  crumbs: [{ name: "Pricing", path: "/pricing" }],
  openGraph: {
    "og:title": "Go-Kart Prices & Party Packages | Speedway 146 Baytown",
    "og:description":
      "Race ticket prices, group rates and party packages at Speedway 146 in Baytown. Buy online or pay at the gate.",
    "og:url": SITE_URL + "/pricing",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const BIGGEST_BUNDLE = STRIPE_PRODUCTS.at(-1);
const [PARTY] = STRIPE_PARTY_PACKAGES;
const SHORT_BOUNCE = BOUNCE_PRICING[1];

const TAX_LINE = "Before 8.25% Texas sales tax.";
const DISCOUNT_LINE = "15 or more items in one order: 10% off.";

/* Each tab's panel and the one price painted on its wing. */
const TABS = [
  {
    key: "individual",
    label: "Race tickets",
    description: `${TAX_LINE} ${DISCOUNT_LINE}`,
    Panel: TicketsPanel,
    wing: {
      tone: "red",
      figure: BIGGEST_BUNDLE.perRace,
      title: "A race",
      note: `With ${BIGGEST_BUNDLE.tickets} tickets`,
    },
  },
  {
    key: "parties",
    label: "Parties",
    description: `${TAX_LINE} ${DISCOUNT_LINE}`,
    Panel: PartyPanel,
    wing: {
      tone: "white",
      figure: PARTY.price.replace(".00", ""),
      title: "Race party",
      note: "All-access package",
    },
  },
  {
    key: "bounce",
    label: "Bounce house",
    description: TAX_LINE,
    Panel: BouncePanel,
    wing: {
      tone: "blue",
      figure: SHORT_BOUNCE.price,
      title: "30 minutes",
      note: SHORT_BOUNCE.description,
    },
  },
];

/* The tab the build renders for /pricing, whatever the query string asks for. */
const [DEFAULT_TAB] = TABS;

const PANEL_ID = "pricing-panel";

/* The bar leaves with its buttons, so focus goes to the header's cart link: always on screen, and it reads out the count. */
const focusCartLink = () => {
  const links = [...document.querySelectorAll('header a[href="/cart"]')];
  const shown = links.find((link) => link.getClientRects().length > 0);
  (shown ?? document.getElementById("main"))?.focus({ preventScroll: true });
};

// Product nodes, so a search result can show prices.
const PRICING_SCHEMA = [...STRIPE_PRODUCTS, ...STRIPE_PARTY_PACKAGES].map(
  (product) =>
    productSchema({
      name: product.name,
      description: product.description,
      price: product.price,
      url: "/pricing",
    }),
);

const PricingView = () => {
  const navigate = useNavigate();
  const { addItems } = useCart();
  const [quantities, setQuantities] = useState({});
  /* The line whose count was last typed, not stepped. */
  const [typedName, setTypedName] = useState(null);
  /* Goes up when a selection moves to the cart: the toast says so, and the emptied bar says nothing. */
  const [selectionRound, setSelectionRound] = useState(0);
  const { notify } = useToast();
  /* The tab is in the URL so links can land on it. The served page is on the default tab,
     so the requested tab applies only after hydration. */
  const [searchParams, setSearchParams] = useSearchParams();
  const hydrated = useHydrated();
  const requested = searchParams.get("tab");
  const activeTab =
    (hydrated && TABS.find(({ key }) => key === requested)) || DEFAULT_TAB;
  const setActiveTab = (tab) =>
    setSearchParams(tab === DEFAULT_TAB ? {} : { tab: tab.key }, {
      replace: true,
    });

  const getQuantity = (productId) => quantities[productId] || 0;

  const updateQuantity = (productId, delta) => {
    setTypedName(null);
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) + delta),
    }));
  };

  const setQuantityDirect = (product, value) => {
    setTypedName(product.name);
    setQuantities((prev) => ({
      ...prev,
      [product.id]: Math.max(0, parseInt(value) || 0),
    }));
  };

  const totalItems = Object.values(quantities).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  const allProducts = [...STRIPE_PRODUCTS, ...STRIPE_PARTY_PACKAGES];

  const totalPrice = allProducts.reduce(
    (sum, product) =>
      sum + getQuantity(product.id) * parsePriceString(product.price),
    0,
  );

  const addSelectedToCart = () => {
    addItems(
      allProducts.map((product) => ({
        product,
        quantity: getQuantity(product.id),
      })),
    );
  };

  /* Yield so the click paints its answer before the cart is rebuilt. */
  const paintFirst = () =>
    typeof scheduler !== "undefined" && scheduler.yield
      ? scheduler.yield()
      : new Promise((resolve) => setTimeout(resolve, 0));

  const handleAddAllToCart = async () => {
    notify("Added to cart");
    await paintFirst();
    /* Drawn before focus moves, so the link is read out with its new count. */
    flushSync(() => {
      addSelectedToCart();
      setQuantities({});
      setSelectionRound((round) => round + 1);
    });
    focusCartLink();
  };

  const handleGoToCart = async () => {
    await paintFirst();
    addSelectedToCart();
    navigate("/cart");
  };

  const renderStepper = (product) => (
    <QuantityStepper
      quantity={getQuantity(product.id)}
      productName={product.name}
      onDecrement={() => updateQuantity(product.id, -1)}
      onIncrement={() => updateQuantity(product.id, 1)}
      onChange={(e) => setQuantityDirect(product, e.target.value)}
    />
  );

  const { Panel, wing, description } = activeTab;

  return (
    <>
      <RouteMeta metadata={metadata} schema={PRICING_SCHEMA} />
      <PageHero
        compact
        heading="Prices"
        crumbs={metadata.crumbs}
        description={description}
        aside={
          <div className="pt-6 lg:pt-0">
            <Wing size="lg" className="lg:[--wing-size:1.25rem]" {...wing} />
          </div>
        }
      />

      <div data-theme="dark">
        <div className="page-wrap">
          <div
            role="tablist"
            aria-label="Pricing Categories"
            className="flex border-b border-[var(--border-default)]"
          >
            {TABS.map((tab) => (
              <TabButton
                key={tab.key}
                id={`pricing-tab-${tab.key}`}
                label={tab.label}
                panelId={PANEL_ID}
                isActive={tab === activeTab}
                onSelect={() => setActiveTab(tab)}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        role="tabpanel"
        id={PANEL_ID}
        aria-labelledby={`pricing-tab-${activeTab.key}`}
      >
        <Panel renderStepper={renderStepper} />
      </div>

      <SelectionBar
        lines={allProducts.map(({ id, name }) => ({
          name,
          quantity: getQuantity(id),
        }))}
        typedName={typedName}
        round={selectionRound}
        totalItems={totalItems}
        totalPrice={totalPrice}
        onAdd={handleAddAllToCart}
        onCheckout={handleGoToCart}
      />
    </>
  );
};

export default PricingView;
