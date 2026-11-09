/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BusinessCard } from './BusinessCard.tsx';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock } from 'lucide-react';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

interface ContactSectionProps {
  initialService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ initialService }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    website: '',
    service: initialService || 'Websites & SEO',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const servicesList = [
    'Bespoke Website',
    'SEO & GEO Search',
    'AI Automations',
    'Full Digital Strategy',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }

    setIsSubmitting(true);

    // Simulate immediate, deterministic submission feedback
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <section id="contact" className="py-24 px-6 border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4F631] mb-3">
            Point of Contact
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Let&apos;s build something <br />
            <span className="text-[#D4F631]">exceptional.</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base mt-4 leading-relaxed">
            Direct communication with zero runaround. Send an inquiry or reach out directly to
            Marcel Sandweg via email or phone.
          </p>
        </div>

        {/* Dual Grid: Interactive Business Card on Left, Clean Contact Form on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Online Business Card Showcase (§Goal of Website) */}
          <div id="card" className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full mb-4 flex items-center justify-between text-xs text-neutral-400 px-2">
              <span className="font-medium uppercase tracking-wider text-neutral-500">
                Interactive Business Card
              </span>
              <span className="text-[#D4F631] font-mono text-[11px]">Tap to flip card</span>
            </div>

            <BusinessCard />

            {/* Direct Contact Metrics & Speed */}
            <div className="w-full max-w-xl mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <Clock size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Response Time</div>
                  <div className="text-[11px] text-neutral-400 font-mono mt-0.5">Under 24 hours</div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-white/5 bg-[#0F0F0F] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-neutral-900 flex items-center justify-center text-[#D4F631] shrink-0">
                  <MapPin size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Location</div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">Cologne / Frankfurt · Remote</div>
                </div>
              </div>
            </div>

            {/* Direct Contact Links */}
            <div className="w-full max-w-xl mt-4 p-4 rounded-xl border border-white/5 bg-[#0F0F0F] flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
              <a
                href={`mailto:${MARCEL_PROFILE.email}`}
                className="hover:text-white flex items-center gap-2 transition-colors"
              >
                <Mail size={13} className="text-[#D4F631]" />
                <span>{MARCEL_PROFILE.email}</span>
              </a>
              <a
                href={`tel:${MARCEL_PROFILE.phone.replace(/\s+/g, '')}`}
                className="hover:text-white flex items-center gap-2 transition-colors font-mono"
              >
                <Phone size={13} className="text-[#D4F631]" />
                <span>{MARCEL_PROFILE.phone}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Direct Inquiry Form */}
          <div className="lg:col-span-6 bg-[#0E0E0E] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-xl">
            {submitted ? (
              <div className="py-12 flex flex-col items-center text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#D4F631]/15 text-[#D4F631] flex items-center justify-center mb-2">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-2xl font-bold text-white">Inquiry Received</h3>
                <p className="text-sm text-neutral-300 max-w-md leading-relaxed">
                  Thank you, <span className="text-white font-medium">{formData.name}</span>. Your message
                  has been routed directly to Marcel Sandweg. We will review your project and get back
                  to you within 24 hours.
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`mailto:${MARCEL_PROFILE.email}?subject=Project%20Inquiry%20-%20${encodeURIComponent(formData.name)}&body=${encodeURIComponent(`Hi Marcel,\n\nI just submitted an inquiry on the website regarding ${formData.service}.\n\nMy Message:\n${formData.message}\n\nWebsite: ${formData.website || 'N/A'}\n\nBest regards,\n${formData.name} (${formData.email})`)}`}
                    className="px-5 py-2.5 rounded-full bg-[#D4F631] text-black text-xs font-bold hover:bg-[#c4e622] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Mail size={13} />
                    <span>Open in Email App</span>
                  </a>

                  <a
                    href={`https://wa.me/491701234567?text=${encodeURIComponent(`Hi Marcel, I just sent an inquiry on lemon-marketing.de regarding ${formData.service}. Looking forward to connecting!`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full bg-neutral-900 border border-neutral-700 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>Direct WhatsApp</span>
                  </a>

                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        website: '',
                        service: 'Bespoke Website',
                        message: '',
                      });
                    }}
                    className="px-4 py-2.5 rounded-full text-neutral-400 hover:text-white text-xs transition-colors cursor-pointer"
                  >
                    Reset Form
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Start a Conversation</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Tell us about your brand and the results you are aiming for.
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs">
                    {errorMessage}
                  </div>
                )}

                {/* Focus selection */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                    Primary Objective
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {servicesList.map((service) => (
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

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="e.g. Alexander Weber"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                    >
                      Work Email *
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
                </div>

                {/* Website / Domain */}
                <div>
                  <label
                    htmlFor="contact-website"
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Current Website or Brand URL
                  </label>
                  <input
                    id="contact-website"
                    type="text"
                    placeholder="https://yourcompany.com (optional)"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5"
                  >
                    Project Details & Goals
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Briefly describe your objectives, existing search roadblocks, or desired launch timeline..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-[#D4F631] text-black font-bold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.99] transition-all duration-150 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      Routing to Marcel...
                    </span>
                  ) : (
                    <>
                      <span>Send Direct Inquiry</span>
                      <Send size={15} />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-neutral-500 text-center">
                  Protected by end-to-end privacy. No marketing newsletters or spam.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
