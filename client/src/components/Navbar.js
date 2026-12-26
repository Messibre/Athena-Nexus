import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Menu, Moon, Sun, X } from "lucide-react";
import { logoutSession } from "../redux/thunks/authThunks";
import { toggleTheme } from "../redux/slices/themeSlice";
import {
  selectAuthLoading,
  selectIsAdmin,
  selectIsAuthenticated,
  selectUser,
} from "../redux/selectors/authSelectors";
import { selectTheme } from "../redux/selectors/themeSelectors";
import { Button } from "./ui";

const publicLinks = [
  { to: "/challenges", label: "Challenges" },
  { to: "/milestones", label: "Milestones" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
];

const teamLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/submit", label: "Submit project" },
  { to: "/settings", label: "Settings" },
];

const teamPages = ["/dashboard", "/submit", "/settings", "/admin"];

const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded text-strong transition-colors hover:bg-raised";

const barLink = ({ isActive }) =>
  `inline-flex min-h-touch items-center px-2 text-base transition-colors hover:text-strong ${
    isActive
      ? "text-strong underline decoration-accent decoration-2 underline-offset-8"
      : "text-ink"
  }`;

const menuLink = ({ isActive }) =>
  `flex min-h-[3.25rem] items-center border-b border-line text-xl ${
    isActive
      ? "text-strong underline decoration-accent decoration-2 underline-offset-8"
      : "text-ink"
  }`;

const Navbar = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const checkingAccount = useSelector(selectAuthLoading);
  const theme = useSelector(selectTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  const isHome = pathname === "/";
  const name = user?.displayName || user?.username;
  const showGuest =
    !isAuthenticated && !(checkingAccount && teamPages.includes(pathname));
  const memberLinks = isAdmin
    ? [...teamLinks, { to: "/admin", label: "Admin" }]
    : teamLinks;

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    document.body.style.overflow = "hidden";
    const menuButton = menuButtonRef.current;
    menuRef.current?.querySelector("a")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
      if (event.key !== "Tab") return;
      const items = [
        menuButton,
        ...menuRef.current.querySelectorAll("a, button"),
      ];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === menuButton) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        menuButton.focus();
      }
    };
    const wide = window.matchMedia?.("(min-width: 1024px)");
    const onWide = () => setMenuOpen(false);

    document.addEventListener("keydown", onKeyDown);
    wide?.addEventListener?.("change", onWide);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      wide?.removeEventListener?.("change", onWide);
      menuButton?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await dispatch(logoutSession());
    } finally {
      navigate("/login");
    }
  };

  const handleBack = () => {
    // A page with its own inner steps handles "back" itself and cancels the event.
    const mobileBackEvent = new Event("app:mobile-back", { cancelable: true });
    if (!window.dispatchEvent(mobileBackEvent)) return;

    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  return (
    <header
      className={`${isHome ? "night" : "border-b border-line"} ${isHome && !menuOpen ? "relative" : "sticky top-0"} z-50 bg-page text-ink`}
    >
      <div className="shell flex min-h-[4.25rem] items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          {!isHome && (
            <button
              type="button"
              onClick={handleBack}
              className={`${iconButton} -ml-3 md:hidden`}
              aria-label="Go back"
            >
              <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
          <Link
            to="/"
            className="inline-flex min-h-touch items-center whitespace-nowrap text-lg font-normal text-strong"
          >
            Athena Nexus
          </Link>
        </div>

        <nav
          aria-label="Main"
          className="ml-auto hidden items-center lg:gap-1 xl:gap-3 lg:flex"
        >
          {publicLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className={barLink}>
              {label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/dashboard" className={barLink}>
              Dashboard
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={barLink}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex shrink-0 items-center sm:gap-1 lg:ml-4">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className={iconButton}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
          >
            {theme === "light" ? (
              <Moon size={20} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Sun size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          {showGuest && (
            <Button
              to="/login"
              variant="quiet"
              className="whitespace-nowrap px-2"
            >
              Log in
            </Button>
          )}
          {isAuthenticated && (
            <>
              <Link
                to="/settings"
                title={name}
                className="hidden min-h-touch max-w-[8rem] xl:max-w-[11rem] items-center px-2 text-ink transition-colors hover:text-strong lg:inline-flex"
              >
                <span className="truncate">{name}</span>
                <span className="sr-only">, settings</span>
              </Link>
              <Button
                variant="quiet"
                onClick={handleLogout}
                className="hidden lg:inline-flex"
              >
                Log out
              </Button>
            </>
          )}

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${iconButton} -mr-3 lg:hidden`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            {menuOpen ? (
              <X size={22} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="site-menu"
          ref={menuRef}
          className="absolute inset-x-0 top-full h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-line bg-page lg:hidden"
        >
          <nav aria-label="Menu" className="shell pb-10 pt-2">
            {isAuthenticated && (
              <p className="break-words pb-1 pt-4 text-muted">{name}</p>
            )}
            {(isAuthenticated ? memberLinks : []).map(({ to, label }) => (
              <NavLink key={to} to={to} className={menuLink}>
                {label}
              </NavLink>
            ))}
            {publicLinks.map(({ to, label }) => (
              <NavLink key={to} to={to} className={menuLink}>
                {label}
              </NavLink>
            ))}
            <div className="mt-8 flex flex-col gap-3">
              {isAuthenticated ? (
                <Button variant="secondary" onClick={handleLogout}>
                  Log out
                </Button>
              ) : (
                <>
                  <Button to="/signup">Register your team</Button>
                  <Button to="/login" variant="secondary">
                    Log in
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
