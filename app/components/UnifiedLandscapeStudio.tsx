'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Link,
  FolderClock,
  Sparkles,
  RotateCcw,
  Check,
  Loader2,
  AlertCircle,
  Eye,
  TreePine,
  DollarSign,
  Wand2,
  X,
  Download,
  Info,
  ArrowRight,
  Compass,
  Maximize2,
  ArrowLeft,
  FileText,
  Save,
  CheckCircle2,
  Share2,
  Copy
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { pdf } from '@react-pdf/renderer';
import { ExpertLandscapeDesign, PlantItem, HardscapeItem, DesignSkeleton } from '@/lib/types';
import { reconcileWithSkeleton, skeletonFromDesign } from '@/lib/reconcileDesign';
import { filterPlantsByWater, getPlantList } from '@/lib/designSelectors';
import { EstimateDocument } from './pdf/EstimateDocument';
import { useAuth } from './AuthProvider';
import { IntakeForm } from './IntakeForm';
import { RefinePanel } from './RefinePanel';
import { PaywallModal } from './PaywallModal';
import { useConceptUsage } from '@/lib/hooks/useConceptUsage';

type StepKey = 'design' | 'render' | 'cost' | 'pdf';

// User-language first. The mechanics are in the console; what the homeowner
// needs is what survived and what to do next.
const STEP_ERROR_COPY: Record<StepKey, string> = {
  design: "We couldn't generate a design for this yard. Nothing was produced — this is usually temporary.",
  render: "The 3D render didn't come through. Your plan and estimate below are unaffected.",
  cost: "We couldn't price this design, so no estimate or PDF is available yet.",
  pdf: "The PDF estimate didn't generate.",
};

// Transformed 3D Render Image Assets
const modernZenRender = '/images/modern_zen_render_1786145449715.jpg';
const japaneseZenRender = '/images/japanese_zen_render_1786145460146.jpg';
const mediterraneanRender = '/images/mediterranean_render_1786145469677.jpg';
const englishCottageRender = '/images/english_cottage_render_1786145479180.jpg';

// Fallback when real Gemini image generation is unavailable: picks a canned
// stock image by keyword-matching style/prompt. Only used when renderedImageUrl is null.
const getFallbackRenderImage = (selectedStyle: string, promptText: string) => {
  const lowerStyle = selectedStyle.toLowerCase();
  const lowerPrompt = promptText.toLowerCase();

  if (lowerStyle.includes('japanese') || lowerPrompt.includes('bamboo') || lowerPrompt.includes('pebble')) {
    return japaneseZenRender;
  }
  if (lowerStyle.includes('mediterranean') || lowerPrompt.includes('mediterranean') || lowerPrompt.includes('terracotta') || lowerPrompt.includes('olive')) {
    return mediterraneanRender;
  }
  if (lowerStyle.includes('cottage') || lowerPrompt.includes('cottage') || lowerPrompt.includes('rose') || lowerPrompt.includes('foxglove')) {
    return englishCottageRender;
  }
  if (lowerStyle.includes('desert') || lowerStyle.includes('xeriscape') || lowerPrompt.includes('cactus') || lowerPrompt.includes('succulent')) {
    return 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80';
  }
  if (lowerStyle.includes('rooftop') || lowerStyle.includes('urban') || lowerPrompt.includes('rooftop')) {
    return 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80';
  }
  return modernZenRender;
};

interface SamplePastImage {
  id: string;
  title: string;
  url: string;
  style: string;
  date: string;
}

const SAMPLE_PAST_IMAGES: SamplePastImage[] = [
  {
    id: '1',
    title: 'Suburban Backyard Lawn',
    url: 'https://images.unsplash.com/photo-1684867430916-ede9dc95eca5?auto=format&fit=crop&w=1200&q=80',
    style: 'Modern Grass Patio',
    date: '2 days ago',
  },
  {
    id: '2',
    title: 'Unfinished Patio Yard',
    url: 'https://images.unsplash.com/photo-1591709887107-230fe6d1eeea?auto=format&fit=crop&w=1200&q=80',
    style: 'Zen Stone Oasis',
    date: '1 week ago',
  },
  {
    id: '3',
    title: 'Sloped Garden Canvas',
    url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    style: 'Mediterranean Terraces',
    date: '2 weeks ago',
  },
  {
    id: '4',
    title: 'Modern Courtyard Space',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    style: 'Urban Rooftop',
    date: '1 month ago',
  },
];

interface UnifiedLandscapeStudioProps {
  onBackToHome?: () => void;
  projectId?: string;
}

