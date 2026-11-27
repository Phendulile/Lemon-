/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  Check,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { AGENCY_CONTACT } from '../config/contact.ts';

interface ContactSectionProps {
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
}

const WEBSITE_TYPE_OPTIONS = [
  'Business website',
  'Landing page',
  'Website redesign',
  'Online shop / booking',
  'Not sure yet',
] as const;

const WEBSITE_PURPOSE_OPTIONS = [
  'Generate enquiries & leads',
  'Present business & build trust',
  'Get found on Google & Maps',
  'Launch a new offer',
] as const;

const WEBSITE_FEATURE_OPTIONS = [
  'Mobile-first design',
  'SEO & Maps visibility',
  'Contact or booking form',
  'Hosting & ongoing care',
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
}) => {
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    service: initialService || '',
    websiteType: '',
    purpose: '',
    features: [] as string[],
    message:
      [initialWebsite ? `Website: ${initialWebsite}` : '', initialCompany || '', initialMessage || '']
        .filter(Boolean)
        .join(' · ') || '',
    websiteTrap: '',
  });

  const [skipScopeQuestions, setSkipScopeQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const emailInputRef = useRef<HTMLInputElement>(null);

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
    if (initialService || initialWebsite || initialMessage) {
      setSubmitted(false);
      setSkipScopeQuestions(false);
    }
  }, [initialService, initialWebsite, initialCompany, initialMessage]);

  const toggleFeature = (feature: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((item) => item !== feature)
        : [...prev.features, feature],
    }));
  };

  const handleToggleSkip = () => {
    const nextSkip = !skipScopeQuestions;
    setSkipScopeQuestions(nextSkip);
    if (nextSkip) {
      window.setTimeout(() => {
        emailInputRef.current?.focus();
      }, 40);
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
          result.error ||
            'Could not send your enquiry right now. Please try again shortly.'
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
    setFormData((prev) => ({
      ...prev,
      email: '',
      phone: '',
      websiteType: '',
      purpose: '',
      features: [],
      message: '',
      websiteTrap: '',
    }));
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 relative bg-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
            Contact
          </div>
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Start a conversation. <br />
            <span className="text-[#D4F631]">Let&apos;s talk.</span>
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base mt-4 leading-relaxed">
            Pick what fits your project, or skip straight ahead with just your email.
          </p>
        </div>

        {/* Dual Grid: Contact Details & Office Hours on Left, Project Brief on Right */}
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
                <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                  Email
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
                <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                  Phone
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
                <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                  Location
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
                <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                  Office Hours
                </div>
              </div>

              <dl className="space-y-3 pl-14">
                {AGENCY_CONTACT.officeHours.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <dt className="text-neutral-400">{row.days}</dt>
                    <dd
                      className={`font-semibold tabular-nums ${
                        row.hours === 'Closed' ? 'text-neutral-500' : 'text-white'
                      }`}
                    >
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column: Compact Project Brief Form */}
          <div className="lg:col-span-7 bg-[#0E0E0E] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-xl">
            {submitted ? (
              <div className="py-6 flex flex-col items-start text-left space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Enquiry Sent</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Your project brief has been sent directly to{' '}
                      <span className="text-[#D4F631] font-medium">{AGENCY_CONTACT.email}</span>.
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
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Project brief</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Only your email is required.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleSkip}
                    className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-medium text-neutral-300 hover:text-[#D4F631] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {skipScopeQuestions ? 'Add details' : 'Skip'}
                  </button>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs"
                  >
                    {errorMessage}
                  </div>
                )}

                {!skipScopeQuestions && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-website-type"
                          className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                        >
                          Website type
                        </label>
                        <div className="relative">
                          <select
                            id="contact-website-type"
                            value={formData.websiteType}
                            onChange={(e) =>
                              setFormData({ ...formData, websiteType: e.target.value })
                            }
                            className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#D4F631] transition-colors cursor-pointer"
                          >
                            <option value="" className="bg-neutral-900 text-neutral-400">
                              Select type...
                            </option>
                            {WEBSITE_TYPE_OPTIONS.map((option) => (
                              <option key={option} value={option} className="bg-neutral-900 text-white">
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-purpose"
                          className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                        >
                          Main goal
                        </label>
                        <div className="relative">
                          <select
                            id="contact-purpose"
                            value={formData.purpose}
                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                            className="w-full appearance-none px-4 py-3 pr-10 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#D4F631] transition-colors cursor-pointer"
                          >
                            <option value="" className="bg-neutral-900 text-neutral-400">
                              Select goal...
                            </option>
                            {WEBSITE_PURPOSE_OPTIONS.map((option) => (
                              <option key={option} value={option} className="bg-neutral-900 text-white">
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                        What you need
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {WEBSITE_FEATURE_OPTIONS.map((feature) => {
                          const selected = formData.features.includes(feature);
                          return (
                            <button
                              type="button"
                              key={feature}
                              aria-pressed={selected}
                              onClick={() => toggleFeature(feature)}
                              className={`p-2.5 rounded-lg text-left text-xs font-medium border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                selected
                                  ? 'bg-[#D4F631]/10 border-[#D4F631] text-white'
                                  : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                              }`}
                            >
                              <span>{feature}</span>
                              {selected && <Check size={13} className="text-[#D4F631] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Email *
                    </label>
                    <input
                      ref={emailInputRef}
                      id="contact-email"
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
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Phone
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="Optional"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>
                </div>

                {!skipScopeQuestions && (
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Notes
                    </label>
                    <textarea
                      id="contact-message"
                      rows={2}
                      placeholder="Current website or quick note (optional)..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                    />
                  </div>
                )}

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
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
