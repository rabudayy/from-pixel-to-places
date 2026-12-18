import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Pin, 
  MapPin, 
  Eye, 
  Trash2, 
  CheckCircle2, 
  Plus, 
  Layers, 
  Crosshair, 
  Info,
  Split,
  Maximize2
} from 'lucide-react';
import { SpatialAnnotationPin, ForensicVectorType, EpistemicCategory } from '../data/forensicData';

interface SpatialPinViewerProps {
  imageSrc: string;
  pins: SpatialAnnotationPin[];
  onAddPin: (pin: SpatialAnnotationPin) => void;
  onDeletePin: (pinId: string) => void;
  onSelectPin: (pinId: string) => void;
  activePinId: string | null;
  referenceImageSrc?: string | null;
  onUploadReference?: (file: File) => void;
  isCustomUpload: boolean;
}

const VECTOR_CONFIG: Record<ForensicVectorType, { label: string; color: string; bg: string; border: string; icon: string }> = {
  tectonic: { label: 'Tectonics & Structure', color: '#60a5fa', bg: 'bg-blue-600', border: 'border-blue-400', icon: '🏛️' },
  materiality: { label: 'Materiality & Patina', color: '#fbbf24', bg: 'bg-amber-600', border: 'border-amber-400', icon: '🪵' },
  threshold: { label: 'Threshold & Boundary', color: '#34d399', bg: 'bg-emerald-600', border: 'border-emerald-400', icon: '🚪' },
  domestic: { label: 'Domestic & Agency', color: '#fb7185', bg: 'bg-rose-600', border: 'border-rose-400', icon: '🪴' },
  privacy: { label: 'Privacy & Territory', color: '#c084fc', bg: 'bg-purple-600', border: 'border-purple-400', icon: '👁️' },
  omission: { label: 'Spatial Omission', color: '#fb923c', bg: 'bg-orange-600', border: 'border-orange-400', icon: '⚠️' },
  artifact: { label: 'Visual Sheen / Glaze', color: '#f87171', bg: 'bg-red-600', border: 'border-red-400', icon: '🔍' },
};

