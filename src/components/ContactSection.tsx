/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { AGENCY_CONTACT } from '../config/contact.ts';
import { ProjectBriefFlow } from './ProjectBriefFlow.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

interface ContactSectionProps {
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
}

const OFFICE_HOURS_BY_LANG = {
  en: AGENCY_CONTACT.officeHours,
  de: [
    { days: 'Mo – Fr', hours: '08:00 – 17:00 Uhr' },
    { days: 'Samstag', hours: 'Nach Vereinbarung' },
    { days: 'Sonntag', hours: 'Geschlossen' },
  ],
} as const;

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
}) => {
  const { lang } = useLanguage();
  const officeHours = OFFICE_HOURS_BY_LANG[lang];

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 relative bg-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
            {lang === 'de' ? 'Kontakt' : 'Contact'}
          </div>
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {lang === 'de' ? (
              <>
                Lassen Sie uns sprechen. <br />
                <span className="text-[#D4F631]">Ganz unverbindlich.</span>
              </>
            ) : (
              <>
                Start a conversation. <br />
                <span className="text-[#D4F631]">Let&apos;s talk.</span>
              </>
            )}
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base mt-4 leading-relaxed text-balance">
            {lang === 'de'
              ? 'Erzählen Sie uns in vier kurzen Schritten von Ihrem Vorhaben oder schreiben Sie uns direkt per E-Mail.'
              : 'Start step by step, or skip straight to email.'}
          </p>
        </div>

        {/* Dual Grid: Contact Details & Office Hours on Left, Step-by-Step Brief on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Email, Phone, Location, Office Hours */}
          <div className="lg:col-span-5 bg-[#0E0E0E] border border-white/10 rounded-2xl p-7 sm:p-9 divide-y divide-white/10">
            <a
              href={`mailto:${AGENCY_CONTACT.email}`}
              className="pb-6 flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631] shrink-0">
                <Mail size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  {lang === 'de' ? 'E-Mail' : 'Email'}
                </div>
                <div className="text-sm sm:text-base font-semibold text-white group-hover:text-[#D4F631] transition-colors truncate mt-0.5">
                  {AGENCY_CONTACT.email}
                </div>
              </div>
            </a>

            <a
              href={`tel:${AGENCY_CONTACT.phone.replace(/\s+/g, '')}`}
              className="py-6 flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631] shrink-0">
                <Phone size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  {lang === 'de' ? 'Telefon' : 'Phone'}
                </div>
                <div className="text-sm sm:text-base font-semibold text-white group-hover:text-[#D4F631] transition-colors font-mono tabular-nums mt-0.5">
                  {AGENCY_CONTACT.phone}
                </div>
              </div>
            </a>

            <div className="py-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631] shrink-0">
                <MapPin size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  {lang === 'de' ? 'Standort' : 'Location'}
                </div>
                <div className="text-sm sm:text-base font-semibold text-white mt-0.5">
                  {AGENCY_CONTACT.location}
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631] shrink-0">
                  <Clock size={17} />
                </div>
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  {lang === 'de' ? 'Erreichbarkeit' : 'Office Hours'}
                </div>
              </div>

              <dl className="space-y-3 pl-0 sm:pl-14">
                {officeHours.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <dt className="text-neutral-400">{row.days}</dt>
                    <dd
                      className={`font-semibold tabular-nums ${
                        row.hours === 'Closed' || row.hours === 'Geschlossen'
                          ? 'text-neutral-400'
                          : 'text-white'
                      }`}
                    >
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column: Step-by-Step Project Brief Form */}
          <div className="lg:col-span-7 bg-[#0E0E0E] border border-white/10 rounded-2xl p-6 sm:p-10 shadow-xl">
            <ProjectBriefFlow
              initialService={initialService}
              initialWebsite={initialWebsite}
              initialCompany={initialCompany}
              initialMessage={initialMessage}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
