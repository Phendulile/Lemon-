/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Search,
  MapPin,
  Sparkles,
  Star,
  Clock,
  Camera,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import studioPreviewImg from '../assets/images/coastal_timber_studio_1794989977015.jpg';
import studioPreviewWebp from '../assets/images/coastal_timber_studio_1794989977015.webp';
import studioPreviewWebpSmall from '../assets/images/coastal_timber_studio_1794989977015-480w.webp';

export type ServiceId = 'build' | 'grow';

interface ServicesSectionProps {
  activeServiceId: ServiceId | null;
  onChangeActiveService: (id: ServiceId | null) => void;
}

const BUILD_DELIVERABLES_BY_LANG = {
  en: [
    'Business & corporate websites',
    'Landing pages & redesigns',
    'Responsive mobile-first builds',
    'Clear structure & page flow',
    'Ongoing updates & maintenance',
    'Hosting & domain setup',
  ],
  de: [
    'Unternehmenswebsites nach Maß',
    'Landingpages & Website-Relaunch',
    'Design für Smartphone, Tablet und Desktop',
    'Übersichtlicher Aufbau und einfache Navigation',
    'Laufende Pflege & Updates',
    'Hosting und Einrichtung Ihrer Domain',
  ],
} as const;

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  activeServiceId,
  onChangeActiveService,
}) => {
  const { lang } = useLanguage();
  const [growSurface, setGrowSurface] = useState<'google' | 'gbp' | 'geo'>('gbp');
  const buildDeliverables = BUILD_DELIVERABLES_BY_LANG[lang];

  const scrollToSeoChecker = () => {
    const el = document.getElementById('seo-check');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="mb-8 sm:mb-12">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
            {lang === 'de' ? 'Leistungen' : 'Services'}
          </div>
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {lang === 'de'
              ? 'Digital überzeugen. Nachhaltig wachsen.'
              : 'Built to work. Found when it matters.'}
          </h2>
        </div>

        {/* Interactive 2-Pillar Switcher Bar */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          role="tablist"
          aria-label={lang === 'de' ? 'Leistungsbereiche' : 'Core service pillars'}
        >
          <button
            role="tab"
            aria-selected={activeServiceId === 'build'}
            aria-expanded={activeServiceId === 'build'}
            onClick={() => onChangeActiveService(activeServiceId === 'build' ? null : 'build')}
            className={`p-6 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
              activeServiceId === 'build'
                ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A] shadow-lg shadow-[#D4F631]/10'
                : 'bg-[#101010] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  activeServiceId === 'build' ? 'text-[#0A0A0A]/80' : 'text-neutral-400'
                }`}
              >
                {lang === 'de' ? '01 / AUFBAU' : '01 / BUILD'}
              </span>
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  activeServiceId === 'build' ? 'text-[#0A0A0A]' : 'text-[#D4F631]'
                }`}
              >
                <span>Websites</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeServiceId === 'build' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
            <div className="text-base sm:text-lg font-extrabold leading-snug">
              {lang === 'de'
                ? 'Webdesign, Entwicklung & Betreuung'
                : 'Website Development & Management'}
            </div>
          </button>

          <button
            role="tab"
            aria-selected={activeServiceId === 'grow'}
            aria-expanded={activeServiceId === 'grow'}
            onClick={() => onChangeActiveService(activeServiceId === 'grow' ? null : 'grow')}
            className={`p-6 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
              activeServiceId === 'grow'
                ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A] shadow-lg shadow-[#D4F631]/10'
                : 'bg-[#101010] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  activeServiceId === 'grow' ? 'text-[#0A0A0A]/80' : 'text-neutral-400'
                }`}
              >
                {lang === 'de' ? '02 / WACHSTUM' : '02 / GROW'}
              </span>
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  activeServiceId === 'grow' ? 'text-[#0A0A0A]' : 'text-[#D4F631]'
                }`}
              >
                <span>{lang === 'de' ? 'Sichtbarkeit' : 'Search Visibility'}</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeServiceId === 'grow' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
            <div className="text-base sm:text-lg font-extrabold leading-snug">
              {lang === 'de'
                ? 'Suchmaschinen- & KI-Optimierung'
                : 'SEO, GEO & Google Business Profile'}
            </div>
          </button>
        </div>

        {/* SERVICE 01: BUILD */}
        {activeServiceId === 'build' && (
          <div className="mt-8 overflow-hidden animate-panel-in">
          <div
            role="tabpanel"
            className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-7 sm:p-11 lg:p-12 space-y-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Narrative + Deliverables */}
              <div className="lg:col-span-6 space-y-7">
                <div>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#D4F631] mb-3">
                    <span className="whitespace-nowrap shrink-0">
                      {lang === 'de' ? '01 / AUFBAU' : '01 / BUILD'}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600 hidden sm:inline">·</span>
                    <span>
                      {lang === 'de'
                        ? 'Webdesign, Entwicklung & Betreuung'
                        : 'Website Development & Management'}
                    </span>
                  </div>

                  <h3
                    className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]"
                    style={{ textWrap: 'balance' }}
                  >
                    {lang === 'de'
                      ? 'Websites, die Vertrauen schaffen und Anfragen bringen.'
                      : 'Websites built to work for your business.'}
                  </h3>

                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mt-4">
                    {lang === 'de'
                      ? 'Wir entwickeln schnelle Websites, auf denen sich Ihre Kunden auf jedem Gerät zurechtfinden. Vom ersten Entwurf bis zur laufenden Betreuung haben Sie uns an Ihrer Seite.'
                      : 'Fast websites built to turn visitors into enquiries.'}
                  </p>
                </div>

                {/* What this includes */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] pb-3 border-b border-white/10 mb-4">
                    {lang === 'de' ? 'Unsere Leistungen im Überblick' : 'Included'}
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {buildDeliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-200">
                        <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Native Responsive Showcase */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-white/10 bg-[#111111] overflow-hidden shadow-2xl">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-neutral-400 bg-[#151515]">
                    <span className="font-bold text-white">Krona Architects</span>
                    <span className="font-mono text-[11px] text-neutral-400">
                      {lang === 'de' ? 'Vorschau' : 'Preview'}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-neutral-900 border border-white/10">
                      <picture>
                        <source
                          type="image/webp"
                          srcSet={`${studioPreviewWebpSmall} 480w, ${studioPreviewWebp} 800w`}
                          sizes="(max-width: 1024px) 92vw, 560px"
                        />
                        <img
                          src={studioPreviewImg}
                          alt={
                            lang === 'de'
                              ? 'Website-Entwurf für ein Architekturbüro mit einem Holzhaus am Wasser'
                              : 'Architectural house by water designed for responsive web presentation'
                          }
                          width={800}
                          height={597}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </picture>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#D4F631]">
                        {lang === 'de'
                          ? 'Klare Botschaft · Fokus auf Anfragen'
                          : 'Clear messaging · Built for enquiries'}
                      </div>
                      <div className="text-lg font-bold text-white leading-snug">
                        {lang === 'de'
                          ? 'Räume, die zum Leben passen.'
                          : 'Spaces designed around how people actually live.'}
                      </div>
                      <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                        {lang === 'de'
                          ? 'Die Website lädt schnell und passt sich an Smartphones, Tablets und große Bildschirme an.'
                          : 'Responsive across phone, tablet, and desktop with fast loads.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/5">
                      {(lang === 'de'
                        ? ['Klare Führung', 'Schnelle Ladezeit', 'Laufend gepflegt']
                        : ['Easy navigation', 'Fast loading', 'Ongoing updates']
                      ).map((tag) => (
                        <div
                          key={tag}
                          className="px-3 py-2 rounded-lg bg-neutral-900/90 border border-white/5 text-xs text-neutral-300 flex items-center gap-1.5"
                        >
                          <Check size={12} className="text-[#D4F631] shrink-0" />
                          <span className="truncate">{tag}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        )}

        {/* SERVICE 02: GROW */}
        {activeServiceId === 'grow' && (
          <div className="mt-8 overflow-hidden animate-panel-in">
          <div
            role="tabpanel"
            className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-7 sm:p-11 lg:p-12 space-y-12"
          >
            {/* Top Row: Narrative + Visual Search Surface Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#D4F631] mb-3">
                    <span className="whitespace-nowrap shrink-0">
                      {lang === 'de' ? '02 / WACHSTUM' : '02 / GROW'}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600 hidden sm:inline">·</span>
                    <span>
                      {lang === 'de'
                        ? 'Suchmaschinen- & KI-Optimierung'
                        : 'SEO, GEO & Online Visibility'}
                    </span>
                  </div>

                  <h3
                    className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]"
                    style={{ textWrap: 'balance' }}
                  >
                    {lang === 'de'
                      ? 'Da sein, wenn Kunden nach Ihnen suchen.'
                      : 'Get found when customers are looking.'}
                  </h3>

                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mt-4">
                    {lang === 'de'
                      ? 'Wir helfen Ihren Kunden, Sie über die Google-Suche, Google Maps und KI-Dienste wie ChatGPT oder Gemini zu finden. So sehen sie auf Anhieb, was Sie anbieten.'
                      : 'Get found on Google Search, Maps, and AI answers.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#141414] border border-white/10">
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {lang === 'de'
                      ? 'Wir verbessern die Technik Ihrer Website für die Suche, halten Ihr Google-Unternehmensprofil samt Fotos aktuell und bereiten Ihre Inhalte so auf, dass sie für Kunden und Suchmaschinen verständlich sind.'
                      : 'Sound technical SEO, ongoing listing management, fresh profile photos, and AI-ready foundations.'}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={scrollToSeoChecker}
                    className="px-6 py-3.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-neutral-200 text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Search size={14} className="text-[#D4F631]" />
                    <span>
                      {lang === 'de' ? 'Website-Check starten' : 'Check your website score'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Right Interactive Visual Preview: Search Surfaces */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] overflow-hidden">
                  <div className="px-4 py-3 bg-[#141414] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-300">
                      {lang === 'de' ? 'Wo Kunden heute suchen' : 'Where Customers Look'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {
                            id: 'gbp',
                            label:
                              lang === 'de'
                                ? 'Google-Unternehmensprofil'
                                : 'Google Business Profile',
                            icon: MapPin,
                          },
                          {
                            id: 'google',
                            label: lang === 'de' ? 'Google-Suche' : 'Google Search',
                            icon: Search,
                          },
                          {
                            id: 'geo',
                            label: lang === 'de' ? 'KI-Suche (GEO)' : 'AI Search (GEO)',
                            icon: Sparkles,
                          },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = growSurface === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setGrowSurface(tab.id)}
                            className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#D4F631] text-[#0A0A0A]'
                                : 'bg-neutral-900 text-neutral-400 hover:text-white'
                            }`}
                          >
                            <Icon size={12} />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Surface Preview Content */}
                  <div className="p-4 sm:p-6 min-h-[275px] flex items-center justify-center">
                    {growSurface === 'gbp' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-4 sm:p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-4">
                          <div className="min-w-0">
                            <div className="text-xs font-mono text-[#D4F631]">
                              {lang === 'de'
                                ? 'Google-Unternehmensprofil · Beispiel'
                                : 'Google Business Profile · Example'}
                            </div>
                            <h4 className="text-lg font-bold text-white mt-0.5">
                              {lang === 'de' ? 'Zahnarztpraxis am Park' : 'Harbour Dental Practice'}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-neutral-300 mt-1">
                              <span className="font-bold text-white">
                                {lang === 'de' ? '4,9' : '4.9'}
                              </span>
                              <div className="flex items-center text-[#D4F631]">
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                              </div>
                              <span className="text-neutral-400">
                                {lang === 'de'
                                  ? '· Zahnmedizin für die ganze Familie und ästhetische Behandlungen'
                                  : '· Family & Cosmetic Dentist'}
                              </span>
                            </div>
                          </div>
                          <span className="self-start px-2.5 py-1 rounded-md bg-neutral-900 border border-white/10 text-[10px] font-mono text-neutral-300 shrink-0">
                            {lang === 'de' ? 'Regelmäßig aktualisiert' : 'Managed listing'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-neutral-300 pt-2 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-[#D4F631] shrink-0" />
                            <span>
                              {lang === 'de'
                                ? 'Adresse und Einzugsgebiet'
                                : 'Managed address & service area'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={13} className="text-[#D4F631] shrink-0" />
                            <span>
                              {lang === 'de'
                                ? 'Öffnungszeiten & passende Kategorien'
                                : 'Up-to-date hours & categories'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Camera size={13} className="text-[#D4F631] shrink-0" />
                            <span>
                              {lang === 'de'
                                ? 'Aktuelle Fotos & Eindrücke'
                                : 'Regular photo & picture updates'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Check size={13} className="text-[#D4F631] shrink-0" />
                            <span>
                              {lang === 'de'
                                ? 'Einheitliche Profildaten und Bewertungen'
                                : 'Consistent listings & reviews'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {growSurface === 'google' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-4 sm:p-5 space-y-4">
                        <div className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/10 flex items-center gap-2 text-xs text-neutral-300">
                          <Search size={13} className="text-[#D4F631] shrink-0" />
                          <span className="truncate">
                            {lang === 'de'
                              ? 'architekturbüro gewerbebau berlin'
                              : 'commercial architect coastal studio'}
                          </span>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <div className="text-[11px] font-mono text-neutral-400 truncate">
                            {lang === 'de'
                              ? 'https://beispiel-studio.de › leistungen'
                              : 'https://studio-example.com › services'}
                          </div>
                          <div className="text-base font-bold text-[#D4F631]">
                            {lang === 'de'
                              ? 'Architektur für Gewerbebauten in Berlin | Studio Beispiel'
                              : 'Commercial Architecture & Planning | Clear Page Titles'}
                          </div>
                          <p className="text-xs text-neutral-300 leading-relaxed">
                            {lang === 'de'
                              ? 'Ein klarer Seitentitel und eine kurze Beschreibung zeigen schon in der Suche, was Besucher auf der Website erwartet.'
                              : 'Clear titles and descriptions help searchers pick your link first.'}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[10px] text-neutral-400 font-mono">
                          <span>
                            {lang === 'de' ? '✓ Bei Google sichtbar' : '✓ Found on Google'}
                          </span>
                          <span>
                            {lang === 'de' ? '✓ Saubere Überschriften' : '✓ Clear headings'}
                          </span>
                          <span>
                            {lang === 'de' ? '✓ Lädt schnell auf dem Handy' : '✓ Fast on mobile'}
                          </span>
                        </div>
                      </div>
                    )}

                    {growSurface === 'geo' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-4 sm:p-5 space-y-3.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#D4F631]">
                          <Sparkles size={14} className="shrink-0" />
                          <span>
                            {lang === 'de'
                              ? 'KI-Antwort (ChatGPT · Gemini · Google AI)'
                              : 'AI Search Summary (ChatGPT · Gemini · Google AI)'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {lang === 'de'
                            ? '„Das Studio plant individuellen Innenausbau und realisiert Holzbauten für Gewerbekunden.“'
                            : '“Custom timber interiors and commercial installations, backed by verified service pages.”'}
                        </p>
                        <div className="p-3 rounded-lg bg-[#0A0A0A] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="text-neutral-300 font-medium">
                            {lang === 'de' ? 'Klare Unternehmensdaten' : 'Clear business facts'}
                          </span>
                          <span className="font-mono text-[#D4F631]">
                            {lang === 'de' ? 'Für die KI-Suche optimiert' : 'AI-ready'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        )}
      </div>
    </section>
  );
};
