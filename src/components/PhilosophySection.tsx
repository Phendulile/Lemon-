/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage, type Language } from '../i18n/LanguageContext.tsx';
import about1HdJpg from '../assets/images/about_conversations_hd_1797611097659.jpg';
import about1HdWebp from '../assets/images/about_conversations_hd-1264w.webp';
import about2Webp1080 from '../assets/images/about_2_planning-1080w.webp';
import about2Webp1440 from '../assets/images/about_2_planning-1440w.webp';
import about2Webp1920 from '../assets/images/about_2_planning-1920w.webp';
import about3Webp1080 from '../assets/images/about_3_understanding-1080w.webp';
import about3Webp1440 from '../assets/images/about_3_understanding-1440w.webp';
import about3Webp1920 from '../assets/images/about_3_understanding-1920w.webp';
import about4Webp1080 from '../assets/images/about_4_teamwork-1080w.webp';
import about4Webp1440 from '../assets/images/about_4_teamwork-1440w.webp';
import about4Webp1920 from '../assets/images/about_4_teamwork-1920w.webp';
import about5HdJpg from '../assets/images/about_building_hd_1797611097468.jpg';
import about5HdWebp from '../assets/images/about_building_hd-1264w.webp';
import about6Webp1080 from '../assets/images/about_6_growth-1080w.webp';
import about6Webp1440 from '../assets/images/about_6_growth-1440w.webp';
import about6Webp1920 from '../assets/images/about_6_growth-1920w.webp';
import about7HdJpg from '../assets/images/about_communication_hd_1797611096790.jpg';
import about7HdWebp from '../assets/images/about_communication_hd-1264w.webp';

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
      question: 'Wie lange dauert es, bis meine neue Website online ist?',
      answer:
        'In der Regel dauert es drei bis sechs Wochen. Wir planen die Etappen von Anfang an und stimmen die Zwischenergebnisse mit Ihnen ab.',
    },
    {
      question: 'Was unterscheidet SEO, Google Maps und GEO?',
      answer:
        'Mit SEO verbessern Sie die Chancen, in der Google-Suche weiter oben zu erscheinen. Ein gepflegtes Google-Unternehmensprofil hilft Kunden aus der Region, Sie auf Google Maps zu finden und direkt zu kontaktieren. Bei GEO geht es darum, dass KI-Dienste wie ChatGPT oder Gemini Ihr Angebot verstehen und in passenden Antworten nennen können.',
    },
    {
      question: 'Übernehmen Sie auch Hosting und laufende Pflege?',
      answer:
        'Ja. Auf Wunsch kümmern wir uns um Ihre Domain und das Hosting. Auch nach dem Start übernehmen wir Updates und passen Ihre Website bei Bedarf an.',
    },
  ],
};

interface TeamMomentMedia {
  image: string;
  webpSrcSet?: string;
  width: number;
  height: number;
  objectPositionClass?: string;
}

