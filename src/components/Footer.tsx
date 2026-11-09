/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

interface FooterProps {
  onOpenLegal: (type: 'impressum' | 'privacy') => void;
  onContactClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal, onContactClick }) => {
  return (
    <footer className="border-t border-white/5 bg-[#080808] py-16 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Brand identity */}
        <div className="space-y-3">
          <LemonLogo size="sm" />
          <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
            Boutique digital agency for modern businesses. Specializing in high-performance websites,
            technical SEO, and Generative Engine Optimization (GEO).
          </p>
        </div>

        {/* Quick Links & Legal */}
        <div className="flex flex-wrap items-center gap-6 text-xs text-neutral-400">
          <a href="#services" className="hover:text-white transition-colors">
            Services
          </a>
          <a href="#about" className="hover:text-white transition-colors">
            Boutique Model
          </a>
          <a href="#card" className="hover:text-white transition-colors">
            Business Card
          </a>
          <button
            onClick={onContactClick}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Direct Contact
          </button>
          <span className="text-neutral-700">|</span>
          <button
            onClick={() => onOpenLegal('impressum')}
            className="hover:text-[#D4F631] transition-colors cursor-pointer"
          >
            Impressum
          </button>
          <button
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-[#D4F631] transition-colors cursor-pointer"
          >
            Datenschutz
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
        <div>
          © {new Date().getFullYear()} Lemon Marketing · All rights reserved.
        </div>
        <div className="flex items-center gap-3">
          <span>Managing Director: {MARCEL_PROFILE.name}</span>
          <span aria-hidden="true">·</span>
          <span>Cologne / Frankfurt · Remote</span>
        </div>
      </div>
    </footer>
  );
};
