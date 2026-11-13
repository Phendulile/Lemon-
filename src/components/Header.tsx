/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LemonLogo } from './LemonLogo.tsx';
import { Menu, X, ArrowRight } from 'lucide-react';

interface HeaderProps {
  onContactClick: () => void;
  onNavigateSection?: (sectionId: string) => void;
  activeSection?: string;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  onContactClick,
  onNavigateSection,
  activeSection = 'home',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScroll = (id: string) => {
    setMobileMenuOpen(false);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#0A0A0A]/90 border-b border-white/5 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
        {/* ZONE 1: Brand Wordmark */}
        <button
          onClick={() => handleScroll('home')}
          className="flex items-center select-none group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-lg text-left cursor-pointer whitespace-nowrap"
          aria-label="Lemon Marketing Home"
        >
          <LemonLogo size="md" />
        </button>

        {/* ZONE 2: Five Main Navigation Sections with #D4F631 Scroll-Spy Highlight */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-10 text-sm font-medium"
          aria-label="Main Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleScroll(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#D4F631] ${
                  isActive
                    ? 'text-[#D4F631] font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-[#D4F631] rounded-full shadow-[0_0_8px_#D4F631]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* ZONE 3: Primary Action CTA */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={onContactClick}
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-xs tracking-wide hover:bg-[#c4e622] active:scale-[0.98] transition-all cursor-pointer shadow-md whitespace-nowrap shrink-0"
          >
            <span>Let&apos;s Talk</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-800 bg-[#0A0A0A] px-6 py-6 space-y-4">
          <nav className="flex flex-col space-y-2 text-base font-medium">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleScroll(item.id)}
                  className={`py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#D4F631] font-bold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="pt-4 border-t border-neutral-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onContactClick();
              }}
              className="w-full py-3 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight size={15} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
