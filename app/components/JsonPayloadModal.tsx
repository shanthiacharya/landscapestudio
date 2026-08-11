'use client';

import React, { useState } from 'react';
import { MarketingCopyData } from '@/lib/types';
import { X, Copy, Check, Download, Code2, Sparkles, RefreshCw, Terminal, CheckCircle } from 'lucide-react';

interface JsonPayloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: MarketingCopyData;
  onUpdateData: (newData: MarketingCopyData) => void;
}

export const JsonPayloadModal: React.FC<JsonPayloadModalProps> = ({
  isOpen,
  onClose,
  data,
  onUpdateData,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'json' | 'api' | 'ai'>('json');
  const [styleInput, setStyleInput] = useState('Modern Eco-Friendly');
  const [audienceInput, setAudienceInput] = useState('Homeowners & Pro Landscapers');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genMessage, setGenMessage] = useState('');

  if (!isOpen) return null;

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'landscape_studio_marketing_copy.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRegenerateWithAi = async () => {
    setIsGenerating(true);
    setGenMessage('');
    try {
      const res = await fetch('/api/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ style: styleInput, audience: audienceInput }),
      });
      const result = await res.json();
      if (result.data) {
        onUpdateData(result.data);
        setGenMessage('Copy regenerated successfully via Gemini AI!');
      } else {
        setGenMessage('Using fallback response.');
      }
    } catch (err) {
      console.error("AI copy regeneration error:", err);
      setGenMessage('Error communicating with Gemini server.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] bg-on-surface text-surface-container-high rounded-2xl border border-outline/40 shadow-2xl flex flex-col overflow-hidden">

        {/* Modal Header */}
        <div className="p-5 bg-inverse-surface border-b border-outline/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-display text-lg font-bold text-white flex items-center gap-2">
                Landscape Studio Marketing Copy JSON
                <span className="bg-tertiary text-white text-[10px] font-mono px-2 py-0.5 rounded-full font-normal">
                  Schema v1.0
                </span>
              </h3>
              <p className="text-xs text-outline-variant">
                Live REST API Endpoint & Structured JSON Schema Output
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-outline-variant hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-on-surface border-b border-outline/20 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('json')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'json' ? 'bg-primary text-white' : 'text-outline-variant hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Raw JSON Schema</span>
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'api' ? 'bg-primary text-white' : 'text-outline-variant hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>REST API Endpoint</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'ai' ? 'bg-tertiary text-white' : 'text-outline-variant hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-inverse-primary" />
            <span>Smart Copy Generator</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs text-surface-container-high bg-[#17140c]">

          {/* TAB 1: Raw JSON Code Box */}
          {activeTab === 'json' && (
            <div className="relative">
              <pre className="p-4 rounded-xl bg-[#0e0c08] border border-outline/20 overflow-x-auto text-[11px] leading-relaxed text-tertiary-fixed">
                {jsonString}
              </pre>
            </div>
          )}

          {/* TAB 2: API Endpoint Docs */}
          {activeTab === 'api' && (
            <div className="space-y-4 font-sans-body text-sm text-surface-container-high">
              <div className="p-4 rounded-xl bg-[#0e0c08] border border-outline/20 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-inverse-primary">
                  <span>HTTP Method & Path</span>
                  <span className="bg-tertiary text-white px-2 py-0.5 rounded text-[10px]">GET</span>
                </div>
                <code className="block p-3 rounded bg-black/50 text-tertiary-fixed font-mono text-xs">
                  GET /api/marketing-copy
                </code>
                <p className="text-xs text-outline-variant">
                  Returns the complete marketing copy for Landscape Studio landing page matching the requested JSON schema format.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0e0c08] border border-outline/20 space-y-2">
                <div className="text-xs font-mono text-inverse-primary">cURL Command Example:</div>
                <code className="block p-3 rounded bg-black/50 text-inverse-primary font-mono text-xs whitespace-pre-wrap">
                  {`curl -X GET "http://localhost:3000/api/marketing-copy" -H "Accept: application/json"`}
                </code>
              </div>
            </div>
          )}

          {/* TAB 3: Copy Regenerator */}
          {activeTab === 'ai' && (
            <div className="space-y-4 font-sans-body text-sm text-surface-container-high">
              <div className="p-4 rounded-xl bg-[#0e0c08] border border-outline/20 space-y-4">
                <div className="flex items-center gap-2 text-inverse-primary font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>Custom Smart Copy Engine (Gemini 3.6 Engine)</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-outline-variant">Target Design Style:</label>
                    <input
                      type="text"
                      value={styleInput}
                      onChange={(e) => setStyleInput(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-on-surface border border-outline/30 text-white focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-outline-variant">Target Audience Focus:</label>
                    <input
                      type="text"
                      value={audienceInput}
                      onChange={(e) => setAudienceInput(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-on-surface border border-outline/30 text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <button
                  onClick={handleRegenerateWithAi}
                  disabled={isGenerating}
                  className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating Custom JSON Copy...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Fresh Copy with Smart Engine</span>
                    </>
                  )}
                </button>

                {genMessage && (
                  <div className="p-2.5 rounded bg-tertiary/20 border border-tertiary/40 text-tertiary-fixed text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-tertiary-fixed" />
                    <span>{genMessage}</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Actions Footer */}
        <div className="p-4 bg-inverse-surface border-t border-outline/30 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-outline-variant">
            Schema compliance: <span className="text-tertiary-fixed font-semibold">100% Valid JSON</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl bg-on-surface hover:bg-[#0e0c08] text-white text-xs font-semibold border border-outline/30 transition-colors flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-tertiary-fixed" />
                  <span>Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-inverse-primary" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download .json</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