export const UnifiedLandscapeStudio: React.FC<UnifiedLandscapeStudioProps> = ({
  onBackToHome,
  projectId,
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [savedDesignId, setSavedDesignId] = useState<string | null>(null);
  const [isDesignPublic, setIsDesignPublic] = useState(false);
  const [isTogglingShare, setIsTogglingShare] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [renderedImageUrl, setRenderedImageUrl] = useState<string | null>(null);

  // Main Canvas & Image Upload State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedImageTitle, setSelectedImageTitle] = useState<string>('');

  // Modals
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [showPastModal, setShowPastModal] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  // Concept usage tracking
  const { usage, incrementUsage } = useConceptUsage(user?.id);

  // Studio Viewport Tabs
  const [activeViewportTab, setActiveViewportTab] = useState<'render3d' | 'blueprint2d' | 'nurseryCatalog' | 'costExport'>('render3d');
  const [viewMode, setViewMode] = useState<'before' | 'after'>('before');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEstimatingCost, setIsEstimatingCost] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  // The budget fitter trims the design *after* the first render is already
  // drawn, so a trimmed run re-renders from the fitted design. Tracked
  // separately from isGenerating: the user is watching a finished image get
  // replaced, and needs to know why.
  const [isReRendering, setIsReRendering] = useState(false);
  const [renderIsPreBudget, setRenderIsPreBudget] = useState(false);
  // Per-step failures. Each surfaces where the missing thing would have been,
  // so one step failing never blanks another's output.
  const [stepErrors, setStepErrors] = useState<Partial<Record<StepKey, string>>>({});
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  // Monotonic guard so a slow/stale in-flight handleGenerate run (e.g. from a
  // rapid style re-click) can never overwrite state committed by a newer run.
  const generationRunIdRef = useRef(0);
  // The exact body of the last render request, kept so "Try again" on a failed
  // render can replay it without re-encoding the photo or re-deriving a prompt.
  const lastRenderBodyRef = useRef<Record<string, string> | null>(null);

  // Studio Control Sidebar States
  const [describeText, setDescribeText] = useState('');
  const [spaceType, setSpaceType] = useState('Backyard Patio');
  const [dimensionMode, setDimensionMode] = useState<'preset' | 'custom'>('preset');
  const [sizePreset, setSizePreset] = useState<'small' | 'medium' | 'large' | 'estate'>('medium');
  const [length, setLength] = useState(40);
  const [width, setWidth] = useState(30);
  const [sunExposure, setSunExposure] = useState('full_sun');
  const [style, setStyle] = useState('Modern Zen Oasis');
  // null = no ceiling set, generate best-case. A number is a hard cap.
  const [budget, setBudget] = useState<number | null>(null);
  const [hardscapeMaterial, setHardscapeMaterial] = useState('Basalt Flagstone');

  // Intake / Refine State
  const [zip, setZip] = useState('');
  const [maintenanceTolerance, setMaintenanceTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [yardUsers, setYardUsers] = useState<string[]>([]);

  // Detailed 2D Blueprint & Plant Output Data
  const [expertDesign, setExpertDesign] = useState<ExpertLandscapeDesign | null>(null);
  const [selectedPlant, setSelectedPlant] = useState<PlantItem | null>(null);
  const [selectedHardscape, setSelectedHardscape] = useState<HardscapeItem | null>(null);
  const [plantFilter, setPlantFilter] = useState<'all' | 'low' | 'medium'>('all');

  // If opened from a dashboard project, load that project's most recent saved
  // design instead of showing a blank canvas. No "before" photo is persisted
  // with a saved design, so selectedImage (the results-view gate) reuses the
  // render — there's nothing else to show there for a reload.
  const hasLoadedProjectRef = useRef(false);
  useEffect(() => {
    if (!projectId || hasLoadedProjectRef.current) return;
    hasLoadedProjectRef.current = true;
    (async () => {
      try {
        const res = await fetch(`/api/designs?project_id=${projectId}`);
        if (!res.ok) return;
        const body = await res.json();
        const latest = body.designs?.[0];
        if (!latest) return;

        setExpertDesign(latest.design_data);
        setRenderedImageUrl(latest.render_image_url);
        setSelectedImage(latest.render_image_url);
        setSavedDesignId(latest.id);
        setIsDesignPublic(Boolean(latest.is_public));

        const params = latest.input_params;
        if (params) {
          if (params.mood) setStyle(params.mood);
          if (params.length) setLength(params.length);
          if (params.width) setWidth(params.width);
          if (params.sun_exposure) setSunExposure(params.sun_exposure);
          if (params.zip) setZip(params.zip);
          if (params.maintenance_tolerance) setMaintenanceTolerance(params.maintenance_tolerance);
          if (params.yard_users) setYardUsers(params.yard_users);
          if (params.budget !== undefined) setBudget(params.budget);
        }
      } catch (err) {
        console.error('Failed to load saved project design:', err);
      }
    })();
  }, [projectId]);

  // Step Progress Handler for Uploads
  // Loads a photo into the canvas. Nothing is uploaded anywhere and no
  // analysis happens here — it's a local object URL — so this is immediate
  // rather than staged behind a progress animation. Generation is a separate,
  // explicit step in the design brief.
  const loadPhoto = (imageUrl: string, title: string, file: File | null = null) => {
    setSelectedImageFile(file);
    setSelectedImage(imageUrl);
    setSelectedImageTitle(title);
  };

  // Link Upload Handler
  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (linkInput.trim()) {
      loadPhoto(linkInput.trim(), 'Linked Image');
      setShowLinkModal(false);
      setLinkInput('');
    }
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1] || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // Helper to set size presets
  const applySizePreset = (presetKey: 'small' | 'medium' | 'large' | 'estate') => {
    setSizePreset(presetKey);
    setDimensionMode('preset');
    if (presetKey === 'small') { setLength(20); setWidth(15); }
    else if (presetKey === 'medium') { setLength(40); setWidth(30); }
    else if (presetKey === 'large') { setLength(60); setWidth(40); }
    else if (presetKey === 'estate') { setLength(100); setWidth(60); }
  };

  // Auto-estimate dimensions when space type changes if in preset mode
  const handleSpaceTypeChange = (newSpace: string) => {
    setSpaceType(newSpace);
    if (dimensionMode === 'preset') {
      if (newSpace === 'Side Courtyard' || newSpace === 'Rooftop Deck') {
        applySizePreset('small');
      } else if (newSpace === 'Backyard Patio' || newSpace === 'Front Lawn Entrance') {
        applySizePreset('medium');
      } else if (newSpace === 'Poolside Lounge' || newSpace === 'Sloped Terraced Yard') {
        applySizePreset('large');
      }
    }
  };

  // The single way out of a design. There is no "swap the photo" path —
  // working on a different yard means starting fresh — so this clears the
  // photo, the generated artifacts, and the whole brief together. Previously
  // three separate controls each reset a different subset of this.
  const handleNewDesign = () => {
    if (expertDesign && !window.confirm('Start a new design? This clears your current design, render, and brief.')) {
      return;
    }

    setSelectedImage(null);
    setSelectedImageFile(null);
    setSelectedImageTitle('');
    setExpertDesign(null);
    setRenderedImageUrl(null);
    setPdfBlobUrl(null);
    setSelectedPlant(null);
    setSelectedHardscape(null);
    setSavedDesignId(null);
    setSaveMessage(null);
    setIsDesignPublic(false);

    setZip('');
    setDescribeText('');
    setSpaceType('Backyard Patio');
    setDimensionMode('preset');
    setSizePreset('medium');
    setLength(40);
    setWidth(30);
    setSunExposure('full_sun');
    setStyle('Modern Zen Oasis');
    setBudget(null);
    setHardscapeMaterial('Basalt Flagstone');
    setMaintenanceTolerance('medium');
    setYardUsers([]);
  };

  // Builds the render prompt from a real, resolved design skeleton (focal
  // point, signature plants, hardscape material) instead of just the style
  // dropdown — see the "design skeleton" step in handleGenerate below.
  const buildEnrichedRenderPrompt = (skeleton: DesignSkeleton, effectiveStyle: string) => {
    const plantNames = skeleton.signature_plants.slice(0, 4).map((p) => p.common_name).join(', ');
    const basePrompt = `Transform this yard photo into a photorealistic ${effectiveStyle} landscape design.
Keep the house structure, roofline, windows, doors, fence lines, and property boundaries exactly as they are in the reference photo — only replace plants, ground cover, and hardscape materials. Do not alter the architecture or camera framing. Preserve the original camera angle and perspective.
Feature a ${skeleton.focal_point.type} as the focal point: ${skeleton.focal_point.description}. Incorporate these signature plants: ${plantNames}. Use ${skeleton.hardscape_material} for the hardscaping.
Light the scene with warm golden-hour lighting, soft natural sun, and an inviting ambient tone.`;

    return describeText
      ? `${basePrompt}\n\nAdditionally, the homeowner specifically requested: ${describeText}.`
      : basePrompt;
  };

  // Main Design Generation Action (Triggers both 3D Render Concept & 2D Blueprint Schema)
  // Accepts an optional style override so concept-thumbnail clicks can trigger
  // a real regeneration for that style without waiting on setStyle to flush.
  //
  // Single path to /api/generate-render, shared by the first render, the
  // post-budget-trim re-render, and the retry — so all three build the request
  // body the same way and the retry never has to re-encode the photo.
  const requestRender = async (
    promptText: string,
    imageBase64: string | null,
    imageFile: File | null,
    imageUrl: string
  ): Promise<{ success?: boolean; imageUrl?: string }> => {
    const renderBody: Record<string, string> = { prompt: promptText };
    if (imageFile) {
      renderBody.imageBase64 = imageBase64 as string;
      renderBody.mimeType = imageFile.type || 'image/jpeg';
    } else {
      renderBody.imageUrl = imageUrl;
    }
    lastRenderBodyRef.current = renderBody;

    const res = await fetch('/api/generate-render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(renderBody),
    });
    return res.json();
  };

  // Pipeline: fires the fast "design skeleton" call AND the (much slower)
  // full detailed design call AT THE SAME TIME — the full design's latency
  // is dominated by its large output (20-35 plants), not by its input, so
  // making it wait on the skeleton would only add latency with no benefit.
  // The render call depends only on the skeleton and starts as soon as that
  // resolves. Coherence between the render and the eventual full design is
  // guaranteed afterward by deterministic reconciliation
  // (reconcileWithSkeleton), not by request sequencing. Then: cost estimate
  // -> PDF. See /Users/shanthiacharya/.claude/plans/enrich-the-render-declarative-charm.md.
  const handleGenerate = async () => {
    // Check if user can generate (free tier concept limit)
    if (!usage.canGenerate) {
      setShowPaywall(true);
      return;
    }

    // selectedImage is guaranteed set by this point — IntakeForm / the link
    // and sample modals all set it before this can be called.
    const effectiveImageUrl = selectedImage || '';
    const effectiveImageFile = selectedImageFile;
    const effectiveStyle = style;

    const runId = ++generationRunIdRef.current;
    const isCurrentRun = () => runId === generationRunIdRef.current;

    setIsGenerating(true);
    setSelectedPlant(null);
    setSelectedHardscape(null);
    setRenderedImageUrl(null);
    setPdfBlobUrl(null);
    setIsEstimatingCost(false);
    setIsGeneratingPdf(false);
    setIsReRendering(false);
    setRenderIsPreBudget(false);
    setStepErrors({});

    try {
      const designRequestBody = {
        mood: effectiveStyle,
        length: Number(length),
        width: Number(width),
        sun_exposure: sunExposure,
        zip,
        maintenance_tolerance: maintenanceTolerance,
        yard_users: yardUsers,
        budget: budget === null ? null : Number(budget),
        user_notes: describeText || `${spaceType} with ${hardscapeMaterial} hardscaping.`,
      };

      const skeletonPromise: Promise<{ skeleton?: DesignSkeleton; source?: string }> = fetch('/api/generate-design-skeleton', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(designRequestBody),
      }).then((r) => r.json());

      const fullDesignPromise: Promise<{ design?: ExpertLandscapeDesign; source?: string }> = fetch('/api/generate-expert-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(designRequestBody),
      }).then((r) => r.json());

      const imageBase64Promise: Promise<string | null> = effectiveImageFile
        ? fileToBase64(effectiveImageFile)
        : Promise.resolve(null);

      // Waits only on the skeleton (+ the image encode), not the full design.
      const renderPromise = (async () => {
        const [skeletonData, imageBase64] = await Promise.all([skeletonPromise, imageBase64Promise]);
        const skeleton = skeletonData.skeleton;
        const prompt = skeleton
          ? buildEnrichedRenderPrompt(skeleton, effectiveStyle)
          : describeText
            ? `Transform this yard photo into a ${effectiveStyle} landscape design: ${describeText}. Preserve the original camera angle and perspective.`
            : `Transform this yard photo into a photorealistic ${effectiveStyle} landscape design with ${hardscapeMaterial} hardscaping. Preserve the original camera angle and perspective.`;
        return requestRender(prompt, imageBase64, effectiveImageFile, effectiveImageUrl);
      })();

      const [skeletonResult, fullDesignResult, renderResult] = await Promise.allSettled([
        skeletonPromise,
        fullDesignPromise,
        renderPromise,
      ]);

      if (!isCurrentRun()) return;

      let renderSucceeded = false;
      if (renderResult.status === 'fulfilled' && renderResult.value?.success && renderResult.value.imageUrl) {
        setRenderedImageUrl(renderResult.value.imageUrl);
        renderSucceeded = true;
      } else {
        if (renderResult.status === 'rejected') {
          console.error('Failed to generate render:', renderResult.reason);
        }
        setStepErrors((prev) => ({ ...prev, render: STEP_ERROR_COPY.render }));
      }

      // A `source: 'fallback'` response is a 200 carrying a canned design that
      // has nothing to do with this yard. Treating it as success is how a
      // generic plan ends up priced and exported as a contractor-ready PDF, so
      // it counts as a failure here.
      const designIsFallback =
        fullDesignResult.status === 'fulfilled' && fullDesignResult.value.source === 'fallback';

      let resolvedDesign: ExpertLandscapeDesign | null = null;
      if (fullDesignResult.status === 'fulfilled' && fullDesignResult.value.design && !designIsFallback) {
        resolvedDesign = fullDesignResult.value.design;
        if (
          skeletonResult.status === 'fulfilled' &&
          skeletonResult.value.skeleton &&
          skeletonResult.value.source !== 'fallback'
        ) {
          resolvedDesign = reconcileWithSkeleton(resolvedDesign, skeletonResult.value.skeleton);
        }
        setExpertDesign(resolvedDesign);
      } else {
        if (fullDesignResult.status === 'rejected') {
          console.error('Failed to generate expert design:', fullDesignResult.reason);
        } else if (designIsFallback) {
          console.error('Design route fell back to canned content; treating as failure.');
        }
        setStepErrors((prev) => ({ ...prev, design: STEP_ERROR_COPY.design }));
      }

      if (!resolvedDesign) return;

      // Step 2: cost estimate (deterministic, off the full design).
      setIsEstimatingCost(true);
      let trimmedToBudget = false;
      try {
        const costRes = await fetch('/api/estimate-cost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ design: resolvedDesign, budget }),
        });
        if (!costRes.ok) throw new Error(`estimate-cost responded ${costRes.status}`);
        const costData = await costRes.json();
        if (!isCurrentRun()) return;
        if (costData.design) {
          resolvedDesign = costData.design;
          setExpertDesign(resolvedDesign);
          // Increment usage for free tier
          if (user?.id) {
            await incrementUsage(user.id);
          }
        }
        trimmedToBudget = (costData.budgetFit?.adjustments?.length ?? 0) > 0;
      } catch (costErr) {
        console.error('Failed to estimate cost:', costErr);
        if (isCurrentRun()) setStepErrors((prev) => ({ ...prev, cost: STEP_ERROR_COPY.cost }));
      } finally {
        if (isCurrentRun()) setIsEstimatingCost(false);
      }

      // Step 2b: the fitter just changed the design out from under the render.
      // The image was drawn from the pre-trim skeleton, so it can be showing
      // plants and materials this plan no longer contains — re-render from the
      // fitted design so the picture matches the quote.
      if (trimmedToBudget && renderSucceeded && resolvedDesign && isCurrentRun()) {
        setIsReRendering(true);
        try {
          const imageBase64 = await imageBase64Promise;
          const rerender = await requestRender(
            buildEnrichedRenderPrompt(skeletonFromDesign(resolvedDesign), effectiveStyle),
            imageBase64,
            effectiveImageFile,
            effectiveImageUrl
          );
          if (!isCurrentRun()) return;
          if (rerender?.success && rerender.imageUrl) {
            setRenderedImageUrl(rerender.imageUrl);
          } else {
            // Keep the first image rather than blanking the canvas, but stop
            // presenting it as a picture of this plan.
            setRenderIsPreBudget(true);
          }
        } catch (rerenderErr) {
          console.error('Failed to re-render after budget fit:', rerenderErr);
          if (isCurrentRun()) setRenderIsPreBudget(true);
        } finally {
          if (isCurrentRun()) setIsReRendering(false);
        }
      }

      if (!resolvedDesign || !resolvedDesign.estimated_cost) return;

      // Step 3: PDF, generated automatically now that pricing is in — the
      // manual "Download PDF" button reuses this cached blob when fresh.
      setIsGeneratingPdf(true);
      try {
        const blob = await pdf(
          <EstimateDocument design={resolvedDesign} style={effectiveStyle} budget={budget} length={length} width={width} />
        ).toBlob();
        if (!isCurrentRun()) return;
        setPdfBlobUrl(URL.createObjectURL(blob));
      } catch (pdfErr) {
        console.error('Failed to generate PDF estimate:', pdfErr);
        if (isCurrentRun()) setStepErrors((prev) => ({ ...prev, pdf: STEP_ERROR_COPY.pdf }));
      } finally {
        if (isCurrentRun()) setIsGeneratingPdf(false);
      }
    } catch (err) {
      console.error("Failed to generate design layout:", err);
      // Nothing downstream ran, so the design never landed — say so rather
      // than leaving a stopped spinner that looks like a finished run.
      if (isCurrentRun()) setStepErrors((prev) => ({ ...prev, design: STEP_ERROR_COPY.design }));
    } finally {
      if (isCurrentRun()) {
        setIsGenerating(false);
        setViewMode('after');
      }
    }
  };

  // Retries scoped to the step that failed, so a working render isn't thrown
  // away to recover a failed estimate (and vice versa). The design is the root
  // input, so its retry is a full re-run — everything else resumes in place.
  const retryRender = async () => {
    const body = lastRenderBodyRef.current;
    if (!body) return;
    setStepErrors((prev) => ({ ...prev, render: undefined }));
    setIsReRendering(true);
    try {
      const res = await fetch('/api/generate-render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data?.success && data.imageUrl) {
        setRenderedImageUrl(data.imageUrl);
        setRenderIsPreBudget(false);
      } else {
        setStepErrors((prev) => ({ ...prev, render: STEP_ERROR_COPY.render }));
      }
    } catch (err) {
      console.error('Retry render failed:', err);
      setStepErrors((prev) => ({ ...prev, render: STEP_ERROR_COPY.render }));
    } finally {
      setIsReRendering(false);
    }
  };

  const retryCost = async () => {
    if (!expertDesign) return;
    setStepErrors((prev) => ({ ...prev, cost: undefined }));
    setIsEstimatingCost(true);
    try {
      const res = await fetch('/api/estimate-cost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ design: expertDesign, budget }),
      });
      if (!res.ok) throw new Error(`estimate-cost responded ${res.status}`);
      const data = await res.json();
      if (data.design) setExpertDesign(data.design);
    } catch (err) {
      console.error('Retry cost estimate failed:', err);
      setStepErrors((prev) => ({ ...prev, cost: STEP_ERROR_COPY.cost }));
    } finally {
      setIsEstimatingCost(false);
    }
  };

  // Generation is never automatic. Setting a photo only loads the canvas —
  // the design brief in the side panel is the other half of the input, and
  // the single "Create design" button there is what spends the API calls.
  // Auto-generating on photo-set used to fire before the brief was filled,
  // so every first result came back against the hardcoded defaults.

  const handleDownloadPdfEstimate = async () => {
    if (!expertDesign) return;

    // Reuse the blob generated automatically at the end of the pipeline
    // (handleGenerate) when it's still fresh for the current design;
    // only regenerate if it's missing or was never produced (e.g. the
    // cost-estimate step failed for this run).
    let url = pdfBlobUrl;
    let isFreshlyGenerated = false;
    if (!url) {
      const blob = await pdf(
        <EstimateDocument
          design={expertDesign}
          style={style}
          budget={budget}
          length={length}
          width={width}
        />
      ).toBlob();
      url = URL.createObjectURL(blob);
      isFreshlyGenerated = true;
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = `${expertDesign.design_name.toLowerCase().replace(/\s+/g, '_')}_estimate.pdf`;
    a.click();
    if (isFreshlyGenerated) URL.revokeObjectURL(url);
  };

  // Saves the AI render itself. Only ever called when renderedImageUrl exists;
  // the stock fallback is a remote URL where `download` is ignored cross-origin
  // and the browser would navigate away instead of saving.
  //
  // Goes via a blob URL rather than pointing the anchor at the `data:` URL
  // directly — a multi-megabyte data URL on a detached anchor silently fails to
  // download in Chrome. This mirrors the PDF path above, which is known to work.
  const handleDownloadRender = async () => {
    if (!renderedImageUrl) return;

    const mimeMatch = renderedImageUrl.match(/^data:image\/([a-z0-9.+-]+);/i);
    const subtype = (mimeMatch?.[1] || 'jpeg').toLowerCase();
    const extension = subtype === 'jpeg' ? 'jpg' : subtype;
    const slug = (expertDesign?.design_name || 'landscape_design')
      .toLowerCase()
      .replace(/\s+/g, '_');

    // fetch() on a data: URL resolves locally — no network request.
    const blob = await (await fetch(renderedImageUrl)).blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}_render.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveDesign = async () => {
    if (!expertDesign) return;

    if (!user) {
      router.push('/login');
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          design_name: expertDesign.design_name,
          design_data: expertDesign,
          input_params: { mood: style, length, width, sun_exposure: sunExposure, zip, maintenance_tolerance: maintenanceTolerance, yard_users: yardUsers, budget },
          render_image_url: renderedImageUrl,
          project_id: projectId ?? null,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to save design.');
      }
      const body = await res.json();
      setSavedDesignId(body.design?.id ?? null);
      setIsDesignPublic(Boolean(body.design?.is_public));
      setSaveMessage('Design saved!');
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to save design.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(null), 4000);
    }
  };

  const handleToggleShare = async () => {
    if (!savedDesignId) return;
    setIsTogglingShare(true);
    try {
      const res = await fetch(`/api/designs/${savedDesignId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_public: !isDesignPublic }),
      });
      if (!res.ok) throw new Error('Failed to update sharing.');
      const body = await res.json();
      setIsDesignPublic(Boolean(body.design?.is_public));
    } catch (err) {
      console.error('Failed to toggle share:', err);
    } finally {
      setIsTogglingShare(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!savedDesignId) return;
    const url = `${window.location.origin}/design/${savedDesignId}`;
    await navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  // Canonical list — shared with the 2D blueprint and the PDF so all three
  // surfaces can never drift apart. The water filter below is a view-only
  // narrowing on top of it.
  const allPlants = expertDesign ? getPlantList(expertDesign) : [];
  const filteredPlants = filterPlantsByWater(allPlants, plantFilter);

  return (
    <div className="min-h-screen bg-surface text-on-surface font-sans-body pb-20">

      {/* Top Workspace Header Bar */}
      <div className="bg-on-surface text-white border-b border-outline/30 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          <div className="flex items-center gap-4">
            {onBackToHome && (
              <button
                onClick={onBackToHome}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-surface-container-low text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Home Page</span>
              </button>
            )}

            <div className="hidden sm:flex items-center gap-2 border-l border-white/20 pl-4">
              <TreePine className="w-5 h-5 text-inverse-primary" />
              <span className="font-serif-display font-bold text-sm tracking-tight text-surface">
                Landscape Studio AI Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {selectedImage && (
              <button
                onClick={handleNewDesign}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-inverse-primary" />
                <span>New design</span>
              </button>
            )}
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Main Title & Subtitle */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low border border-outline/20 text-xs font-semibold text-secondary mb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Unified 3D & 2D Architectural Design Studio</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-normal font-serif-display text-on-surface tracking-tight">
              Outdoor Landscape Redesign Studio
            </h1>
            <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
              Add your yard photo, set your brief, and generate photorealistic 3D renders, 2D scaled blueprints, and contractor cost estimates.
            </p>
          </div>

        </div>

        {/* Main Grid: Viewport (Left 7-8 cols) & Control Sidebar (Right 4-5 cols) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">

          {/* ==================== LEFT CANVAS VIEWPORT ==================== */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white border border-outline/25 rounded-3xl p-6 sm:p-8 shadow-sm min-h-[620px] flex flex-col justify-between relative overflow-hidden">

            {/* STATE 1: Start Your Project — just the photo; everything else lives in the side panel */}
            {!selectedImage && (
              <IntakeForm
                onSubmit={(file) => {
                  const url = URL.createObjectURL(file);
                  loadPhoto(url, file.name, file);
                }}
                onUseLink={() => setShowLinkModal(true)}
                onUseSample={() => setShowPastModal(true)}
              />
            )}

            {/* STATE 2: Loaded Image & Active Viewport Tabs */}
            {selectedImage && (
              <div className="w-full h-full flex flex-col space-y-4">

                {/* Viewport Toolbar Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low p-2.5 rounded-2xl border border-outline/20 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse" />
                    <span className="font-bold text-on-surface">
                      {selectedImageTitle || 'Selected Yard Canvas'}
                    </span>
                  </div>

                  {/* Viewport Tabs: 3D Render, 2D CAD Blueprint, Nursery Catalog, Estimate */}
                  <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-outline/20">
                    <button
                      onClick={() => setActiveViewportTab('render3d')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeViewportTab === 'render3d' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>3D Render</span>
                    </button>

                    <button
                      onClick={() => setActiveViewportTab('blueprint2d')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeViewportTab === 'blueprint2d' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>2D CAD Blueprint</span>
                    </button>

                    <button
                      onClick={() => setActiveViewportTab('nurseryCatalog')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeViewportTab === 'nurseryCatalog' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <TreePine className="w-3.5 h-3.5" />
                      <span>Plants ({allPlants.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveViewportTab('costExport')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        activeViewportTab === 'costExport' ? 'bg-primary text-white shadow-2xs' : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Cost Estimate</span>
                    </button>
                  </div>
                </div>

                {/* TAB CONTENT 1: 3D Render & Before/After Comparison */}
                {activeViewportTab === 'render3d' && (
                  <div className="space-y-4">
                    {/* Fixed aspect ratio (matches the 4:3 render output) so the box never
                        resizes when switching Original/Rendered — both images are cropped
                        via object-cover into the exact same frame and cross-fade between
                        each other instead of hard-cutting. */}
                    <div className="relative rounded-2xl overflow-hidden border border-outline/20 bg-on-surface aspect-4/3 w-full group">

                      {/* Before Mode */}
                      <div
                        className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                          viewMode === 'before' ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        <img
                          src={selectedImage}
                          alt="Original Before Yard"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-on-surface/80 text-white text-[11px] font-semibold px-3 py-1 rounded-full backdrop-blur-xs flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Original Before Photo</span>
                        </div>
                      </div>

                      {/* After Mode — only render when actual render exists */}
                      {renderedImageUrl && (
                        <div
                          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                            viewMode === 'after' ? 'opacity-100' : 'opacity-0 pointer-events-none'
                          }`}
                        >
                          <img
                            src={renderedImageUrl}
                            alt="3D Redesign Render"
                            className="w-full h-full object-cover filter contrast-[1.08] brightness-[1.02]"
                          />

                        {/* The budget fitter changed the plan after this image
                            was drawn, so it's being redrawn to match. */}
                        {isReRendering && (
                          <div className="absolute inset-0 bg-on-surface/70 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-center px-6 z-10">
                            <Loader2 className="w-7 h-7 animate-spin text-white" />
                            <span className="text-white text-sm font-semibold">
                              Updating the render to match your budget…
                            </span>
                            <span className="text-white/80 text-xs max-w-xs">
                              Your plan changed when we fitted it to your budget, so the image is being redrawn.
                            </span>
                          </div>
                        )}

                        {/* Re-render failed: keep the picture, stop implying it
                            depicts the plan below it. */}
                        {renderIsPreBudget && !isReRendering && (
                          <div className="absolute inset-x-3 top-12 z-10 pointer-events-auto">
                            <div className="bg-amber-500/95 text-on-surface text-[11px] font-semibold px-3 py-2 rounded-xl shadow-md flex items-center justify-between gap-2">
                              <span>This image shows the design before it was fitted to your budget.</span>
                              <button
                                onClick={retryRender}
                                className="shrink-0 underline underline-offset-2 hover:no-underline cursor-pointer"
                              >
                                Update it
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Render failed outright. The plan, plants, and
                            estimate are unaffected and stay on their tabs. */}
                        {stepErrors.render && !isReRendering && (
                          <div className="absolute inset-0 bg-surface flex flex-col items-center justify-center gap-3 text-center px-8 z-10">
                            <AlertCircle className="w-8 h-8 text-amber-600" />
                            <span className="text-sm font-bold text-on-surface">Render unavailable</span>
                            <span className="text-xs text-on-surface-variant max-w-sm">
                              {stepErrors.render}
                            </span>
                            <button
                              onClick={retryRender}
                              className="mt-1 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
                            >
                              Try again
                            </button>
                          </div>
                        )}

                        {/* pb-16 keeps the cost bar clear of the Before/After
                            toggle and Save-image button pinned at bottom-4. */}
                        <div className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-transparent to-transparent flex flex-col justify-between p-4 pb-16 pointer-events-none">
                            <div className="flex items-center justify-between">
                              <div className="bg-primary text-white text-[11px] font-semibold px-3 py-1 rounded-full backdrop-blur-xs flex items-center gap-1.5 shadow-md">
                                <Sparkles className="w-3.5 h-3.5 text-surface-container-low" />
                                <span>{style} 3D Redesign Render</span>
                              </div>
                              <div className="bg-on-surface/80 text-surface-container-low text-[10px] font-mono px-2.5 py-1 rounded border border-white/20">
                                {renderedImageUrl && !stepErrors.render
                                  ? 'AI Spatial Transformation Applied'
                                  : 'Preview (sample render)'}
                              </div>
                            </div>

                            {/* No callout pins here on purpose: the render comes back
                                from the image model as an opaque bitmap with no object
                                coordinates, so any pin position would be decorative and
                                would imply a precision this view doesn't have. Real
                                spatial data lives in the 2D CAD Blueprint, which plots
                                each plant's actual position.x/y. */}

                            {/* Only ever show a real figure. This used to fall
                                back to a hardcoded $1,850, which meant a failed
                                or still-running design displayed a confident
                                price that was never computed from anything. */}
                            {expertDesign?.estimated_cost?.total_materials != null ? (
                              <div className="text-white text-xs flex items-center bg-on-surface/80 p-3 rounded-xl border border-white/10 backdrop-blur-xs">
                                <span>Est. Material Total: <strong className="text-emerald-400">${expertDesign.estimated_cost.total_materials.toLocaleString()}</strong></span>
                              </div>
                            ) : (
                              <div className="text-white/80 text-xs flex items-center bg-on-surface/80 p-3 rounded-xl border border-white/10 backdrop-blur-xs">
                                <span>{isGenerating ? 'Pricing this design…' : 'No estimate yet'}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Before / After Toggle Buttons — only show when render actually exists */}
                      {renderedImageUrl && (
                        <div className="absolute bottom-4 left-4 z-20 flex items-center bg-white p-1 rounded-xl border border-outline/20 shadow-md">
                          <button
                            onClick={() => setViewMode('before')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              viewMode === 'before' ? 'bg-on-surface text-white' : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            Original
                          </button>
                          <button
                            onClick={() => setViewMode('after')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              viewMode === 'after' ? 'bg-primary text-white' : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            Rendered 3D
                          </button>
                        </div>
                      )}

                      {/* Save the render. Hidden until a real one exists — the
                          stock fallback is a remote image that can't be downloaded. */}
                      {renderedImageUrl && viewMode === 'after' && (
                        <button
                          onClick={handleDownloadRender}
                          title="Download this render"
                          aria-label="Download this render"
                          className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border border-outline/20 shadow-md text-xs font-bold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Save image</span>
                        </button>
                      )}

                      {/* Loading overlay */}
                      {isGenerating && (
                        <div className="absolute inset-0 bg-on-surface/85 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-3 z-30">
                          <Loader2 className="w-8 h-8 animate-spin text-inverse-primary" />
                          <p className="text-sm font-semibold">
                            {isGeneratingPdf
                              ? 'Preparing Contractor Estimate PDF...'
                              : isEstimatingCost
                                ? 'Pricing Plants & Materials...'
                                : 'Synthesizing Spatial 3D Transformation...'}
                          </p>
                          <p className="text-xs text-outline-variant">
                            {isGeneratingPdf || isEstimatingCost
                              ? 'Finalizing your itemized cost estimate'
                              : 'Applying climate species & hardscape layers'}
                          </p>
                        </div>
                      )}

                    </div>

                    {/* Interactive Prompt Refinement Bar — only show after design is generated */}
                    {expertDesign && (
                      <div className="bg-surface p-3.5 rounded-2xl border border-outline/20 space-y-2.5 text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                          <Wand2 className="w-3.5 h-3.5 text-primary" />
                          <span>Refine Redesign with Custom Prompt Instructions</span>
                        </span>
                        <span className="text-[10px] text-secondary">Type changes & click Re-render</span>
                      </div>

                      {/* Quick Prompt Refinement Chips — dynamic from actual design */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {expertDesign && expertDesign.plants.slice(0, 3).map((plant) => (
                          <button
                            key={plant.id}
                            type="button"
                            onClick={() => {
                              const newText = describeText
                                ? `${describeText}, adjust ${plant.common_name}`
                                : `Adjust ${plant.common_name}`;
                              setDescribeText(newText);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-surface-container-low border border-outline/20 text-[11px] font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            + {plant.common_name}
                          </button>
                        ))}
                        {expertDesign && expertDesign.hardscape.slice(0, 1).map((hardscape) => (
                          <button
                            key={hardscape.id}
                            type="button"
                            onClick={() => {
                              const newText = describeText
                                ? `${describeText}, modify ${hardscape.material}`
                                : `Modify ${hardscape.material}`;
                              setDescribeText(newText);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-surface-container-low border border-outline/20 text-[11px] font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            + {hardscape.material}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={describeText}
                          onChange={(e) => setDescribeText(e.target.value)}
                          placeholder="e.g. Add a crimson Japanese maple tree, stone fire bowl, and lavender borders..."
                          className="flex-1 px-3 py-2 text-xs rounded-xl border border-outline/30 bg-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button
                          type="button"
                          onClick={() => handleGenerate()}
                          disabled={isGenerating}
                          className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Re-render Transformation</span>
                        </button>
                      </div>
                      </div>
                    )}

                    {/* Generated Design Choices Summary — consolidated below refinement section */}
                    {expertDesign && (
                      <div className="bg-surface-container-low p-4 rounded-2xl border border-outline/20 space-y-2 text-left">
                        <h4 className="text-sm font-bold text-on-surface mb-3">Generated Design Choices</h4>
                        <div className="space-y-2 text-xs text-on-surface-variant">
                          <div>
                            <span className="font-semibold text-on-surface">Design Name:</span> {expertDesign.design_name}
                          </div>
                          {expertDesign.plants.length > 0 && (
                            <div>
                              <span className="font-semibold text-on-surface">Total Plants:</span>{' '}
                              <button
                                onClick={() => setActiveViewportTab('nurseryCatalog')}
                                className="text-primary hover:underline cursor-pointer font-medium"
                              >
                                {expertDesign.plants.length} species
                              </button>
                            </div>
                          )}
                          {expertDesign.hardscape.length > 0 && (
                            <div>
                              <span className="font-semibold text-on-surface">Hardscape Materials:</span>{' '}
                              {expertDesign.hardscape.map((h) => h.material).join(', ')}
                            </div>
                          )}
                          {expertDesign.estimated_cost && (
                            <div>
                              <span className="font-semibold text-on-surface">Estimated Total:</span>{' '}
                              <button
                                onClick={() => setActiveViewportTab('costExport')}
                                className="text-primary hover:underline cursor-pointer font-medium"
                              >
                                ${expertDesign.estimated_cost.total_materials.toLocaleString()}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* The design call failed or fell back to canned content.
                        Anything that did succeed — typically the render — is
                        left in place above; only the plan is missing. */}
                    {stepErrors.design && !expertDesign && !isGenerating && (
                      <div className="bg-surface p-5 rounded-2xl border border-amber-500/40 space-y-3 text-left">
                        <span className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span>No design was generated</span>
                        </span>
                        <p className="text-xs text-on-surface-variant leading-relaxed max-w-lg">
                          {stepErrors.design}
                        </p>
                        <button
                          onClick={() => handleGenerate()}
                          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
                        >
                          Try again
                        </button>
                      </div>
                    )}

                    {/* Detailed Species & Hardscape Breakdown */}
                    {expertDesign && (
                      <div className="bg-surface p-4 rounded-2xl border border-outline/20 space-y-3 text-left">
                        <div className="grid sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 bg-white rounded-xl border border-outline/15">
                            <span className="font-bold block text-on-surface mb-1">Recommended Botanical Species</span>
                            <ul className="text-[11px] text-on-surface-variant space-y-1">
                              {expertDesign.plants.slice(0, 3).map((p, i) => (
                                <li key={i} className="flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                                  <strong className="text-on-surface">{p.common_name}</strong> ({p.quantity}x)
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-white rounded-xl border border-outline/15">
                            <span className="font-bold block text-on-surface mb-1">Hardscape & Material Elements</span>
                            <ul className="text-[11px] text-on-surface-variant space-y-1">
                              {expertDesign.hardscape.slice(0, 3).map((m, i) => (
                                <li key={i} className="flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                  <strong className="text-on-surface capitalize">{m.type}:</strong> {m.material}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB CONTENT 2: 2D Spatial CAD Blueprint */}
                {activeViewportTab === 'blueprint2d' && !expertDesign && (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                    <Compass className="w-8 h-8 text-on-surface-variant opacity-50" />
                    <span className="text-sm font-bold text-on-surface">Generate your design to see the scaled blueprint</span>
                    <span className="text-xs text-on-surface-variant max-w-sm">
                      The 2D CAD blueprint will show exact plant positions and dimensions once your design is ready.
                    </span>
                  </div>
                )}

                {activeViewportTab === 'blueprint2d' && expertDesign && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* 2D Canvas Grid Box */}
                    <div className="lg:col-span-8 p-5 rounded-2xl bg-[#0e0c08] border border-outline/30 space-y-3 shadow-2xl relative overflow-hidden">
                      <div className="flex items-center justify-between text-xs text-outline-variant font-mono">
                        <span className="flex items-center gap-1.5 text-inverse-primary">
                          <Maximize2 className="w-3.5 h-3.5" />
                          2D Grid Scale: {length}ft × {width}ft
                        </span>
                        <span>Click any element to inspect details</span>
                      </div>

                      {/* 2D Grid Visual Stage */}
                      <div
                        className="w-full aspect-[4/3] rounded-xl bg-[#1d261e] border-2 border-tertiary/60 relative overflow-hidden shadow-inner flex items-center justify-center"
                        style={{
                          backgroundImage: `
                            radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px),
                            linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)
                          `,
                          backgroundSize: '20px 20px, 40px 40px, 40px 40px'
                        }}
                      >
                        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-mono text-inverse-primary border border-white/10 z-10 flex items-center gap-1">
                          <Compass className="w-3 h-3 text-inverse-primary" />
                          <span>NORTH UP • SCALE: 1 GRID = 5 FT</span>
                        </div>

                        {/* Render Hardscape Areas */}
                        {expertDesign.hardscape.map((item) => {
                          const leftPct = (item.position.x / length) * 100;
                          const topPct = (item.position.y / width) * 100;
                          const widthPct = (item.dimensions.length / length) * 100;
                          const heightPct = (item.dimensions.width / width) * 100;

                          let bgClass = 'bg-[#7a6d63]/70 border-outline';
                          if (item.type === 'patio') bgClass = 'bg-[#8d8276]/80 border-[#d4c3b3]';
                          if (item.type === 'path') bgClass = 'bg-[#c2aa8e]/70 border-[#e8d5bf]';
                          if (item.type === 'mulch_bed') bgClass = 'bg-[#3b2b1d]/80 border-[#694f38]';

                          return (
                            <div
                              key={item.id}
                              onClick={() => {
                                setSelectedHardscape(item);
                                setSelectedPlant(null);
                              }}
                              className={`absolute rounded-lg border-2 transition-all cursor-pointer hover:ring-2 hover:ring-white flex flex-col justify-center items-center text-[10px] font-mono p-1 text-center shadow-md ${bgClass}`}
                              style={{
                                left: `${Math.min(85, Math.max(2, leftPct))}%`,
                                top: `${Math.min(85, Math.max(2, topPct))}%`,
                                width: `${Math.min(90, Math.max(10, widthPct))}%`,
                                height: `${Math.min(90, Math.max(10, heightPct))}%`,
                              }}
                            >
                              <span className="font-bold text-white truncate max-w-full">{item.type.toUpperCase()}</span>
                              <span className="text-[9px] text-amber-200/90 truncate max-w-full">{item.material}</span>
                            </div>
                          );
                        })}

                        {/* Render Focal Point */}
                        {expertDesign.focal_point && (
                          <div
                            onClick={() => {
                              setSelectedHardscape({
                                id: 'focal',
                                type: expertDesign.focal_point.type,
                                material: expertDesign.focal_point.description,
                                dimensions: { length: expertDesign.focal_point.dimensions.width, width: expertDesign.focal_point.dimensions.depth },
                                position: expertDesign.focal_point.position,
                                cost_per_sq_ft: 45
                              });
                              setSelectedPlant(null);
                            }}
                            className="absolute w-12 h-12 rounded-full bg-primary border-2 border-inverse-primary shadow-lg flex items-center justify-center text-[10px] font-bold text-white cursor-pointer hover:scale-110 transition-transform z-20"
                            style={{
                              left: `${Math.min(90, Math.max(5, (expertDesign.focal_point.position.x / length) * 100))}%`,
                              top: `${Math.min(90, Math.max(5, (expertDesign.focal_point.position.y / width) * 100))}%`,
                            }}
                          >
                            🔥 FOCAL
                          </div>
                        )}

                        {/* Render Plants */}
                        {getPlantList(expertDesign).map((plant, idx) => {
                          const leftPct = (plant.position.x / length) * 100;
                          const topPct = (plant.position.y / width) * 100;
                          const circleSize = Math.max(24, Math.min(60, plant.mature_width_ft * 3.2));
                          const isSelected = selectedPlant?.id === plant.id;

                          let colorClass = 'bg-tertiary border-[#88b090] text-white';
                          if (plant.water_needs === 'low') colorClass = 'bg-[#6b703e] border-[#b0b875] text-white';
                          if (plant.bloom_color.toLowerCase().includes('red') || plant.bloom_color.toLowerCase().includes('crimson')) {
                            colorClass = 'bg-primary border-inverse-primary text-white';
                          }

                          return (
                            <div
                              key={plant.id || idx}
                              onClick={() => {
                                setSelectedPlant(plant);
                                setSelectedHardscape(null);
                              }}
                              className={`absolute rounded-full border-2 cursor-pointer transition-all flex items-center justify-center text-[9px] font-bold shadow-md hover:scale-115 hover:z-30 ${colorClass} ${
                                isSelected ? 'ring-4 ring-amber-400 z-40 scale-125' : ''
                              }`}
                              style={{
                                left: `${Math.min(92, Math.max(3, leftPct))}%`,
                                top: `${Math.min(92, Math.max(3, topPct))}%`,
                                width: `${circleSize}px`,
                                height: `${circleSize}px`,
                              }}
                            >
                              <span className="truncate px-0.5 text-center font-mono">
                                P{idx + 1}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Legend Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#17140c] border border-outline/20 text-[11px] font-mono text-outline-variant">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-tertiary border border-[#88b090]"></span>
                          <span>Perennials</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#6b703e] border border-[#b0b875]"></span>
                          <span>Drought-Tolerant</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-primary border border-inverse-primary"></span>
                          <span>Specimen Accent</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3.5 h-2.5 rounded bg-[#8d8276] border border-[#d4c3b3]"></span>
                          <span>Hardscape</span>
                        </div>
                      </div>
                    </div>

                    {/* Inspector Panel */}
                    <div className="lg:col-span-4 p-5 rounded-2xl bg-on-surface border border-outline/30 space-y-4 shadow-xl text-xs text-white">
                      <h4 className="font-serif-display text-base font-bold text-surface flex items-center gap-2 border-b border-outline/20 pb-2">
                        <Info className="w-4 h-4 text-inverse-primary" />
                        <span>Botanical Inspector</span>
                      </h4>

                      {selectedPlant ? (
                        <div className="space-y-3">
                          <div className="p-3 rounded-xl bg-[#0e0c08] border border-primary/40">
                            <h5 className="font-bold text-sm text-white">{selectedPlant.common_name}</h5>
                            <p className="italic text-inverse-primary text-[11px]">{selectedPlant.scientific_name}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="p-2 rounded-lg bg-[#0e0c08] border border-outline/20">
                              <span className="text-outline-variant block text-[9px]">Quantity</span>
                              <span className="font-bold text-white">{selectedPlant.quantity} units</span>
                            </div>

                            <div className="p-2 rounded-lg bg-[#0e0c08] border border-outline/20">
                              <span className="text-outline-variant block text-[9px]">Mature Size</span>
                              <span className="font-bold text-white">{selectedPlant.mature_height_ft}ft H × {selectedPlant.mature_width_ft}ft W</span>
                            </div>

                            <div className="p-2 rounded-lg bg-[#0e0c08] border border-outline/20">
                              <span className="text-outline-variant block text-[9px]">Spacing</span>
                              <span className="font-bold text-white">{selectedPlant.spacing_ft} ft</span>
                            </div>

                            <div className="p-2 rounded-lg bg-[#0e0c08] border border-outline/20">
                              <span className="text-outline-variant block text-[9px]">Water Need</span>
                              <span className="font-bold text-emerald-300 capitalize">{selectedPlant.water_needs}</span>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-[#0e0c08] border border-outline/20 text-outline-variant">
                            <span className="font-bold text-white block mb-1">Architectural Notes:</span>
                            <p className="leading-relaxed text-[11px]">{selectedPlant.notes}</p>
                          </div>
                        </div>
                      ) : selectedHardscape ? (
                        <div className="space-y-3">
                          <div className="p-3 rounded-xl bg-[#0e0c08] border border-outline/40">
                            <h5 className="font-bold text-sm text-white capitalize">{selectedHardscape.type} Area</h5>
                            <p className="text-inverse-primary text-[11px]">{selectedHardscape.material}</p>
                          </div>

                          <div className="p-3 rounded-xl bg-[#0e0c08] border border-outline/20 space-y-1">
                            <span className="text-outline-variant block text-[10px]">Dimensions & Coverage</span>
                            <span className="font-bold text-white block">{selectedHardscape.dimensions.length}ft × {selectedHardscape.dimensions.width}ft ({selectedHardscape.dimensions.length * selectedHardscape.dimensions.width} sq ft)</span>
                            <span className="text-inverse-primary font-bold block pt-1">Est. Material Cost: ${(selectedHardscape.dimensions.length * selectedHardscape.dimensions.width * selectedHardscape.cost_per_sq_ft).toLocaleString()}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 text-center text-outline space-y-2">
                          <Compass className="w-7 h-7 mx-auto text-inverse-primary opacity-60" />
                          <p className="text-xs">Click any plant or hardscape area on the 2D grid canvas to inspect properties.</p>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* TAB CONTENT 3: Complete Nursery Plant Table */}
                {activeViewportTab === 'nurseryCatalog' && !expertDesign && (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                    <TreePine className="w-8 h-8 text-on-surface-variant opacity-50" />
                    <span className="text-sm font-bold text-on-surface">Generate your design to see the plant catalog</span>
                    <span className="text-xs text-on-surface-variant max-w-sm">
                      Your complete shopping list with botanical details, quantities, and pricing will appear here.
                    </span>
                  </div>
                )}

                {activeViewportTab === 'nurseryCatalog' && expertDesign && (
                  <div className="p-5 rounded-2xl bg-white border border-outline/20 space-y-4">
                    <div className="flex items-center justify-between border-b border-outline/15 pb-3">
                      <div>
                        <h4 className="font-serif-display text-base font-bold text-on-surface flex items-center gap-2">
                          <TreePine className="w-4 h-4 text-primary" />
                          Nursery Shopping List & Botanical Catalog
                        </h4>
                        <p className="text-xs text-on-surface-variant">
                          Itemized breakdown of all {allPlants.length} species with spacing and prices.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-medium">
                        <span className="text-on-surface-variant">Filter:</span>
                        <button
                          onClick={() => setPlantFilter('all')}
                          className={`px-2.5 py-1 rounded-lg ${plantFilter === 'all' ? 'bg-primary text-white' : 'bg-surface-container-low text-secondary'}`}
                        >
                          All
                        </button>
                        <button
                          onClick={() => setPlantFilter('low')}
                          className={`px-2.5 py-1 rounded-lg ${plantFilter === 'low' ? 'bg-tertiary text-white' : 'bg-surface-container-low text-secondary'}`}
                        >
                          Low Water
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-on-surface">
                        <thead className="bg-surface-container-low text-secondary uppercase font-mono text-[10px]">
                          <tr>
                            <th className="p-2.5">Species Name</th>
                            <th className="p-2.5">Qty</th>
                            <th className="p-2.5">Mature Size</th>
                            <th className="p-2.5">Spacing</th>
                            <th className="p-2.5">Water</th>
                            <th className="p-2.5">Bloom</th>
                            <th className="p-2.5">Unit Price</th>
                            <th className="p-2.5 text-right">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline/15">
                          {filteredPlants.map((plant) => (
                            <tr key={plant.id} className="hover:bg-surface transition-colors">
                              <td className="p-2.5">
                                <span className="font-bold text-on-surface block">{plant.common_name}</span>
                                <span className="italic text-on-surface-variant text-[10px]">{plant.scientific_name}</span>
                              </td>
                              <td className="p-2.5 font-mono font-bold text-primary">{plant.quantity}</td>
                              <td className="p-2.5 font-mono">{plant.mature_height_ft}ft H × {plant.mature_width_ft}ft W</td>
                              <td className="p-2.5 font-mono">{plant.spacing_ft} ft</td>
                              <td className="p-2.5">
                                <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                                  plant.water_needs === 'low' ? 'bg-tertiary text-white' : 'bg-surface-container-low text-secondary'
                                }`}>
                                  {plant.water_needs}
                                </span>
                              </td>
                              <td className="p-2.5">{plant.bloom_color} ({plant.bloom_season})</td>
                              <td className="p-2.5 font-mono text-primary">${plant.cost_per_unit}</td>
                              <td className="p-2.5 font-mono text-right font-bold text-on-surface">
                                ${(plant.quantity * plant.cost_per_unit).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 4: Contractor Cost Estimate & Export */}
                {activeViewportTab === 'costExport' && !expertDesign && (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                    <DollarSign className="w-8 h-8 text-on-surface-variant opacity-50" />
                    <span className="text-sm font-bold text-on-surface">Generate your design to see the cost estimate</span>
                    <span className="text-xs text-on-surface-variant max-w-sm">
                      Your itemized cost breakdown, contractor estimate PDF, and budget summary will appear here.
                    </span>
                  </div>
                )}

                {activeViewportTab === 'costExport' && expertDesign && (
                  <div className="p-5 rounded-2xl bg-white border border-outline/20 space-y-5">

                    {/* Pricing is deterministic, so a failure here is a
                        transport problem — the design itself is intact. */}
                    {stepErrors.cost && (
                      <div className="p-4 rounded-xl bg-surface border border-amber-500/40 space-y-2">
                        <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Estimate unavailable</span>
                        </span>
                        <p className="text-[11px] text-on-surface-variant leading-relaxed">{stepErrors.cost}</p>
                        <button
                          onClick={retryCost}
                          disabled={isEstimatingCost}
                          className="px-3.5 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isEstimatingCost ? 'Retrying…' : 'Try again'}
                        </button>
                      </div>
                    )}

                    {stepErrors.pdf && (
                      <div className="p-3 rounded-xl bg-surface border border-outline/25 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          {stepErrors.pdf} The estimate above is unaffected.
                        </span>
                        <button
                          onClick={handleDownloadPdfEstimate}
                          className="shrink-0 text-[11px] font-bold text-primary underline underline-offset-2 hover:no-underline cursor-pointer"
                        >
                          Try again
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-outline/15 pb-3">
                      <div>
                        <h4 className="font-serif-display text-base font-bold text-on-surface flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-primary" />
                          Contractor Cost Estimate
                        </h4>
                        <p className="text-xs text-on-surface-variant">
                          Itemized project budget breakdown and downloadable contractor estimate document.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {saveMessage && (
                          <span className="text-[11px] font-semibold text-tertiary flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {saveMessage}
                          </span>
                        )}
                        <button
                          onClick={handleSaveDesign}
                          disabled={isSaving}
                          className="px-5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container-highest border border-outline/20 text-on-surface text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4 text-primary" />
                          )}
                          <span>{user ? 'Save Design' : 'Sign In to Save'}</span>
                        </button>
                        <button
                          onClick={handleDownloadPdfEstimate}
                          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-surface-container-low" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>

                    {savedDesignId && (
                      <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-surface border border-outline/20">
                        <button
                          onClick={handleToggleShare}
                          disabled={isTogglingShare}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                            isDesignPublic
                              ? 'bg-primary text-white'
                              : 'bg-white border border-outline/30 text-on-surface-variant hover:border-primary/50'
                          }`}
                        >
                          {isTogglingShare ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Share2 className="w-3.5 h-3.5" />
                          )}
                          <span>{isDesignPublic ? 'Shareable' : 'Make shareable'}</span>
                        </button>

                        {isDesignPublic && (
                          <button
                            onClick={handleCopyShareLink}
                            className="px-3 py-1.5 rounded-lg bg-white border border-outline/30 text-xs font-semibold text-on-surface-variant hover:text-primary hover:border-primary/50 transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            {linkCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-tertiary" />
                                <span>Link copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy link</span>
                              </>
                            )}
                          </button>
                        )}

                        <span className="text-[11px] text-on-surface-variant">
                          {isDesignPublic
                            ? 'Anyone with the link can view this design.'
                            : 'Only you can see this design.'}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-surface border border-outline/20 space-y-1">
                        <span className="text-xs text-on-surface-variant block font-semibold">Botanical Nursery Plants</span>
                        <span className="text-2xl font-bold font-serif-display text-on-surface">
                          ${expertDesign.estimated_cost?.plants.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-primary block font-mono">{allPlants.length} Botanical Species</span>
                      </div>

                      <div className="p-4 rounded-xl bg-surface border border-outline/20 space-y-1">
                        <span className="text-xs text-on-surface-variant block font-semibold">Hardscape & Stone Materials</span>
                        <span className="text-2xl font-bold font-serif-display text-on-surface">
                          ${expertDesign.estimated_cost?.hardscape.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-primary block font-mono">{expertDesign.hardscape.length} Hardscape Structures</span>
                      </div>

                      <div className="p-4 rounded-xl bg-surface-container-low border border-primary/30 space-y-1">
                        <span className="text-xs text-secondary block font-semibold">Total DIY Material Estimate</span>
                        <span className="text-2xl font-bold font-serif-display text-primary">
                          ${expertDesign.estimated_cost?.total_materials.toLocaleString()}
                        </span>
                        {budget === null ? (
                          <span className="text-[11px] text-on-surface-variant block font-mono font-bold">No budget limit set</span>
                        ) : expertDesign.budget_fit?.within_budget === false ? (
                          <span className="text-[11px] text-red-600 block font-mono font-bold">
                            ${(expertDesign.budget_fit.final_total - budget).toLocaleString()} over your ${budget.toLocaleString()} budget
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-700 block font-mono font-bold">
                            Within your ${budget.toLocaleString()} budget
                          </span>
                        )}
                      </div>
                    </div>

                    {/* What we changed to hit the budget — trimming is only
                        trustworthy if it's visible. */}
                    {expertDesign.budget_fit && expertDesign.budget_fit.adjustments.length > 0 && (
                      <div className="p-4 rounded-xl bg-surface border border-outline/20 space-y-2">
                        <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-primary" />
                          <span>Adjusted to fit your budget</span>
                        </span>
                        <ul className="space-y-1">
                          {expertDesign.budget_fit.adjustments.map((adjustment, i) => (
                            <li key={i} className="text-[11px] text-on-surface-variant leading-relaxed">
                              • {adjustment}
                            </li>
                          ))}
                        </ul>
                        <span className="text-[10px] text-outline block font-mono">
                          Originally estimated at ${expertDesign.budget_fit.original_total.toLocaleString()}.
                        </span>
                      </div>
                    )}
                  </div>
                )}

              </div>
            )}

          </div>

          {/* ==================== RIGHT CONTROL SIDEBAR ==================== */}
          <div className="lg:col-span-5 xl:col-span-4 bg-white border border-outline/25 rounded-3xl p-6 shadow-sm text-left space-y-5">

            <div className="pb-3 border-b border-outline/15">
              <h3 className="text-lg font-bold font-serif-display text-on-surface">
                {expertDesign ? 'Design Generated' : 'Design Brief'}
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5 leading-snug">
                {expertDesign ? 'Your design is ready. Add a photo and settings to generate a new one.' : 'Set your site, budget, and style, then generate.'}
              </p>
            </div>

            {/* RefinePanel is the Design Brief form: shows before generation to set parameters,
                and after to refine with custom prompts. Always rendered to avoid hydration issues. */}
            <RefinePanel
                zip={zip}
                setZip={setZip}
                sunExposure={sunExposure}
                setSunExposure={setSunExposure}
                yardUsers={yardUsers}
                setYardUsers={setYardUsers}
                maintenanceTolerance={maintenanceTolerance}
                setMaintenanceTolerance={setMaintenanceTolerance}
                budget={budget}
                setBudget={setBudget}
                style={style}
                setStyle={setStyle}
                spaceType={spaceType}
                onSpaceTypeChange={handleSpaceTypeChange}
                sizePreset={sizePreset}
                onSizePresetChange={applySizePreset}
                isGenerating={isGenerating}
                hasImage={!!selectedImage}
                onUpdate={() => handleGenerate()}
              />


          </div>

        </div>

      </div>

      {/* MODAL 1: Upload From Link */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-on-surface/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-outline/30 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-outline/15">
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <Link className="w-4 h-4 text-primary" />
                Upload Image from URL Link
              </h3>
              <button
                onClick={() => setShowLinkModal(false)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLinkSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface">
                  Image URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  className="w-full p-3 rounded-xl border border-outline/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container cursor-pointer"
                >
                  Import Canvas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Use a Past Image */}
      {showPastModal && (
        <div className="fixed inset-0 bg-on-surface/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-outline/30 p-6 max-w-2xl w-full space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-outline/15">
              <div>
                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                  <FolderClock className="w-5 h-5 text-primary" />
                  Select a Sample Past Yard Canvas
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Choose from recent uploads or curated yard starting points
                </p>
              </div>
              <button
                onClick={() => setShowPastModal(false)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {SAMPLE_PAST_IMAGES.map((pastImg) => (
                <div
                  key={pastImg.id}
                  onClick={() => {
                    loadPhoto(pastImg.url, pastImg.title);
                    setShowPastModal(false);
                  }}
                  className="p-3 rounded-2xl border border-outline/20 hover:border-primary bg-surface hover:bg-surface-container-low transition-all cursor-pointer group space-y-2"
                >
                  <div className="h-36 rounded-xl overflow-hidden border border-outline/20 relative bg-on-surface">
                    <img
                      src={pastImg.url}
                      alt={pastImg.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-2 left-2 bg-on-surface/80 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-xs font-mono">
                      {pastImg.date}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">
                      {pastImg.title}
                    </h4>
                    <span className="text-[10px] text-secondary bg-white px-2 py-0.5 rounded border border-outline/20 font-medium">
                      {pastImg.style}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-outline/15">
              <button
                onClick={() => setShowPastModal(false)}
                className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-xs font-semibold hover:bg-surface-container cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        onUpgrade={() => {
          router.push('/pricing');
        }}
      />
    </div>
  );
};
