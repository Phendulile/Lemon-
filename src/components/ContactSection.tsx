/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BusinessCard } from './BusinessCard.tsx';
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Linkedin,
  Copy,
  Check,
} from 'lucide-react';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

interface ContactSectionProps {
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
}

const SERVICE_OPTIONS = [
  'Website Development & Management',
  'Website Redesign & Maintenance',
  'SEO, GEO & Google Business Profile',
  'Local SEO & Google Business Profile',
  'Website + Visibility Package',
  "Not sure yet — let's discuss",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    company: initialCompany || '',
    website: initialWebsite || '',
    email: '',
    phone: '',
    service: initialService || 'Website Development & Management',
    message: initialMessage || '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      ...(initialService ? { service: initialService } : {}),
      ...(initialWebsite !== undefined ? { website: initialWebsite } : {}),
      ...(initialCompany !== undefined ? { company: initialCompany } : {}),
      ...(initialMessage !== undefined ? { message: initialMessage } : {}),
    }));
    if (initialService || initialWebsite || initialMessage) {
      setSubmitted(false);
    }
  }, [initialService, initialWebsite, initialCompany, initialMessage]);

  const buildSummaryText = () => {
    return [
      `Hi Marcel,`,
      ``,
      `I'd like to discuss: ${formData.service}`,
      `Name: ${formData.name}`,
      `Company: ${formData.company || 'Not specified'}`,
      `Current Website / Profile: ${formData.website || 'Not specified'}`,
      `Email: ${formData.email}`,
      `Phone: ${formData.phone || 'Not provided'}`,
      ``,
      `Details:`,
      `${formData.message || 'Looking for advice on the right next step.'}`,
    ].join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim()) {
      setErrorMessage('Please enter your name so we know who to address.');
      return;
    }

    if (!EMAIL_PATTERN.test(formData.email.trim())) {
      setErrorMessage('Please enter a valid email address (for example, name@company.com).');
      return;
    }

    setSubmitted(true);
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(buildSummaryText());
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2500);
  };

  const mailtoHref = `mailto:${MARCEL_PROFILE.email}?subject=${encodeURIComponent(
    `Project Enquiry (${formData.service}) — ${formData.name}`
  )}&body=${encodeURIComponent(buildSummaryText())}`;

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
            Tell us what you need—a new site, ongoing care, or better search visibility.
          </p>
        </div>

        {/* Dual Grid: Interactive Business Card + Contact Details on Left, Enquiry Form on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Online Business Card + Additional Contact Information */}
          <div id="card" className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-xl mb-4 flex items-center justify-between text-xs text-neutral-400 px-1">
              <span className="font-medium uppercase tracking-wider text-neutral-500">
                Online Business Card
              </span>
              <span className="text-[#D4F631] font-mono text-[11px]">Click card to flip</span>
            </div>

            <BusinessCard />

            {/* Direct Contact Methods */}
            <div className="w-full max-w-xl mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href={`mailto:${MARCEL_PROFILE.email}`}
                className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] hover:border-[#D4F631]/40 transition-colors flex items-center gap-3.5"
              >
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <Mail size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                    Email Directly
                  </div>
                  <div className="text-xs font-medium text-white truncate mt-0.5">
                    {MARCEL_PROFILE.email}
                  </div>
                </div>
              </a>

              <a
                href={`tel:${MARCEL_PROFILE.phone.replace(/\s+/g, '')}`}
                className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] hover:border-[#D4F631]/40 transition-colors flex items-center gap-3.5"
              >
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <Phone size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                    Call Directly
                  </div>
                  <div className="text-xs font-medium text-white font-mono mt-0.5">
                    {MARCEL_PROFILE.phone}
                  </div>
                </div>
              </a>

              <a
                href={MARCEL_PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] hover:border-[#D4F631]/40 transition-colors flex items-center gap-3.5"
              >
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <Linkedin size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                    LinkedIn
                  </div>
                  <div className="text-xs font-medium text-white truncate mt-0.5">
                    Lemon Marketing
                  </div>
                </div>
              </a>

              <div className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <MapPin size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                    Location
                  </div>
                  <div className="text-xs font-medium text-white mt-0.5">
                    {MARCEL_PROFILE.location}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Ready-to-Use Project Brief Form */}
          <div className="lg:col-span-6 bg-[#0E0E0E] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-xl">
            {submitted ? (
              <div className="py-6 flex flex-col items-start text-left space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Your Project Summary Is Ready</h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Send it straight from your email app or copy it to paste anywhere.
                    </p>
                  </div>
                </div>

                <div className="w-full p-4 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-neutral-300 space-y-1.5">
                  <div>
                    <span className="text-neutral-500">Service:</span>{' '}
                    <span className="text-[#D4F631] font-semibold">{formData.service}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">From:</span>{' '}
                    <span className="text-white font-medium">{formData.name}</span>
                    {formData.company ? ` (${formData.company})` : ''} · {formData.email}
                  </div>
                  {formData.website && (
                    <div>
                      <span className="text-neutral-500">Current site:</span> {formData.website}
                    </div>
                  )}
                  {formData.message && (
                    <div className="pt-1 text-neutral-400 border-t border-white/5 mt-2">
                      &ldquo;{formData.message}&rdquo;
                    </div>
                  )}
                </div>

                <div className="w-full flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={mailtoHref}
                    className="px-6 py-3 rounded-full bg-[#D4F631] text-[#0A0A0A] text-xs font-extrabold hover:bg-[#c4e622] transition-colors inline-flex items-center gap-2"
                  >
                    <Mail size={14} />
                    <span>Send via Email App</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="px-5 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    {copiedSummary ? <Check size={14} className="text-[#D4F631]" /> : <Copy size={14} />}
                    <span>{copiedSummary ? 'Copied to clipboard' : 'Copy summary'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-3 py-2 text-neutral-400 hover:text-white text-xs transition-colors cursor-pointer"
                  >
                    Edit details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-white">Project brief</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Share your goals and we will follow up.
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs"
                  >
                    {errorMessage}
                  </div>
                )}

                {/* Name & Company */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Business
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      placeholder="Company name"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Email *
                    </label>
                    <input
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
                      placeholder="+49 ..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>
                </div>

                {/* Optional Current Website */}
                <div>
                  <label
                    htmlFor="contact-website"
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Website (Optional)
                  </label>
                  <input
                    id="contact-website"
                    type="text"
                    placeholder="www.yourbusiness.com"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                  />
                </div>

                {/* Service of interest */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                    Service
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SERVICE_OPTIONS.map((service) => (
                      <button
                        type="button"
                        key={service}
                        onClick={() => setFormData({ ...formData, service })}
                        className={`p-2.5 rounded-lg text-left text-xs font-medium border transition-all cursor-pointer ${
                          formData.service === service
                            ? 'bg-[#D4F631]/10 border-[#D4F631] text-white'
                            : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                        }`}
                      >
                        {service}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Notes
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    placeholder="Goals, timeline, or questions..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.99] transition-all duration-150 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight size={16} className="stroke-[2.5]" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
