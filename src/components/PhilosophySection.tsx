/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage, type Language } from '../i18n/LanguageContext.tsx';
import about1Jpg from '../assets/images/about_1_conversations-1080w.jpg';
import about1Webp640 from '../assets/images/about_1_conversations-640w.webp';
import about1Webp1080 from '../assets/images/about_1_conversations-1080w.webp';
import about1Webp1440 from '../assets/images/about_1_conversations-1440w.webp';
import about2Jpg from '../assets/images/about_2_planning-1080w.jpg';
import about2Webp640 from '../assets/images/about_2_planning-640w.webp';
import about2Webp1080 from '../assets/images/about_2_planning-1080w.webp';
import about2Webp1440 from '../assets/images/about_2_planning-1440w.webp';
import about3Jpg from '../assets/images/about_3_understanding-1080w.jpg';
import about3Webp640 from '../assets/images/about_3_understanding-640w.webp';
import about3Webp1080 from '../assets/images/about_3_understanding-1080w.webp';
import about3Webp1440 from '../assets/images/about_3_understanding-1440w.webp';
import about4Jpg from '../assets/images/about_4_teamwork-1080w.jpg';
import about4Webp640 from '../assets/images/about_4_teamwork-640w.webp';
import about4Webp1080 from '../assets/images/about_4_teamwork-1080w.webp';
import about4Webp1440 from '../assets/images/about_4_teamwork-1440w.webp';
import about5Jpg from '../assets/images/about_5_building-1080w.jpg';
import about5Webp640 from '../assets/images/about_5_building-640w.webp';
import about5Webp1080 from '../assets/images/about_5_building-1080w.webp';
import about5Webp1440 from '../assets/images/about_5_building-1440w.webp';
import about6Jpg from '../assets/images/about_6_growth-1080w.jpg';
import about6Webp640 from '../assets/images/about_6_growth-640w.webp';
import about6Webp1080 from '../assets/images/about_6_growth-1080w.webp';
import about6Webp1440 from '../assets/images/about_6_growth-1440w.webp';

const CLIENT_FAQS_BY_LANG: Record<Language, Array<{ question: string; answer: string }>> = {
  en: [
    {
      question: 'How long does a website take?',
      answer: 'Typically 3 to 6 weeks with clear milestones.',
    },
    {
      question: 'What is SEO vs. Maps vs. GEO?',
      answer: 'SEO ranks pages, Maps drives local calls, and GEO helps AI search cite you.',
    },
    {
      question: 'Do you handle hosting and updates?',
      answer: 'Yes—domains, hosting, and ongoing care after launch.',
    },
  ],
  de: [
    {
      question: 'Wie lange dauert eine neue Website?',
      answer:
        'Meist drei bis sechs Wochen. Wir arbeiten in klaren Etappen und stimmen jeden wichtigen Schritt gemeinsam mit Ihnen ab.',
    },
    {
      question: 'Was unterscheidet SEO, Google Maps und GEO?',
      answer:
        'SEO bringt Ihre Seiten bei Google weiter nach vorn. Ein gepflegtes Profil auf Google Maps sorgt dafür, dass Menschen aus Ihrer Umgebung Sie direkt finden und anrufen. Und GEO hilft KI-Suchen wie ChatGPT oder Gemini, Ihr Angebot korrekt zu verstehen und weiterzuempfehlen.',
    },
    {
      question: 'Übernehmen Sie auch Hosting und laufende Pflege?',
      answer:
        'Ja, sehr gern. Auf Wunsch kümmern wir uns auch nach dem Start um Domain, Hosting, regelmäßige Updates und kleine Änderungen – damit Sie den Kopf für Ihr Geschäft frei haben.',
    },
  ],
};

interface TeamMomentMedia {
  image: string;
  webpSrcSet: string;
  width: number;
  height: number;
  objectPosition?: string;
}

