/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { MARCEL_PROFILE } from '../utils/vcard.ts';
import type { ServiceId } from './IntroSection.tsx';
import { Linkedin, Mail, Phone, MapPin } from 'lucide-react';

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
              aria-label="Back to top"
            >
              <LemonLogo size="sm" />
            </button>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xs leading-relaxed">
              Boutique Digital Growth &amp; Technology Agency helping businesses build, manage and improve their digital presence. Digital growth. Made simple.
            </p>
            <div className="pt-2">
              <a
                href={MARCEL_PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-neutral-300 hover:text-[#D4F631] transition-colors"
              >
                <Linkedin size={14} className="text-[#D4F631]" />
                <span>Connect on LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Main Navigation Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={scrollToTop}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('work')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  Work
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('contact')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Services
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => onSelectServiceCategory('build')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  Website Development &amp; Management
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectServiceCategory('grow')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  SEO, GEO &amp; Online Visibility
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectServiceCategory('automate')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  AI Integration &amp; Business Automation
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectServiceCategory('connect')}
                  className="hover:text-[#D4F631] transition-colors cursor-pointer text-left"
                >
                  Digital Systems &amp; Integrations
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Contact Information
            </h4>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li>
                <a
                  href={`mailto:${MARCEL_PROFILE.email}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail size={13} className="text-[#D4F631] shrink-0" />
                  <span>{MARCEL_PROFILE.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${MARCEL_PROFILE.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors font-mono"
                >
                  <Phone size={13} className="text-[#D4F631] shrink-0" />
                  <span>{MARCEL_PROFILE.phone}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2 text-neutral-400">
                <MapPin size={13} className="text-[#D4F631] shrink-0" />
                <span>{MARCEL_PROFILE.location}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
          <div>
            © {new Date().getFullYear()} Lemon Marketing · Managing Director: {MARCEL_PROFILE.name} · All rights reserved.
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#D4F631] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => onOpenLegal('impressum')}
              className="hover:text-[#D4F631] transition-colors cursor-pointer"
            >
              Legal Information (Impressum)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
