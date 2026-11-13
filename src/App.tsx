/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { IntroSection, type ServiceId } from './components/IntroSection.tsx';
import { ServicesSection } from './components/ServicesSection.tsx';
import { WorkSection } from './components/WorkSection.tsx';
import { PhilosophySection } from './components/PhilosophySection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { LegalModal } from './components/LegalModal.tsx';
import { ScrollPeelingLemon3D } from './components/ScrollPeelingLemon3D.tsx';

export default function App() {
  const [selectedContactService, setSelectedContactService] = useState<string>('Website Development');
  const [activeServiceCategory, setActiveServiceCategory] = useState<ServiceId>('build');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [legalModalType, setLegalModalType] = useState<'impressum' | 'privacy' | null>(null);

  // High-performance scroll spy: highlights the active nav item in #D4F631
  useEffect(() => {
    const sectionIds = ['contact', 'about', 'work', 'services', 'home'];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;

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
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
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

  const handleLearnMoreService = (serviceId: ServiceId) => {
    setActiveServiceCategory(serviceId);
    scrollToSection('services');
  };

  const handleSelectContactService = (serviceOption: string) => {
    setSelectedContactService(serviceOption);
    scrollToContact();
  };

  const handleInquireProject = (projectName: string) => {
    setSelectedContactService('Website Development');
    scrollToContact();
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F3F4F6] selection:bg-[#D4F631] selection:text-[#0A0A0A] relative flex flex-col font-sans">
      <Header
        activeSection={activeSection}
        onContactClick={scrollToContact}
        onNavigateSection={scrollToSection}
      />

      {/* Floating 3D Lemon that sits in the Hero & progressively peels as you scroll */}
      <ScrollPeelingLemon3D />

      <main className="flex-1 flex flex-col">
        {/* Hero */}
        <Hero
          onCtaClick={scrollToContact}
          onExploreClick={scrollToServices}
        />

        {/* Introduction & Our Services Overview (BUILD / GROW / AUTOMATE / CONNECT) */}
        <IntroSection onLearnMoreService={handleLearnMoreService} />

        {/* Detailed Services Breakdown */}
        <ServicesSection
          activeServiceId={activeServiceCategory}
          onChangeActiveService={setActiveServiceCategory}
          onSelectService={handleSelectContactService}
        />

        {/* Selected Work Portfolio */}
        <WorkSection onInquireProject={handleInquireProject} />

        {/* About Us, Our Approach, Why Lemon Marketing & Final CTA */}
        <PhilosophySection onContactClick={scrollToContact} />

        {/* Contact Page Section & Digital Business Card */}
        <ContactSection initialService={selectedContactService} />
      </main>

      <Footer
        onOpenLegal={(type) => setLegalModalType(type)}
        onNavigateSection={scrollToSection}
        onSelectServiceCategory={handleLearnMoreService}
      />

      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}
