import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";

const LINKS = [
  { to: "/dashboard", label: "My purchases", icon: "shopping-bag" },
  { to: "/staff", label: "Staff panel", icon: "shield", staffOnly: true },
  { to: "/traffic", label: "Site traffic", icon: "bar-chart", staffOnly: true },
];

const ROW =
  "flex min-h-12 w-full items-center gap-3 px-5 text-base font-semibold text-chalk transition-colors duration-base hover:bg-asphalt-800";

/* The signed-in links, shared by the desktop account panel and the phone drawer. */
const AccountLinks = ({ isStaff, onNavigate, onSignOut }) => (
  <>
    {LINKS.filter(({ staffOnly }) => isStaff || !staffOnly).map(
      ({ to, label, icon }) => (
        <Link key={to} to={to} onClick={onNavigate} className={ROW}>
          <Icon name={icon} className="h-5 w-5 text-asphalt-300" />
          {label}
        </Link>
      ),
    )}
    <button type="button" onClick={onSignOut} className={ROW}>
      <Icon name="log-out" className="h-5 w-5 text-asphalt-300" />
      Sign out
    </button>
  </>
);

export default AccountLinks;
