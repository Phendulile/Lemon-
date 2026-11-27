/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
} from 'lucide-react';
import { AGENCY_CONTACT } from '../config/contact.ts';

export interface ProjectBriefFlowProps {
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
  autoFocus?: boolean;
  onSuccessClose?: () => void;
}

const BUILD_OPTIONS = [
  {
    id: 'Business website',
    title: 'Business website',
    hint: 'Full company site built to win clients',
    icon: Globe,
  },
  {
    id: 'Landing page',
    title: 'Landing page',
    hint: 'Focused page for a campaign or offer',
    icon: Rocket,
  },
  {
    id: 'Website redesign',
    title: 'Website redesign',
    hint: 'Upgrade look, speed & search rankings',
    icon: RefreshCw,
  },
  {
    id: 'Online shop / booking',
    title: 'Online shop / booking',
    hint: 'Sell products or take direct bookings',
    icon: ShoppingBag,
  },
  {
    id: 'Not sure yet',
    title: 'Not sure yet',
    hint: 'Help us recommend the right setup',
    icon: Compass,
  },
] as const;

const GOAL_OPTIONS = [
  {
    id: 'Generate enquiries & leads',
    title: 'Generate enquiries & leads',
    icon: Target,
  },
  {
    id: 'Present business & build trust',
    title: 'Present business & build trust',
    icon: ShieldCheck,
  },
  {
    id: 'Get found on Google & Maps',
    title: 'Get found on Google & Maps',
    icon: MapPin,
  },
  {
    id: 'Launch a new offer',
    title: 'Launch a new offer',
    icon: Sparkles,
  },
] as const;

