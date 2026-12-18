/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useId } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { AGENCY_CONTACT } from '../config/contact.ts';
import { useLanguage, type Language } from '../i18n/LanguageContext.tsx';

export interface ProjectBriefFlowProps {
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
  autoFocus?: boolean;
  onSuccessClose?: () => void;
}

const BUILD_OPTIONS_BY_LANG: Record<
  Language,
  Array<{ id: string; title: string; hint: string }>
> = {
  en: [
    {
      id: 'Business website',
      title: 'Business website',
      hint: 'Full company site built to win clients',
    },
    {
      id: 'Landing page',
      title: 'Landing page',
      hint: 'Focused page for a campaign or offer',
    },
    {
      id: 'Website redesign',
      title: 'Website redesign',
      hint: 'Upgrade look, speed & search rankings',
    },
    {
      id: 'Online shop / booking',
      title: 'Online shop / booking',
      hint: 'Sell products or take direct bookings',
    },
    {
      id: 'Not sure yet',
      title: 'Not sure yet',
      hint: 'Help us recommend the right setup',
    },
  ],
  de: [
    {
      id: 'Business website',
      title: 'Unternehmenswebsite',
      hint: 'Ein starker Auftritt, der Vertrauen weckt und Kunden gewinnt',
    },
    {
      id: 'Landing page',
      title: 'Landingpage',
      hint: 'Eigene Seite für ein Angebot oder eine Kampagne',
    },
    {
      id: 'Website redesign',
      title: 'Website-Relaunch',
      hint: 'Neues Design, kürzere Ladezeiten und bessere Sichtbarkeit',
    },
    {
      id: 'Online shop / booking',
      title: 'Onlineshop oder Buchungsseite',
      hint: 'Produkte verkaufen oder Termine direkt online vereinbaren lassen',
    },
    {
      id: 'Not sure yet',
      title: 'Ich bin noch unsicher',
      hint: 'Wir finden gemeinsam heraus, welche Website zu Ihnen passt',
    },
  ],
};

const GOAL_OPTIONS_BY_LANG: Record<Language, Array<{ id: string; title: string }>> = {
  en: [
    {
      id: 'Generate enquiries & leads',
      title: 'Generate enquiries & leads',
    },
    {
      id: 'Present business & build trust',
      title: 'Present business & build trust',
    },
    {
      id: 'Get found on Google & Maps',
      title: 'Get found on Google & Maps',
    },
    {
      id: 'Launch a new offer',
      title: 'Launch a new offer',
    },
  ],
  de: [
    {
      id: 'Generate enquiries & leads',
      title: 'Mehr Anfragen erhalten und Kunden gewinnen',
    },
    {
      id: 'Present business & build trust',
      title: 'Das Unternehmen vorstellen und Vertrauen schaffen',
    },
    {
      id: 'Get found on Google & Maps',
      title: 'In der Google-Suche und auf Maps gefunden werden',
    },
    {
      id: 'Launch a new offer',
      title: 'Ein neues Angebot bekannt machen',
    },
  ],
};

