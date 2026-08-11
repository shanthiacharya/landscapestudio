'use client';

import React, { useState } from 'react';
import { FaqItem } from '@/lib/types';
import { ChevronDown, HelpCircle, MessageSquare } from 'lucide-react';

interface FaqSectionProps {
  faq: FaqItem[];
}

export const FaqSection: React.FC<FaqSectionProps> = ({ faq }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 md:py-28 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline/20 text-xs font-semibold text-secondary">
            <HelpCircle className="w-4 h-4 text-primary" />
            <span>Got Questions?</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-normal text-on-surface tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-on-surface-variant font-sans-body">
            Everything you need to know about LandscapeAI design plans, native plant matching, and contractor PDF estimates.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4 text-left">
          {faq.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isOpen
                    ? 'bg-white border-primary shadow-md ring-1 ring-primary/20'
                    : 'bg-surface-container/70 border-outline/20 hover:bg-white/80'
                }`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span className="font-serif-display font-bold text-lg sm:text-xl text-on-surface">
                    {item.question}
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                    isOpen ? 'bg-primary text-white rotate-180' : 'bg-surface-container-highest text-secondary'
                  }`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-0 text-sm sm:text-base text-on-surface-variant font-sans-body leading-relaxed border-t border-outline/10 mt-1">
                    <p className="pt-3">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Support Callout Banner */}
        <div className="mt-14 p-6 rounded-2xl bg-surface-container-low border border-outline/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary text-white flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-on-surface">Have a custom yard or commercial project?</h4>
              <p className="text-xs text-on-surface-variant">Our AI landscape architects and horticultural support team are available 24/7.</p>
            </div>
          </div>

          <button
            onClick={() => alert("Our support team is ready to assist! Email us at support@landscape.ai")}
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition-colors shrink-0 shadow-xs"
          >
            Contact Support
          </button>
        </div>

      </div>
    </section>
  );
};
