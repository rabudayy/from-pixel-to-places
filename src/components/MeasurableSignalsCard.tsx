import React from 'react';
import { Activity, Sparkles, Layers, Sliders, Info, ShieldCheck } from 'lucide-react';
import { MeasurableImageSignal } from '../data/forensicData';

interface MeasurableSignalsCardProps {
  signals?: MeasurableImageSignal;
  onRefreshTelemetry?: () => void;
}

export const MeasurableSignalsCard: React.FC<MeasurableSignalsCardProps> = ({ signals }) => {
  if (!signals) return null;

  const metrics = [
    {
      label: 'Texture Entropy',
      value: signals.textureEntropy,
      status: signals.textureEntropy > 65 ? 'High Natural Grain' : signals.textureEntropy > 40 ? 'Moderate Detail' : 'Synthetic Smoothing',
      desc: 'Gradient variance across pixels (Sobel/Laplacian). High score indicates natural material fissures, gravel, or weave; low score indicates bilateral AI smoothing.',
      color: signals.textureEntropy > 60 ? 'from-emerald-500 to-teal-400' : 'from-amber-500 to-rose-500',
    },
    {
      label: 'Specular Glaze Ratio',
      value: signals.specularGlazeRatio,
      status: signals.specularGlazeRatio > 45 ? 'Elevated Gloss / Resin' : 'Diffuse Natural Reflectance',
      desc: 'Percentage of non-metallic pixels with high luminance and low saturation. Elevated values reflect characteristic synthetic diffusion sheen on surfaces.',
      color: signals.specularGlazeRatio > 40 ? 'from-rose-500 to-amber-500' : 'from-emerald-500 to-teal-400',
    },
    {
      label: 'Edge Line Coherence',
      value: signals.edgeCoherence,
      status: signals.edgeCoherence > 60 ? 'Crisp Tectonic Boundaries' : 'Softened / Dissolved Vectors',
      desc: 'Continuity of high-frequency structural edges. Checks whether load-bearing joinery lines remain sharply defined or blur into non-structural clay.',
      color: signals.edgeCoherence > 60 ? 'from-blue-500 to-emerald-400' : 'from-amber-500 to-rose-400',
    },
    {
      label: 'Chromatic Warmth Spectrum',
      value: signals.chromaticWarmth,
      status: signals.chromaticWarmth > 50 ? 'Warm Amber Grading' : 'Balanced Ambient Daylight',
      desc: 'Distribution of warm (amber/golden) spectral bias. Monitors whether natural regional light has been altered by dramatic cinematic grading filters.',
      color: 'from-amber-400 to-rose-400',
    },
  ];

  return (
    <div className="panel-glass p-5 border border-brand-rose/25 bg-black/60 rounded-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/10 gap-2">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-emerald-400" />
          <h4 className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold">
            Empirical Optical Telemetry // Measurable Image Properties
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-mono uppercase px-2 py-0.5 bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 rounded-xs flex items-center gap-1">
            <ShieldCheck size={10} />
            <span>HTML5 Canvas Pixel Math (Zero Hallucination)</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="p-3 bg-white/[0.03] border border-white/5 rounded-xs space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono uppercase text-brand-fg/70">{m.label}</span>
              <span className="text-xs font-mono font-bold text-white">{m.value}/100</span>
            </div>

            <div className="w-full bg-white/10 h-1.5 overflow-hidden rounded-xs">
              <div
                className={`h-full bg-gradient-to-r ${m.color}`}
                style={{ width: `${Math.min(100, Math.max(5, m.value))}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[8px] font-mono">
              <span className="text-brand-fg/50">Observation:</span>
              <span className="text-emerald-300 font-semibold truncate ml-1">{m.status}</span>
            </div>

            <p className="text-[8px] text-brand-fg/40 leading-tight pt-1 border-t border-white/5">
              {m.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="p-3 bg-black/40 border border-white/5 rounded-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-[9px] font-mono">
        <div className="flex items-center gap-2">
          <span className="text-brand-fg/50">OPTICAL DIAGNOSTIC CLASSIFICATION:</span>
          <span className="font-bold text-brand-rose px-2 py-0.5 bg-brand-burgundy/40 border border-brand-rose/40">
            {signals.detectedClassification}
          </span>
        </div>
        <p className="text-brand-fg/60 text-[8.5px] italic max-w-xl">
          {signals.summary}
        </p>
      </div>
    </div>
  );
};
