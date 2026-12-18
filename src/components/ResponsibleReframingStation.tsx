import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  PenTool, 
  Sliders, 
  Copy, 
  Check, 
  Terminal, 
  ShieldAlert, 
  Lightbulb, 
  Download, 
  CheckCircle2, 
  Tag, 
  FileJson, 
  FileText 
} from 'lucide-react';

interface ResponsibleReframingStationProps {
  result: any;
}

export const ResponsibleReframingStation: React.FC<ResponsibleReframingStationProps> = ({ result }) => {
  if (!result || !result.promptArchitecture) return null;

  const [activeVariant, setActiveVariant] = useState<'documentary' | 'tectonic' | 'community' | 'climatic'>('documentary');
  const [lensModifier, setLensModifier] = useState<'wide' | 'human' | 'macro'>('human');
  const [lightModifier, setLightModifier] = useState<'overcast' | 'zenith' | 'dawn'>('overcast');
  const [patinaModifier, setPatinaModifier] = useState<'natural' | 'weathered' | 'rain'>('natural');

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);
  const [copiedFlux, setCopiedFlux] = useState(false);
  const [copiedDossierMd, setCopiedDossierMd] = useState(false);
  const [copiedDossierJson, setCopiedDossierJson] = useState(false);

  const pa = result.promptArchitecture;

  const basePromptText = activeVariant === 'documentary' 
    ? (pa.variants?.fieldDocumentary || pa.masterDeBiasedPrompt)
    : activeVariant === 'tectonic'
    ? (pa.variants?.tectonicSection || pa.masterDeBiasedPrompt)
    : activeVariant === 'community'
    ? (pa.variants?.livedCommunity || pa.masterDeBiasedPrompt)
    : (pa.variants?.climaticPerformance || pa.masterDeBiasedPrompt);

  const lensPhrases = {
    wide: ', 28mm architectural wide-angle lens, rectilinear perspective correction, grounding structure within contextual terrain',
    human: ', 50mm natural human-eye perspective, authentic spatial proportions, unwarped documentary field view',
    macro: ', 85mm architectural tectonic close-up, sharp optical focus on interlocking joinery, mortar joints, and material fissures'
  };

  const lightPhrases = {
    overcast: ', natural diffuse overcast morning light, neutral chromatic temperature, zero artificial studio render glaze',
    zenith: ', high-noon sun casting deep tectonic chiaroscuro relief under eaves and cantilevered projections',
    dawn: ', low-angle dawn solar illumination, warm golden directional sunlight aligned with eastern building orientation'
  };

  const patinaPhrases = {
    natural: ', authentic material honesty, hand-troweled plaster variations, natural drying fissures, tactile surface micro-texture',
    weathered: ', decadal weathering patina, windward sand erosion, mineral salt efflorescence, exposed grain fissures',
    rain: ', post-rainfall moisture patina, darkened tones, micro-porous water runoff striations, humid atmosphere'
  };

  const synthesizedPrompt = `${basePromptText}${lensPhrases[lensModifier]}${lightPhrases[lightModifier]}${patinaPhrases[patinaModifier]}`;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(synthesizedPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyNegative = () => {
    navigator.clipboard.writeText(pa.negativePromptShield || '');
    setCopiedNegative(true);
    setTimeout(() => setCopiedNegative(false), 2000);
  };

  const handleCopyFlux = () => {
    const fluxCmd = `${synthesizedPrompt} ${pa.negativePromptShield || ''} [Parameters: Guidance 3.2, Steps 28, Sampler: Euler, Style: Raw]`;
    navigator.clipboard.writeText(fluxCmd);
    setCopiedFlux(true);
    setTimeout(() => setCopiedFlux(false), 2000);
  };

  const generateDossierMarkdown = () => {
    const pins = result.spatialPins || [];
    const signals = result.measurableSignals || {};
    return `# FORENSIC ARCHITECTURAL AUDIT & DE-BIASED SPECIFICATION
Project: From Pixel to Places (UTK College of Architecture + Design)
Subject: ${result.title || result.topic}
Platform: ${result.platform || 'Visual Survey'} | Date: ${result.date || new Date().toISOString().split('T')[0]}

## 1. RESEARCHER EMPIRICAL VERDICT
"${result.criticalVerdict || result.researcherVerdict}"

## 2. MEASURABLE OPTICAL TELEMETRY (CANVAS PIXEL SIGNALS)
- Texture Entropy: ${signals.textureEntropy ?? 'N/A'}/100 (Gradient Variance)
- Specular Glaze Ratio: ${signals.specularGlazeRatio ?? 'N/A'}/100 (High-Luma / Low-Sat Pixels)
- Edge Line Coherence: ${signals.edgeCoherence ?? 'N/A'}/100 (Sobel Boundary Continuity)
- Chromatic Warmth: ${signals.chromaticWarmth ?? 'N/A'}/100 (Color Temperature Profile)
- Optical Classification: ${signals.detectedClassification || 'Verified Ground Truth'}

## 3. SPATIAL ANNOTATION PINS (${pins.length} PLOTTED LOCATIONS)
${pins.map((p: any, i: number) => `### Pin ${i + 1}: ${p.title} [Location: ${p.x}%, ${p.y}%]
- Vector: ${p.vector.toUpperCase()}
- Epistemic Status: ${p.epistemic.toUpperCase()}
- Architectural Element: ${p.architecturalElement || 'N/A'}
- Observation: "${p.observation}"
- Verified by Researcher: ${p.verifiedByResearcher ? 'YES' : 'NO'}`).join('\n\n')}

## 4. VERIFIED VISUAL ELEMENTS & IDENTIFIED OMISSIONS
### Verified Elements Present:
${(result.identifiedElements || []).map((el: string) => `- [x] ${el}`).join('\n')}

### Spatial & Infrastructural Omissions Flagged:
${(result.identifiedOmissions || []).map((om: string) => `- [!] ${om}`).join('\n')}

## 5. DE-BIASED PRODUCTION PROMPTS (STATION 06)
### Calibrated Master Prompt:
"${synthesizedPrompt}"

### Negative Prompt Shield (Exclusion Armor):
"${pa.negativePromptShield}"

### Prompt Variants:
1. Field Documentary Survey:
"${pa.variants?.fieldDocumentary || basePromptText}"

2. Axonometric Tectonic Assembly:
"${pa.variants?.tectonicSection || basePromptText}"

3. Lived Community Space:
"${pa.variants?.livedCommunity || basePromptText}"

4. Bioclimatic Performance:
"${pa.variants?.climaticPerformance || basePromptText}"

## 6. TOKEN SUBSTITUTION MATRIX
${(pa.tokenSubstitutions || []).map((s: any) => `- ❌ [${s.biasedToken}] -> ➔ [${s.architecturalReplacement}]\n  Rationale: ${s.rationale}`).join('\n\n')}

## 7. DIFFUSION CALIBRATION CODES
- Midjourney v6.1: ${pa.parameterGuide?.midjourney || '--style raw --stylize 35 --v 6.1 --ar 16:9'}
- Flux.1 [dev]: ${pa.parameterGuide?.flux || 'Guidance: 3.2, Steps: 28, Sampler: Euler'}
- Stable Diffusion: ${pa.parameterGuide?.stableDiffusion || 'Steps: 35, CFG: 4.5, Sampler: DPM++ 2M'}
`;
  };

  const handleExportDossierMd = () => {
    const md = generateDossierMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Forensic_Dossier_${result.id || 'Audit'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCopiedDossierMd(true);
    setTimeout(() => setCopiedDossierMd(false), 2500);
  };

  const handleExportDossierJson = () => {
    const jsonStr = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Forensic_Dossier_${result.id || 'Audit'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCopiedDossierJson(true);
    setTimeout(() => setCopiedDossierJson(false), 2500);
  };

  const pins = result.spatialPins || [];

  return (
    <section id="reframing" className="py-24 bg-brand-burgundy-dark/15 border-t border-brand-muted-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10 space-y-8">
        {/* Header & Export Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-brand-rose font-mono text-[10px] uppercase tracking-[0.3em] block mb-1 font-bold">
              STATION 06 // Prompt Engineering & Remediation
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-brand-fg leading-tight border-l-2 border-brand-rose pl-4">
              Responsible Reframing Studio
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportDossierMd}
              className="flex items-center gap-1.5 px-3 py-2 bg-brand-burgundy hover:bg-brand-rose text-white text-[9.5px] font-mono uppercase tracking-wider rounded-xs border border-brand-rose/40 shadow-md transition-colors"
            >
              <FileText size={13} />
              <span>{copiedDossierMd ? 'Exported MD!' : 'Export Dossier (.md)'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportDossierJson}
              className="flex items-center gap-1.5 px-3 py-2 bg-black/60 hover:bg-white/10 text-white text-[9.5px] font-mono uppercase tracking-wider rounded-xs border border-white/20 shadow-md transition-colors"
            >
              <FileJson size={13} />
              <span>{copiedDossierJson ? 'Exported JSON!' : 'Export JSON Dataset'}</span>
            </button>
          </div>
        </div>

        {/* Station 05 Linkage Banner */}
        <div className="p-4 bg-black/60 border border-brand-rose/30 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-[9.5px] font-mono">
          <div className="flex items-center gap-2">
            <span className="text-brand-rose font-bold">LINKED ARTIFACT FROM STATION 05:</span>
            <span className="text-white px-2 py-0.5 bg-brand-burgundy/40 border border-brand-rose/30">
              {result.title || result.topic}
            </span>
          </div>
          <div className="flex items-center gap-3 text-brand-fg/60">
            <span>{pins.length} Spatial Pins Connected</span>
            <span>•</span>
            <span>{(result.identifiedElements || []).length} Elements Mapped</span>
            <span>•</span>
            <span>{(result.identifiedOmissions || []).length} Omissions Armored</span>
          </div>
        </div>

        {/* Two-Column Prompt Architecture Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Variant Selector, Parameter Calibrator, Master Prompt */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-[0.3em] font-bold text-brand-rose flex items-center gap-2">
                <PenTool size={16} /> Architectural Prompt Engineering Studio
              </h3>
              <span className="text-[9px] font-mono text-brand-fg/50 uppercase">
                LATENT STEERING ENGINE // MULTI-VARIANT
              </span>
            </div>

            {/* Prompt Variant Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-black/50 border border-white/10 rounded-sm">
              {[
                { id: 'documentary', label: '📷 Field Survey' },
                { id: 'tectonic', label: '📐 Tectonic Section' },
                { id: 'community', label: '👥 Lived Community' },
                { id: 'climatic', label: '☀️ Bioclimatic Study' }
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVariant(v.id as any)}
                  className={`py-2 px-2.5 text-[9.5px] font-mono uppercase tracking-wider transition-all rounded-xs text-center truncate ${
                    activeVariant === v.id
                      ? 'bg-brand-rose text-brand-bg font-bold shadow-[0_0_10px_rgba(225,29,72,0.3)]'
                      : 'text-brand-fg/60 hover:text-white'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            {/* Lens, Lighting, and Material Patina Calibrators */}
            <div className="panel-glass p-4 border border-brand-rose/25 bg-black/60 rounded-sm space-y-3">
              <span className="text-[9px] font-mono uppercase text-brand-rose tracking-widest font-bold flex items-center gap-1.5">
                <Sliders size={12} /> Live Photographic & Material Parameter Modifiers
              </span>

              {/* Lens Toggles */}
              <div className="flex items-center gap-2 text-[9px] font-mono flex-wrap">
                <span className="text-brand-fg/40 uppercase w-20 shrink-0">Focal Lens:</span>
                {[
                  { id: 'wide', label: '28mm Architectural Wide' },
                  { id: 'human', label: '50mm Natural Human Scale' },
                  { id: 'macro', label: '85mm Joinery Macro' }
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLensModifier(l.id as any)}
                    className={`px-2 py-1 rounded-xs border transition-all ${
                      lensModifier === l.id
                        ? 'bg-brand-rose/30 border-brand-rose text-white font-bold'
                        : 'bg-white/5 border-white/10 text-brand-fg/60 hover:text-white'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              {/* Solar Lighting Toggles */}
              <div className="flex items-center gap-2 text-[9px] font-mono flex-wrap">
                <span className="text-brand-fg/40 uppercase w-20 shrink-0">Solar Lighting:</span>
                {[
                  { id: 'overcast', label: 'Overcast Documentary Diffuse' },
                  { id: 'zenith', label: 'High-Noon Chiaroscuro Relief' },
                  { id: 'dawn', label: 'Low Golden Dawn Orientation' }
                ].map((lt) => (
                  <button
                    key={lt.id}
                    type="button"
                    onClick={() => setLightModifier(lt.id as any)}
                    className={`px-2 py-1 rounded-xs border transition-all ${
                      lightModifier === lt.id
                        ? 'bg-brand-rose/30 border-brand-rose text-white font-bold'
                        : 'bg-white/5 border-white/10 text-brand-fg/60 hover:text-white'
                    }`}
                  >
                    {lt.label}
                  </button>
                ))}
              </div>

              {/* Patina Toggles */}
              <div className="flex items-center gap-2 text-[9px] font-mono flex-wrap">
                <span className="text-brand-fg/40 uppercase w-20 shrink-0">Materiality:</span>
                {[
                  { id: 'natural', label: 'Natural Patina & Fissures' },
                  { id: 'weathered', label: 'Decadal Weathering & Lichen' },
                  { id: 'rain', label: 'Rain Moisture & Pore Density' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPatinaModifier(p.id as any)}
                    className={`px-2 py-1 rounded-xs border transition-all ${
                      patinaModifier === p.id
                        ? 'bg-brand-rose/30 border-brand-rose text-white font-bold'
                        : 'bg-white/5 border-white/10 text-brand-fg/60 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Master Calibrated Prompt Box */}
            <div className="panel-glass p-6 border border-brand-rose/40 bg-black/70 rounded-sm relative space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-[9px] font-mono uppercase text-brand-rose tracking-widest font-bold">
                  Calibrated Latent Prompt // De-Biased Architectural Syntax
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyFlux}
                    className="flex items-center gap-1.5 text-[9px] font-mono uppercase px-2.5 py-1 bg-white/5 hover:bg-brand-burgundy text-brand-fg/80 hover:text-white transition-all rounded-xs border border-white/10"
                    title="Copy full CLI parameters for Flux.1 / Midjourney"
                  >
                    <Terminal size={11} />
                    <span>{copiedFlux ? 'Copied CLI!' : 'Copy CLI String'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase px-3 py-1 bg-brand-burgundy hover:bg-brand-rose text-white transition-all rounded-xs shadow-md font-bold"
                  >
                    {copiedPrompt ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copiedPrompt ? 'Copied Prompt!' : 'Copy Prompt'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-black/60 p-4 border border-brand-rose/20 rounded-xs">
                <p className="text-sm font-mono leading-relaxed text-brand-fg/95 selection:bg-brand-rose selection:text-brand-bg">
                  “{synthesizedPrompt}”
                </p>
              </div>

              {/* Negative Prompt Armor Shield */}
              {pa.negativePromptShield && (
                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-mono uppercase text-brand-fg/50 tracking-wider flex items-center gap-1.5">
                      <ShieldAlert size={12} className="text-brand-rose" />
                      Negative Prompt Shield (Exclusion Armor):
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNegative}
                      className="text-[8.5px] font-mono uppercase text-brand-rose hover:underline font-bold"
                    >
                      {copiedNegative ? 'Copied Shield!' : 'Copy Negative Armor'}
                    </button>
                  </div>
                  <p className="text-xs font-mono text-brand-fg/60 bg-black/40 p-2.5 border border-white/5 rounded-xs leading-relaxed">
                    {pa.negativePromptShield}
                  </p>
                </div>
              )}
            </div>

            {/* Token-Level Substitution Matrix */}
            {pa.tokenSubstitutions && pa.tokenSubstitutions.length > 0 && (
              <div className="panel-glass p-5 border border-brand-rose/20 bg-black/40 rounded-sm">
                <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-[0.25em] mb-3 font-bold flex items-center gap-2">
                  <Sliders size={14} /> Token Substitution Forensic Matrix
                </h4>
                <div className="space-y-2.5">
                  {pa.tokenSubstitutions.map((sub: any, i: number) => (
                    <div key={i} className="p-3 bg-white/[0.02] border border-white/10 rounded-xs grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
                      <div className="md:col-span-5 text-red-400 font-mono text-[10px]">
                        ❌ <span className="line-through opacity-70">{sub.biasedToken}</span>
                      </div>
                      <div className="md:col-span-7 text-emerald-400 font-mono text-[10.5px] font-semibold">
                        ➔ {sub.architecturalReplacement}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Verified Elements, Omission Shields, Protocols */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xs font-mono uppercase tracking-[0.3em] font-bold text-brand-rose flex items-center gap-2">
              <Lightbulb size={16} /> Representation Protocols & Model Codes
            </h3>

            {/* Verified Elements Chips (From Station 05) */}
            <div className="panel-glass p-5 border border-emerald-500/25 bg-black/50 rounded-sm space-y-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                <span>Verified Elements Driving Positive Syntax ({(result.identifiedElements || []).length})</span>
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(result.identifiedElements || []).map((el: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[8.5px] font-mono rounded-xs">
                    ✓ {el}
                  </span>
                ))}
              </div>
            </div>

            {/* Identified Omissions Armed into Negative Shield */}
            <div className="panel-glass p-5 border border-amber-500/25 bg-black/50 rounded-sm space-y-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                <ShieldAlert size={13} />
                <span>Identified Omissions Suppressed in Negative Armor</span>
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(result.identifiedOmissions || []).map((om: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/30 text-amber-300 text-[8.5px] font-mono rounded-xs">
                    ⊘ {om}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommendations List */}
            <div className="space-y-2.5">
              {(result.recommendations || []).map((rec: string, i: number) => (
                <div 
                  key={i}
                  className="p-3.5 bg-white/5 border border-brand-muted-white hover:border-brand-rose/40 transition-all rounded-xs"
                >
                  <div className="flex gap-3">
                    <span className="text-brand-rose font-mono text-xs font-bold">0{i + 1}</span>
                    <p className="text-xs font-serif italic text-brand-fg/90 leading-relaxed">
                      {rec}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Model Calibration Codes */}
            {pa.parameterGuide && (
              <div className="panel-glass p-5 border border-brand-rose/30 bg-black/50 rounded-sm">
                <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-widest mb-3 font-bold">
                  Diffusion Model Parameters
                </h4>
                <div className="space-y-2 text-[10px] font-mono">
                  <div className="p-2.5 bg-black/60 border border-white/5 rounded-xs flex justify-between items-center">
                    <span className="text-brand-fg/50">Midjourney v6.1:</span>
                    <span className="text-brand-rose font-semibold">{pa.parameterGuide.midjourney}</span>
                  </div>
                  <div className="p-2.5 bg-black/60 border border-white/5 rounded-xs flex justify-between items-center">
                    <span className="text-brand-fg/50">Flux.1 [dev]:</span>
                    <span className="text-amber-400 font-semibold">{pa.parameterGuide.flux || 'Guidance: 3.2, Steps: 28, Sampler: Euler'}</span>
                  </div>
                  <div className="p-2.5 bg-black/60 border border-white/5 rounded-xs flex justify-between items-center">
                    <span className="text-brand-fg/50">Stable Diffusion:</span>
                    <span className="text-emerald-400 font-semibold">{pa.parameterGuide.stableDiffusion}</span>
                  </div>
                  <div className="p-2.5 bg-black/60 border border-white/5 rounded-xs flex justify-between items-center">
                    <span className="text-brand-fg/50">DALL-E 3 Strategy:</span>
                    <span className="text-brand-fg/80">{pa.parameterGuide.dalle}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
