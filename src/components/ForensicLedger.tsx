import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Edit3, 
  Trash2, 
  Plus, 
  Filter, 
  CheckSquare, 
  Square, 
  ChevronRight,
  MapPin,
  Tag
} from 'lucide-react';
import { 
  SpatialAnnotationPin, 
  ForensicVectorType, 
  EpistemicCategory, 
  VectorObservation 
} from '../data/forensicData';

interface ForensicLedgerProps {
  pins: SpatialAnnotationPin[];
  vectorObservations?: Record<ForensicVectorType, VectorObservation[]>;
  activePinId: string | null;
  onSelectPin: (pinId: string) => void;
  onDeletePin: (pinId: string) => void;
  onToggleVerifyPin: (pinId: string) => void;
  onUpdatePinObservation: (pinId: string, text: string) => void;
  onAddCustomObservation: (vector: ForensicVectorType, text: string, epistemic: EpistemicCategory) => void;
}

const VECTOR_TABS: { id: ForensicVectorType; label: string; icon: string }[] = [
  { id: 'tectonic', label: 'Tectonics & Structure', icon: '🏛️' },
  { id: 'materiality', label: 'Materiality & Patina', icon: '🪵' },
  { id: 'threshold', label: 'Thresholds & Boundaries', icon: '🚪' },
  { id: 'domestic', label: 'Domestic & Agency', icon: '🪴' },
  { id: 'privacy', label: 'Privacy & Territoriality', icon: '👁️' },
  { id: 'omission', label: 'Spatial Omissions', icon: '⚠️' },
];

