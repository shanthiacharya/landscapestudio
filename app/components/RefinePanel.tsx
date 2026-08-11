'use client';

import React, { useState } from 'react';
import { Users, Sliders, DollarSign, ChevronDown, Sparkles, Loader2 } from 'lucide-react';

interface RefinePanelProps {
  yardUsers: string[];
  setYardUsers: (users: string[]) => void;
  maintenanceTolerance: 'low' | 'medium' | 'high';
  setMaintenanceTolerance: (val: 'low' | 'medium' | 'high') => void;
  budget: number;
  setBudget: (val: number) => void;
  style: string;
  setStyle: (val: string) => void;
  spaceType: string;
  onSpaceTypeChange: (val: string) => void;
  sizePreset: 'small' | 'medium' | 'large' | 'estate';
  onSizePresetChange: (preset: 'small' | 'medium' | 'large' | 'estate') => void;
  isGenerating: boolean;
  onUpdate: () => void;
}

const YARD_USER_OPTIONS = ['Kids', 'Pets', 'Entertaining'];
const BUDGET_BANDS = [
  { label: '$1-3k', value: 2000 },
  { label: '$3-8k', value: 5000 },
  { label: '$8k+', value: 10000 },
];

export const RefinePanel: React.FC<RefinePanelProps> = ({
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
        <span>Refine your brief</span>
      </h4>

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
        <label className="block text-xs font-semibold text-on-surface">Maintenance tolerance</label>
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
        <div className="grid grid-cols-3 gap-1.5">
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
        <span>More options (style, yard size)</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMore ? 'rotate-180' : ''}`} />
      </button>

      {showMore && (
        <div className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-on-surface">Design style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-outline/30 bg-white text-xs font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Modern Zen Oasis">Modern Zen Oasis</option>
              <option value="English Cottage Garden">English Cottage Garden</option>
              <option value="Mediterranean Outdoor Villa">Mediterranean Outdoor Villa</option>
              <option value="Native Pollinator Haven">Native Pollinator Haven</option>
              <option value="Drought-Tolerant Desert Xeriscape">Desert Xeriscape</option>
              <option value="Minimalist Scandinavian Patio">Minimalist Scandinavian</option>
            </select>
          </div>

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
        disabled={isGenerating}
        className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
      >
        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        <span>Update design</span>
      </button>
    </div>
  );
};
