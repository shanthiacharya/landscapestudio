'use client';

import React, { useState } from 'react';
import { Upload, Sparkles, FolderClock, Link as LinkIcon, Info } from 'lucide-react';

interface IntakeFormProps {
  onSubmit: (file: File) => void;
  onUseLink: () => void;
  onUseSample: () => void;
}

export const IntakeForm: React.FC<IntakeFormProps> = ({ onSubmit, onUseLink, onUseSample }) => {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 my-auto py-6">
      <div className="text-center space-y-2">
        <h3 className="text-2xl sm:text-3xl font-bold font-serif-display text-on-surface tracking-tight">
          Start your design brief
        </h3>
        <p className="text-sm text-on-surface-variant font-sans-body">
          Upload a photo of your yard to get started.
        </p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`p-6 rounded-2xl border-2 border-dashed transition-all text-center relative cursor-pointer ${
          dragActive ? 'border-primary bg-surface-container-low' : 'border-primary/60 hover:border-primary bg-surface-container-low/60'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        <Upload className="w-6 h-6 text-primary mx-auto mb-2" />
        <p className="text-sm font-bold text-on-surface truncate">{file ? file.name : 'Upload your yard photo'}</p>
        <p className="text-xs text-on-surface-variant mt-1">Drag and drop, or click to browse</p>
      </div>

      <button
        onClick={() => file && onSubmit(file)}
        disabled={!file}
        className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-container text-white text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>Start Designing</span>
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-on-surface-variant text-center">
        <Info className="w-3.5 h-3.5 text-primary shrink-0" />
        <span>ZIP, sun, budget, and style live in the panel on the right — set them before or after your first render.</span>
      </p>

      <div className="flex items-center justify-center gap-4 text-xs text-on-surface-variant pt-1 border-t border-outline/15">
        <button onClick={onUseLink} className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer pt-3">
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Use a link instead</span>
        </button>
        <span className="text-outline pt-3">&middot;</span>
        <button onClick={onUseSample} className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer pt-3">
          <FolderClock className="w-3.5 h-3.5" />
          <span>Try a sample yard</span>
        </button>
      </div>
    </div>
  );
};