const TEAM_MOMENT_MEDIA: TeamMomentMedia[] = [
  {
    image: about1HdJpg,
    webpSrcSet: `${about1HdWebp} 1264w`,
    width: 1264,
    height: 848,
  },
  {
    image: '/pexels-diva-plavalaguna-6937933 (2).jpg',
    webpSrcSet: `${about2Webp1080} 1080w, ${about2Webp1440} 1440w, ${about2Webp1920} 1920w`,
    width: 3507,
    height: 5260,
  },
  {
    image: '/pexels-shvets-production-7516357.jpg',
    webpSrcSet: `${about3Webp1080} 1080w, ${about3Webp1440} 1440w, ${about3Webp1920} 1920w`,
    width: 6000,
    height: 4000,
  },
  {
    image: '/pexels-silverkblack-39219944.jpg',
    webpSrcSet: `${about4Webp1080} 1080w, ${about4Webp1440} 1440w, ${about4Webp1920} 1920w`,
    width: 3840,
    height: 2160,
  },
  {
    image: about5HdJpg,
    webpSrcSet: `${about5HdWebp} 1264w`,
    width: 1264,
    height: 848,
  },
  {
    image: '/pexels-yankrukov-7693745 (3).jpg',
    webpSrcSet: `${about6Webp1080} 1080w, ${about6Webp1440} 1440w, ${about6Webp1920} 1920w`,
    width: 6000,
    height: 4000,
  },
  {
    image: about7HdJpg,
    webpSrcSet: `${about7HdWebp} 1264w`,
    width: 1264,
    height: 848,
    objectPositionClass: 'object-[50%_20%]',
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
      alt: 'Two colleagues talking across a desk with laptops in a bright office',
    },
    {
      title: 'Planning & Collaboration',
      caption: 'Clear structure, timelines, and milestones mapped out together.',
      alt: 'A hand writing ideas on a planning whiteboard',
    },
    {
      title: 'Understanding Your Business',
      caption: 'Listening closely to your goals, audience, and everyday challenges.',
      alt: 'A person talking with a woman over a video call',
    },
    {
      title: 'Teamwork & Creative Thinking',
      caption: 'Fresh ideas shaped together for a look that fits your brand.',
      alt: 'Two colleagues reviewing a design on a desktop screen',
    },
    {
      title: 'Building Professional Websites',
      caption: 'Clean layouts, fast performance, and careful detail before launch.',
      alt: 'Two colleagues working at a bank of computer screens',
    },
    {
      title: 'SEO, Analytics & Growth',
      caption: 'Tracking what works so your visibility and enquiries keep growing.',
      alt: 'Two people reviewing printed charts beside a laptop',
    },
    {
      title: 'Personal Communication',
      caption:
        'Good collaboration starts with an open conversation. We listen, understand your goals and discuss the next steps directly with you.',
      alt: 'Team member wearing a headset during a personal client conversation',
    },
  ],
  de: [
    {
      title: 'Echte Gespräche',
      caption: 'Wir sprechen von Anfang an offen und verständlich mit Ihnen.',
      alt: 'Zwei Personen im Gespräch an einem Schreibtisch mit Laptops in einem hellen Büro',
    },
    {
      title: 'Gemeinsam planen',
      caption: 'Sie wissen, was als Nächstes ansteht und bis wann wir es umsetzen.',
      alt: 'Eine Hand notiert Ideen auf einem Whiteboard',
    },
    {
      title: 'Zuhören und verstehen',
      caption: 'Bevor die erste Zeile entsteht, lernen wir Ihr Unternehmen, Ihre Kunden und Ihren Alltag wirklich kennen.',
      alt: 'Eine Person spricht per Videoanruf mit einer Frau',
    },
    {
      title: 'Ideen im Team entwickeln',
      caption: 'Wir entwickeln im Team ein Konzept, das zu Ihrer Marke passt.',
      alt: 'Zwei Personen besprechen einen Entwurf am Bildschirm',
    },
    {
      title: 'Design und Entwicklung',
      caption: 'Wir gestalten und entwickeln Ihre Website und prüfen vor dem Start auch die kleinen Details.',
      alt: 'Zwei Kollegen arbeiten an mehreren Bildschirmen',
    },
    {
      title: 'Sichtbarkeit messen und verbessern',
      caption: 'Wir prüfen regelmäßig, wie gut Sie gefunden werden und welche Maßnahmen mehr passende Anfragen bringen.',
      alt: 'Zwei Personen werten Diagramme neben einem Laptop aus',
    },
    {
      title: 'Persönlicher Austausch',
      caption:
        'Gute Zusammenarbeit beginnt mit einem offenen Gespräch. Wir hören Ihnen zu, verstehen Ihre Ziele und stimmen die nächsten Schritte direkt mit Ihnen ab – persönlich und unkompliziert.',
      alt: 'Ansprechpartnerin mit Headset im persönlichen Gespräch',
    },
  ],
};

const CAROUSEL_SIZES = '(max-width: 639px) 440px, (max-width: 1023px) 680px, 720px';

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
                  ? 'Wir lernen Sie und Ihr Unternehmen persönlich kennen. Vom ersten Gespräch bis zur laufenden Betreuung haben Sie direkten Kontakt zu den Menschen, die Ihre Website gestalten.'
                  : 'Built on real conversations, face-to-face meetings, and working directly with the people crafting your site.'}
              </p>
            </div>
          </div>

          {/* Centered Responsive Showcase (Square on mobile, optimized landscape on desktop) */}
          <div
            className="mt-7 pt-7 lg:mt-8 lg:pt-8 border-t border-white/10 flex flex-col items-center text-center"
            role="region"
            aria-label={lang === 'de' ? 'Unser Team und unsere Arbeitsweise' : 'Our approach and team'}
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
                        {media.webpSrcSet && (
                          <source type="image/webp" srcSet={media.webpSrcSet} sizes={CAROUSEL_SIZES} />
                        )}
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
                          referrerPolicy="no-referrer"
                          onLoad={(e) => markSlideLoaded(idx, e.currentTarget)}
                          className={`w-full h-full object-cover ${media.objectPositionClass ?? 'object-center'}`}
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
                  <p className="mt-1 text-sm text-neutral-400 max-w-lg text-balance">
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
