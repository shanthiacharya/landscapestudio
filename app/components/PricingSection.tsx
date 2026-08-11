'use client';

import React, { useState } from 'react';
import { PricingSectionData, TierData } from '@/lib/types';
import { Check, Zap, Sparkles, FileText, ArrowRight, Download, TreeDeciduous, ShieldCheck } from 'lucide-react';

interface PricingSectionProps {
  data: PricingSectionData;
  freeTier: TierData;
  premiumTier: TierData;
  onSelectPlan: (plan: 'free' | 'premium') => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  data,
  freeTier,
  premiumTier,
  onSelectPlan,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const priceFormatted = billingCycle === 'annual' ? '$7.99/month' : '$9.99/month';

  const comparisonRows = [
    { feature: "3D Design Projects", free: "5 Active Projects", premium: "Unlimited Projects" },
    { feature: "AI Plant & USDA Zone Matching", free: "Standard Native Finder", premium: "Advanced Microclimate Precision" },
    { feature: "Nursery Shopping List", free: "Included", premium: "Included with Live Price Tracking" },
    { feature: "Itemized Contractor PDF Estimates", free: "—", premium: "Included (Customizable Rates)" },
    { feature: "Pro CAD / Blueprint Export", free: "—", premium: "PNG, SVG, CAD & High-Res PDF" },
    { feature: "Custom Client Branding & Logos", free: "—", premium: "Full White-Label Rights" },
    { feature: "Priority 3D AI Rendering Speed", free: "Standard Queue", premium: "Instant High-Priority GPU" }
  ];

