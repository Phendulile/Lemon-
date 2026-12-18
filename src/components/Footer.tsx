/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { AGENCY_CONTACT } from '../config/contact.ts';
import type { ServiceId } from './ServicesSection.tsx';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';

interface FooterProps {
  onOpenLegal: (type: 'impressum' | 'privacy') => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectServiceCategory: (serviceId: ServiceId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenLegal,
  onNavigateSection,
  onSelectServiceCategory,
}) => {
  const { lang } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/5 bg-[#080808] pt-16 pb-12 px-6 sm:px-12 lg:px-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/5">
          {/* Brand & Short Description */}
          <div className="lg:col-span-4 space-y-4">
            <button
              onClick={scrollToTop}
              className="text-left cursor-pointer"
              title={lang === 'de' ? 'Nach oben' : 'Back to top'}
            >
              <LemonLogo size="sm" />
              <span className="sr-only">
                {lang === 'de' ? ' – Nach oben' : ' — Back to top'}
              </span>
            </button>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xs leading-relaxed">
              {lang === 'de'
                ? 'Wir entwickeln Websites und helfen Unternehmen, online gefunden zu werden. Persönlich und direkt aus Berlin.'
                : 'Websites & search visibility. Digital growth made simple.'}
            </p>
          </div>

          {/* Main Navigation Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={scrollToTop}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  {lang === 'de' ? 'Start' : 'Home'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  {lang === 'de' ? 'Leistungen' : 'Services'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('work')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  {lang === 'de' ? 'Projekte' : 'What we do'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  {lang === 'de' ? 'Über uns' : 'About Us'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('contact')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  {lang === 'de' ? 'Kontakt' : 'Contact'}
                </button>
              </li>
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {lang === 'de' ? 'Leistungen' : 'Services'}
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => onSelectServiceCategory('build')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  {lang === 'de'
                    ? '01 / AUFBAU – Webdesign, Entwicklung & Betreuung'
                    : '01 / BUILD — Website Development & Management'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectServiceCategory('grow')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  {lang === 'de'
                    ? '02 / WACHSTUM – Suchmaschinen- & KI-Optimierung'
                    : '02 / GROW — SEO, GEO & Google Business Profile'}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {lang === 'de' ? 'Kontakt' : 'Contact'}
            </h3>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li>
                <a
                  href={`mailto:${AGENCY_CONTACT.email}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail size={13} className="text-[#D4F631] shrink-0" />
                  <span>{AGENCY_CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${AGENCY_CONTACT.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors font-mono tabular-nums"
                >
                  <Phone size={13} className="text-[#D4F631] shrink-0" />
                  <span>{AGENCY_CONTACT.phone}</span>
                </a>
              </li>
              <li className="flex items-start gap-2 text-neutral-400">
                <MapPin size={13} className="text-[#D4F631] shrink-0 mt-0.5" />
                <span>{AGENCY_CONTACT.location}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-400">
          <div>
            © {new Date().getFullYear()} {AGENCY_CONTACT.company} ·{' '}
            {lang === 'de' ? 'Alle Rechte vorbehalten.' : 'All rights reserved.'}
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#D4F631] transition-colors cursor-pointer"
            >
              {lang === 'de' ? 'Datenschutz' : 'Privacy Policy'}
            </button>
            <button
              onClick={() => onOpenLegal('impressum')}
              className="hover:text-[#D4F631] transition-colors cursor-pointer"
            >
              {lang === 'de' ? 'Impressum' : 'Legal Information (Impressum)'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
