/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BusinessCard } from './BusinessCard.tsx';
import { Mail, Phone, MapPin, ArrowRight, CheckCircle2, Linkedin } from 'lucide-react';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

interface ContactSectionProps {
  initialService?: string;
}

const SERVICE_OPTIONS = [
  'Website Development',
  'Website Maintenance',
  'SEO & GEO',
  'AI Integration & Automation',
  'Digital Systems & Integrations',
  'Other',
] as const;

export const ContactSection: React.FC<ContactSectionProps> = ({ initialService }) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    service: initialService || 'Website Development',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (initialService) {
      setFormData((prev) => ({
        ...prev,
        service: initialService,
      }));
    }
  }, [initialService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 500);
  };

  return (
    <section id="contact" className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 relative bg-[#0A0A0A]">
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
            Have a project in mind? <br />
            <span className="text-[#D4F631]">Let&apos;s talk.</span>
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base mt-4 leading-relaxed">
            Whether you need a new website, better search visibility or a smarter way to manage your business, we&apos;d love to hear from you.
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

            {/* Additional Contact Information */}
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
                    Company Email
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
                    Telephone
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

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-6 bg-[#0E0E0E] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-xl">
            {submitted ? (
              <div className="py-12 flex flex-col items-center text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center mb-2">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-2xl font-bold text-white">Enquiry Received</h3>
                <p className="text-sm text-neutral-300 max-w-md leading-relaxed">
                  Thank you, <span className="text-white font-medium">{formData.name}</span>. Your enquiry regarding{' '}
                  <span className="text-[#D4F631] font-medium">{formData.service}</span> has been received and we will respond promptly.
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`mailto:${MARCEL_PROFILE.email}?subject=Project%20Enquiry%20-%20${encodeURIComponent(formData.name)}&body=${encodeURIComponent(`Hi Marcel,\n\nI just submitted an enquiry regarding ${formData.service}.\n\nName: ${formData.name}\nCompany: ${formData.company || 'N/A'}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`)}`}
                    className="px-5 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] text-xs font-bold hover:bg-[#c4e622] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Mail size={13} />
                    <span>Open in Email App</span>
                  </a>

                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        company: '',
                        email: '',
                        service: 'Website Development',
                        message: '',
                      });
                    }}
                    className="px-4 py-2.5 rounded-full text-neutral-400 hover:text-white text-xs transition-colors cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Send an Enquiry</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Share a few details about your goals and we will get back to you directly.
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs">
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
                      placeholder="Your full name"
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
                      Company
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

                {/* Email address */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Email address *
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

                {/* Service of interest */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                    Service of interest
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
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Tell us about your project, website goals or technical requirements..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.99] transition-all duration-150 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-[#0A0A0A] border-t-transparent rounded-full animate-spin" />
                      Sending enquiry...
                    </span>
                  ) : (
                    <>
                      <span>Send enquiry</span>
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