const EPISTEMIC_CONFIG: Record<EpistemicCategory, { label: string; tag: string; badgeClass: string }> = {
  evidence: { label: 'Visible Evidence', tag: '🟢 Visible Evidence', badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' },
  deduction: { label: 'Architectural Deduction', tag: '🔵 Architectural Deduction', badgeClass: 'bg-blue-950/80 text-blue-300 border-blue-500/40' },
  speculation: { label: 'Critical Speculation', tag: '🟠 Critical Speculation', badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
};

export const SpatialPinViewer: React.FC<SpatialPinViewerProps> = ({
  imageSrc,
  pins,
  onAddPin,
  onDeletePin,
  onSelectPin,
  activePinId,
  referenceImageSrc,
  onUploadReference,
  isCustomUpload,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlacingPin, setIsPlacingPin] = useState(false);
  const [compareMode, setCompareMode] = useState<'single' | 'side-by-side'>('single');
  const [modalCoords, setModalCoords] = useState<{ x: number; y: number } | null>(null);

  // New pin form state
  const [newTitle, setNewTitle] = useState('');
  const [newVector, setNewVector] = useState<ForensicVectorType>('tectonic');
  const [newEpistemic, setNewEpistemic] = useState<EpistemicCategory>('evidence');
  const [newElement, setNewElement] = useState('');
  const [newObs, setNewObs] = useState('');

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPlacingPin || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.min(96, Math.max(4, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(94, Math.max(6, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    setModalCoords({ x, y });
    setNewTitle('');
    setNewElement('');
    setNewObs('');
  };

  const handleSavePin = () => {
    if (!modalCoords || !newTitle.trim()) return;
    const newPin: SpatialAnnotationPin = {
      id: `pin-${Date.now()}`,
      x: modalCoords.x,
      y: modalCoords.y,
      title: newTitle.trim(),
      vector: newVector,
      epistemic: newEpistemic,
      architecturalElement: newElement.trim() || 'Verified Spatial Element',
      observation: newObs.trim() || `Spatial feature recorded at ${modalCoords.x}%, ${modalCoords.y}%.`,
      affectsPromptReframing: true,
      verifiedByResearcher: true,
    };
    onAddPin(newPin);
    setModalCoords(null);
    setIsPlacingPin(false);
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-black/60 border border-brand-rose/25 rounded-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlacingPin(!isPlacingPin)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider rounded-xs border transition-all ${
              isPlacingPin
                ? 'bg-brand-rose text-brand-bg font-bold border-brand-rose animate-pulse shadow-[0_0_12px_rgba(225,29,72,0.4)]'
                : 'bg-white/5 hover:bg-white/10 text-brand-fg/90 border-white/10'
            }`}
          >
            <Crosshair size={13} />
            <span>{isPlacingPin ? 'Click Image to Position Pin' : '+ Place Spatial Pin'}</span>
          </button>

          {referenceImageSrc && (
            <div className="flex items-center bg-black/40 border border-white/10 rounded-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setCompareMode('single')}
                className={`px-2.5 py-1 text-[9px] font-mono uppercase ${
                  compareMode === 'single' ? 'bg-brand-burgundy text-white font-bold' : 'text-brand-fg/50 hover:text-white'
                }`}
              >
                Target View
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('side-by-side')}
                className={`px-2.5 py-1 text-[9px] font-mono uppercase flex items-center gap-1 ${
                  compareMode === 'side-by-side' ? 'bg-brand-burgundy text-white font-bold' : 'text-brand-fg/50 hover:text-white'
                }`}
              >
                <Split size={10} />
                <span>Side-by-Side</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-[9px] font-mono text-brand-fg/60">
          <span className="flex items-center gap-1">
            <MapPin size={11} className="text-brand-rose" />
            <span>{pins.length} Spatial Pins Plotted</span>
          </span>
          {isCustomUpload && (
            <span className="px-2 py-0.5 bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
              Researcher Upload Active
            </span>
          )}
        </div>
      </div>

      {/* Main Image Annotation Canvas */}
      <div className={`grid gap-4 ${compareMode === 'side-by-side' && referenceImageSrc ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {/* Target Image Frame with Interactive Pins */}
        <div className="relative group">
          <div
            ref={containerRef}
            onClick={handleContainerClick}
            className={`aspect-video w-full bg-black/80 rounded-sm relative overflow-hidden border border-brand-muted-white select-none ${
              isPlacingPin ? 'cursor-crosshair ring-2 ring-brand-rose/60' : 'cursor-default'
            }`}
          >
            <img
              src={imageSrc}
              alt="Forensic Target Spatial View"
              className="w-full h-full object-contain pointer-events-none"
            />

            {/* Placement banner when pin mode active */}
            {isPlacingPin && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/90 px-3 py-1 border border-brand-rose text-brand-rose text-[9.5px] font-mono tracking-wider rounded-xs pointer-events-none shadow-lg animate-bounce">
                🎯 Click on any visible structural, material, or threshold feature to place pin
              </div>
            )}

            {/* Plotted Spatial Pins */}
            {pins.map((pin, idx) => {
              const cfg = VECTOR_CONFIG[pin.vector] || VECTOR_CONFIG.tectonic;
              const isActive = pin.id === activePinId;
              return (
                <div
                  key={pin.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPin(pin.id);
                  }}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group/pin cursor-pointer z-20"
                >
                  {/* Pin Dot */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[9px] font-bold text-white transition-all shadow-lg border ${cfg.bg} ${cfg.border} ${
                      isActive ? 'scale-125 ring-4 ring-brand-rose/80' : 'hover:scale-115'
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Pin Tooltip on hover */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/pin:block w-48 p-2 bg-black/95 border border-brand-rose/60 text-white rounded-xs z-30 shadow-2xl pointer-events-none">
                    <div className="text-[8.5px] font-mono font-bold text-brand-rose flex items-center justify-between mb-0.5">
                      <span>PIN {idx + 1} // {cfg.icon}</span>
                      <span className="text-[7.5px] opacity-75">{pin.x}%, {pin.y}%</span>
                    </div>
                    <div className="text-[9.5px] font-semibold truncate text-white">{pin.title}</div>
                    <div className="text-[8px] font-mono text-emerald-400 mt-0.5">{EPISTEMIC_CONFIG[pin.epistemic]?.tag}</div>
                    <div className="text-[8px] text-brand-fg/70 mt-1 line-clamp-2">{pin.observation}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center mt-2 px-1 text-[8.5px] font-mono text-brand-fg/50">
            <span>TARGET SUBJECT // FORENSIC CANVAS</span>
            <span>Click any numbered marker to inspect its verified architectural observation</span>
          </div>
        </div>

        {/* Optional Documentary Field Reference Image */}
        {compareMode === 'side-by-side' && referenceImageSrc && (
          <div className="relative">
            <div className="aspect-video w-full bg-black/80 rounded-sm relative overflow-hidden border border-emerald-500/30">
              <img
                src={referenceImageSrc}
                alt="Documentary Field Reference"
                className="w-full h-full object-contain"
              />
              <div className="absolute top-2 left-2 bg-black/80 px-2 py-0.5 text-[8px] font-mono text-emerald-400 border border-emerald-500/40">
                DOCUMENTARY FIELD REFERENCE BENCHMARK
              </div>
            </div>
            <div className="flex justify-between items-center mt-2 px-1 text-[8.5px] font-mono text-emerald-400/70">
              <span>PRIMARY ARCHIVAL SURVEY BENCHMARK</span>
              <span>Use for side-by-side verification of joinery and material weathering</span>
            </div>
          </div>
        )}
      </div>

      {/* Pin Creator Modal */}
      <AnimatePresence>
        {modalCoords && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 bg-black/95 border-2 border-brand-rose rounded-sm shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-brand-rose" />
                <h4 className="text-xs font-mono uppercase tracking-widest text-brand-rose font-bold">
                  Define Spatial Forensic Pin at [{modalCoords.x}%, {modalCoords.y}%]
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setModalCoords(null)}
                className="text-brand-fg/40 hover:text-white text-xs font-mono"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-brand-fg/70">Pin Title / Spatial Zone</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Tensile Roof Anchor Lashing"
                  className="w-full bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-brand-rose"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-brand-fg/70">Architectural Element Spec</label>
                <input
                  type="text"
                  value={newElement}
                  onChange={(e) => setNewElement(e.target.value)}
                  placeholder="e.g. UV-weathered woven polypropylene tarpaulin"
                  className="w-full bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-brand-rose"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-brand-fg/70">Forensic Architectural Vector</label>
                <select
                  value={newVector}
                  onChange={(e) => setNewVector(e.target.value as ForensicVectorType)}
                  className="w-full bg-black border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-brand-rose font-mono"
                >
                  {Object.entries(VECTOR_CONFIG).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.icon} {cfg.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase text-brand-fg/70">Epistemic Status</label>
                <select
                  value={newEpistemic}
                  onChange={(e) => setNewEpistemic(e.target.value as EpistemicCategory)}
                  className="w-full bg-black border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-brand-rose font-mono"
                >
                  <option value="evidence">🟢 [Visible Evidence] — Observable physical feature</option>
                  <option value="deduction">🔵 [Architectural Deduction] — Structural inference</option>
                  <option value="speculation">🟠 [Critical Speculation] — Spatial hypothesis</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase text-brand-fg/70">Forensic Observation & Construction Notes</label>
              <textarea
                value={newObs}
                onChange={(e) => setNewObs(e.target.value)}
                placeholder="Describe joinery, physical load path, material weathering, threshold transition, or evident omission..."
                className="w-full bg-white/5 border border-white/15 p-2.5 text-xs text-white outline-none focus:border-brand-rose h-20 resize-none font-sans"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setModalCoords(null)}
                className="px-4 py-1.5 text-[10px] font-mono uppercase text-brand-fg/60 hover:text-white border border-transparent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePin}
                disabled={!newTitle.trim()}
                className="px-5 py-1.5 bg-brand-burgundy hover:bg-brand-rose text-white text-[10px] font-mono uppercase font-bold rounded-xs transition-colors disabled:opacity-50"
              >
                Record Spatial Pin
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
