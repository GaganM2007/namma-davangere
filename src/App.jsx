import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { TRANSLATIONS } from './lib/translations';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('nd_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('nd_theme') || 'light');
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nd_saved_events') || '[]');
    } catch {
      return [];
    }
  });
  const [isSavedOpen, setIsSavedOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nd_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('nd_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('nd_saved_events', JSON.stringify(savedIds));
  }, [savedIds]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <BrowserRouter>
      <Navbar
        t={t}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'kn' : 'en'))}
        theme={theme}
        onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
        savedCount={savedIds.length}
        onOpenSaved={() => setIsSavedOpen(true)}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              t={t}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              isSavedOpen={isSavedOpen}
              onCloseSaved={() => setIsSavedOpen(false)}
            />
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}
