/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { ServicesSection } from './components/ServicesSection.tsx';
import { WorkSection } from './components/WorkSection.tsx';
import { PhilosophySection } from './components/PhilosophySection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { LegalModal } from './components/LegalModal.tsx';

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('Bespoke Website');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [legalModalType, setLegalModalType] = useState<'impressum' | 'privacy' | null>(null);

  // High-performance scroll spy: detects which section is currently in view
  useEffect(() => {
    const sectionIds = ['contact', 'about', 'work', 'services', 'home'];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150; // Offset for 80px sticky header

      // Near bottom of page -> contact section
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70) {
        setActiveSection('contact');
        return;
      }

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && scrollPosition >= el.offsetTop) {
          setActiveSection(id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToContact = () => {
    scrollToSection('contact');
  };

  const scrollToServices = () => {
    scrollToSection('services');
  };

  const handleSelectService = (serviceName: string) => {
    setSelectedService(serviceName);
    scrollToContact();
  };

  const handleInquireProject = (projectName: string) => {
    setSelectedService(`Project: ${projectName}`);
    scrollToContact();
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F3F4F6] selection:bg-[#D4F631] selection:text-[#0A0A0A] relative flex flex-col font-sans">
      {/* Sticky Top Header with dynamic active section highlight in #D4F631 */}
      <Header
        activeSection={activeSection}
        onContactClick={scrollToContact}
        onNavigateSection={scrollToSection}
      />

      {/* Main Content Area: Continuous One-Page Layout */}
      <main className="flex-1 flex flex-col">
        {/* Section 1: Hero */}
        <Hero
          onCtaClick={scrollToContact}
          onExploreClick={scrollToServices}
        />

        {/* Section 2: Core Capabilities (Websites, SEO & GEO, AI Automations) */}
        <ServicesSection onSelectService={handleSelectService} />

        {/* Section 3: Selected Work */}
        <WorkSection onInquireProject={handleInquireProject} />

        {/* Section 4: Philosophy & 4 Core Principles */}
        <PhilosophySection onContactClick={scrollToContact} />

        {/* Section 5: Online Business Card & Point of Contact */}
        <ContactSection initialService={selectedService} />
      </main>

      {/* Minimalist Agency Footer */}
      <Footer
        onOpenLegal={(type) => setLegalModalType(type)}
        onContactClick={scrollToContact}
      />

      {/* Impressum & Datenschutz Legal Modal */}
      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}