const FEATURE_OPTIONS = [
  'Mobile-first design',
  'SEO & Maps visibility',
  'Contact or booking form',
  'Hosting & ongoing care',
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ProjectBriefFlow: React.FC<ProjectBriefFlowProps> = ({
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
  autoFocus = false,
  onSuccessClose,
}) => {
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
      setErrorMessage('Please enter a valid email address (for example, name@company.com).');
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
        setErrorMessage(
          result.error || 'Could not send your enquiry right now. Please try again shortly.'
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage(
        'Network error while sending your enquiry. Please check your connection and try again.'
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

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-4 flex flex-col items-start text-left space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center shrink-0">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Enquiry Sent</h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Sent directly to{' '}
              <span className="text-[#D4F631] font-medium">{AGENCY_CONTACT.email}</span> — a real person on our team will read this and reply personally.
            </p>
          </div>
        </div>

        <div className="w-full p-4 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-neutral-300 space-y-2">
          <div>
            <span className="text-neutral-500">Email:</span>{' '}
            <span className="text-white font-medium">{formData.email}</span>
          </div>
          {formData.phone && (
            <div>
              <span className="text-neutral-500">Phone:</span> {formData.phone}
            </div>
          )}
          {formData.websiteType && (
            <div>
              <span className="text-neutral-500">Website type:</span>{' '}
              <span className="text-[#D4F631] font-semibold">{formData.websiteType}</span>
            </div>
          )}
          {formData.purpose && (
            <div>
              <span className="text-neutral-500">Main goal:</span>{' '}
              <span className="text-white">{formData.purpose}</span>
            </div>
          )}
          {formData.features.length > 0 && (
            <div>
              <span className="text-neutral-500">Included:</span>{' '}
              <span className="text-neutral-200">{formData.features.join(', ')}</span>
            </div>
          )}
          {formData.message && (
            <div className="pt-2 text-neutral-400 border-t border-white/5 mt-2">
              &ldquo;{formData.message}&rdquo;
            </div>
          )}
        </div>

        <div className="w-full flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Send another enquiry
          </button>

          {onSuccessClose && (
            <button
              type="button"
              onClick={onSuccessClose}
              className="px-5 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] text-xs font-extrabold hover:bg-[#c4e622] transition-colors cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </motion.div>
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
            <h3 className="text-xl font-bold text-white">Start your project brief</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Answer step by step — a real person reviews every brief personally. Only email is required.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleSkip}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-medium text-neutral-300 hover:text-[#D4F631] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {skippedToEmail ? 'Show steps' : 'Skip to email'}
          </button>
        </div>

        {/* Animated Progress Track */}
        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full bg-[#D4F631] rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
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
                  What do you want to build?
                </span>
              </div>
              {formData.websiteType && (
                <span className="text-[11px] font-medium text-[#D4F631]">
                  {formData.websiteType}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUILD_OPTIONS.map((option, idx) => {
                const Icon = option.icon;
                const isSelected = formData.websiteType === option.id;
                const isLastOdd = idx === BUILD_OPTIONS.length - 1;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectWebsiteType(option.id)}
                    className={`group p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-start gap-3 ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'bg-[#D4F631]/12 border-[#D4F631] shadow-[0_0_24px_rgba(212,246,49,0.12)]'
                        : 'bg-neutral-900/70 border-white/10 hover:border-white/25 hover:bg-neutral-900'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#D4F631] text-[#0A0A0A]'
                          : 'bg-neutral-800 text-neutral-300 group-hover:text-[#D4F631]'
                      }`}
                    >
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-white">
                          {option.title}
                        </span>
                        {isSelected && <Check size={14} className="text-[#D4F631] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                        {option.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Main Goal */}
          <AnimatePresence initial={false}>
            {unlockedStep >= 2 && (
              <motion.div
                ref={step2Ref}
                key="brief-step-2"
                initial={{ opacity: 0, height: 0, y: 8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="pt-5 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        02
                      </span>
                      <span className="text-sm font-bold text-white">
                        What&apos;s your main goal?
                      </span>
                    </div>
                    {formData.purpose && (
                      <span className="text-[11px] font-medium text-[#D4F631] hidden sm:inline">
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {GOAL_OPTIONS.map((goal) => {
                      const Icon = goal.icon;
                      const isSelected = formData.purpose === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectPurpose(goal.id)}
                          className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center gap-3 ${
                            isSelected
                              ? 'bg-[#D4F631]/12 border-[#D4F631] shadow-[0_0_20px_rgba(212,246,49,0.1)]'
                              : 'bg-neutral-900/70 border-white/10 hover:border-white/25 hover:bg-neutral-900'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#D4F631] text-[#0A0A0A]'
                                : 'bg-neutral-800 text-neutral-300'
                            }`}
                          >
                            <Icon size={15} />
                          </div>
                          <span className="text-xs font-semibold text-white flex-1 leading-snug">
                            {goal.title}
                          </span>
                          {isSelected && <Check size={14} className="text-[#D4F631] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* STEP 3: What would you like included? */}
          <AnimatePresence initial={false}>
            {unlockedStep >= 3 && (
              <motion.div
                ref={step3Ref}
                key="brief-step-3"
                initial={{ opacity: 0, height: 0, y: 8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="pt-5 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#D4F631] text-[#0A0A0A] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        03
                      </span>
                      <span className="text-sm font-bold text-white">
                        What would you like included?
                      </span>
                    </div>
                    <span className="text-[11px] text-neutral-400">Multi-select</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FEATURE_OPTIONS.map((feature) => {
                      const isSelected = formData.features.includes(feature);
                      return (
                        <button
                          type="button"
                          key={feature}
                          aria-pressed={isSelected}
                          onClick={() => toggleFeature(feature)}
                          className={`p-3 rounded-xl text-left text-xs font-medium border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#D4F631]/12 border-[#D4F631] text-white'
                              : 'bg-neutral-900/60 border-white/10 text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          <span>{feature}</span>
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
                        <span>Continue to email</span>
                        <ArrowRight size={14} className="stroke-[2.5]" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* STEP 4: Direct Contact Details & Send */}
      <AnimatePresence initial={false}>
        {(unlockedStep >= 4 || skippedToEmail) && (
          <motion.div
            ref={step4Ref}
            key="brief-step-4"
            initial={{ opacity: 0, height: 0, y: 8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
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
                  Where should we send our reply?
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={emailId}
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Email *
                  </label>
                  <input
                    ref={emailInputRef}
                    id={emailId}
                    type="email"
                    required
                    placeholder="name@company.com"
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
                    Phone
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
                  Notes
                </label>
                <textarea
                  id={notesId}
                  rows={2}
                  placeholder="Current website or quick note (optional)..."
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
                    <span>Sending to {AGENCY_CONTACT.email}...</span>
                  </>
                ) : (
                  <>
                    <span>Send Enquiry</span>
                    <ArrowRight size={16} className="stroke-[2.5]" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
};
