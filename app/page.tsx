'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MarketingCopyData } from '@/lib/types';
import { defaultMarketingCopy } from '@/lib/marketingData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();
  const [copyData, setCopyData] = useState<MarketingCopyData>(defaultMarketingCopy);

  useEffect(() => {
    fetch('/api/marketing-copy')
      .then((res) => {
        if (!res.ok) throw new Error('API failed');
        return res.json();
      })
      .then((data) => {
        if (data && data.hero) {
          setCopyData(data);
        }
      })
      .catch((err) => {
        console.log('Using default marketing copy:', err);
      });
  }, []);

  const handleGoToStudio = () => {
    router.push('/builder');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface selection:bg-primary/20 selection:text-primary">
      <Navbar
        onOpenVisualizer={handleGoToStudio}
        onNavigateToStudio={handleGoToStudio}
      />

      <main className="flex-1">
        <HeroSection
          data={copyData.hero}
          onPrimaryCtaClick={handleGoToStudio}
        />

        <HowItWorksSection
          steps={copyData.how_it_works}
          onTryStep={handleGoToStudio}
        />

        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-serif-display font-bold mb-4">
              $0 to explore. $29 one-time to build your yard project.
            </h2>
            <p className="text-on-surface-variant mb-8 max-w-xl mx-auto">
              No subscriptions, no hidden fees. Start free, upgrade only when you&apos;re ready to plan.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 mb-10 text-sm font-medium text-on-surface">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                3 free concepts to start
              </span>
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                Up to 5 saved projects
              </span>
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                Contractor-ready PDF
              </span>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-all shadow-sm hover:shadow-md"
            >
              <span>See Full Pricing</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <TestimonialsSection testimonials={copyData.testimonials} />

        <FaqSection faq={copyData.faq} />
      </main>

      <FooterSection data={copyData.footer} />
    </div>
  );
}
