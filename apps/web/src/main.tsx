import { lazy, StrictMode, Suspense, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUpRight, Github } from "lucide-react";
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import { Home } from "./pages/Home";
import { Museum } from "./pages/Museum";
import { Exhibit, NotFound } from "./pages/Exhibit";
import { Contribute, Packs, Spec, Toolkit } from "./pages/Resources";
import { repositoryUrl } from "./lib/catalog";
import "./styles.css";

const Builder = lazy(() => import("./pages/Builder"));
const Demo = lazy(() => import("./pages/Demo"));
const Compare = lazy(() => import("./pages/Compare"));
const Benchmark = lazy(() => import("./pages/Benchmark"));
const Chaos = lazy(() => import("./pages/Chaos"));
const Portal = lazy(() =>
  import("./pages/Portal").then(({ Portal }) => ({ default: Portal })),
);
const Registry = lazy(() =>
  import("./pages/Portal").then(({ Registry }) => ({ default: Registry })),
);
const Activity = lazy(() =>
  import("./pages/Portal").then(({ Activity }) => ({ default: Activity })),
);
const studio = (
  <Suspense fallback={<p role="status">Loading Studio…</p>}>
    <Builder />
  </Suspense>
);
const mark = import.meta.env.BASE_URL + "mark.svg";

function Brand() {
  return (
    <Link to="/" className="brand">
      <img src={mark} width={34} height={34} alt="" />
      <span>
        GlitchMuseum<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

function App() {
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(location.pathname);
  useEffect(() => {
    if (lastPath.current !== location.pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      lastPath.current = location.pathname;
    }
  }, [location.pathname]);

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-layout">
          <Brand />
          <nav aria-label="Main navigation">
            <NavLink to="/museum">Museum</NavLink>
            <NavLink
              to="/studio"
              end
              aria-current={
                location.pathname === "/builder" ? "page" : undefined
              }
            >
              Studio
            </NavLink>
            <NavLink to="/studio/compare">Diff</NavLink>
            <NavLink to="/lab">Lab</NavLink>
            <NavLink to="/packs">Packs</NavLink>
            <NavLink to="/docs">Docs</NavLink>
          </nav>
          {repositoryUrl ? (
            <a className="header-link" href={repositoryUrl}>
              <Github size={17} /> GitHub <ArrowUpRight size={13} />
            </a>
          ) : (
            <Link className="header-link" to="/toolkit">
              Toolkit <ArrowUpRight size={13} />
            </Link>
          )}
        </div>
      </header>
      <main id="main" tabIndex={-1} ref={main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/museum" element={<Museum />} />
          <Route path="/museum/:slug" element={<Exhibit />} />
          <Route path="/studio" element={studio} />
          <Route path="/builder" element={studio} />
          <Route
            path="/studio/compare"
            element={
              <Suspense fallback={<p role="status">Loading Agent Diff…</p>}>
                <Compare />
              </Suspense>
            }
          />
          <Route
            path="/lab"
            element={
              <Suspense fallback={<p role="status">Loading Lab…</p>}>
                <Demo />
              </Suspense>
            }
          />
          <Route
            path="/lab/chaos"
            element={
              <Suspense fallback={<p role="status">Loading scenarios…</p>}>
                <Chaos />
              </Suspense>
            }
          />
          <Route
            path="/lab/benchmark"
            element={
              <Suspense fallback={<p role="status">Loading benchmark…</p>}>
                <Benchmark />
              </Suspense>
            }
          />
          <Route path="/packs" element={<Packs />} />
          <Route
            path="/docs"
            element={
              <Suspense fallback={<p role="status">Loading documentation…</p>}>
                <Portal />
              </Suspense>
            }
          />
          <Route
            path="/registry"
            element={
              <Suspense fallback={<p role="status">Loading registry…</p>}>
                <Registry />
              </Suspense>
            }
          />
          <Route
            path="/activity"
            element={
              <Suspense fallback={<p role="status">Loading activity…</p>}>
                <Activity />
              </Suspense>
            }
          />
          <Route path="/spec" element={<Spec />} />
          <Route path="/toolkit" element={<Toolkit />} />
          <Route path="/contribute" element={<Contribute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="shell footer-layout">
          <div>
            <Brand />
            <p>Local tools for testing recorded agent evidence.</p>
          </div>
          <nav aria-label="Footer navigation">
            <Link to="/museum">Museum</Link>
            <Link to="/toolkit">Toolkit</Link>
            <Link to="/contribute">Contribute</Link>
            {import.meta.env.PROD && (
              <a href={import.meta.env.BASE_URL + "third-party-licenses.txt"}>
                Licenses
              </a>
            )}
            {repositoryUrl && (
              <a href={repositoryUrl}>
                GitHub <ArrowUpRight size={14} />
              </a>
            )}
          </nav>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
