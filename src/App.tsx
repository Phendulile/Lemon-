/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.tsx';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { type CustomSiteDraft } from './components/BuildReelPlayer.tsx';
import { ServicesSection, type ServiceId } from './components/ServicesSection.tsx';
import { SeoCheckerSection } from './components/SeoCheckerSection.tsx';
import { WorkSection } from './components/WorkSection.tsx';
import { PhilosophySection } from './components/PhilosophySection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';

const ProjectBriefModal = lazy(() =>
  import('./components/ProjectBriefModal.tsx').then((m) => ({ default: m.ProjectBriefModal }))
);
const BlankToBuiltSection = lazy(() =>
  import('./components/BlankToBuiltSection.tsx').then((m) => ({ default: m.BlankToBuiltSection }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal.tsx').then((m) => ({ default: m.LegalModal }))
);

function AppContent() {
  const { lang } = useLanguage();
  const [selectedContactService, setSelectedContactService] = useState<string>(
    'Website Development & Management'
  );
  const [prefilledWebsite, setPrefilledWebsite] = useState<string | undefined>(undefined);
  const [prefilledCompany, setPrefilledCompany] = useState<string | undefined>(undefined);
  const [prefilledMessage, setPrefilledMessage] = useState<string | undefined>(undefined);
  const [activeServiceCategory, setActiveServiceCategory] = useState<ServiceId | null>(null);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [legalModalType, setLegalModalType] = useState<'impressum' | 'privacy' | null>(null);
  const [isBriefModalOpen, setIsBriefModalOpen] = useState<boolean>(false);
  const [isBuilderOpen, setIsBuilderOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#studio'
  );

  // High-performance scroll spy: highlights the active nav item in #D4F631
  useEffect(() => {
    const sectionIds = ['contact', 'about', 'work', 'services', 'home'];

    const handleScroll = () => {
      if (window.scrollY <= 4) {
        setActiveSection('home');
        return;
      }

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
    if (window.scrollY > 4) {
      handleScroll();
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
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

  const openProjectBriefModal = () => {
    setIsBriefModalOpen(true);
  };

  const scrollToWork = () => {
    scrollToSection('work');
  };

  useEffect(() => {
    if (!isBuilderOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.location.hash !== '#studio') {
      window.history.pushState({ studio: true }, '', '#studio');
    }

    const onPopState = () => {
      if (window.location.hash !== '#studio') {
        setIsBuilderOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', onPopState);
    };
  }, [isBuilderOpen]);

  const handleCloseInteractiveStudio = () => {
    setIsBuilderOpen(false);
    if (window.location.hash === '#studio') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleStartFromDraft = (draft: CustomSiteDraft) => {
    setSelectedContactService('Website Development & Management');
    setPrefilledCompany(draft.businessName);
    const extras = [
      draft.surfaceTheme
        ? lang === 'de'
          ? `Design: ${draft.surfaceTheme}`
          : `${draft.surfaceTheme} theme`
        : null,
      draft.accentHex
        ? lang === 'de'
          ? `Akzentfarbe: ${draft.accentHex}`
          : `accent ${draft.accentHex}`
        : null,
      draft.hasBackgroundImage
        ? lang === 'de'
          ? 'eigenes Hintergrundbild'
          : 'custom background image'
        : null,
    ]
      .filter(Boolean)
      .join(', ');
    setPrefilledMessage(
      lang === 'de'
        ? `Im Studio habe ich einen Entwurf (${draft.templateName}${extras ? ` · ${extras}` : ''}) mit der Überschrift „${draft.headline}“ erstellt. Daraus möchte ich eine Website für mein Unternehmen entwickeln lassen.`
        : `I customized my site in the studio (${draft.templateName}${extras ? ` · ${extras}` : ''}) with the headline "${draft.headline}" and would like to build a website for my business.`
    );
    handleCloseInteractiveStudio();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToContact();
      });
    });
  };

  const handleFixWithLemon = (domain: string, findingsSummary: string) => {
    setSelectedContactService('SEO, GEO & Google Business Profile');
    setPrefilledWebsite(domain);
    setPrefilledMessage(findingsSummary);
    scrollToContact();
  };

  const handleLearnMoreService = (serviceId: ServiceId) => {
    setActiveServiceCategory(serviceId);
    scrollToSection('services');
  };

  const handleInquireProject = (serviceOption: string) => {
    setSelectedContactService(serviceOption);
    setIsBriefModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F3F4F6] selection:bg-[#D4F631] selection:text-[#0A0A0A] relative flex flex-col font-sans">
      <Header
        activeSection={activeSection}
        onContactClick={openProjectBriefModal}
        onNavigateSection={scrollToSection}
      />

      <main className="flex-1 flex flex-col">
        {/* 01 Hero */}
        <Hero
          onCtaClick={openProjectBriefModal}
          onWorkClick={scrollToWork}
        />

        {/* From Blank to Built — Full-page interactive website studio when accessed via #studio */}
        {isBuilderOpen && (
          <Suspense fallback={null}>
            <BlankToBuiltSection
              onStartProject={handleStartFromDraft}
              onClose={handleCloseInteractiveStudio}
            />
          </Suspense>
        )}

        {/* 02 Detailed Services Breakdown (BUILD & GROW) */}
        <ServicesSection
          activeServiceId={activeServiceCategory}
          onChangeActiveService={setActiveServiceCategory}
        />

        {/* 03 Live SEO & AI Visibility Checker */}
        <SeoCheckerSection onFixWithLemon={handleFixWithLemon} />

        {/* 04 Portfolio / Selected Work */}
        <WorkSection onInquireProject={handleInquireProject} />

        {/* 05 About */}
        <PhilosophySection />

        {/* Contact Section */}
        <ContactSection
          initialService={selectedContactService}
          initialWebsite={prefilledWebsite}
          initialCompany={prefilledCompany}
          initialMessage={prefilledMessage}
        />
      </main>

      <Footer
        onOpenLegal={(type) => setLegalModalType(type)}
        onNavigateSection={scrollToSection}
        onSelectServiceCategory={handleLearnMoreService}
      />

      {isBriefModalOpen && (
        <Suspense fallback={null}>
          <ProjectBriefModal
            isOpen={isBriefModalOpen}
            onClose={() => setIsBriefModalOpen(false)}
            initialService={selectedContactService}
            initialWebsite={prefilledWebsite}
            initialCompany={prefilledCompany}
            initialMessage={prefilledMessage}
          />
        </Suspense>
      )}

      {legalModalType && (
        <Suspense fallback={null}>
          <LegalModal
            type={legalModalType}
            onClose={() => setLegalModalType(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
