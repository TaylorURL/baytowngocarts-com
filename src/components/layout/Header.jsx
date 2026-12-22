import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { useAdmin } from "../../hooks/auth/useAdmin";
import { useCart } from "../../hooks/carts/useCart";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { NAV_ITEMS } from "../../constants/navigation/NavigationConstants.js";
import Button from "../ui/Button.jsx";
import Icon from "../ui/Icon.jsx";
import AccountLinks from "./AccountLinks.jsx";
import NavDisclosure from "./NavDisclosure.jsx";
import Wordmark from "./Wordmark.jsx";

const CartLink = ({ count }) => (
  <Link
    to="/cart"
    aria-label={`Cart${count > 0 ? ` (${count} items)` : ""}`}
    className="relative flex h-11 w-11 items-center justify-center text-chalk transition-colors duration-base hover:text-asphalt-300"
  >
    <Icon name="shopping-cart" className="h-6 w-6" />
    {count > 0 && (
      <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-race-600 px-1 text-xs font-semibold text-chalk">
        {count}
      </span>
    )}
  </Link>
);

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const userButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { isStaff } = useAdmin();
  /* Counted from the subscribed items: the store's own getter reads the saved cart mid-hydration,
     which no longer matches the served header and makes React redraw the page. */
  const cartItems = useCart((cart) => cart.items);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setIsUserMenuOpen(false);
    };
    if (isUserMenuOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isUserMenuOpen]);

  useEffect(() => {
    setIsUserMenuOpen(false);
    setIsMenuOpen(false);
  }, [location.pathname]);

  /* Escape closes whichever menu is open and hands focus back to its button. */
  useEffect(() => {
    if (!isMenuOpen && !isUserMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      (isMenuOpen ? menuButtonRef : userButtonRef).current?.focus();
      setIsMenuOpen(false);
      setIsUserMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMenuOpen, isUserMenuOpen]);

  /* Tabbing out of the header closes the drawer, so focus never lands on the page it covers. */
  const handleBlur = (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
      setIsMenuOpen(false);
      setIsUserMenuOpen(false);
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const closeMenu = () => setIsMenuOpen(false);
  const handleSignOut = async () => {
    await signOut();
    setIsUserMenuOpen(false);
    setIsMenuOpen(false);
  };
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header
      data-theme="dark"
      className="fixed inset-x-0 top-0 z-header"
      onBlur={handleBlur}
    >
      <div className="page-wrap flex h-[var(--header-height)] items-center justify-between gap-4">
        <Wordmark to="/" onNavigate={scrollToTop} />

        <nav aria-label="Primary" className="hidden items-center lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.href;
            if (item.panel) {
              return (
                <NavDisclosure
                  key={item.label}
                  item={item}
                  isActive={isActive}
                  onNavigate={scrollToTop}
                />
              );
            }
            return (
              <Link
                key={item.label}
                to={item.href}
                onClick={scrollToTop}
                aria-current={isActive ? "page" : undefined}
                className="nav-link px-2.5 xl:px-4"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1 lg:flex xl:gap-3">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                ref={userButtonRef}
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="Your account"
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                aria-controls="account-panel"
                className="nav-link gap-2 px-3"
              >
                <Icon name="user" className="h-5 w-5" />
                <Icon
                  name="chevron-down"
                  className={`h-3.5 w-3.5 transition-transform duration-base ease-snap ${isUserMenuOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isUserMenuOpen && (
                <div
                  id="account-panel"
                  data-nav-dropdown
                  className="absolute right-0 z-drawer mt-3 w-64 border border-white/15 bg-asphalt-900 py-2"
                >
                  <p className="truncate px-5 py-2 text-[0.9375rem] text-asphalt-300">
                    {user.email}
                  </p>
                  <AccountLinks
                    isStaff={isStaff}
                    onNavigate={() => setIsUserMenuOpen(false)}
                    onSignOut={handleSignOut}
                  />
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-link px-3">
              Sign in
            </Link>
          )}
          <CartLink count={cartCount} />
          <Button to="/pricing" size="sm">
            Buy tickets
          </Button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <CartLink count={cartCount} />
          <button
            ref={menuButtonRef}
            type="button"
            className="-mr-2.5 flex h-11 w-11 items-center justify-center text-chalk"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
            aria-haspopup="true"
            aria-controls="mobile-menu"
          >
            <Icon name={isMenuOpen ? "close" : "menu"} className="h-7 w-7" />
          </button>
        </div>
      </div>

      {/* Hidden, not just off screen, while closed, so the keyboard never lands inside it. */}
      <div
        id="mobile-menu"
        inert={isMenuOpen ? undefined : ""}
        className={`fixed inset-x-0 bottom-0 top-[var(--header-height)] z-drawer flex flex-col overflow-y-auto overscroll-contain bg-asphalt-950 pb-[env(safe-area-inset-bottom,0px)] transition-[opacity,visibility] duration-base ease-snap lg:hidden ${
          isMenuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Menu" className="page-wrap w-full py-4">
          {NAV_ITEMS.map((item) => (
            <div key={item.label} className="border-b border-white/15">
              <Link
                to={item.href}
                aria-current={
                  location.pathname === item.href ? "page" : undefined
                }
                className="flex min-h-14 items-center font-display text-3xl text-chalk aria-[current=page]:text-race-400"
                onClick={() => {
                  closeMenu();
                  scrollToTop();
                }}
              >
                {item.label}
              </Link>
              {item.panel && (
                <ul className="-mt-1 grid grid-cols-2 gap-x-4 pb-2">
                  {item.panel.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.href}
                        state={link.state}
                        onClick={closeMenu}
                        className="flex min-h-11 items-center leading-tight text-asphalt-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
        <div className="page-wrap mt-auto w-full pb-6">
          {user ? (
            <div className="-mx-5">
              <p className="truncate px-5 py-2 text-[0.9375rem] text-asphalt-300">
                {user.email}
              </p>
              <AccountLinks
                isStaff={isStaff}
                onNavigate={closeMenu}
                onSignOut={handleSignOut}
              />
            </div>
          ) : (
            <div className="flex gap-3">
              <Button
                to="/login"
                variant="outlineLight"
                onClick={closeMenu}
                className="flex-1"
              >
                Sign in
              </Button>
              <Button
                to="/signup"
                variant="outlineLight"
                onClick={closeMenu}
                className="flex-1"
              >
                Sign up
              </Button>
            </div>
          )}
          <div className="mt-3 flex gap-3">
            <Button
              href={CONTACT_INFO.phoneTel}
              variant="outlineLight"
              className="flex-1"
            >
              Call
            </Button>
            <Button to="/pricing" onClick={closeMenu} className="flex-1">
              Buy tickets
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