const FEATURE_OPTIONS_BY_LANG: Record<Language, ReadonlyArray<{ id: string; label: string }>> = {
  en: [
    { id: 'Mobile-first design', label: 'Mobile-first design' },
    { id: 'SEO & Maps visibility', label: 'SEO & Maps visibility' },
    { id: 'Contact or booking form', label: 'Contact or booking form' },
    { id: 'Hosting & ongoing care', label: 'Hosting & ongoing care' },
  ],
  de: [
    { id: 'Mobile-first design', label: 'Design für Smartphone, Tablet und Desktop' },
    { id: 'SEO & Maps visibility', label: 'SEO und Sichtbarkeit auf Google Maps' },
    { id: 'Contact or booking form', label: 'Kontakt- oder Buchungsformular' },
    { id: 'Hosting & ongoing care', label: 'Hosting und laufende Betreuung' },
  ],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ProjectBriefFlow: React.FC<ProjectBriefFlowProps> = ({
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
  autoFocus = false,
  onSuccessClose,
}) => {
  const { lang } = useLanguage();
  const buildOptions = BUILD_OPTIONS_BY_LANG[lang];
  const goalOptions = GOAL_OPTIONS_BY_LANG[lang];
  const featureOptions = FEATURE_OPTIONS_BY_LANG[lang];

  const [formData, setFormData] = useState({
    websiteType: '',
    purpose: '',
    features: [] as string[],
    email: '',
    phone: '',
    service: initialService || '',
    message:
      [initialWebsite ? `Website: ${initialWebsite}` : '', initialCompany || '', initialMessage || '']
        .filter(Boolean)
        .join(' · ') || '',
    websiteTrap: '',
  });

  // Progressive disclosure step:
  // 1: What do you want to build?
  // 2: Main goal (opens after picking step 1)
  // 3: Optional inclusions (opens after picking step 2)
  // 4: Contact email + optional phone/notes (opens after step 3 Continue or Skip)
  const [unlockedStep, setUnlockedStep] = useState<1 | 2 | 3 | 4>(1);
  const [skippedToEmail, setSkippedToEmail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const step2Ref = useRef<HTMLDivElement>(null);
  const step3Ref = useRef<HTMLDivElement>(null);
  const step4Ref = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const emailId = `${baseId}-email`;
  const phoneId = `${baseId}-phone`;
  const notesId = `${baseId}-notes`;

  useEffect(() => {
    const prefillNotes = [
      initialWebsite ? `Website: ${initialWebsite}` : '',
      initialCompany || '',
      initialMessage || '',
    ]
      .filter(Boolean)
      .join(' · ');

    setFormData((prev) => ({
      ...prev,
      ...(initialService ? { service: initialService } : {}),
      ...(prefillNotes ? { message: prefillNotes } : {}),
    }));
    if (initialWebsite || initialMessage) {
      setSubmitted(false);
      setSkippedToEmail(false);
    }
  }, [initialService, initialWebsite, initialCompany, initialMessage]);

  useEffect(() => {
    if (autoFocus && skippedToEmail) {
      emailInputRef.current?.focus();
    }
  }, [autoFocus, skippedToEmail]);

  const scrollTargetIntoView = (ref: React.RefObject<HTMLDivElement | null>) => {
    window.setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 110);
  };

  const handleSelectWebsiteType = (value: string) => {
    setFormData((prev) => ({ ...prev, websiteType: value }));
    if (unlockedStep < 2) {
      setUnlockedStep(2);
      scrollTargetIntoView(step2Ref);
    }
  };

  const handleSelectPurpose = (value: string) => {
    setFormData((prev) => ({ ...prev, purpose: value }));
    if (unlockedStep < 3) {
      setUnlockedStep(3);
      scrollTargetIntoView(step3Ref);
    }
  };

  const toggleFeature = (feature: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((item) => item !== feature)
        : [...prev.features, feature],
    }));
  };

  const handleProceedToContact = () => {
    setUnlockedStep(4);
    scrollTargetIntoView(step4Ref);
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 220);
  };

  const handleToggleSkip = () => {
    const nextSkip = !skippedToEmail;
    setSkippedToEmail(nextSkip);
    if (nextSkip) {
      setUnlockedStep(4);
      window.setTimeout(() => {
        emailInputRef.current?.focus();
      }, 120);
    } else {
      const targetStep: 1 | 2 | 3 | 4 = formData.purpose
        ? 3
        : formData.websiteType
        ? 2
        : 1;
      setUnlockedStep(targetStep);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    const trimmedEmail = formData.email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage(
        lang === 'de'
          ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@firma.de).'
          : 'Please enter a valid email address (for example, name@company.com).'
      );
      emailInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: trimmedEmail,
          phone: formData.phone.trim(),
          websiteType: formData.websiteType,
          purpose: formData.purpose,
          service: formData.service,
          features: formData.features,
          message: formData.message.trim(),
          websiteTrap: formData.websiteTrap,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        if (lang === 'de') {
          if (response.status === 429) {
            setErrorMessage(
              'Sie haben in kurzer Zeit mehrere Anfragen gesendet. Bitte warten Sie ein paar Minuten und versuchen Sie es erneut.'
            );
          } else if (response.status === 502 || response.status === 503) {
            setErrorMessage(
              `Ihre Anfrage konnte gerade nicht zugestellt werden. Versuchen Sie es gleich noch einmal oder schreiben Sie uns an ${AGENCY_CONTACT.email}.`
            );
          } else {
            setErrorMessage(
              'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal.'
            );
          }
        } else {
          setErrorMessage(
            result.error || 'Could not send your enquiry right now. Please try again shortly.'
          );
        }
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage(
        lang === 'de'
          ? 'Die Verbindung wurde unterbrochen. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.'
          : 'Network error while sending your enquiry. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrorMessage('');
    setSkippedToEmail(false);
    setUnlockedStep(1);
    setFormData((prev) => ({
      ...prev,
      websiteType: '',
      purpose: '',
      features: [],
      email: '',
      phone: '',
      message: '',
      websiteTrap: '',
    }));
  };

  const progressPct = skippedToEmail
    ? 100
    : unlockedStep === 1
    ? 25
    : unlockedStep === 2
    ? 50
    : unlockedStep === 3
    ? 75
    : 100;

  const selectedWebsiteTypeLabel =
    buildOptions.find((o) => o.id === formData.websiteType)?.title ?? formData.websiteType;
  const selectedPurposeLabel =
    goalOptions.find((g) => g.id === formData.purpose)?.title ?? formData.purpose;
  const selectedFeatureLabels = formData.features.map(
    (id) => featureOptions.find((f) => f.id === id)?.label ?? id
  );

  if (submitted) {
    return (
      <div className="py-4 flex flex-col items-start text-left space-y-5 animate-panel-in">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center shrink-0">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">
              {lang === 'de' ? 'Vielen Dank für Ihre Nachricht' : 'Enquiry Sent'}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {lang === 'de' ? 'Ihre Nachricht wurde an ' : 'Sent directly to '}
              <span className="text-[#D4F631] font-medium">{AGENCY_CONTACT.email}</span>
              {lang === 'de'
                ? ' gesendet. Wir melden uns persönlich bei Ihnen.'
                : ' — a real person on our team will read this and reply personally.'}
            </p>
          </div>
        </div>

        <div className="w-full p-4 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-neutral-300 space-y-2">
          <div>
            <span className="text-neutral-400">{lang === 'de' ? 'E-Mail:' : 'Email:'}</span>{' '}
            <span className="text-white font-medium">{formData.email}</span>
          </div>
          {formData.phone && (
            <div>
              <span className="text-neutral-400">{lang === 'de' ? 'Telefon:' : 'Phone:'}</span>{' '}
              {formData.phone}
            </div>
          )}
          {formData.websiteType && (
            <div>
              <span className="text-neutral-400">
                {lang === 'de' ? 'Art der Website:' : 'Website type:'}
              </span>{' '}
              <span className="text-[#D4F631] font-semibold">{selectedWebsiteTypeLabel}</span>
            </div>
          )}
          {formData.purpose && (
            <div>
              <span className="text-neutral-400">{lang === 'de' ? 'Hauptziel:' : 'Main goal:'}</span>{' '}
              <span className="text-white">{selectedPurposeLabel}</span>
            </div>
          )}
          {formData.features.length > 0 && (
            <div>
              <span className="text-neutral-400">{lang === 'de' ? 'Gewünschte Leistungen:' : 'Included:'}</span>{' '}
              <span className="text-neutral-200">{selectedFeatureLabels.join(', ')}</span>
            </div>
          )}
          {formData.message && (
            <div className="pt-2 text-neutral-400 border-t border-white/5 mt-2">
              {lang === 'de' ? `„${formData.message}“` : `“${formData.message}”`}
            </div>
          )}
        </div>

        <div className="w-full flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            {lang === 'de' ? 'Weitere Anfrage senden' : 'Send another enquiry'}
          </button>

          {onSuccessClose && (
            <button
              type="button"
              onClick={onSuccessClose}
              className="px-5 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] text-xs font-extrabold hover:bg-[#c4e622] transition-colors cursor-pointer"
            >
              {lang === 'de' ? 'Fertig' : 'Done'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <input
        type="text"
        name="websiteTrap"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={formData.websiteTrap}
        onChange={(e) => setFormData({ ...formData, websiteTrap: e.target.value })}
        className="hidden"
      />

      {/* Top Progress & Skip Control */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">
              {lang === 'de' ? 'Ihr Vorhaben' : 'Start your project brief'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              {lang === 'de'
                ? 'Erzählen Sie uns kurz, was Sie vorhaben. Nur Ihre E-Mail-Adresse ist ein Pflichtfeld.'
                : 'Answer step by step — a real person reviews every brief personally. Only email is required.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleSkip}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-medium text-neutral-300 hover:text-[#D4F631] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {skippedToEmail
              ? lang === 'de'
                ? 'Schritte anzeigen'
                : 'Show steps'
              : lang === 'de'
              ? 'Zu den Kontaktdaten'
              : 'Skip to email'}
          </button>
        </div>

        {/* Animated Progress Track */}
        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-[#D4F631] rounded-full transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs"
        >
          {errorMessage}
        </div>
      )}

      {/* Guided Step-by-Step Sections */}
      {!skippedToEmail && (
        <div className="space-y-6">
          {/* STEP 1: What do you want to build? */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                  01
                </span>
                <span className="text-sm font-bold text-white">
                  {lang === 'de' ? 'Was möchten Sie umsetzen?' : 'What do you want to build?'}
                </span>
              </div>
              {formData.websiteType && (
                <span className="text-[11px] font-medium text-[#D4F631]">
                  {selectedWebsiteTypeLabel}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {buildOptions.map((option, idx) => {
                const isSelected = formData.websiteType === option.id;
                const isLastOdd = idx === buildOptions.length - 1;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectWebsiteType(option.id)}
                    className={`group p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-start justify-between gap-3 ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'bg-[#D4F631]/12 border-[#D4F631] shadow-[0_0_24px_rgba(212,246,49,0.12)]'
                        : 'bg-neutral-900/70 border-white/10 hover:border-white/25 hover:bg-neutral-900'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold text-white">
                        {option.title}
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-1 leading-snug">
                        {option.hint}
                      </p>
                    </div>
                    {isSelected && <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Main Goal */}
          {unlockedStep >= 2 && (
            <div ref={step2Ref} className="overflow-hidden animate-panel-in">
                <div className="pt-5 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        02
                      </span>
                      <span className="text-sm font-bold text-white">
                        {lang === 'de' ? 'Was möchten Sie damit erreichen?' : "What's your main goal?"}
                      </span>
                    </div>
                    {formData.purpose && (
                      <span className="text-[11px] font-medium text-[#D4F631] hidden sm:inline">
                        {lang === 'de' ? 'Ausgewählt' : 'Selected'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {goalOptions.map((goal) => {
                      const isSelected = formData.purpose === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectPurpose(goal.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-[#D4F631]/12 border-[#D4F631] shadow-[0_0_20px_rgba(212,246,49,0.1)]'
                              : 'bg-neutral-900/70 border-white/10 hover:border-white/25 hover:bg-neutral-900'
                          }`}
                        >
                          <span className="text-xs sm:text-sm font-semibold text-white leading-snug">
                            {goal.title}
                          </span>
                          {isSelected && <Check size={15} className="text-[#D4F631] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
            </div>
          )}

          {/* STEP 3: What would you like included? */}
          {unlockedStep >= 3 && (
            <div ref={step3Ref} className="overflow-hidden animate-panel-in">
                <div className="pt-5 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        03
                      </span>
                      <span className="text-sm font-bold text-white">
                        {lang === 'de'
                          ? 'Welche Leistungen wünschen Sie sich?'
                          : 'What would you like included?'}
                      </span>
                    </div>
                    <span className="text-[11px] text-neutral-400">
                      {lang === 'de' ? 'Mehrfachauswahl' : 'Multi-select'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {featureOptions.map((feature) => {
                      const isSelected = formData.features.includes(feature.id);
                      return (
                        <button
                          type="button"
                          key={feature.id}
                          aria-pressed={isSelected}
                          onClick={() => toggleFeature(feature.id)}
                          className={`p-3 rounded-xl text-left text-xs font-medium border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#D4F631]/12 border-[#D4F631] text-white'
                              : 'bg-neutral-900/60 border-white/10 text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          <span>{feature.label}</span>
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A]'
                                : 'border-neutral-600'
                            }`}
                          >
                            {isSelected && <Check size={11} className="stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {unlockedStep === 3 && (
                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={handleProceedToContact}
                        className="px-5 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-xs tracking-wide hover:bg-[#c4e622] transition-all inline-flex items-center gap-2 cursor-pointer shadow-md shadow-[#D4F631]/15"
                      >
                        <span>{lang === 'de' ? 'Weiter zu den Kontaktdaten' : 'Continue to email'}</span>
                        <ArrowRight size={14} className="stroke-[2.5]" />
                      </button>
                    </div>
                  )}
                </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Direct Contact Details & Send */}
      {(unlockedStep >= 4 || skippedToEmail) && (
        <div ref={step4Ref} className="overflow-hidden animate-panel-in">
            <div
              className={`${
                skippedToEmail ? '' : 'pt-5 border-t border-white/10'
              } space-y-4`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                  {skippedToEmail ? '01' : '04'}
                </span>
                <span className="text-sm font-bold text-white">
                  {lang === 'de'
                    ? 'Wie erreichen wir Sie?'
                    : 'Where should we send our reply?'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={emailId}
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    {lang === 'de' ? 'E-Mail-Adresse *' : 'Email *'}
                  </label>
                  <input
                    ref={emailInputRef}
                    id={emailId}
                    type="email"
                    required
                    placeholder={lang === 'de' ? 'name@firma.de' : 'name@company.com'}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor={phoneId}
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    {lang === 'de' ? 'Telefon' : 'Phone'}
                  </label>
                  <input
                    id={phoneId}
                    type="tel"
                    placeholder="Optional"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={notesId}
                  className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                >
                  {lang === 'de' ? 'Nachricht' : 'Notes'}
                </label>
                <textarea
                  id={notesId}
                  rows={2}
                  placeholder={
                    lang === 'de'
                      ? 'Ihre Website oder ein paar Worte zu Ihrem Vorhaben (optional)'
                      : 'Current website or quick note (optional)...'
                  }
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>
                      {lang === 'de'
                        ? 'Anfrage wird gesendet …'
                        : `Sending to ${AGENCY_CONTACT.email}...`}
                    </span>
                  </>
                ) : (
                  <>
                    <span>{lang === 'de' ? 'Anfrage absenden' : 'Send Enquiry'}</span>
                    <ArrowRight size={16} className="stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>
        </div>
      )}
    </form>
  );
};
