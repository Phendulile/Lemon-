/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onContactClick: () => void;
  activeSection?: string;
}

export const Header: React.FC<HeaderProps> = ({ onContactClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#0A0A0A]/85 border-b border-white/5 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
        {/* ZONE 1: Brand Wordmark (Single text/logo element) */}
        <a
          href="#"
          className="flex items-center gap-2 select-none group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-lg"
          aria-label="Lemon Marketing Homepage"
        >
          <LemonLogo size="md" />
        </a>

        {/* ZONE 2: Clean Single-Line Nav Links matching the photo mockup */}
        <nav
          className="hidden md:flex items-center gap-9 text-sm font-medium text-neutral-300"
          aria-label="Main Navigation"
        >
          <a
            href="#services"
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150"
          >
            Services
          </a>
          <a
            href="#work"
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150"
          >
            Work
          </a>
          <a
            href="#about"
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150"
          >
            About
          </a>
          <a
            href="#contact"
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150"
          >
            Contact
          </a>
        </nav>

        {/* ZONE 3: 1 Primary Action (Pill button from photo) */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={onContactClick}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-xs tracking-wide hover:bg-[#c4e622] active:scale-[0.98] transition-all cursor-pointer shadow-md whitespace-nowrap shrink-0"
          >
            Let&apos;s talk
          </button>

          {/* Mobile Hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-800 bg-[#0A0A0A] px-6 py-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col space-y-3 text-base font-medium text-neutral-300">
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#D4F631] transition-colors"
            >
              Services
            </a>
            <a
              href="#focus"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#D4F631] transition-colors"
            >
              Core Focus (Web, SEO & GEO)
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#D4F631] transition-colors"
            >
              About
            </a>
            <a
              href="#card"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#D4F631] transition-colors"
            >
              Digital Business Card
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#D4F631] transition-colors"
            >
              Point of Contact
            </a>
          </nav>
          <div className="pt-4 border-t border-neutral-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onContactClick();
              }}
              className="w-full py-3 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-sm tracking-wide text-center"
            >
              Let&apos;s talk
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
