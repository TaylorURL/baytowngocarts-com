import { Suspense, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import SplitRail from "@taylorurl/split-rail";
import ClickSpark from "../reactbits/ClickSpark.jsx";
import RouteFallback from "../shell/RouteFallback.jsx";
import EmailOffer from "../offers/EmailOffer.jsx";
import { useTrafficLogger } from "../../hooks/traffic/useTrafficLogger";
import { useEmailLink } from "../../hooks/emails/useEmailLink.js";
const MainLayout = () => {
  const location = useLocation();
  useTrafficLogger(location.pathname);
  useEmailLink();
  /* Only routes reached by a click fade in; the landing page is already painted.
     The landing path is fixed at first render, so a replayed hydration render gets the same answer. */
  const landed = useRef(location.pathname);
  const clicked = useRef(false);
  if (location.pathname !== landed.current) clicked.current = true;
  const entrance = clicked.current ? "animate-fade-in" : "";
  return (
    <ClickSpark sparkCount={10} sparkSize={11} sparkRadius={20} duration={500}>
      <div className="min-h-dvh flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-overlay focus:rounded-md focus:bg-race-600 focus:px-4 focus:py-3 focus:font-display focus:tracking-speedway focus:uppercase focus:text-chalk"
        >
          Skip to Content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-grow">
          <Suspense fallback={<RouteFallback />}>
            <div key={location.pathname} className={entrance}>
              <Outlet />
            </div>
          </Suspense>
        </main>
        {/* Deferred like the home page's lower sections: on software rendering the first frame is the whole
           Speed Index. It grows past its placeholder downward, so no layout shift. */}
        <div className="section-defer">
          <Footer>
            <SplitRail version={__BUILD_VERSION__} year={__BUILD_YEAR__} />
          </Footer>
        </div>
        <EmailOffer />
      </div>
    </ClickSpark>
  );
};
export default MainLayout;
