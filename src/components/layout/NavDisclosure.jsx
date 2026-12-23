import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";

/* The word stays a link; only the chevron opens the panel, on click, not hover, so keyboard and touch can use it.
   Closes on Escape, outside click, focus leaving, or a link being taken. */
const NavDisclosure = ({ item, isActive, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const holderRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      buttonRef.current?.focus();
      setIsOpen(false);
    };
    const onPointer = (e) => {
      if (holderRef.current && !holderRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);
  const closeToTop = () => {
    close();
    onNavigate?.();
  };

  return (
    <div
      ref={holderRef}
      className="relative flex items-center"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
    >
      <Link
        to={item.href}
        onClick={closeToTop}
        aria-current={isActive ? "page" : undefined}
        className="nav-link pl-3 pr-1 xl:pl-4"
      >
        {item.label}
      </Link>

      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls={panelId}
        aria-label={`${item.label} sections`}
        onClick={() => setIsOpen((open) => !open)}
        className="nav-link pl-1 pr-3"
      >
        <Icon
          name="chevron-down"
          className={`h-3.5 w-3.5 transition-transform duration-base ease-snap ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        id={panelId}
        data-nav-panel
        inert={isOpen ? undefined : ""}
        data-state={isOpen ? "open" : "closed"}
        className={`absolute left-0 top-full z-drawer w-80 pt-3 transition-[opacity,visibility] duration-base ease-snap ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="border border-white/15 bg-asphalt-900 py-2">
          {item.panel.links.map((link) => (
            <li key={link.label}>
              <Link
                to={link.href}
                state={link.state}
                onClick={close}
                className="block px-5 py-3 transition-colors duration-base hover:bg-asphalt-800"
              >
                <span className="block font-semibold text-chalk">
                  {link.label}
                </span>
                <span className="mt-0.5 block text-[0.9375rem] leading-snug text-asphalt-300">
                  {link.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default NavDisclosure;