const EPISTEMIC_BADGES: Record<EpistemicCategory, { label: string; badge: string }> = {
  evidence: { label: 'Visible Evidence', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' },
  deduction: { label: 'Architectural Deduction', badge: 'bg-blue-950/80 text-blue-300 border-blue-500/40' },
  speculation: { label: 'Critical Speculation', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
};

export const ForensicLedger: React.FC<ForensicLedgerProps> = ({
  pins,
  vectorObservations,
  activePinId,
  onSelectPin,
  onDeletePin,
  onToggleVerifyPin,
  onUpdatePinObservation,
  onAddCustomObservation,
}) => {
  const [activeTab, setActiveTab] = useState<ForensicVectorType>('tectonic');
  const [epistemicFilter, setEpistemicFilter] = useState<'all' | EpistemicCategory>('all');
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Add custom observation form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customEpistemic, setCustomEpistemic] = useState<EpistemicCategory>('evidence');

  // Filter pins for current vector
  const filteredPins = pins.filter((p) => {
    const matchesVector = p.vector === activeTab;
    const matchesEpistemic = epistemicFilter === 'all' || p.epistemic === epistemicFilter;
    return matchesVector && matchesEpistemic;
  });

  // Observations from vectorObservations record
  const observationsForVector = (vectorObservations?.[activeTab] || []).filter((obs) => {
    return epistemicFilter === 'all' || obs.epistemic === epistemicFilter;
  });

  const handleStartEdit = (pin: SpatialAnnotationPin) => {
    setEditingPinId(pin.id);
    setEditText(pin.observation);
  };

  const handleSaveEdit = (pinId: string) => {
    if (editText.trim()) {
      onUpdatePinObservation(pinId, editText.trim());
    }
    setEditingPinId(null);
  };

  const handleCreateObservation = () => {
    if (!customText.trim()) return;
    onAddCustomObservation(activeTab, customText.trim(), customEpistemic);
    setCustomText('');
    setShowAddForm(false);
  };

  return (
    <div className="panel-glass p-6 border border-brand-rose/25 bg-black/60 rounded-sm space-y-5">
      {/* Header and Epistemic Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/10 gap-3">
        <div>
          <h4 className="text-[10px] font-mono uppercase tracking-[0.25em] text-brand-rose font-bold">
            Forensic Findings Ledger // Categorized Visual Evidence
          </h4>
          <p className="text-[9px] text-brand-fg/60 mt-0.5">
            Strict epistemic separation between observable physical evidence, construction deductions, and hypotheses.
          </p>
        </div>

        {/* Epistemic Filters */}
        <div className="flex items-center gap-1.5 bg-black/50 p-1 border border-white/10 rounded-xs text-[8.5px] font-mono">
          <span className="text-brand-fg/40 px-1">Filter:</span>
          {(['all', 'evidence', 'deduction', 'speculation'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setEpistemicFilter(cat)}
              className={`px-2 py-0.5 rounded-xs transition-colors ${
                epistemicFilter === cat
                  ? 'bg-brand-burgundy text-white font-bold'
                  : 'text-brand-fg/60 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All (Evidence & Deductions)' : EPISTEMIC_BADGES[cat]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Vector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xs">
        {VECTOR_TABS.map((tab) => {
          const count = pins.filter((p) => p.vector === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-2 text-left text-[9px] font-mono uppercase tracking-wider rounded-xs border transition-all flex items-center justify-between ${
                activeTab === tab.id
                  ? 'bg-brand-burgundy text-white border-brand-rose font-bold shadow-md'
                  : 'bg-white/[0.02] text-brand-fg/60 border-transparent hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="truncate">{tab.icon} {tab.label}</span>
              {count > 0 && (
                <span className="ml-1 px-1 py-0.2 text-[8px] bg-brand-rose/30 text-brand-rose rounded-full">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Findings Content for Active Vector */}
      <div className="space-y-3">
        {/* Plotted Spatial Pins for this vector */}
        {filteredPins.map((pin) => {
          const isSelected = pin.id === activePinId;
          const isEditing = pin.id === editingPinId;
          const ep = EPISTEMIC_BADGES[pin.epistemic] || EPISTEMIC_BADGES.evidence;

          return (
            <div
              key={pin.id}
              onClick={() => onSelectPin(pin.id)}
              className={`p-4 rounded-xs border transition-all space-y-2 cursor-pointer ${
                isSelected
                  ? 'bg-brand-burgundy/25 border-brand-rose shadow-lg ring-1 ring-brand-rose/40'
                  : 'bg-white/[0.02] border-white/10 hover:border-brand-rose/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-brand-rose/20 text-brand-rose border border-brand-rose/40 font-mono text-[9px] font-bold flex items-center justify-center">
                    {pins.indexOf(pin) + 1}
                  </span>
                  <span className="text-xs font-serif font-bold text-white">{pin.title}</span>
                  <span className="text-[8px] font-mono text-brand-fg/50">[{pin.x}%, {pin.y}%]</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[8px] font-mono px-2 py-0.5 border rounded-xs ${ep.badge}`}>
                    {ep.label}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVerifyPin(pin.id);
                    }}
                    className={`flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 rounded-xs border transition-colors ${
                      pin.verifiedByResearcher
                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40'
                        : 'bg-black/40 text-brand-fg/50 border-white/10 hover:text-white'
                    }`}
                    title="Toggle researcher verification"
                  >
                    {pin.verifiedByResearcher ? <CheckSquare size={10} /> : <Square size={10} />}
                    <span>{pin.verifiedByResearcher ? 'Verified' : 'Verify'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEdit(pin);
                    }}
                    className="text-brand-fg/50 hover:text-white p-1"
                    title="Edit observation text"
                  >
                    <Edit3 size={11} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePin(pin.id);
                    }}
                    className="text-brand-fg/40 hover:text-red-400 p-1"
                    title="Delete pin"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>

              {/* Observation Text or Editor */}
              {isEditing ? (
                <div className="space-y-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full bg-black/80 border border-brand-rose p-2 text-xs text-white outline-none rounded-xs h-18 resize-none font-sans"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPinId(null)}
                      className="px-2.5 py-1 text-[9px] font-mono uppercase text-brand-fg/50 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(pin.id)}
                      className="px-3 py-1 bg-brand-rose text-brand-bg text-[9px] font-mono uppercase font-bold rounded-xs"
                    >
                      Save Observation
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-brand-fg/85 font-serif italic leading-relaxed pl-7">
                  “{pin.observation}”
                </p>
              )}

              {pin.architecturalElement && (
                <div className="pl-7 flex items-center gap-1.5 text-[8.5px] font-mono text-brand-rose/80">
                  <Tag size={9} />
                  <span>Mapped Architectural Element: {pin.architecturalElement}</span>
                </div>
              )}
            </div>
          );
        })}

        {/* Textual observations from vectorObservations */}
        {observationsForVector.map((obs) => {
          const ep = EPISTEMIC_BADGES[obs.epistemic] || EPISTEMIC_BADGES.evidence;
          return (
            <div key={obs.id} className="p-3 bg-white/[0.015] border border-white/5 rounded-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-brand-fg/80 font-semibold">{obs.label}</span>
                <span className={`text-[7.5px] font-mono px-1.5 py-0.5 border rounded-xs ${ep.badge}`}>
                  {ep.label}
                </span>
              </div>
              <p className="text-xs text-brand-fg/75 font-serif italic leading-relaxed">
                {obs.text}
              </p>
            </div>
          );
        })}

        {filteredPins.length === 0 && observationsForVector.length === 0 && (
          <div className="p-6 text-center border border-dashed border-white/10 rounded-xs text-[9.5px] font-mono text-brand-fg/50">
            No spatial pins recorded under this vector yet. Use "+ Place Spatial Pin" on the canvas above to record observations.
          </div>
        )}

        {/* Add Custom Observation Button / Form */}
        <div className="pt-2">
          {showAddForm ? (
            <div className="p-4 bg-black/70 border border-brand-rose/40 rounded-xs space-y-3">
              <div className="flex justify-between items-center text-[9px] font-mono uppercase text-brand-rose font-bold">
                <span>Add Researcher Observation // {VECTOR_TABS.find((t) => t.id === activeTab)?.label}</span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-brand-fg/40 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="flex gap-2 text-[9px] font-mono">
                {(['evidence', 'deduction', 'speculation'] as const).map((ep) => (
                  <button
                    key={ep}
                    type="button"
                    onClick={() => setCustomEpistemic(ep)}
                    className={`px-2 py-1 rounded-xs border transition-colors ${
                      customEpistemic === ep ? 'bg-brand-burgundy text-white font-bold' : 'text-brand-fg/50 border-white/10'
                    }`}
                  >
                    {EPISTEMIC_BADGES[ep]?.label}
                  </button>
                ))}
              </div>

              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Write specific empirical observation regarding load paths, materials, or spatial omissions..."
                className="w-full bg-white/5 border border-white/15 p-2 text-xs text-white outline-none rounded-xs h-16 resize-none"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1 text-[9px] font-mono uppercase text-brand-fg/50 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateObservation}
                  disabled={!customText.trim()}
                  className="px-4 py-1 bg-brand-burgundy hover:bg-brand-rose text-white text-[9px] font-mono uppercase font-bold rounded-xs transition-colors disabled:opacity-50"
                >
                  Add Observation
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="text-[9px] font-mono uppercase text-brand-rose hover:underline flex items-center gap-1 opacity-80 hover:opacity-100"
            >
              <Plus size={11} />
              <span>Add Custom Observation to this Vector</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
