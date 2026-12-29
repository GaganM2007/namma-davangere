import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Languages, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';

export default function Navbar({
  t,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  savedCount,
  onOpenSaved,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isAbout = location.pathname === '/about';
  const isHome = location.pathname === '/';

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMobile}>
          <div className="brand-logo" aria-hidden="true">
            ND
          </div>
          <div>
            <div className="brand-title">{t.brandTitle}</div>
            <div className="brand-subtitle">{t.brandSubtitle}</div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <Link to="/" className={`nav-link ${isHome ? 'active' : ''}`}>
            {t.navHome}
          </Link>
          {isHome && (
            <a href="#latest-updates" className="nav-link">
              {t.navUpdates}
            </a>
          )}
          <Link to="/about" className={`nav-link ${isAbout ? 'active' : ''}`}>
            {t.navAbout}
          </Link>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleLang}
            title="Switch English / Kannada"
          >
            <Languages size={16} />
            <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'EN'}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {!isAdmin && (
            <button type="button" className="icon-btn" onClick={onOpenSaved}>
              <Heart size={16} />
              <span className="nav-saved-label">{t.navSaved}</span>
              {savedCount > 0 && <span className="badge-count">{savedCount}</span>}
            </button>
          )}

          <Link to={isAdmin ? '/' : '/admin'} className="admin-pill" onClick={closeMobile}>
            <ShieldCheck size={16} />
            <span>{isAdmin ? t.navHome : t.navAdmin}</span>
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`mobile-nav-panel ${mobileOpen ? 'open' : ''}`}>
        <Link to="/" className={`nav-link ${isHome ? 'active' : ''}`} onClick={closeMobile}>
          {t.navHome}
        </Link>
        <Link
          to="/about"
          className={`nav-link ${isAbout ? 'active' : ''}`}
          onClick={closeMobile}
        >
          {t.navAbout}
        </Link>
        <Link to="/admin" className={`nav-link ${isAdmin ? 'active' : ''}`} onClick={closeMobile}>
          {t.navAdmin}
        </Link>
      </div>
    </header>
  );
}
