import React, { Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  matchPath,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Analytics } from "@vercel/analytics/react";
import AdminRoute from "./components/AdminRoute";
import AppNotices from "./components/AppNotices";
import ErrorBoundary from "./components/ErrorBoundary";
import FeedbackDialog from "./components/FeedbackDialog";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import SeoManager from "./components/SeoManager";
import { Loading } from "./components/ui";
import { selectUser } from "./redux/selectors/authSelectors";
import { selectTheme } from "./redux/selectors/themeSelectors";
import { fetchMe } from "./redux/thunks/authThunks";
import { routes } from "./routes";
import { writeItem } from "./utils/storage";

const LAST_ROUTE_KEY = "lastRoute.v1";
// Login returns people to the last page they used. These are not worth returning to.
const NOT_REMEMBERED = [
  "/",
  "/about",
  "/login",
  "/signup",
  "/privacy",
  "/terms",
];
const isWorthReturning = (pathname) =>
  !NOT_REMEMBERED.includes(pathname) &&
  routes.some(({ path }) => path !== "*" && matchPath(path, pathname));

const guards = { team: PrivateRoute, admin: AdminRoute };

// Query strings can hold ids and tokens, so analytics only sees the plain address.
const withoutQuery = (event) => ({
  ...event,
  url: event.url.split(/[?#]/)[0],
});

export function AppContent() {
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const user = useSelector(selectUser);
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#232826" : "#fcfdfb");
    writeItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!user) dispatch(fetchMe());
  }, [user, dispatch]);

  useEffect(() => {
    // "//host" would send people to another site after they log in.
    if (isWorthReturning(pathname) && !pathname.startsWith("//")) {
      writeItem(LAST_ROUTE_KEY, `${pathname}${search || ""}`);
    }
  }, [pathname, search]);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SeoManager />
      <Navbar />
      <main id="main-content" ref={mainRef} tabIndex={-1} className="min-h-[calc(100svh-4.25rem)] flex-1">
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<Loading className="min-h-[70vh]" />}>
            <Routes>
              {routes.map(({ path, Page, access }) => {
                const Guard = guards[access];
                return (
                  <Route
                    key={path}
                    path={path}
                    element={
                      Guard ? (
                        <Guard>
                          <Page />
                        </Guard>
                      ) : (
                        <Page />
                      )
                    }
                  />
                );
              })}
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {pathname !== "/admin" && <Footer />}
      <AppNotices />
      <FeedbackDialog />
      <Analytics beforeSend={withoutQuery} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
