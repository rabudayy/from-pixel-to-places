import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  RotateCw, 
  Search, 
  Cpu, 
  ShieldAlert, 
  CheckCircle2, 
  MapPin, 
  Sliders, 
  Download, 
  Tag, 
  Edit3, 
  ArrowRight,
  Info,
  Check,
  Split,
  Eye,
  Camera
} from 'lucide-react';
import { 
  CURATED_ARCHEOLOGY_CASES, 
  ForensicCaseStudy, 
  SpatialAnnotationPin, 
  ForensicVectorType, 
  EpistemicCategory,
  computeImagePixelMetrics,
  buildDynamicForensicStudy
} from '../data/forensicData';
import { SpatialPinViewer } from './SpatialPinViewer';
import { MeasurableSignalsCard } from './MeasurableSignalsCard';
import { ForensicLedger } from './ForensicLedger';

interface LatentArcheologyStationProps {
  onAnalysisComplete: (result: any) => void;
}

export const LatentArcheologyStation: React.FC<LatentArcheologyStationProps> = ({ onAnalysisComplete }) => {
  const initialCase = CURATED_ARCHEOLOGY_CASES[0];
  const [selectedCaseIdx, setSelectedCaseIdx] = useState<number>(0);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initialCase.previewSvg);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);
  const [topic, setTopic] = useState(initialCase.topic);
  const [platform, setPlatform] = useState(initialCase.platform);
  const [date, setDate] = useState(initialCase.date);
  const [auditMode, setAuditMode] = useState<'auto' | 'photo' | 'ai' | 'tectonic'>('auto');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(initialCase);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  // Editable researcher verdict and notes
  const [researcherVerdict, setResearcherVerdict] = useState<string>(initialCase.criticalVerdict);
  const [researcherNotes, setResearcherNotes] = useState<string>('');
  const [isEditingVerdict, setIsEditingVerdict] = useState(false);

  // Tag lists
  const [identifiedElements, setIdentifiedElements] = useState<string[]>([]);
  const [identifiedOmissions, setIdentifiedOmissions] = useState<string[]>([]);
  const [newElementInput, setNewElementInput] = useState('');
  const [newOmissionInput, setNewOmissionInput] = useState('');

  // Ollama status
  const [ollamaStatus, setOllamaStatus] = useState<{ available: boolean; visionModels: string[]; activeModel: string | null }>({
    available: false,
    visionModels: [],
    activeModel: null,
  });
  const [useOllama, setUseOllama] = useState(false);

  // Check Ollama status on mount
  useEffect(() => {
    fetch('/api/engine-status')
      .then((res) => res.json())
      .then((data) => {
        if (data.ollama) {
          setOllamaStatus({
            available: data.ollama.available,
            visionModels: data.ollama.visionModels || [],
            activeModel: data.activeVisionModel || null,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Sync initial case to parent
  useEffect(() => {
    handleSelectCase(0);
  }, []);

  const handleSelectCase = async (idx: number) => {
    setSelectedCaseIdx(idx);
    const c = CURATED_ARCHEOLOGY_CASES[idx];
    setImage(null);
    setPreview(c.previewSvg);
    setReferencePreview(null);
    setTopic(c.topic);
    setPlatform(c.platform);
    setDate(c.date);
    setResearcherVerdict(c.criticalVerdict);
    setResearcherNotes('');

    // Compute empirical canvas metrics
    const inspection = await computeImagePixelMetrics(c.previewSvg);
    const study = buildDynamicForensicStudy(c.topic, c.platform, inspection, auditMode);

    const merged = { ...c, ...study, previewSvg: c.previewSvg };
    setResult(merged);
    setIdentifiedElements(merged.identifiedElements || []);
    setIdentifiedOmissions(merged.identifiedOmissions || []);
    onAnalysisComplete(merged);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setSelectedCaseIdx(-1); // Switch to custom upload
      const reader = new FileReader();
      reader.onloadend = async () => {
        const res = reader.result as string;
        setPreview(res);

        // Run live canvas pixel telemetry immediately
        const inspection = await computeImagePixelMetrics(res);

        // Clean topic if filename has meaningful text
        const cleanFileName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim();
        const effectiveTopic = cleanFileName && !cleanFileName.toLowerCase().startsWith('image')
          ? cleanFileName
          : 'Architectural Field Research Upload';

        setTopic(effectiveTopic);

        const customStudy = buildDynamicForensicStudy(effectiveTopic, 'Researcher Photographic Survey', inspection, auditMode);
        customStudy.previewSvg = res;
        setResult(customStudy);
        setResearcherVerdict(customStudy.criticalVerdict);
        setIdentifiedElements(customStudy.identifiedElements || []);
        setIdentifiedOmissions(customStudy.identifiedOmissions || []);
        onAnalysisComplete(customStudy);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferencePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunForensicAudit = async () => {
    if (!preview && !topic) return;
    setAnalyzing(true);

    try {
      const inspection = await computeImagePixelMetrics(preview || '');

      const response = await fetch('/api/analyze-forensics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: preview,
          topic,
          platform,
          date,
          visualStats: inspection,
          auditMode,
          useOllama: useOllama && ollamaStatus.available,
          ollamaModel: ollamaStatus.activeModel,
        }),
      });

      if (!response.ok) {
        throw new Error(`Forensics server error ${response.status}`);
      }

      const parsed = await response.json();
      const updated = {
        ...result,
        ...parsed,
        previewSvg: preview || result.previewSvg,
        criticalVerdict: parsed.researcherVerdict || result.criticalVerdict,
      };

      setResult(updated);
      setResearcherVerdict(updated.criticalVerdict);
      setIdentifiedElements(updated.identifiedElements || []);
      setIdentifiedOmissions(updated.identifiedOmissions || []);
      onAnalysisComplete(updated);
    } catch (err) {
      console.warn('Local forensic engine fallback engaged:', err);
      const inspection = await computeImagePixelMetrics(preview || '');
      const localStudy = buildDynamicForensicStudy(topic, platform, inspection, auditMode);
      if (preview) localStudy.previewSvg = preview;
      setResult(localStudy);
      setResearcherVerdict(localStudy.criticalVerdict);
      setIdentifiedElements(localStudy.identifiedElements || []);
      setIdentifiedOmissions(localStudy.identifiedOmissions || []);
      onAnalysisComplete(localStudy);
    } finally {
      setAnalyzing(false);
    }
  };

  // Spatial Pin Management
  const handleAddPin = (pin: SpatialAnnotationPin) => {
    const updatedPins = [...(result.spatialPins || []), pin];
    const updated = { ...result, spatialPins: updatedPins };
    setResult(updated);
    onAnalysisComplete(updated);
  };

  const handleDeletePin = (pinId: string) => {
    const updatedPins = (result.spatialPins || []).filter((p: SpatialAnnotationPin) => p.id !== pinId);
    const updated = { ...result, spatialPins: updatedPins };
    setResult(updated);
    if (activePinId === pinId) setActivePinId(null);
    onAnalysisComplete(updated);
  };

  const handleToggleVerifyPin = (pinId: string) => {
    const updatedPins = (result.spatialPins || []).map((p: SpatialAnnotationPin) => {
      if (p.id === pinId) {
        return { ...p, verifiedByResearcher: !p.verifiedByResearcher };
      }
      return p;
    });
    const updated = { ...result, spatialPins: updatedPins };
    setResult(updated);
    onAnalysisComplete(updated);
  };

  const handleUpdatePinObservation = (pinId: string, text: string) => {
    const updatedPins = (result.spatialPins || []).map((p: SpatialAnnotationPin) => {
      if (p.id === pinId) {
        return { ...p, observation: text };
      }
      return p;
    });
    const updated = { ...result, spatialPins: updatedPins };
    setResult(updated);
    onAnalysisComplete(updated);
  };

  const handleAddCustomObservation = (vector: ForensicVectorType, text: string, epistemic: EpistemicCategory) => {
    const newObs = {
      id: `vo-${Date.now()}`,
      vector,
      label: `Researcher Finding (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      epistemic,
      text,
      evidenceSource: 'researcher-field-knowledge' as const,
      verified: true,
    };
    const currentList = result.vectorObservations?.[vector] || [];
    const updated = {
      ...result,
      vectorObservations: {
        ...(result.vectorObservations || {}),
        [vector]: [...currentList, newObs],
      },
    };
    setResult(updated);
    onAnalysisComplete(updated);
  };

  const handleAddElement = () => {
    if (!newElementInput.trim()) return;
    const updated = [...identifiedElements, newElementInput.trim()];
    setIdentifiedElements(updated);
    setResult({ ...result, identifiedElements: updated });
    onAnalysisComplete({ ...result, identifiedElements: updated });
    setNewElementInput('');
  };

  const handleRemoveElement = (idx: number) => {
    const updated = identifiedElements.filter((_, i) => i !== idx);
    setIdentifiedElements(updated);
    setResult({ ...result, identifiedElements: updated });
    onAnalysisComplete({ ...result, identifiedElements: updated });
  };

  const handleAddOmission = () => {
    if (!newOmissionInput.trim()) return;
    const updated = [...identifiedOmissions, newOmissionInput.trim()];
    setIdentifiedOmissions(updated);
    setResult({ ...result, identifiedOmissions: updated });
    onAnalysisComplete({ ...result, identifiedOmissions: updated });
    setNewOmissionInput('');
  };

  const handleRemoveOmission = (idx: number) => {
    const updated = identifiedOmissions.filter((_, i) => i !== idx);
    setIdentifiedOmissions(updated);
    setResult({ ...result, identifiedOmissions: updated });
    onAnalysisComplete({ ...result, identifiedOmissions: updated });
  };

  return (
    <section id="archeology" className="py-24 bg-brand-bg relative overflow-hidden border-t border-brand-muted-white">
      <div className="max-w-7xl mx-auto px-6 relative z-10 space-y-8">
        {/* Station Title & Status */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-brand-rose font-mono text-[10px] uppercase tracking-[0.3em] block mb-1 font-bold">
              STATION 05 // Forensic Audit & Diagnostics
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-brand-fg leading-tight border-l-2 border-brand-rose pl-4">
              Latent Archaeology // Visual Forensic Instrument
            </h2>
          </div>

          {/* Engine Status Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono uppercase tracking-wider rounded-xs flex items-center gap-1.5">
              <CheckCircle2 size={12} />
              <span>100% Local-First Engine</span>
            </span>

            {ollamaStatus.available ? (
              <label className="flex items-center gap-1.5 px-3 py-1 bg-blue-950/80 text-blue-300 border border-blue-500/30 text-[9px] font-mono uppercase rounded-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={useOllama}
                  onChange={(e) => setUseOllama(e.target.checked)}
                  className="rounded-xs"
                />
                <span>Ollama Vision: {ollamaStatus.activeModel || 'Active'}</span>
              </label>
            ) : (
              <span className="px-3 py-1 bg-white/5 text-brand-fg/50 border border-white/10 text-[9px] font-mono uppercase rounded-xs" title="Ollama is optional. Core diagnostics run 100% offline.">
                Ollama: Optional Local Tool
              </span>
            )}
          </div>
        </div>

        {/* 1-Click Forensic Case Studies Grid */}
        <div className="p-5 panel-glass border border-brand-rose/25 bg-black/50 rounded-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-brand-rose font-bold block mb-0.5">
                Archival Case Studies & Diagnostic Benchmarks:
              </span>
              <p className="text-xs text-brand-fg/60">
                Inspect curated spatial surveys across diverse construction traditions, or upload your own architectural imagery.
              </p>
            </div>
            {selectedCaseIdx === -1 && (
              <span className="text-[9px] font-mono px-2 py-0.5 bg-brand-rose/20 text-brand-rose border border-brand-rose/40 uppercase">
                Custom Research Subject Active
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CURATED_ARCHEOLOGY_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCase(idx)}
                className={`p-2.5 text-left text-[9.5px] font-mono uppercase tracking-wider rounded-xs border transition-all ${
                  selectedCaseIdx === idx && !image
                    ? 'bg-brand-rose text-brand-bg font-bold border-brand-rose shadow-[0_0_15px_rgba(225,29,72,0.35)]'
                    : 'bg-white/5 text-brand-fg/70 border-white/10 hover:border-brand-rose/40 hover:text-white'
                }`}
              >
                <span className="block opacity-60 text-[8px]">CASE 0{idx + 1}</span>
                <span className="truncate block font-semibold">{c.title.split('//')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Primary Interactive Forensic Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Image Canvas, Spatial Pins, Uploads */}
          <div className="lg:col-span-7 space-y-6">
            {/* Interactive Spatial Pin Canvas */}
            <div className="panel-glass p-5 border border-brand-rose/30 bg-black/60 rounded-sm space-y-4">
              <SpatialPinViewer
                imageSrc={preview || initialCase.previewSvg}
                pins={result?.spatialPins || []}
                onAddPin={handleAddPin}
                onDeletePin={handleDeletePin}
                onSelectPin={(id) => setActivePinId(id)}
                activePinId={activePinId}
                referenceImageSrc={referencePreview}
                isCustomUpload={selectedCaseIdx === -1}
              />

              {/* Upload Controls & Secondary Reference Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                {/* Primary Upload */}
                <button
                  type="button"
                  onClick={() => document.getElementById('primaryImageUpload')?.click()}
                  className="flex items-center justify-center gap-2 p-3 bg-white/5 hover:bg-brand-burgundy border border-white/15 hover:border-brand-rose text-white text-[9.5px] font-mono uppercase tracking-wider transition-colors rounded-xs"
                >
                  <Upload size={14} className="text-brand-rose" />
                  <span>Upload Target Image</span>
                </button>
                <input
                  type="file"
                  id="primaryImageUpload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />

                {/* Documentary Reference Upload */}
                <button
                  type="button"
                  onClick={() => document.getElementById('referenceImageUpload')?.click()}
                  className="flex items-center justify-center gap-2 p-3 bg-white/5 hover:bg-emerald-950/60 border border-white/15 hover:border-emerald-500 text-white text-[9.5px] font-mono uppercase tracking-wider transition-colors rounded-xs"
                >
                  <Camera size={14} className="text-emerald-400" />
                  <span>{referencePreview ? 'Replace Reference Photo' : '+ Add Documentary Reference'}</span>
                </button>
                <input
                  type="file"
                  id="referenceImageUpload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleReferenceUpload}
                />
              </div>
            </div>

            {/* Empirical Optical Signals Card (Measured via HTML5 canvas pixel math) */}
            <MeasurableSignalsCard signals={result?.measurableSignals} />
          </div>

          {/* Right Column: Parameters, 6-Vector Findings Ledger, Identified Elements */}
          <div className="lg:col-span-5 space-y-6">
            {/* Subject Context & Diagnostic Controls */}
            <div className="panel-glass p-5 border border-brand-rose/25 bg-black/60 rounded-sm space-y-3">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-brand-rose font-bold">
                  Spatial Subject / Architectural Taxonomy
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => {
                    setTopic(e.target.value);
                    if (selectedCaseIdx >= 0) setSelectedCaseIdx(-1);
                  }}
                  placeholder="e.g. Humanitarian transitional shelter with raised pallet floor..."
                  className="w-full bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-brand-rose font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase text-brand-fg/60">Audit Protocol Mode</label>
                  <select
                    value={auditMode}
                    onChange={(e) => setAuditMode(e.target.value as any)}
                    className="w-full bg-black border border-white/15 px-2.5 py-1.5 text-[10px] text-white outline-none focus:border-brand-rose font-mono"
                  >
                    <option value="auto">Auto-Detect (Empirical)</option>
                    <option value="photo">Authentic Field Survey</option>
                    <option value="ai">AI Bias Forensic Audit</option>
                    <option value="tectonic">Tectonic Load Inspection</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase text-brand-fg/60">Platform / Provenance</label>
                  <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full bg-white/5 border border-white/15 px-2.5 py-1.5 text-[10px] text-white outline-none focus:border-brand-rose font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunForensicAudit}
                disabled={analyzing}
                className="w-full mt-2 bg-brand-burgundy hover:bg-brand-rose text-white py-3 font-mono text-[10px] uppercase tracking-[0.2em] font-bold rounded-xs transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <RotateCw size={14} className="animate-spin" />
                    <span>Executing Optical & Tectonic Analysis...</span>
                  </>
                ) : (
                  <>
                    <Search size={14} />
                    <span>Update Forensic Investigation</span>
                  </>
                )}
              </button>
            </div>

            {/* Identified Elements & Omissions Chips */}
            <div className="panel-glass p-5 border border-brand-rose/25 bg-black/60 rounded-sm space-y-4">
              <div>
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={13} />
                  <span>Specific Visual Elements Verified ({identifiedElements.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {identifiedElements.map((el, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[9px] font-mono rounded-xs flex items-center gap-1"
                    >
                      <span>{el}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveElement(i)}
                        className="hover:text-red-400 opacity-60 hover:opacity-100 ml-1"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newElementInput}
                    onChange={(e) => setNewElementInput(e.target.value)}
                    placeholder="Add verified structural element..."
                    className="flex-1 bg-white/5 border border-white/10 px-2 py-1 text-[10px] text-white outline-none focus:border-emerald-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddElement()}
                  />
                  <button
                    type="button"
                    onClick={handleAddElement}
                    className="px-2.5 py-1 bg-emerald-900/60 text-emerald-300 text-[9px] font-mono border border-emerald-500/30"
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold mb-2 flex items-center gap-1.5">
                  <ShieldAlert size={13} />
                  <span>Spatial & Infrastructural Omissions Flagged ({identifiedOmissions.length})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {identifiedOmissions.map((om, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-amber-950/60 border border-amber-500/30 text-amber-300 text-[9px] font-mono rounded-xs flex items-center gap-1"
                    >
                      <span>{om}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOmission(i)}
                        className="hover:text-red-400 opacity-60 hover:opacity-100 ml-1"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newOmissionInput}
                    onChange={(e) => setNewOmissionInput(e.target.value)}
                    placeholder="Add spatial omission..."
                    className="flex-1 bg-white/5 border border-white/10 px-2 py-1 text-[10px] text-white outline-none focus:border-amber-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddOmission()}
                  />
                  <button
                    type="button"
                    onClick={handleAddOmission}
                    className="px-2.5 py-1 bg-amber-900/60 text-amber-300 text-[9px] font-mono border border-amber-500/30"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            {/* Researcher Ethical Verdict Box */}
            <div className="panel-glass p-5 border-l-4 border-brand-rose bg-brand-burgundy/15 space-y-2 rounded-xs">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-brand-rose font-bold">
                  Empirical Spatial Forensic Verdict
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingVerdict(!isEditingVerdict)}
                  className="text-[8.5px] font-mono text-brand-rose uppercase hover:underline flex items-center gap-1"
                >
                  <Edit3 size={10} />
                  <span>{isEditingVerdict ? 'Finish Editing' : 'Edit Verdict'}</span>
                </button>
              </div>

              {isEditingVerdict ? (
                <textarea
                  value={researcherVerdict}
                  onChange={(e) => setResearcherVerdict(e.target.value)}
                  className="w-full bg-black/80 border border-brand-rose p-2.5 text-xs font-serif text-white outline-none rounded-xs h-24 resize-none leading-relaxed"
                />
              ) : (
                <p className="text-sm font-serif italic text-brand-fg leading-relaxed">
                  “{researcherVerdict}”
                </p>
              )}

              {/* Private Researcher Notes */}
              <div className="pt-2 border-t border-white/10">
                <label className="text-[8.5px] font-mono uppercase text-brand-fg/50 block mb-1">
                  Private Field Survey Notes & Hypotheses
                </label>
                <textarea
                  value={researcherNotes}
                  onChange={(e) => setResearcherNotes(e.target.value)}
                  placeholder="Record your field observations, archive citations, or interview references..."
                  className="w-full bg-black/40 border border-white/10 p-2 text-xs text-white/90 outline-none rounded-xs h-14 resize-none font-sans"
                />
              </div>

              {/* Link to Station 06 */}
              <a
                href="#reframing"
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-brand-burgundy hover:bg-brand-rose text-white text-[9.5px] font-mono uppercase tracking-wider rounded-xs font-bold transition-colors shadow-md"
              >
                <span>Transfer Findings to Station 06 Reframing Studio</span>
                <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* 6-Vector Forensic Findings Ledger (Full Width) */}
        <ForensicLedger
          pins={result?.spatialPins || []}
          vectorObservations={result?.vectorObservations}
          activePinId={activePinId}
          onSelectPin={(id) => setActivePinId(id)}
          onDeletePin={handleDeletePin}
          onToggleVerifyPin={handleToggleVerifyPin}
          onUpdatePinObservation={handleUpdatePinObservation}
          onAddCustomObservation={handleAddCustomObservation}
        />
      </div>
    </section>
  );
};
