'use client';

import React, { useState } from 'react';
import { HeroData } from '@/lib/types';
import { Sparkles, ArrowRight, CheckCircle2, Wand2, Shield, Eye, Layers } from 'lucide-react';

interface HeroSectionProps {
  data: HeroData;
  onPrimaryCtaClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  data,
  onPrimaryCtaClick,
}) => {
  const [activeTab, setActiveTab] = useState<'after' | 'before' | 'plan'>('after');

  const presets = [
    {
      id: 'zen',
      name: 'Zen Oasis',
      imageAfter: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
      imageBefore: 'https://images.unsplash.com/photo-1684867430916-ede9dc95eca5?auto=format&fit=crop&w=1200&q=80',
      plantsCount: '12 Native Species',
      estCost: '$1,450',
    },
    {
      id: 'cottage',
      name: 'English Cottage',
      imageAfter: 'https://images.unsplash.com/photo-1688396538097-af54bb314ab6?auto=format&fit=crop&w=1200&q=80',
      imageBefore: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      plantsCount: '18 Flowering Perennials',
      estCost: '$2,100',
    },
    {
      id: 'modern',
      name: 'Modern Xeriscape',
      imageAfter: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      imageBefore: 'https://images.unsplash.com/photo-1684867430916-ede9dc95eca5?auto=format&fit=crop&w=1200&q=80',
      plantsCount: '8 Drought-Resistant Succulents',
      estCost: '$980',
    },
  ];

  const [selectedPreset, setSelectedPreset] = useState(presets[0]);

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-16 md:pb-28 bg-surface">
      {/* Decorative Warm Glowing Gradients */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-secondary-container/30 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-tertiary-fixed/30 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-left">
            {/* Value Proposition Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline/20 text-xs font-semibold text-secondary">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Beyond Visualization — Buildable Plans</span>
            </div>

            {/* Headline */}
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.15] text-on-surface tracking-tight">
              {data.headline}
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-on-surface-variant font-sans-body leading-relaxed max-w-xl">
              {data.subheading}
            </p>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onPrimaryCtaClick}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-primary text-white text-base font-semibold hover:bg-primary-container transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{data.primary_cta}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-outline/30 bg-white text-on-surface text-sm font-semibold hover:bg-surface-container-low transition-colors shadow-xs"
              >
                <span>See How It Works</span>
              </a>
            </div>

            {/* Value Prop 1-Sentence Statement */}
            <div className="p-4 rounded-xl bg-surface-container/80 border border-outline/15 text-sm text-on-surface flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="leading-snug">
                <span className="font-semibold text-primary">Why Landscape Studio: </span>
                {data.value_prop}
              </p>
            </div>

            {/* Quick Proof Pills */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-on-surface-variant">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-tertiary" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-tertiary" />
                <span>USDA Hardiness Zone Auto-Detect</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-tertiary" />
                <span>Instant PDF Estimates</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visualizer Interactive Demo Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white border border-outline/20 p-4 sm:p-5 shadow-xl space-y-4">

              {/* Card Header & Style Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline/15">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="font-serif-display font-semibold text-base text-on-surface">
                    Smart Landscape Transformation
                  </span>
                </div>

                {/* Preset Style Pills */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setSelectedPreset(preset)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                        selectedPreset.id === preset.id
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* View Toggle Tabs (After AI Render vs Original Photo vs 3D Plan) */}
              <div className="flex items-center justify-between bg-surface-container p-1 rounded-xl text-xs font-medium text-on-surface-variant">
                <button
                  onClick={() => setActiveTab('after')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'after'
                      ? 'bg-white text-primary font-semibold shadow-xs'
                      : 'hover:text-on-surface'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>3D Spatial Render</span>
                </button>
                <button
                  onClick={() => setActiveTab('before')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'before'
                      ? 'bg-white text-primary font-semibold shadow-xs'
                      : 'hover:text-on-surface'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Original Photo</span>
                </button>
                <button
                  onClick={() => setActiveTab('plan')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'plan'
                      ? 'bg-white text-primary font-semibold shadow-xs'
                      : 'hover:text-on-surface'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Plant Blueprint</span>
                </button>
              </div>

              {/* Image / Plan Display Canvas */}
              <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-on-surface/5 border border-outline/20 group">
                {activeTab === 'after' && (
                  <>
                    <img
                      src={selectedPreset.imageAfter}
                      alt={`${selectedPreset.name} Landscape Design`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 bg-tertiary text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>3D Rendered ({selectedPreset.name})</span>
                    </div>
                  </>
                )}

                {activeTab === 'before' && (
                  <>
                    <img
                      src={selectedPreset.imageBefore}
                      alt="Original Yard Photo"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-on-surface/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md">
                      Original Lawn
                    </div>
                  </>
                )}

                {activeTab === 'plan' && (
                  <div className="w-full h-full bg-surface-container-low p-6 flex flex-col justify-between text-left">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-outline/20">
                        <span className="font-serif-display font-bold text-lg text-on-surface">
                          {selectedPreset.name} Blueprint
                        </span>
                        <span className="text-xs font-mono bg-tertiary/15 text-tertiary px-2 py-0.5 rounded">
                          Zone 7b Verified
                        </span>
                      </div>
                      <ul className="mt-4 space-y-2 text-xs text-on-surface-variant">
                        <li className="flex items-center justify-between bg-white/80 p-2 rounded border border-outline/10">
                          <span>1x Japanese Bloodgood Maple (Focus Tree)</span>
                          <span className="font-medium text-primary">$180.00</span>
                        </li>
                        <li className="flex items-center justify-between bg-white/80 p-2 rounded border border-outline/10">
                          <span>6x Grosso English Lavender (Borders)</span>
                          <span className="font-medium text-primary">$144.00</span>
                        </li>
                        <li className="flex items-center justify-between bg-white/80 p-2 rounded border border-outline/10">
                          <span>120 sq ft Natural Basalt Flagstone</span>
                          <span className="font-medium text-primary">$680.00</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-outline/20 flex items-center justify-between text-xs font-semibold text-on-surface">
                      <span>Estimated Material Total:</span>
                      <span className="text-base text-primary">{selectedPreset.estCost}</span>
                    </div>
                  </div>
                )}

                {/* Floating Bottom Info Pill */}
                <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-2.5 rounded-lg border border-outline/20 flex items-center justify-between text-xs text-on-surface shadow-sm">
                  <div>
                    <span className="font-semibold block text-primary">{selectedPreset.name}</span>
                    <span className="text-[11px] text-on-surface-variant">{selectedPreset.plantsCount}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant">Est. Materials</span>
                    <span className="font-bold text-tertiary">{selectedPreset.estCost}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Visualizer Trigger Footer */}
              <button
                onClick={onPrimaryCtaClick}
                className="w-full py-3 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline/20 text-primary text-xs font-bold transition-all flex items-center justify-center gap-2 group"
              >
                <Wand2 className="w-4 h-4 text-primary group-hover:rotate-12 transition-transform" />
                <span>Try the Design Engine with Your Own Yard Photo</span>
              </button>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
