/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onContactClick: () => void;
  onNavigateSection?: (sectionId: string) => void;
  activeSection?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onContactClick,
  onNavigateSection,
  activeSection = 'home',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScroll = (id: string) => {
    setMobileMenuOpen(false);
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#0A0A0A]/90 border-b border-white/5 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
        {/* ZONE 1: Brand Wordmark (Scrolls to top) */}
        <button
          onClick={scrollToTop}
          className="flex items-center gap-2 select-none group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-lg text-left cursor-pointer"
          aria-label="Lemon Marketing Homepage"
        >
          <LemonLogo size="md" />
        </button>

        {/* ZONE 2: Clean Single-Line Section Links with Electric Lemon-Lime Active Highlight */}
        <nav
          className="hidden md:flex items-center gap-9 text-sm font-medium"
          aria-label="Main Navigation"
        >
          <button
            onClick={() => handleScroll('services')}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              activeSection === 'services'
                ? 'text-[#D4F631] font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>Services</span>
            {activeSection === 'services' && (
              <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#D4F631] rounded-full shadow-[0_0_8px_#D4F631]" />
            )}
          </button>

          <button
            onClick={() => handleScroll('work')}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              activeSection === 'work'
                ? 'text-[#D4F631] font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>Work</span>
            {activeSection === 'work' && (
              <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#D4F631] rounded-full shadow-[0_0_8px_#D4F631]" />
            )}
          </button>

          <button
            onClick={() => handleScroll('about')}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              activeSection === 'about'
                ? 'text-[#D4F631] font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>About</span>
            {activeSection === 'about' && (
              <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#D4F631] rounded-full shadow-[0_0_8px_#D4F631]" />
            )}
          </button>

          <button
            onClick={() => handleScroll('contact')}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              activeSection === 'contact'
                ? 'text-[#D4F631] font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <span>Contact</span>
            {activeSection === 'contact' && (
              <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#D4F631] rounded-full shadow-[0_0_8px_#D4F631]" />
            )}
          </button>
        </nav>

        {/* ZONE 3: 1 Primary Action (Scrolls to Contact section) */}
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
          <nav className="flex flex-col space-y-3 text-base font-medium">
            <button
              onClick={scrollToTop}
              className={`py-2 text-left transition-colors cursor-pointer ${
                activeSection === 'home'
                  ? 'text-[#D4F631] font-bold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleScroll('services')}
              className={`py-2 text-left transition-colors cursor-pointer ${
                activeSection === 'services'
                  ? 'text-[#D4F631] font-bold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              Services (Web, SEO & AI)
            </button>
            <button
              onClick={() => handleScroll('work')}
              className={`py-2 text-left transition-colors cursor-pointer ${
                activeSection === 'work'
                  ? 'text-[#D4F631] font-bold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              Selected Work
            </button>
            <button
              onClick={() => handleScroll('about')}
              className={`py-2 text-left transition-colors cursor-pointer ${
                activeSection === 'about'
                  ? 'text-[#D4F631] font-bold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              About & Philosophy
            </button>
            <button
              onClick={() => handleScroll('contact')}
              className={`py-2 text-left transition-colors cursor-pointer ${
                activeSection === 'contact'
                  ? 'text-[#D4F631] font-bold'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              Online Business Card & Contact
            </button>
          </nav>
          <div className="pt-4 border-t border-neutral-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onContactClick();
              }}
              className="w-full py-3 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-sm tracking-wide text-center cursor-pointer"
            >
              Let&apos;s talk
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