  return (
    <section id="pricing" className="py-20 md:py-28 bg-surface relative">
      {/* Invisible anchor for #features navigation link */}
      <div id="features" className="absolute -top-20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline/20 text-xs font-semibold text-secondary">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Tailored Plans for Every Designer</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-normal text-on-surface tracking-tight">
            {data.headline || "Simple, Honest Pricing. No Surprises."}
          </h2>
          <p className="text-base sm:text-lg text-on-surface-variant font-sans-body">
            {data.subheading || "Explore your vision completely free, or unlock unlimited contractor-ready PDF quotes and blueprints whenever you are ready to build."}
          </p>

          {/* Billing Cycle Switcher */}
          <div className="pt-4 flex items-center justify-center gap-3">
            <span className={`text-xs font-semibold ${billingCycle === 'monthly' ? 'text-primary' : 'text-on-surface-variant'}`}>
              Monthly Billing
            </span>

            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
              className="w-12 h-6 rounded-full bg-surface-container-highest p-1 relative transition-colors focus:outline-none cursor-pointer"
            >
              <div
                className={`w-4 h-4 rounded-full bg-primary transition-transform ${
                  billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>

            <span className={`text-xs font-semibold flex items-center gap-1.5 ${billingCycle === 'annual' ? 'text-primary' : 'text-on-surface-variant'}`}>
              Annual Billing
              <span className="bg-tertiary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                Save 20%
              </span>
            </span>
          </div>
        </div>

        {/* ==================== 1. MAIN PRICING TIER CARDS ==================== */}
        <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto mb-16">

          {/* Free Tier Card */}
          <div className="rounded-3xl bg-white border border-outline/20 p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-6">

              <div className="flex items-center justify-between">
                <span className="inline-block px-3 py-1 rounded-full bg-surface-container-low text-secondary text-xs font-bold uppercase tracking-wider">
                  Free Forever Tier
                </span>
                <span className="text-2xl font-bold font-serif-display text-on-surface">
                  $0 <span className="text-xs font-normal font-sans-body text-on-surface-variant">/ forever</span>
                </span>
              </div>

              <div>
                <h3 className="font-serif-display text-2xl font-bold text-on-surface">
                  {freeTier.headline}
                </h3>
                <p className="text-xs text-on-surface-variant mt-1 font-sans-body">
                  Ideal for homeowners planning personal backyard or front yard updates.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Included Features:
                </p>
                <ul className="space-y-3">
                  {freeTier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-on-surface">
                      <div className="w-5 h-5 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            <div className="pt-8 mt-6 border-t border-outline/15">
              <button
                onClick={() => onSelectPlan('free')}
                className="w-full py-3.5 rounded-xl border border-primary text-primary bg-transparent text-sm font-semibold hover:bg-surface-container-low transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{freeTier.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Premium Tier Card (Featured) */}
          <div className="rounded-3xl bg-on-surface text-white border border-primary p-8 shadow-xl flex flex-col justify-between relative overflow-hidden">
            {/* Top Badge Accent */}
            <div className="absolute top-0 right-0 bg-primary text-white text-[11px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Most Popular</span>
            </div>

            <div className="space-y-6">

              <div className="flex items-center justify-between pr-20">
                <span className="inline-block px-3 py-1 rounded-full bg-primary/30 text-inverse-primary text-xs font-bold uppercase tracking-wider border border-primary/40">
                  Pro / Contractor Tier
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-serif-display text-surface">
                    {priceFormatted}
                  </span>
                  <span className="text-xs text-outline-variant">
                    {billingCycle === 'annual' ? 'billed annually' : 'billed monthly'}, cancel anytime
                  </span>
                </div>
                <h3 className="font-serif-display text-2xl font-bold text-surface mt-2">
                  {premiumTier.headline}
                </h3>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-inverse-primary">
                  Everything in Free, plus:
                </p>
                <ul className="space-y-3">
                  {premiumTier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-surface-container-high">
                      <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            <div className="pt-8 mt-6 border-t border-white/10">
              <button
                onClick={() => onSelectPlan('premium')}
                className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{premiumTier.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* ==================== 2. PRO FEATURE SPOTLIGHT CHIPS ==================== */}
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6 text-left mb-16">
          <div className="p-5 rounded-2xl bg-white border border-outline/20 shadow-2xs flex items-start gap-3">
            <FileText className="w-6 h-6 text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-on-surface">Itemized PDF Estimates</h4>
              <p className="text-xs text-on-surface-variant mt-1">Breakdown of mulch, stone, plants, and estimated labor hours.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-outline/20 shadow-2xs flex items-start gap-3">
            <TreeDeciduous className="w-6 h-6 text-tertiary shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-on-surface">USDA Zone Native Finder</h4>
              <p className="text-xs text-on-surface-variant mt-1">Guarantees plants selected match your exact local temperature & sunlight.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-outline/20 shadow-2xs flex items-start gap-3">
            <Download className="w-6 h-6 text-secondary shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-on-surface">CAD & Client Export</h4>
              <p className="text-xs text-on-surface-variant mt-1">Export high-resolution blueprint PNG/CAD files with custom logo.</p>
            </div>
          </div>
        </div>

        {/* ==================== 3. COMPARISON COPY EXPLANATION ==================== */}
        <div className="max-w-5xl mx-auto mb-10 p-6 rounded-2xl bg-surface-container border border-outline/20 text-left space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-sm font-serif-display">
            <Sparkles className="w-4 h-4" />
            <span>Why Choose Free vs. Upgrade to Premium?</span>
          </div>
          <p className="text-sm text-on-surface-variant leading-relaxed font-sans-body">
            {data.comparison_copy}
          </p>
        </div>

        {/* ==================== 4. DETAILED FEATURE COMPARISON TABLE ==================== */}
        <div className="max-w-5xl mx-auto bg-white border border-outline/20 rounded-2xl shadow-sm overflow-hidden text-left">
          <div className="grid grid-cols-12 bg-surface-container-low p-4 sm:p-5 border-b border-outline/20 font-serif-display font-bold text-sm text-on-surface">
            <div className="col-span-6 sm:col-span-6">Features & Capabilities</div>
            <div className="col-span-3 sm:col-span-3 text-center">Free Tier</div>
            <div className="col-span-3 sm:col-span-3 text-center text-primary">Premium ({priceFormatted})</div>
          </div>

          <div className="divide-y divide-outline/15 text-xs sm:text-sm">
            {comparisonRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 p-4 sm:p-4 items-center hover:bg-surface/60 transition-colors">
                <div className="col-span-6 sm:col-span-6 font-medium text-on-surface flex items-center gap-2">
                  <span>{row.feature}</span>
                </div>

                <div className="col-span-3 sm:col-span-3 text-center text-on-surface-variant font-medium">
                  {row.free === "—" ? (
                    <span className="text-outline/50">—</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-tertiary">
                      <Check className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{row.free}</span>
                    </span>
                  )}
                </div>

                <div className="col-span-3 sm:col-span-3 text-center font-bold text-primary">
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{row.premium}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Table Bottom CTAs */}
          <div className="grid grid-cols-12 p-6 bg-surface-container/80 border-t border-outline/20 items-center gap-4">
            <div className="col-span-12 sm:col-span-6 text-xs text-on-surface-variant flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-tertiary shrink-0" />
              <div>
                <span className="font-semibold text-on-surface">30-Day Money Back Guarantee: </span>
                Try Premium risk-free with complete client export capabilities.
              </div>
            </div>

            <div className="col-span-12 sm:col-span-6 flex items-center justify-end gap-3">
              <button
                onClick={() => onSelectPlan('free')}
                className="px-4 py-2.5 rounded-xl border border-outline/30 bg-white text-xs font-semibold text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                {freeTier.cta}
              </button>

              <button
                onClick={() => onSelectPlan('premium')}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition-all shadow-xs cursor-pointer"
              >
                {premiumTier.cta} ({priceFormatted})
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
