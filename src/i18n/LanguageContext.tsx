/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'de';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const STORAGE_KEY = 'lemon_lang';

const PAGE_META: Record<
  Language,
  {
    title: string;
    description: string;
    ogDescription: string;
    ogLocale: string;
  }
> = {
  en: {
    title: 'Lemon Marketing — Digital growth made simple.',
    description:
      'We build websites and help businesses get found on Google and AI-powered search. Website Development & Management, SEO, GEO & Google Business Profile.',
    ogDescription:
      'Boutique digital growth agency focused on professional websites and search visibility (SEO, GEO & Google Business Profile).',
    ogLocale: 'en_US',
  },
  de: {
    title: 'Lemon Marketing – Digitales Wachstum. Menschlich und nah.',
    description:
      'Wir gestalten, entwickeln und betreuen Websites. Mit SEO, GEO und einem gepflegten Google-Unternehmensprofil helfen wir Ihnen, online gefunden zu werden.',
    ogDescription:
      'Lemon Marketing aus Berlin entwickelt und betreut Websites und macht Unternehmen bei Google, auf Google Maps und in der KI-Suche sichtbar.',
    ogLocale: 'de_DE',
  },
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
});

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'de' || saved === 'en') return saved;
  } catch {
    // Ignore storage access failures
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  const setLang = (next: Language) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write failures
      }
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'de' : 'en');
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const meta = PAGE_META[lang];
      document.documentElement.lang = lang;
      document.title = meta.title;
      const setMeta = (selector: string, content: string) => {
        const el = document.querySelector<HTMLMetaElement>(selector);
        if (el) el.setAttribute('content', content);
      };
      setMeta('meta[name="description"]', meta.description);
      setMeta('meta[property="og:title"]', meta.title);
      setMeta('meta[property="og:description"]', meta.ogDescription);
      setMeta('meta[property="og:locale"]', meta.ogLocale);
      setMeta('meta[name="twitter:title"]', meta.title);
      setMeta('meta[name="twitter:description"]', meta.ogDescription);
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
