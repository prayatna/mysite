import { Link, useLocation } from "wouter";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useState, useEffect } from "react";
import { scrollToId } from "@/lib/scroll";

export default function Navigation() {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const goToSection = (sectionId: string) => {
    setIsMenuOpen(false);
    if (location === "/") {
      scrollToId(sectionId);
      return;
    }
    window.location.assign(`/#${sectionId}`);
  };

  useEffect(() => {
    if (location === "/" && window.location.hash) {
      const sectionId = window.location.hash.slice(1);
      setTimeout(() => scrollToId(sectionId), 100);
    }
  }, [location]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (
      path === "/blog" &&
      (location === "/blog" || location.startsWith("/blog/"))
    )
      return true;
    return false;
  };

  const themeLabel =
    theme === "light" ? "Switch to dark theme" : "Switch to light theme";

  return (
    <header className="site-header">
      <div className="bar wrap">
        <Link
          href="/"
          className="logo"
          data-testid="logo-link"
          onClick={() => setIsMenuOpen(false)}
        >
          Prayatna Bhattarai
        </Link>

        <nav className="site-nav" aria-label="Main">
          <Link
            href="/"
            className="nav-link"
            aria-current={isActive("/") ? "page" : undefined}
            data-testid="nav-home"
            onClick={() => setIsMenuOpen(false)}
          >
            Home
          </Link>
          <button
            type="button"
            className="nav-link"
            onClick={() => goToSection("about")}
            data-testid="nav-about"
          >
            About
          </button>
          <Link
            href="/blog"
            className="nav-link"
            aria-current={isActive("/blog") ? "page" : undefined}
            data-testid="nav-blog"
            onClick={() => setIsMenuOpen(false)}
          >
            Blog
          </Link>
          <button
            type="button"
            className="nav-link"
            onClick={() => goToSection("contact")}
            data-testid="nav-contact"
          >
            Contact
          </button>
        </nav>

        <div className="actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label={themeLabel}
            data-testid="theme-toggle"
          >
            {theme === "light" ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            data-testid="mobile-menu-button"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className="mobile-nav"
        aria-label="Mobile"
        hidden={!isMenuOpen}
      >
        <div className="wrap">
          <Link
            href="/"
            className="nav-link"
            aria-current={isActive("/") ? "page" : undefined}
            data-testid="mobile-nav-home"
            onClick={() => setIsMenuOpen(false)}
          >
            Home
          </Link>
          <button
            type="button"
            className="nav-link"
            onClick={() => goToSection("about")}
            data-testid="mobile-nav-about"
          >
            About
          </button>
          <Link
            href="/blog"
            className="nav-link"
            aria-current={isActive("/blog") ? "page" : undefined}
            data-testid="mobile-nav-blog"
            onClick={() => setIsMenuOpen(false)}
          >
            Blog
          </Link>
          <button
            type="button"
            className="nav-link"
            onClick={() => goToSection("contact")}
            data-testid="mobile-nav-contact"
          >
            Contact
          </button>
        </div>
      </nav>
    </header>
  );
}
