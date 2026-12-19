import { Link, useLocation } from 'react-router-dom';
import { Heart, Languages, Moon, ShieldCheck, Sun } from 'lucide-react';

export default function Navbar({
  t,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  savedCount,
  onOpenSaved,
}) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-logo" aria-hidden="true">
            ND
          </div>
          <div>
            <div className="brand-title">{t.brandTitle}</div>
            <div className="brand-subtitle">{t.brandSubtitle}</div>
          </div>
        </Link>

        {!isAdmin && (
          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#discover" className="nav-link active">
              {t.navHome}
            </a>
            <a href="#latest-updates" className="nav-link">
              {t.navUpdates}
            </a>
          </nav>
        )}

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
              <span>{t.navSaved}</span>
              {savedCount > 0 && <span className="badge-count">{savedCount}</span>}
            </button>
          )}

          <Link to={isAdmin ? '/' : '/admin'} className="admin-pill">
            <ShieldCheck size={16} />
            <span>{isAdmin ? t.navHome : t.navAdmin}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
