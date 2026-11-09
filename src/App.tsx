/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { ServicesSection } from './components/ServicesSection.tsx';
import { WorkSection } from './components/WorkSection.tsx';
import { PhilosophySection } from './components/PhilosophySection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { SaasTeaser } from './components/SaasTeaser.tsx';
import { Footer } from './components/Footer.tsx';
import { LegalModal } from './components/LegalModal.tsx';
import { Download, Mail, Phone, X, Send, CheckCircle2 } from 'lucide-react';
import { MARCEL_PROFILE, generateVCard } from './utils/vcard.ts';

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('Websites & SEO');
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'impressum' | 'privacy' | null>(null);

  // Quick dialog contact form state
  const [modalFormData, setModalFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalSubmitted, setModalSubmitted] = useState(false);

  const handleSelectService = (serviceName: string) => {
    setSelectedService(serviceName);
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleInquireProject = (projectName: string) => {
    setSelectedService(`Project: ${projectName}`);
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToContact = () => {
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    } else {
      setIsContactModalOpen(true);
    }
  };

  const scrollToServices = () => {
    const servicesElem = document.getElementById('services');
    if (servicesElem) {
      servicesElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalFormData.name || !modalFormData.email) return;

    setModalSubmitting(true);
    setTimeout(() => {
      setModalSubmitting(false);
      setModalSubmitted(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F3F4F6] selection:bg-[#D4F631] selection:text-[#0A0A0A] relative flex flex-col font-sans">
      {/* Top Header adhering to 3-zone contract */}
      <Header onContactClick={() => setIsContactModalOpen(true)} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section matching the photo aesthetic */}
        <Hero
          onCtaClick={scrollToContact}
          onExploreClick={scrollToServices}
        />

        {/* Core Services: Websites, SEO, GEO */}
        <ServicesSection onSelectService={handleSelectService} />

        {/* Selected Work / Case Studies */}
        <WorkSection onInquireProject={handleInquireProject} />

        {/* Philosophy: Boutique Model ("Less is more" / "Good ideas grow business") */}
        <PhilosophySection />

        {/* Online Business Card & Direct Point of Contact */}
        <ContactSection initialService={selectedService} />

        {/* Future SAAS Tool Teaser */}
        <SaasTeaser />
      </main>

      {/* Minimalist Agency Footer */}
      <Footer
        onOpenLegal={(type) => setLegalModalType(type)}
        onContactClick={() => setIsContactModalOpen(true)}
      />

      {/* Impressum & Datenschutz Legal Modal */}
      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />

      {/* Quick Direct Point of Contact Modal (triggered via "Let's talk" in header) */}
      {isContactModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsContactModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E0E0E] p-6 sm:p-8 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsContactModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {modalSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#D4F631]/20 text-[#D4F631] flex items-center justify-center mx-auto">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="text-xl font-bold text-white">Direct Message Dispatched</h3>
                <p className="text-xs text-neutral-300 leading-relaxed max-w-sm mx-auto">
                  Thank you, <span className="text-white font-medium">{modalFormData.name}</span>. Marcel
                  Sandweg will review your note and respond within 24 hours.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setModalSubmitted(false);
                      setIsContactModalOpen(false);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#D4F631] text-black text-xs font-bold hover:bg-[#c4e622] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleModalSubmit} className="space-y-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#D4F631]">
                    Direct Point of Contact
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">
                    Connect with Marcel Sandweg
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Managing Director · Lemon Marketing
                  </p>
                </div>

                {/* Direct quick contact buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1 pb-2">
                  <a
                    href={`tel:${MARCEL_PROFILE.phone.replace(/\s+/g, '')}`}
                    className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs text-neutral-300 flex items-center gap-2 transition-colors"
                  >
                    <Phone size={14} className="text-[#D4F631]" />
                    <span className="font-mono text-[11px] truncate">{MARCEL_PROFILE.phone}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => generateVCard(MARCEL_PROFILE)}
                    className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs text-neutral-300 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download size={14} className="text-[#D4F631]" />
                    <span className="text-[11px] truncate">Save vCard to Phone</span>
                  </button>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={modalFormData.name}
                      onChange={(e) =>
                        setModalFormData({ ...modalFormData, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="jane@company.com"
                      value={modalFormData.email}
                      onChange={(e) =>
                        setModalFormData({ ...modalFormData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                      Message / Project Scope
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Brief note about your project or inquiry..."
                      value={modalFormData.message}
                      onChange={(e) =>
                        setModalFormData({ ...modalFormData, message: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="w-full py-3 rounded-full bg-[#D4F631] text-black font-bold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {modalSubmitting ? (
                    'Sending...'
                  ) : (
                    <>
                      <span>Send Direct Note</span>
                      <Send size={13} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
