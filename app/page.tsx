'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MarketingCopyData } from '@/lib/types';
import { defaultMarketingCopy } from '@/lib/marketingData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { PricingSection } from './components/PricingSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';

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

  const handleSelectPlan = (plan: 'free' | 'premium') => {
    if (plan === 'free') {
      handleGoToStudio();
    } else {
      alert('Redirecting to Premium Plan checkout ($9.99/month). Cancel anytime!');
    }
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

        <PricingSection
          data={copyData.pricing_section}
          freeTier={copyData.free_tier}
          premiumTier={copyData.premium_tier}
          onSelectPlan={handleSelectPlan}
        />

        <TestimonialsSection testimonials={copyData.testimonials} />

        <FaqSection faq={copyData.faq} />
      </main>

      <FooterSection data={copyData.footer} />
    </div>
  );
}