const TEAM_MOMENT_MEDIA: TeamMomentMedia[] = [
  {
    image: about1Jpg,
    webpSrcSet: `${about1Webp640} 640w, ${about1Webp1080} 1080w, ${about1Webp1440} 1440w`,
    width: 1080,
    height: 607,
  },
  {
    image: about2Jpg,
    webpSrcSet: `${about2Webp640} 640w, ${about2Webp1080} 1080w, ${about2Webp1440} 1440w`,
    width: 1080,
    height: 720,
    objectPosition: 'object-[50%_18%]',
  },
  {
    image: about3Jpg,
    webpSrcSet: `${about3Webp640} 640w, ${about3Webp1080} 1080w, ${about3Webp1440} 1440w`,
    width: 1080,
    height: 608,
  },
  {
    image: about4Jpg,
    webpSrcSet: `${about4Webp640} 640w, ${about4Webp1080} 1080w, ${about4Webp1440} 1440w`,
    width: 1080,
    height: 720,
    objectPosition: 'object-[50%_20%]',
  },
  {
    image: about5Jpg,
    webpSrcSet: `${about5Webp640} 640w, ${about5Webp1080} 1080w, ${about5Webp1440} 1440w`,
    width: 1080,
    height: 720,
    objectPosition: 'object-[50%_30%]',
  },
  {
    image: about6Jpg,
    webpSrcSet: `${about6Webp640} 640w, ${about6Webp1080} 1080w, ${about6Webp1440} 1440w`,
    width: 1080,
    height: 608,
  },
];

interface TeamMomentCopy {
  title: string;
  caption: string;
  alt: string;
}

const TEAM_MOMENTS_COPY_BY_LANG: Record<Language, TeamMomentCopy[]> = {
  en: [
    {
      title: 'Real Conversations',
      caption: 'Direct, honest conversations with our clients—in plain language.',
      alt: 'Lemon Marketing team smiling and having a direct conversation with a client in a bright studio',
    },
    {
      title: 'Planning & Collaboration',
      caption: 'Clear structure, timelines, and milestones mapped out together.',
      alt: 'Team planning a website relaunch together around laptops in front of a roadmap whiteboard',
    },
    {
      title: 'Understanding Your Business',
      caption: 'Listening closely to your goals, audience, and everyday challenges.',
      alt: 'Agency team listening attentively as a client shares business goals and requirements',
    },
    {
      title: 'Teamwork & Creative Thinking',
      caption: 'Fresh ideas shaped together for a look that fits your brand.',
      alt: 'Three teammates smiling and brainstorming creative ideas together around a laptop',
    },
    {
      title: 'Building Professional Websites',
      caption: 'Clean layouts, fast performance, and careful detail before launch.',
      alt: 'Designer reviewing a new website layout on a laptop with a colleague and client',
    },
    {
      title: 'SEO, Analytics & Growth',
      caption: 'Tracking what works so your visibility and enquiries keep growing.',
      alt: 'Team discussing SEO insights, analytics charts, and growth strategy around a table',
    },
  ],
  de: [
    {
      title: 'Echte Gespräche',
      caption: 'Direkt, ehrlich und ohne Fachchinesisch – persönlich und verständlich von der ersten Minute an.',
      alt: 'Das Team von Lemon Marketing im persönlichen, offenen Gespräch mit einer Kundin im Studio',
    },
    {
      title: 'Gemeinsam planen',
      caption: 'Ein klarer Fahrplan, feste Meilensteine und transparente Schritte – damit Sie jederzeit wissen, wo wir stehen.',
      alt: 'Team plant gemeinsam einen Website-Relaunch mit Laptops vor einem Whiteboard mit Zeitplan',
    },
    {
      title: 'Erst zuhören, dann gestalten',
      caption: 'Bevor die erste Zeile entsteht, lernen wir Ihr Unternehmen, Ihre Kunden und Ihren Alltag wirklich kennen.',
      alt: 'Das Team hört aufmerksam zu, während eine Kundin ihre geschäftlichen Ziele erläutert',
    },
    {
      title: 'Ideen, die im Team reifen',
      caption: 'Gemeinsam formen wir Konzepte, die nicht von der Stange kommen, sondern zu Ihnen passen.',
      alt: 'Drei Teammitglieder tauschen sich lachend über kreative Ideen an einem Laptop aus',
    },
    {
      title: 'Aufbau – Websites mit Sorgfalt',
      caption: 'Klares Design, schnelle Technik und ein Blick fürs Detail – für einen Auftritt, auf den Sie stolz sind.',
      alt: 'Gemeinsame Durchsicht einer neuen Website auf dem Laptop',
    },
    {
      title: 'Wachstum – Sichtbar bleiben',
      caption: 'Wir schauen genau hin, was funktioniert – damit Reichweite und Anfragen Schritt für Schritt wachsen.',
      alt: 'Team bespricht SEO-Daten, Auswertungen und nächste Wachstumsschritte am Besprechungstisch',
    },
  ],
};

