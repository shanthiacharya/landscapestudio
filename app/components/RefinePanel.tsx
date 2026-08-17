'use client';

import React, { useState } from 'react';
import { Users, Sliders, DollarSign, ChevronDown, Sparkles, Loader2, MapPin, Sun, Gauge } from 'lucide-react';

interface RefinePanelProps {
  zip: string;
  setZip: (val: string) => void;
  sunExposure: string;
  setSunExposure: (val: string) => void;
  yardUsers: string[];
  setYardUsers: (users: string[]) => void;
  maintenanceTolerance: 'low' | 'medium' | 'high';
  setMaintenanceTolerance: (val: 'low' | 'medium' | 'high') => void;
  budget: number | null;
  setBudget: (val: number | null) => void;
  style: string;
  setStyle: (val: string) => void;
  spaceType: string;
  onSpaceTypeChange: (val: string) => void;
  sizePreset: 'small' | 'medium' | 'large' | 'estate';
  onSizePresetChange: (preset: 'small' | 'medium' | 'large' | 'estate') => void;
  isGenerating: boolean;
  hasImage: boolean;
  /** A design already exists, so the button reads "Update" rather than "Create". */
  hasDesign: boolean;
  onUpdate: () => void;
}

const SUN_OPTIONS = [
  { value: 'full_sun', label: 'Full sun' },
  { value: 'partial_sun', label: 'Partial sun' },
  { value: 'full_shade', label: 'Full shade' },
];

const YARD_USER_OPTIONS = ['Kids', 'Pets', 'Entertaining'];
// `null` means the homeowner hasn't set a ceiling — the design is then
// generated best-case. Any numeric value is treated as a hard cap that the
// finished design must not exceed (see lib/budgetFit.ts).
const BUDGET_BANDS: Array<{ label: string; value: number | null }> = [
  { label: '$1-3k', value: 2000 },
  { label: '$3-8k', value: 5000 },
  { label: '$8k+', value: 10000 },
  { label: 'No limit', value: null },
];

const STYLE_OPTIONS = [
  'Modern Zen Oasis',
  'English Cottage Garden',
  'Mediterranean Outdoor Villa',
  'Native Pollinator Haven',
  'Drought-Tolerant Desert Xeriscape',
  'Minimalist Scandinavian Patio',
];

export const RefinePanel: React.FC<RefinePanelProps> = ({
  zip,
  setZip,
  sunExposure,
  setSunExposure,
  yardUsers,
  setYardUsers,
  maintenanceTolerance,
  setMaintenanceTolerance,
  budget,
  setBudget,
  style,
  setStyle,
  spaceType,
  onSpaceTypeChange,
  sizePreset,
  onSizePresetChange,
  isGenerating,
  hasImage,
  hasDesign,
  onUpdate,
}) => {
  const [showMore, setShowMore] = useState(false);

  const toggleYardUser = (u: string) => {
    setYardUsers(yardUsers.includes(u) ? yardUsers.filter((x) => x !== u) : [...yardUsers, u]);
  };

  return (
    <div className="space-y-4 text-left">
      <h4 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
        <Sliders className="w-4 h-4 text-primary" />
        <span>Your design brief</span>
      </h4>

      {/* Style is the headline decision and it has a default, so it stays
          visible rather than hidden under "More options" — otherwise every
          first design comes back Modern Zen Oasis and reads as a
          recommendation the model made about this specific yard. */}
      <div className="space-y-1.5">
        <label htmlFor="design-style" className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Design style</span>
        </label>
        <select
          id="design-style"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-outline/30 bg-white text-xs font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {STYLE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>ZIP code</span>
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={5}
          value={zip}
          onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
          placeholder="94110"
          className="w-full px-3.5 py-2.5 rounded-xl border border-outline/30 bg-white text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <Sun className="w-3.5 h-3.5 text-primary" />
          <span>Sun exposure</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {SUN_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSunExposure(opt.value)}
              className={`py-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                sunExposure === opt.value
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface border-outline/30 text-on-surface-variant hover:border-primary/50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-primary" />
          <span>Who uses this yard?</span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {YARD_USER_OPTIONS.map((u) => (
            <button
              key={u}
              onClick={() => toggleYardUser(u)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                yardUsers.includes(u)
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface border-outline/30 text-on-surface-variant hover:border-primary/50'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5 text-primary" />
          <span>Maintenance tolerance</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {(['low', 'medium', 'high'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setMaintenanceTolerance(level)}
              className={`py-2 rounded-lg text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                maintenanceTolerance === level
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface border-outline/30 text-on-surface-variant hover:border-primary/50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-on-surface flex items-center gap-1">
          <DollarSign className="w-3.5 h-3.5 text-primary" />
          <span>Budget</span>
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {BUDGET_BANDS.map((band) => (
            <button
              key={band.label}
              onClick={() => setBudget(band.value)}
              className={`py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                budget === band.value
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface border-outline/30 text-on-surface-variant hover:border-primary/50'
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowMore(!showMore)}
        className="w-full flex items-center justify-between text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer pt-1"
      >
        <span>More options (space, yard size)</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`} />
      </button>

      {showMore && (
        <div className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-on-surface">Space type</label>
            <select
              value={spaceType}
              onChange={(e) => onSpaceTypeChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-outline/30 bg-white text-xs font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Backyard Patio">Backyard Patio</option>
              <option value="Front Lawn Entrance">Front Lawn Entrance</option>
              <option value="Side Courtyard">Side Courtyard</option>
              <option value="Poolside Lounge">Poolside Lounge</option>
              <option value="Rooftop Deck">Rooftop Deck</option>
              <option value="Sloped Terraced Yard">Sloped Terraced Yard</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-on-surface">Yard size</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['small', 'medium', 'large', 'estate'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => onSizePresetChange(size)}
                  className={`py-2 rounded-lg text-[11px] font-semibold capitalize border transition-colors cursor-pointer ${
                    sizePreset === size
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface border-outline/30 text-on-surface-variant hover:border-primary/50'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={onUpdate}
        disabled={isGenerating || !hasImage}
        className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        <span>
          {isGenerating
            ? 'Designing your yard…'
            : !hasImage
              ? 'Add a photo to create your design'
              : hasDesign
                ? 'Update design'
                : 'Create design'}
        </span>
      </button>

      {!hasDesign && hasImage && !isGenerating && (
        <p className="text-[11px] text-on-surface-variant text-center -mt-1">
          Nothing is generated until you press this.
        </p>
      )}
    </div>
  );
};
