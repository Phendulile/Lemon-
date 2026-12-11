/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import teamFaceConversation from '../assets/images/team_face_conversation_1796978977828.jpg';
import teamFaceConversationWebp480 from '../assets/images/team_face_conversation_1796978977828-480w.webp';
import teamFaceConversationWebp800 from '../assets/images/team_face_conversation_1796978977828-800w.webp';
import teamFaceConversationWebp from '../assets/images/team_face_conversation_1796978977828.webp';
import teamFaceMeeting from '../assets/images/team_face_meeting_1796978978811.jpg';
import teamFaceMeetingWebp480 from '../assets/images/team_face_meeting_1796978978811-480w.webp';
import teamFaceMeetingWebp800 from '../assets/images/team_face_meeting_1796978978811-800w.webp';
import teamFaceMeetingWebp from '../assets/images/team_face_meeting_1796978978811.webp';
import teamFaceCollaboration from '../assets/images/team_face_collaboration_1796978979130.jpg';
import teamFaceCollaborationWebp480 from '../assets/images/team_face_collaboration_1796978979130-480w.webp';
import teamFaceCollaborationWebp800 from '../assets/images/team_face_collaboration_1796978979130-800w.webp';
import teamFaceCollaborationWebp from '../assets/images/team_face_collaboration_1796978979130.webp';

const CLIENT_FAQS = [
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
];

const TEAM_MOMENTS = [
  {
    title: 'Real Conversations',
    caption: 'Honest planning in plain language.',
    image: teamFaceConversation,
    webpSrcSet: `${teamFaceConversationWebp480} 480w, ${teamFaceConversationWebp800} 800w, ${teamFaceConversationWebp} 1200w`,
    alt: 'Lemon Marketing strategists talking warmly with a client in the studio',
  },
  {
    title: 'Face-to-Face Meetings',
    caption: 'Meet directly with our team.',
    image: teamFaceMeeting,
    webpSrcSet: `${teamFaceMeetingWebp480} 480w, ${teamFaceMeetingWebp800} 800w, ${teamFaceMeetingWebp} 1200w`,
    alt: 'Boutique agency founder and strategist meeting face-to-face over coffee',
  },
  {
    title: 'Close Collaboration',
    caption: 'Built together from idea to launch.',
    image: teamFaceCollaboration,
    webpSrcSet: `${teamFaceCollaborationWebp480} 480w, ${teamFaceCollaborationWebp800} 800w, ${teamFaceCollaborationWebp} 1200w`,
    alt: 'Creative director and developer smiling while reviewing typography together',
  },
];

export const PhilosophySection: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [activeMomentIndex, setActiveMomentIndex] = useState<number>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const activeMoment = TEAM_MOMENTS[activeMomentIndex];

  const stepMoment = (delta: number) => {
    setActiveMomentIndex((prev) => (prev + delta + TEAM_MOMENTS.length) % TEAM_MOMENTS.length);
  };

  return (
    <section
      id="about"
      className="scroll-mt-20 pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-14 lg:pb-20 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full space-y-16 lg:space-y-24">
        {/* Part A: About Us & Real Human Faces */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
                About Us
              </div>
              <h2
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Digital marketing. <br />
                <span className="text-[#D4F631]">Made personal.</span>
              </h2>
            </div>

            <div className="lg:col-span-6">
              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
                Built on real conversations, face-to-face meetings, and working directly with the people crafting your site.
              </p>
            </div>
          </div>

          {/* Centered Responsive Showcase (Square on mobile, optimized landscape on desktop) */}
          <div
            className="mt-7 pt-7 lg:mt-8 lg:pt-8 border-t border-white/10 flex flex-col items-center text-center"
            role="region"
            aria-label="Our approach and team"
          >
            {/* Accent Underline Bar */}
            <div className="w-12 h-0.5 rounded-full bg-[#D4F631] mb-5" aria-hidden="true" />

            {/* Framed Portrait + Slide Transition */}
            <div className="w-full max-w-2xl flex flex-col items-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMoment.title}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center w-full"
                >
                  <div className="relative w-52 h-52 sm:w-[400px] md:w-[440px] lg:w-[460px] sm:h-auto sm:aspect-[4/3] rounded-xl sm:rounded-2xl p-1 border-[2.5px] border-[#D4F631] shadow-[0_0_32px_rgba(212,246,49,0.16)] bg-[#0E0E0E]">
                    <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden bg-neutral-900">
                      <picture className="block w-full h-full">
                        <source
                          type="image/webp"
                          srcSet={activeMoment.webpSrcSet}
                          sizes="(max-width: 639px) 224px, 460px"
                        />
                        <img
                          src={activeMoment.image}
                          alt={activeMoment.alt}
                          width={1200}
                          height={896}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center"
                        />
                      </picture>
                    </div>
                  </div>

                  <h3 className="mt-4 text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {activeMoment.title}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-400">
                    {activeMoment.caption}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Pagination Dots */}
              <div className="mt-4 flex items-center justify-center gap-2.5" role="tablist" aria-label="Select team highlight">
                {TEAM_MOMENTS.map((moment, idx) => {
                  const isActive = idx === activeMomentIndex;
                  return (
                    <button
                      key={moment.title}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={moment.title}
                      onClick={() => setActiveMomentIndex(idx)}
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
                  aria-label="Previous team highlight"
                  className="w-10 h-10 rounded-full bg-[#D4F631] text-[#0A0A0A] hover:bg-[#c4e622] active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-md shadow-[#D4F631]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronLeft size={18} className="stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMoment(1)}
                  aria-label="Next team highlight"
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
              {CLIENT_FAQS.map((faq, idx) => {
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