const CAROUSEL_SIZES =
  '(max-width: 639px) 340px, (max-width: 767px) 440px, (max-width: 1023px) 500px, 540px';

export const PhilosophySection: React.FC = () => {
  const { lang } = useLanguage();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [activeMomentIndex, setActiveMomentIndex] = useState<number>(0);
  const [preloadSlides, setPreloadSlides] = useState<boolean>(false);
  const [loadedSlides, setLoadedSlides] = useState<Record<number, boolean>>({});
  const [fallbackSlideIndex, setFallbackSlideIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const activeIndexRef = useRef<number>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const teamMoments = TEAM_MOMENTS_COPY_BY_LANG[lang];
  const clientFaqs = CLIENT_FAQS_BY_LANG[lang];
  const activeMoment = teamMoments[activeMomentIndex];

  useEffect(() => {
    activeIndexRef.current = activeMomentIndex;
    if (loadedSlides[activeMomentIndex]) {
      setFallbackSlideIndex(activeMomentIndex);
    }
  }, [activeMomentIndex, loadedSlides]);

  useEffect(() => {
    if (preloadSlides) return;
    if (typeof IntersectionObserver === 'undefined' || !sectionRef.current) {
      setPreloadSlides(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPreloadSlides(true);
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [preloadSlides]);

  const markSlideLoaded = useCallback((idx: number, imgEl?: HTMLImageElement | null) => {
    const commit = () => {
      setLoadedSlides((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
      if (activeIndexRef.current === idx) {
        setFallbackSlideIndex(idx);
      }
    };
    if (imgEl && typeof imgEl.decode === 'function') {
      imgEl.decode().then(commit, commit);
    } else {
      commit();
    }
  }, []);

  const selectMoment = (idx: number) => {
    setPreloadSlides(true);
    setActiveMomentIndex(idx);
  };

  const stepMoment = (delta: number) => {
    setPreloadSlides(true);
    setActiveMomentIndex((prev) => (prev + delta + teamMoments.length) % teamMoments.length);
  };

  const activeIsLoaded = Boolean(loadedSlides[activeMomentIndex]);
  const anyLoaded = activeIsLoaded || Boolean(loadedSlides[fallbackSlideIndex]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="scroll-mt-20 pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-14 lg:pb-20 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full space-y-16 lg:space-y-24">
        {/* Part A: About Us & Real Human Faces */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
                {lang === 'de' ? 'Über uns' : 'About Us'}
              </div>
              <h2
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                {lang === 'de' ? (
                  <>
                    Digitales Marketing. <br />
                    <span className="text-[#D4F631]">Ganz persönlich.</span>
                  </>
                ) : (
                  <>
                    Digital marketing. <br />
                    <span className="text-[#D4F631]">Made personal.</span>
                  </>
                )}
              </h2>
            </div>

            <div className="lg:col-span-6">
              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
                {lang === 'de'
                  ? 'Gute Zusammenarbeit beginnt mit einem echten Gespräch. Mit Aufbau und Wachstum verbinden wir durchdachte Websites und nachhaltige Sichtbarkeit – direkt mit den Menschen, die Ihr Projekt umsetzen, ohne Umwege und immer auf Augenhöhe.'
                  : 'Built on real conversations, face-to-face meetings, and working directly with the people crafting your site.'}
              </p>
            </div>
          </div>

          {/* Centered Responsive Showcase (Square on mobile, optimized landscape on desktop) */}
          <div
            className="mt-7 pt-7 lg:mt-8 lg:pt-8 border-t border-white/10 flex flex-col items-center text-center"
            role="region"
            aria-label={lang === 'de' ? 'Unser Ansatz und Team' : 'Our approach and team'}
          >
            {/* Accent Underline Bar */}
            <div className="w-12 h-0.5 rounded-full bg-[#D4F631] mb-5" aria-hidden="true" />

            {/* Framed Landscape Showcase with Stacked Crossfade */}
            <div className="w-full max-w-2xl flex flex-col items-center">
              <div className="relative w-full max-w-[340px] sm:max-w-none sm:w-[440px] md:w-[500px] lg:w-[540px] aspect-[16/10] rounded-xl sm:rounded-2xl border-[2.5px] border-[#D4F631] shadow-[0_0_32px_rgba(212,246,49,0.16)] bg-[#0E0E0E]">
                <div className="absolute inset-1 rounded-lg sm:rounded-xl overflow-hidden bg-neutral-900 ring-1 ring-inset ring-black/20">
                  {!anyLoaded && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-white/[0.04] animate-pulse"
                    />
                  )}
                  {TEAM_MOMENT_MEDIA.map((media, idx) => {
                    const copy = teamMoments[idx];
                    const isActive = idx === activeMomentIndex;
                    const isLoaded = Boolean(loadedSlides[idx]);
                    const isFallback = !activeIsLoaded && idx === fallbackSlideIndex && isLoaded;
                    const isVisible = (isActive && isLoaded) || isFallback;

                    return (
                      <picture
                        key={media.image}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 block w-full h-full ${
                          prefersReducedMotion ? '' : 'transition-opacity duration-300 ease-out'
                        } ${
                          isActive && isLoaded
                            ? 'opacity-100 z-10'
                            : isVisible
                              ? 'opacity-100 z-0'
                              : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      >
                        <source type="image/webp" srcSet={media.webpSrcSet} sizes={CAROUSEL_SIZES} />
                        <img
                          ref={(el) => {
                            if (el && el.complete && el.naturalWidth > 0 && !loadedSlides[idx]) {
                              markSlideLoaded(idx, el);
                            }
                          }}
                          src={media.image}
                          alt={isActive ? copy.alt : ''}
                          width={media.width}
                          height={media.height}
                          loading={preloadSlides || isActive ? 'eager' : 'lazy'}
                          fetchPriority={isActive && preloadSlides ? 'high' : 'low'}
                          decoding="async"
                          onLoad={(e) => markSlideLoaded(idx, e.currentTarget)}
                          className={`w-full h-full object-cover ${media.objectPosition ?? 'object-center'}`}
                        />
                      </picture>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMomentIndex}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center w-full"
                >
                  <h3 className="mt-4 text-xl sm:text-2xl font-bold text-white tracking-tight text-balance">
                    {activeMoment.title}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-400 max-w-md text-balance">
                    {activeMoment.caption}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Pagination Dots */}
              <div
                className="mt-4 flex items-center justify-center gap-2.5"
                role="tablist"
                aria-label={lang === 'de' ? 'Einblick auswählen' : 'Select team highlight'}
              >
                {teamMoments.map((moment, idx) => {
                  const isActive = idx === activeMomentIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={moment.title}
                      onClick={() => selectMoment(idx)}
                      className={`rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] ${
                        isActive
                          ? 'w-2.5 h-2.5 bg-white'
                          : 'w-2 h-2 bg-neutral-600 hover:bg-neutral-400'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Prev / Next Circular Controls */}
              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => stepMoment(-1)}
                  aria-label={lang === 'de' ? 'Vorheriger Einblick' : 'Previous team highlight'}
                  className="w-10 h-10 rounded-full bg-[#D4F631] text-[#0A0A0A] hover:bg-[#c4e622] active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-md shadow-[#D4F631]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronLeft size={18} className="stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMoment(1)}
                  aria-label={lang === 'de' ? 'Nächster Einblick' : 'Next team highlight'}
                  className="w-10 h-10 rounded-full bg-[#D4F631] text-[#0A0A0A] hover:bg-[#c4e622] active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-md shadow-[#D4F631]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronRight size={18} className="stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="pt-12 lg:pt-16 border-t border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#D4F631] leading-tight">
                FAQ
              </h3>
            </div>

            <div className="lg:col-span-8 divide-y divide-white/10 border-t border-b border-white/10">
              {clientFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none"
                    >
                      <span
                        className={`text-sm sm:text-base font-bold transition-colors ${
                          isOpen ? 'text-[#D4F631]' : 'text-white group-hover:text-[#D4F631]'
                        }`}
                      >
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-neutral-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#D4F631]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm text-neutral-300 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
