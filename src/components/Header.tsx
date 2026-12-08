/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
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
  { id: 'work', label: 'What we do' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  onContactClick,
  onNavigateSection,
  activeSection = 'home',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sheenX: 50, hovered: false });
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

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

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = headerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1..1
    setTilt({
      rx: -ny * 8,
      ry: nx * 12,
      sheenX: ((e.clientX - rect.left) / rect.width) * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, sheenX: 50, hovered: false });
  };

  return (
    <header
      ref={headerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="sticky top-0 z-40 w-full bg-[#0A0A0A] border-b border-white/10 transition-colors overflow-hidden"
    >
      {/* Dynamic 3D Specular Rim Sheen across Header Surface */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovered ? 1 : 0.25,
          background: `radial-gradient(420px circle at ${tilt.sheenX}% 50%, rgba(212, 246, 49, 0.11), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
        {/* ZONE 1: 3D Depth Interactive Brand Wordmark */}
        <button
          onClick={() => handleScroll('home')}
          className="flex items-center select-none group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-lg text-left cursor-pointer whitespace-nowrap"
          style={{
            perspective: '600px',
          }}
          aria-label="Lemon Marketing Home"
        >
          <div
            className="transition-transform duration-200 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.hovered ? 6 : 0}px)`,
              filter: tilt.hovered
                ? 'drop-shadow(0 8px 16px rgba(212, 246, 49, 0.22))'
                : 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.5))',
            }}
          >
            <LemonLogo size="md" />
          </div>
        </button>

        {/* ZONE 2: Five Main Navigation Sections with #D4F631 Scroll-Spy Highlight */}
        <nav
          className="hidden md:flex items-center gap-5 lg:gap-10 text-[13px] lg:text-sm font-medium"
          aria-label="Main Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleScroll(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#D4F631] hover:-translate-y-0.5 ${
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

        {/* ZONE 3: Primary Action CTA (Hidden on Mobile, Inside Menu Drawer) */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={onContactClick}
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-xs tracking-wide hover:bg-[#c4e622] active:scale-[0.98] transition-all cursor-pointer shadow-md whitespace-nowrap shrink-0"
          >
            <span>Let&apos;s talk</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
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
              <span>Let&apos;s talk</span>
              <ArrowRight size={15} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
