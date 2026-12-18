/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { hostReport, hostImage, requestAnalysis, parsePastedReport } from './chatgptBridge';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Map as MapIcon, 
  Info, 
  ArrowRight, 
  Layers, 
  Globe, 
  Eye, 
  Maximize2, 
  History, 
  CheckCircle2, 
  Menu, 
  X,
  ChevronRight,
  Database,
  Users,
  Feather,
  BookOpen,
  Scale,
  Upload,
  Calendar,
  AlertTriangle,
  RotateCw,
  Sparkles,
  Lightbulb,
  PenTool,
  Plus,
  Filter
} from 'lucide-react';

// --- Components ---

const ErrorAlert = ({ message, onRetry }: { message: string, onRetry?: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="bg-brand-rose/10 border border-brand-rose p-6 rounded-sm flex items-start gap-4 mb-8"
  >
    <AlertTriangle className="text-brand-rose shrink-0" />
    <div className="flex-1">
      <h4 className="text-[10px] font-mono text-brand-rose uppercase tracking-widest mb-1 font-bold">System Error</h4>
      <p className="text-sm text-brand-fg leading-relaxed">{message}</p>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="mt-4 text-[10px] font-mono uppercase tracking-widest text-brand-rose border-b border-brand-rose hover:text-brand-fg hover:border-brand-fg transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  </motion.div>
);

const InteractiveGridBackground = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  // Use a simpler approach for the large background: dots that react to mouse
  const dotSpacing = 20;
  const cols = 120;
  const rows = 80;

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-30"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <svg width="100%" height="100%" className="w-full h-full">
        <pattern id="gridPattern" width={dotSpacing} height={dotSpacing} patternUnits="userSpaceOnUse">
          <path d={`M ${dotSpacing} 0 L 0 0 0 ${dotSpacing}`} fill="none" stroke="white" strokeWidth="0.5" className="opacity-20" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#gridPattern)" />
        
        {/* Dynamic Distortion Layer */}
        {isHovering && (
          <motion.circle
            cx={mouse.x}
            cy={mouse.y}
            r="150"
            fill="url(#hoverGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hidden md:block"
          />
        )}
        <defs>
          <radialGradient id="hoverGradient">
            <stop offset="0%" stopColor="var(--color-brand-rose)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--color-brand-rose)" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};

const SectionHeading = ({ children, title, subtitle }: { children?: React.ReactNode, title: string, subtitle?: string }) => (
  <div className="mb-12">
    <motion.span 
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      className="text-brand-rose font-mono text-[10px] uppercase tracking-[0.3em] block mb-2 opacity-80"
    >
      {subtitle || "Section"}
    </motion.span>
    <motion.h2 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="text-4xl md:text-5xl font-serif text-brand-fg leading-tight border-l-2 border-brand-rose pl-6"
    >
      {title}
    </motion.h2>
    {children}
  </div>
);

const Nav = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { name: 'Process', href: '#dataset' },
    { name: 'Navigator', href: '#navigator' },
    { name: 'Comparison', href: '#comparison' },
    { name: 'Archeology', href: '#archeology' },
    { name: 'Research', href: '#research' },
    { name: 'About', href: '#about' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-brand-bg/80 backdrop-blur-md py-4 border-b border-brand-muted-white' : 'bg-transparent py-8'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-burgundy flex items-center justify-center rounded-sm">
            <Layers className="text-brand-fg w-5 h-5" />
          </div>
          <span className="font-serif text-xl font-light tracking-tight text-brand-fg">Pixel to Places</span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="text-[10px] font-mono text-brand-fg/50 hover:text-brand-rose transition-colors uppercase tracking-[0.2em]"
            >
              {link.name}
            </a>
          ))}
          {typeof window !== 'undefined' && window.openai?.requestDisplayMode && (
            <button onClick={()=>window.openai?.requestDisplayMode?.({mode:'fullscreen'})} className="border border-brand-rose/40 text-brand-rose px-3 py-2 text-[10px] font-mono uppercase tracking-widest">Expand Interface</button>
          )}
          <a href="#archeology" className="bg-brand-burgundy text-brand-fg px-6 py-2 text-[10px] font-mono uppercase tracking-[0.2em] hover:bg-brand-rose hover:text-brand-bg transition-all">Reflect</a>
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden text-brand-fg" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-brand-bg border-b border-brand-muted-white overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              {links.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-lg font-serif text-brand-fg"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  const [mousePos, setMousePos] = useState({ x: 800, y: 400 });
  const [isHovering, setIsHovering] = useState(false);
  const [activeClusterIdx, setActiveClusterIdx] = useState<number | null>(null);
  const [hoveredNodeIdx, setHoveredNodeIdx] = useState<number | null>(null);
  const [visibleLayers, setVisibleLayers] = useState({
    grid: true,
    contours: true,
    triangulation: true,
    ripples: true,
    callouts: true,
  });
  const [scanActive, setScanActive] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [warpStrength, setWarpStrength] = useState(240);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scanActive) return;
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanActive(false);
          return 100;
        }
        return prev + 1.2;
      });
    }, 16);
    return () => clearInterval(interval);
  }, [scanActive]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1600;
    const y = ((e.clientY - rect.top) / rect.height) * 800;
    setMousePos({ x, y });
  };

  const clusters = [
    { 
      id: 'c1', cx: 700, cy: 300, color: 'grad-blue', stroke: '#3b82f6', scales: [1, 1.2, 1.5], 
      title: "NODE 01 // Physical World",
      shortTitle: "Physical World",
      subtitle: "Unmediated Lived Space",
      def: "The physical built environment and living architectural spaces that exist prior to digital recording, lens framing, or algorithmic classification.",
      extended: "Physical reality encompasses human spatial experience, local vernacular traditions, material textures, and organic community life before any digital capture.",
      zone: "Zone A: Native Lived Space",
      profile: "Profile 01 // Physical World",
      status: "UNMEDIATED REALITY",
      impact: "Ground Truth Base",
      coords: "[700, 300]"
    },
    { 
      id: 'c2', cx: 900, cy: 180, color: 'grad-green', stroke: '#22c55e', scales: [1, 1.3, 1.6], 
      title: "NODE 02 // Archival Capture",
      shortTitle: "Archival Capture",
      subtitle: "Selective Institutional Filter",
      def: "The process of capturing physical spaces through photography, LiDAR scanning, and digital archives—filtered by institutional priorities.",
      extended: "Documentation is inherently selective. Decisions regarding which heritage sites, neighborhoods, and structures get recorded dictate what enters AI training pools.",
      zone: "Zone B: Archival Filter",
      profile: "Profile 02 // Selective Archiving",
      status: "INSTITUTIONAL LENS",
      impact: "Selective Preservation",
      coords: "[900, 180]"
    },
    { 
      id: 'c3', cx: 1130, cy: 250, color: 'grad-orange', stroke: '#fb923c', scales: [1, 1.2, 1.5], 
      title: "NODE 03 // Training Dataset",
      shortTitle: "Training Dataset",
      subtitle: "Web-Scraped Image Repositories",
      def: "The curated pools of web images used to train generative AI models, inherently weighted toward Western and high-income archetypes.",
      extended: "Image datasets overwhelmingly feature Western urban centers while under-representing global vernacular architecture, creating uneven baseline distributions.",
      zone: "Zone C: Training Pool Matrix",
      profile: "Profile 03 // Algorithmic Repository",
      status: "HEAVILY SKEWED",
      impact: "Representation Gap",
      coords: "[1130, 250]"
    },
    { 
      id: 'c4', cx: 1170, cy: 520, color: 'grad-red', stroke: '#e11d48', scales: [1, 1.4, 1.8], 
      title: "NODE 04 // Latent Engine",
      shortTitle: "Latent Engine",
      subtitle: "Neural Vector Compression",
      def: "Neural network architectures compressing spatial relationships into mathematical vector spaces, reinforcing statistical normativity.",
      extended: "Generative neural models reduce visual architecture to vector probabilities. They treat dominant patterns as standard defaults while smoothing over rare spatial forms.",
      zone: "Zone D: Latent Space Matrix",
      profile: "Profile 04 // Latent Engine",
      status: "PROBABILISTIC ENCODING",
      impact: "Vector Space Norms",
      coords: "[1170, 520]"
    },
    { 
      id: 'c5', cx: 950, cy: 680, color: 'grad-blue', stroke: '#3b82f6', scales: [1, 1.2, 1.4], 
      title: "NODE 05 // Synthetic Output",
      shortTitle: "Synthetic Output",
      subtitle: "Generated Visual Artifacts",
      def: "AI-generated images and 3D scenes that re-project encoded training probabilities back into human spatial culture.",
      extended: "Synthetic renders replicate the biases of their training data. Uncritical reliance on AI outputs leads to repetitive architectural clichés and spatial homogenization.",
      zone: "Zone E: Generative Output",
      profile: "Profile 05 // Probabilistic Output",
      status: "REGENERATED ARCHETYPE",
      impact: "Feedback Loop Propagation",
      coords: "[950, 680]"
    },
    { 
      id: 'c6', cx: 730, cy: 580, color: 'grad-green', stroke: '#22c55e', scales: [1, 1.2, 1.5], 
      title: "NODE 06 // Spatial Imagination",
      shortTitle: "Spatial Imagination",
      subtitle: "Speculative Counter-Archive",
      def: "Critical design practices that redirect generative AI toward counter-archiving, un-biasing, and spatial repair.",
      extended: "Speculative imagination reclaims generative tools for spatial justice—visualizing lost histories, amplifying marginalized narratives, and designing equitable futures.",
      zone: "Zone F: Speculative Repair",
      profile: "Profile 06 // Counter-Archive Engine",
      status: "ACTIVE UN-BIASING",
      impact: "Spatial Justice Practice",
      coords: "[730, 580]"
    },
  ];

  // Grid constants for wider area
  const rows = 28;
  const cols = 56;
  const gridWidth = 1600;
  const gridHeight = 800;

  // Active highlighted node (hover takes precedence, then active click)
  const activeNode = hoveredNodeIdx !== null 
    ? clusters[hoveredNodeIdx] 
    : (activeClusterIdx !== null ? clusters[activeClusterIdx] : null);

  const isAnyNodeFocused = hoveredNodeIdx !== null || activeClusterIdx !== null;

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="relative min-h-screen flex items-center pt-24 overflow-hidden"
    >
      {/* BACKGROUND WARPING GRID (Lightened overlay) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.45]">
        <svg 
          viewBox={`0 0 ${gridWidth} ${gridHeight}`} 
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="grad-blue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="grad-green" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="grad-orange" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="grad-red" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="proxemic-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e11d48" />
              <stop offset="50%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            {/* Static Architectural Grid Pattern (Clean and light) */}
            <pattern id="static-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="0.5" />
              <line x1="17" y1="20" x2="23" y2="20" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="0.5" />
              <line x1="20" y1="17" x2="20" y2="23" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="0.5" />
            </pattern>
            {/* Holographic Glowing SVG Filters */}
            <filter id="glow-heavy" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glow-light" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Scanning line aura gradient */}
            <linearGradient id="scan-aura" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0" />
              <stop offset="50%" stopColor="#e11d48" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* LAYER 1 (BACKMOST): Underlay Static Grid Paper */}
          <rect width="100%" height="100%" fill="url(#static-grid)" className="pointer-events-none" />

          {/* LAYER 2 (BACKMOST GRID): Warping White Grid Lines (Pushed to back and made delicate/light) */}
          {visibleLayers.grid && (
            <g className="grid-overlay pointer-events-none">
              {[...Array(cols + 1)].map((_, i) => {
                const x = (i / cols) * gridWidth;
                let d = `M${x},0`;
                for (let j = 1; j <= 20; j++) {
                  const y = (j / 20) * gridHeight;
                  const dist = Math.hypot(x - mousePos.x, y - mousePos.y);
                  const strength = isHovering ? Math.max(0, warpStrength - dist) / 3 : 0;
                  const offsetX = ((x - mousePos.x) / (dist + 1)) * strength;
                  d += ` L${x + offsetX},${y}`;
                }
                return (
                  <motion.path
                    key={`v-${i}`}
                    d={d}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.5"
                    className="opacity-[0.30] transition-opacity duration-300"
                  />
                );
              })}
              {[...Array(rows + 1)].map((_, i) => {
                const y = (i / rows) * gridHeight;
                let d = `M0,${y}`;
                for (let j = 1; j <= 30; j++) {
                  const x = (j / 30) * gridWidth;
                  const dist = Math.hypot(x - mousePos.x, y - mousePos.y);
                  const strength = isHovering ? Math.max(0, warpStrength - dist) / 3 : 0;
                  const offsetY = ((y - mousePos.y) / (dist + 1)) * strength;
                  d += ` L${x},${y + offsetY}`;
                }
                return (
                  <motion.path
                    key={`h-${i}`}
                    d={d}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.35)"
                    strokeWidth="0.5"
                    className="opacity-[0.30] transition-opacity duration-300"
                  />
                );
              })}
            </g>
          )}

          {/* LAYER 3: Triangulation Tracker Vectors (Removed as requested) */}

          {/* Active Hover / Trigger Scanning Sweeper Line */}
          {scanActive && (
            <g className="pointer-events-none">
              <line 
                x1="0" 
                y1={(scanProgress / 100) * 800} 
                x2="1600" 
                y2={(scanProgress / 100) * 800} 
                stroke="#e11d48" 
                strokeWidth="1.75" 
                filter="url(#glow-heavy)"
              />
              <rect
                x="0"
                y={Math.max(0, ((scanProgress / 100) * 800) - 30)}
                width="1600"
                height="60"
                fill="url(#scan-aura)"
              />
            </g>
          )}

          {/* Secondary Satellite Ripples */}
          {visibleLayers.ripples && (
            <g className={`transition-opacity duration-500 pointer-events-none ${isAnyNodeFocused ? 'opacity-25' : 'opacity-[0.75]'}`}>
              {[
                { cx: 800, cy: 420, rMax: 70, stroke: "#3b82f6" },
                { cx: 1040, cy: 400, rMax: 80, stroke: "#e11d48" },
                { cx: 1280, cy: 360, rMax: 90, stroke: "#e11d48" },
                { cx: 600, cy: 520, rMax: 65, stroke: "#3b82f6" }
              ].map((sat, sIdx) => (
                <g key={`sat-${sIdx}`}>
                  {[1, 2, 3, 4].map((level) => (
                    <circle
                      key={level}
                      cx={sat.cx}
                      cy={sat.cy}
                      r={(sat.rMax / 4) * level}
                      fill="none"
                      stroke={sat.stroke}
                      strokeWidth="0.5"
                      strokeDasharray={level % 2 === 0 ? "2 3" : "none"}
                    />
                  ))}
                </g>
              ))}
            </g>
          )}

          {/* Topographical Proxemic Contours */}
          {visibleLayers.contours && (
            <g className={`transition-opacity duration-500 ${isAnyNodeFocused ? 'opacity-40' : 'opacity-[0.85]'}`} filter="url(#glow-light)">
              {[0, 1, 2, 3, 4, 5].map((level) => {
                const d = `
                  M ${600 - level * 10},${280}
                  C ${600 - level * 10},${100 - level * 8} ${850 - level * 5},${80 - level * 10} ${900},${100 - level * 10}
                  C ${1000 + level * 5},${120 - level * 10} ${1230 + level * 10},${110 - level * 8} ${1230 + level * 10},${180}
                  C ${1230 + level * 10},${350} ${1280 + level * 12},${500 + level * 8} ${1270 + level * 12},${550 + level * 10}
                  C ${1260 + level * 12},${650 + level * 10} ${1050 + level * 5},${760 + level * 12} ${950},${755 + level * 12}
                  C ${850 - level * 5},${750 + level * 12} ${630 - level * 10},${680 + level * 10} ${630 - level * 10},${600}
                  C ${630 - level * 10},${480} ${600 - level * 10},${400} ${600 - level * 10},${280} Z
                `;
                return (
                  <motion.path
                    key={`outer-prox-${level}`}
                    d={d}
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth={level === 0 ? "1.25" : "0.65"}
                    strokeDasharray={level % 3 === 2 ? "4 8" : level % 3 === 1 ? "2 2" : "none"}
                    animate={{
                      strokeDashoffset: [0, level % 2 === 0 ? 15 : -15]
                    }}
                    transition={{
                      duration: 15 + level * 3,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                );
              })}

              {[0, 1, 2, 3, 4].map((level) => {
                const d = `
                  M ${640 - level * 8},${300}
                  C ${640 - level * 8},${140 - level * 8} ${850},${110 - level * 8} ${900},${140 - level * 8}
                  C ${950},${170} ${1000 + level * 5},${400} ${950},${710 + level * 8}
                  C ${900},${740 + level * 8} ${680 - level * 8},${660 + level * 8} ${680 - level * 8},${620 + level * 8}
                  C ${680 - level * 8},${500} ${640 - level * 8},${400} ${640 - level * 8},${300} Z
                `;
                return (
                  <motion.path
                    key={`left-prox-${level}`}
                    d={d}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={level === 0 ? "1.25" : "0.65"}
                    strokeDasharray={level % 2 === 1 ? "3 5" : "none"}
                    animate={{
                      strokeDashoffset: [0, level % 2 === 0 ? -12 : 12]
                    }}
                    transition={{
                      duration: 12 + level * 2,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                );
              })}

              {[0, 1, 2, 3].map((level) => {
                const d = `
                  M ${1080 - level * 6},${210 - level * 6}
                  C ${1200 + level * 8},${180 - level * 8} ${1250 + level * 8},${350} ${1210 + level * 8},${520 + level * 8}
                  C ${1170 + level * 8},${620 + level * 8} ${1030},${690 + level * 8} ${980},${650 + level * 8}
                  C ${930},${610} ${980 - level * 6},${350} ${1080 - level * 6},${210 - level * 6} Z
                `;
                return (
                  <path
                    key={`right-prox-${level}`}
                    d={d}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="0.8"
                    strokeDasharray={level % 2 === 1 ? "4 4" : "none"}
                  />
                );
              })}
            </g>
          )}

          {/* Architectural Callouts/Labels (All directed to the RIGHT SIDE) */}
          {visibleLayers.callouts && (
            <g>
              {[
                { // Node 01: Physical World (700, 300)
                  sx: 1100, sy: 160, ex: 1250, ey: 160, textAnchor: "start",
                  profile: "NODE 01 // Physical World",
                  space: "Zone A: Native Lived Space",
                  color: "#3b82f6", cx: 700, cy: 300, nodeIdx: 0
                },
                { // Node 02: Archival Capture (900, 180)
                  sx: 1150, sy: 100, ex: 1270, ey: 100, textAnchor: "start",
                  profile: "NODE 02 // Archival Capture",
                  space: "Zone B: Selective Archival Filter",
                  color: "#22c55e", cx: 900, cy: 180, nodeIdx: 1
                },
                { // Node 03: Training Dataset (1130, 250)
                  sx: 1250, sy: 220, ex: 1330, ey: 220, textAnchor: "start",
                  profile: "NODE 03 // Training Dataset",
                  space: "Zone C: Training Pool Matrix",
                  color: "#fb923c", cx: 1130, cy: 250, nodeIdx: 2
                },
                { // Node 04: Latent Engine (1170, 520)
                  sx: 1280, sy: 480, ex: 1360, ey: 480, textAnchor: "start",
                  profile: "NODE 04 // Latent Engine",
                  space: "Zone D: Latent Space Matrix",
                  color: "#e11d48", cx: 1170, cy: 520, nodeIdx: 3
                },
                { // Node 05: Synthetic Output (950, 680)
                  sx: 1180, sy: 620, ex: 1290, ey: 620, textAnchor: "start",
                  profile: "NODE 05 // Synthetic Output",
                  space: "Zone E: Generative Output",
                  color: "#3b82f6", cx: 950, cy: 680, nodeIdx: 4
                },
                { // Node 06: Spatial Imagination (730, 580)
                  sx: 1120, sy: 700, ex: 1260, ey: 700, textAnchor: "start",
                  profile: "NODE 06 // Spatial Imagination",
                  space: "Zone F: Speculative Counter-Archive",
                  color: "#22c55e", cx: 730, cy: 580, nodeIdx: 5
                }
              ].map((label, idx) => {
                const dx = 40;
                const isThisNodeFocused = hoveredNodeIdx === label.nodeIdx || activeClusterIdx === label.nodeIdx;
                
                let labelOpacity = "opacity-60";
                if (isAnyNodeFocused) {
                  labelOpacity = isThisNodeFocused ? "opacity-100" : "opacity-20";
                }

                return (
                  <g 
                    key={`label-${idx}`} 
                    className={`transition-all duration-300 pointer-events-none ${labelOpacity}`}
                    filter={isThisNodeFocused ? "url(#glow-light)" : "none"}
                  >
                    <line x1={label.cx} y1={label.cy} x2={label.sx} y2={label.sy} stroke="#ffffff" strokeWidth="0.55" strokeDasharray="2 2" />
                    <polyline points={`${label.sx},${label.sy} ${label.ex},${label.ey} ${label.ex + dx},${label.ey}`} fill="none" stroke="#ffffff" strokeWidth="0.55" />
                    
                    <circle cx={label.cx} cy={label.cy} r="3" fill="#ffffff" />
                    <circle cx={label.ex + dx} cy={label.ey} r="2.5" fill={label.color} />

                    {/* Coordinate tag */}
                    <text
                      x={label.cx + 12}
                      y={label.cy + 4}
                      className="font-mono text-[7.5px] fill-brand-fg/40 tracking-tighter"
                    >
                      [{label.cx},{label.cy}]
                    </text>

                    <text
                      x={label.ex + 5}
                      y={label.ey - 6}
                      textAnchor="start"
                      className="font-mono text-[8px] fill-brand-fg/90 uppercase tracking-[0.2em]"
                    >
                      {label.profile}
                    </text>
                    <text
                      x={label.ex + 5}
                      y={label.ey + 6}
                      textAnchor="start"
                      className="font-mono text-[7px] fill-brand-rose uppercase tracking-widest font-bold"
                    >
                      {label.space}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Active Node Laser Link line extending to right callout panel */}
          {activeNode && (
            <g className="pointer-events-none">
              <line 
                x1={activeNode.cx} 
                y1={activeNode.cy} 
                x2={1550} 
                y2={activeNode.cy} 
                stroke={activeNode.stroke} 
                strokeWidth="1.25" 
                strokeDasharray="4 4" 
                filter="url(#glow-heavy)"
              />
              <circle cx={activeNode.cx} cy={activeNode.cy} r="14" fill="none" stroke={activeNode.stroke} strokeWidth="1" className="animate-ping" />
            </g>
          )}

          {/* Marginalia, Legend & Coordinate Labels */}
          <g className="opacity-[0.75] pointer-events-none">
            {/* Grid coordinates */}
            <text x="1550" y="50" className="font-mono text-[9px] fill-brand-fg/50 text-right uppercase tracking-widest">1.5m</text>
            <text x="1550" y="90" className="font-mono text-[9px] fill-brand-fg/50 text-right uppercase tracking-widest">15m</text>
            <line x1="1530" y1="50" x2="1560" y2="50" stroke="#ffffff" strokeWidth="0.5" opacity="0.25" />
            <line x1="1530" y1="90" x2="1560" y2="90" stroke="#ffffff" strokeWidth="0.5" opacity="0.25" />

            {/* Corner Alignment Brackets */}
            <path d="M 40,740 L 40,760 L 60,760" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.85" />
            <text x="70" y="756" className="font-mono text-[7px] fill-brand-fg/35 uppercase tracking-widest">1.5m BOUNDARY MARKER</text>

            <path d="M 1560,740 L 1560,760 L 1540,760" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.85" />
            <text x="1530" y="756" textAnchor="end" className="font-mono text-[7px] fill-brand-fg/35 uppercase tracking-widest">15m CALIBRATION LIMIT</text>

            <path d="M 40,60 L 40,40 L 60,40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.85" />
            <path d="M 1560,60 L 1560,40 L 1540,40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.85" />
            
            {/* R, D, C Labels on the Right side */}
            <g transform="translate(1420, 260)">
              <text x="0" y="0" className="font-sans text-3xl font-bold fill-brand-fg tracking-tighter">R</text>
              <text x="35" y="-12" className="font-mono text-[8.5px] fill-brand-fg/50 uppercase tracking-widest">Reduction of</text>
              <text x="35" y="0" className="font-mono text-[8.5px] fill-brand-rose uppercase tracking-widest font-bold">personal proxemics</text>
              <line x1="0" y1="12" x2="140" y2="12" stroke="rgba(255,255,255,0.15)" strokeWidth="0.55" />
            </g>

            <g transform="translate(1420, 390)">
              <text x="0" y="0" className="font-sans text-3xl font-bold fill-brand-fg tracking-tighter">D</text>
              <text x="35" y="-12" className="font-mono text-[8.5px] fill-brand-fg/50 uppercase tracking-widest">Static Proxemic</text>
              <text x="35" y="0" className="font-mono text-[8.5px] fill-brand-rose uppercase tracking-widest font-bold">Splinter Division</text>
              <line x1="0" y1="12" x2="140" y2="12" stroke="rgba(255,255,255,0.15)" strokeWidth="0.55" />
            </g>

            <g transform="translate(1420, 520)">
              <text x="0" y="0" className="font-sans text-3xl font-bold fill-brand-fg tracking-tighter">C</text>
              <text x="35" y="-12" className="font-mono text-[8.5px] fill-brand-fg/50 uppercase tracking-widest">Zone of common</text>
              <text x="35" y="0" className="font-mono text-[8.5px] fill-brand-rose uppercase tracking-widest font-bold">active proxemics</text>
              <line x1="0" y1="12" x2="140" y2="12" stroke="rgba(255,255,255,0.15)" strokeWidth="0.55" />
            </g>
          </g>

          {/* Clusters and Nodes */}
          {clusters.map((cluster, idx) => {
            const isThisNodeFocused = hoveredNodeIdx === idx || activeClusterIdx === idx;
            return (
              <g key={cluster.id} className="pointer-events-auto">
                <circle cx={cluster.cx} cy={cluster.cy} r="180" fill={`url(#${cluster.color})`} />
                
                {visibleLayers.ripples && [...Array(10)].map((_, i) => {
                  const r = 15 + i * 20;
                  const strokeColor = idx % 2 === 0 ? '#3b82f6' : '#e11d48';
                  const baseOpacity = Math.max(0.08, 0.40 - (i * 0.035));
                  const opacity = isThisNodeFocused ? baseOpacity * 1.8 : (isAnyNodeFocused ? baseOpacity * 0.4 : baseOpacity);
                  const isDashed = i % 3 === 0;
                  return (
                    <motion.circle
                      key={i}
                      cx={cluster.cx}
                      cy={cluster.cy}
                      r={r}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isThisNodeFocused ? (i < 3 ? "1.5" : "0.85") : (i < 3 ? "0.85" : "0.5")}
                      strokeDasharray={isDashed ? "2 4" : "none"}
                      className="pointer-events-none transition-all duration-300"
                      animate={{
                        opacity: [opacity, opacity * 1.3, opacity],
                        strokeDashoffset: [0, i % 2 === 0 ? 8 : -8]
                      }}
                      transition={{
                        duration: 8 + i * 3,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                    />
                  );
                })}

                <motion.g
                  whileHover={{ scale: 1.25 }}
                  onMouseEnter={() => setHoveredNodeIdx(idx)}
                  onMouseLeave={() => setHoveredNodeIdx(null)}
                  onClick={() => setActiveClusterIdx(activeClusterIdx === idx ? null : idx)}
                  className="cursor-pointer"
                >
                  <circle 
                    cx={cluster.cx} 
                    cy={cluster.cy} 
                    r={isThisNodeFocused ? "10" : "8"} 
                    fill={cluster.stroke} 
                    className="drop-shadow-[0_0_20px_rgba(255,255,255,0.85)] transition-all duration-300" 
                  />
                  <circle 
                    cx={cluster.cx} 
                    cy={cluster.cy} 
                    r="18" 
                    fill="transparent" 
                    stroke={cluster.stroke} 
                    strokeWidth="1.25" 
                    strokeDasharray="3 3" 
                    className="animate-spin-slow" 
                  />
                  <text 
                    x={cluster.cx} 
                    y={cluster.cy - 24} 
                    textAnchor="middle" 
                    className={`text-[10px] font-mono uppercase tracking-[0.2em] font-bold select-none drop-shadow-xl transition-all duration-350 ${
                      isThisNodeFocused ? 'fill-brand-rose' : 'fill-brand-fg'
                    }`}
                  >
                    {cluster.title}
                  </text>
                </motion.g>
              </g>
            );
          })}

          {/* Connecting Cycle Path */}
          <motion.path 
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: isAnyNodeFocused ? 0.12 : 0.38 }}
            transition={{ duration: 3, delay: 1 }}
            d={`M${clusters[0].cx},${clusters[0].cy} C${clusters[1].cx},${clusters[1].cy - 100} ${clusters[2].cx},${clusters[2].cy - 50} ${clusters[2].cx},${clusters[2].cy} C${clusters[3].cx + 50},${clusters[3].cy} ${clusters[4].cx},${clusters[4].cy + 50} ${clusters[4].cx},${clusters[4].cy} C${clusters[5].cx - 50},${clusters[5].cy + 50} ${clusters[0].cx - 50},${clusters[0].cy + 50} ${clusters[0].cx},${clusters[0].cy}`}
            fill="none"
            stroke="white"
            strokeWidth="1.25"
            strokeDasharray="6 10"
            className="transition-all duration-300"
          />

          {/* Animated Particles */}
          {[...Array(6)].map((_, i) => (
            <motion.circle
              key={i}
              r="3.5"
              fill={clusters[i % clusters.length].stroke}
              animate={{ 
                offsetDistance: ["0%", "100%"],
                opacity: [0, 0.9, 0.9, 0]
              }}
              transition={{ 
                duration: 12, 
                delay: i * 2,
                repeat: Infinity, 
                ease: "linear"
              }}
              style={{ 
                offsetPath: `path("M${clusters[0].cx},${clusters[0].cy} C${clusters[1].cx},${clusters[1].cy - 100} ${clusters[2].cx},${clusters[2].cy - 50} ${clusters[2].cx},${clusters[2].cy} C${clusters[3].cx + 50},${clusters[3].cy} ${clusters[4].cx},${clusters[4].cy + 50} ${clusters[4].cx},${clusters[4].cy} C${clusters[5].cx - 50},${clusters[5].cy + 50} ${clusters[0].cx - 50},${clusters[0].cy + 50} ${clusters[0].cx},${clusters[0].cy}")`,
              }}
            />
          ))}
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center relative z-10 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 pointer-events-auto"
        >
          <span className="text-brand-rose font-mono text-xs uppercase tracking-[0.4em] block mb-8 px-4 py-1.5 border border-brand-rose/20 w-fit bg-brand-bg/40 backdrop-blur-md">
            Operational Protocol: PIXEL-TO-PLACES // v.3.1
          </span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-serif text-brand-fg leading-[0.85] mb-10 font-light drop-shadow-2xl">
            Pixels <br />
            <span className="text-brand-rose italic underline decoration-1 underline-offset-[12px]">to Places</span>
          </h1>
          <p className="text-base lg:text-lg text-brand-fg font-mono tracking-widest uppercase mb-10 max-w-lg leading-relaxed opacity-80">
            Mapping the Architectures of Latent Space: Bias, Ethics, and Spatial Justice.
          </p>
          <div className="p-8 border-l-4 border-brand-rose bg-black/30 backdrop-blur-lg shadow-xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
               <RotateCw className="w-4 h-4 animate-spin-slow text-brand-rose" />
            </div>
            <p className="text-base leading-relaxed opacity-90 max-w-md italic font-serif">
              “Synthetic imagery is not a mirror of reality. It is a weighted redistribution of existing archives and power structures.”
            </p>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-8">
            <button 
              onClick={() => setScanActive(true)}
              className="group flex items-center gap-4 bg-brand-rose text-brand-bg px-10 py-5 font-mono tracking-[0.3em] text-[11px] uppercase font-bold hover:bg-brand-fg hover:translate-y-[-2px] transition-all shadow-[0_10px_40px_rgba(225,29,72,0.2)]"
            >
              Begin Forensic Analysis <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </button>
            <div className="flex items-center gap-3 text-[10px] font-mono text-brand-rose uppercase tracking-widest animate-pulse">
               <div className="w-2 h-2 rounded-full bg-brand-rose" />
               LIVE NEURAL TRACE
            </div>
          </div>
        </motion.div>

        {/* Right side container displaying active Node Callout Panel when clicked */}
        <div className="lg:col-span-7 h-full min-h-[500px] lg:min-h-[700px] pointer-events-none relative flex flex-col justify-center py-12">
          <AnimatePresence mode="wait">
            {activeNode ? (
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, x: 40, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="self-end panel-glass p-6 md:p-8 shadow-2xl w-full max-w-lg z-30 border-brand-rose/60 bg-black/90 backdrop-blur-2xl pointer-events-auto border-2 rounded-sm relative overflow-hidden"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: activeNode.stroke }} />
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-brand-rose font-bold">
                      {activeNode.title}
                    </span>
                  </div>
                  <button 
                    onClick={() => { setActiveClusterIdx(null); setHoveredNodeIdx(null); }}
                    className="text-brand-fg/40 hover:text-brand-fg transition-colors p-1"
                    title="Close Callout"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mb-3">
                  <h4 className="text-2xl font-serif text-brand-fg font-light tracking-tight mb-1">
                    {activeNode.shortTitle}
                  </h4>
                  <span className="text-[10px] font-mono text-brand-rose uppercase tracking-widest block font-bold">
                    {activeNode.subtitle}
                  </span>
                </div>

                <p className="text-sm font-serif italic text-brand-fg/90 leading-relaxed mb-4 border-l-2 border-brand-rose/60 pl-3 py-1">
                  "{activeNode.def}"
                </p>

                <p className="text-[11px] font-mono text-brand-fg/75 leading-relaxed mb-5">
                  {activeNode.extended}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono p-3 bg-white/[0.03] border border-white/10 rounded-sm mb-5">
                  <div>
                    <span className="text-brand-fg/40 block">SPATIAL ZONE</span>
                    <span className="text-brand-fg font-semibold">{activeNode.zone}</span>
                  </div>
                  <div>
                    <span className="text-brand-fg/40 block">STATUS</span>
                    <span className="text-emerald-400 font-semibold">{activeNode.status}</span>
                  </div>
                  <div>
                    <span className="text-brand-fg/40 block">SYSTEM IMPACT</span>
                    <span className="text-brand-rose font-semibold">{activeNode.impact}</span>
                  </div>
                  <div>
                    <span className="text-brand-fg/40 block">COORDINATES</span>
                    <span className="text-brand-fg/80 font-semibold">{activeNode.coords}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <a
                    href="#dataset"
                    className="flex-1 text-center py-2.5 px-4 bg-brand-rose text-brand-bg font-mono text-[9.5px] uppercase tracking-[0.2em] font-bold hover:bg-brand-fg hover:text-brand-bg transition-all rounded-sm flex items-center justify-center gap-2"
                  >
                    <span>Explore Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => {
                      const currentIdx = activeClusterIdx ?? (hoveredNodeIdx ?? 0);
                      const nextIdx = (currentIdx + 1) % clusters.length;
                      setActiveClusterIdx(nextIdx);
                    }}
                    className="py-2.5 px-3 bg-white/5 hover:bg-white/15 text-brand-fg font-mono text-[9.5px] uppercase tracking-widest border border-white/10 transition-all rounded-sm"
                  >
                    Next Node →
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                className="self-end panel-glass p-5 w-full max-w-sm z-20 border-white/10 bg-black/50 backdrop-blur-md pointer-events-auto rounded-sm text-right font-mono"
              >
                <div className="flex items-center justify-end gap-2 text-[10px] text-brand-rose uppercase tracking-widest font-bold mb-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>CLICK ANY NODE TO QUERY CALLOUT</span>
                </div>
                <p className="text-[8.5px] text-brand-fg/50 uppercase tracking-wider">
                  Select Nodes 01–06 in the vector graphic to view forensic spatial callouts on the right side.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

const BiasNavigator = () => {
  const issues = [
    { title: "Dataset Bias", desc: "Encoded preferences within the initial training pools.", prompt: "Who is visible?" },
    { title: "Cultural Misrepresentation", desc: "Flattening complex traditions into shallow visual tropes.", prompt: "What cultural assumptions are being repeated?" },
    { title: "Stereotyping", desc: "Automated reinforcement of social and spatial cliches.", prompt: "What kind of place is being treated as normal?" },
    { title: "Missing Context", desc: "Removal of place-based history and social reality.", prompt: "Who is missing?" },
    { title: "Overrepresentation", desc: "Dominance of Western, urban, and high-income archetypes.", prompt: "Whose vision is this?" },
    { title: "Underrepresentation", desc: "The rendering of marginalized spaces as generic or absent.", prompt: "Who is missing from the frame?" },
    { title: "Metadata Gaps", desc: "Poorly labeled or mislabeled visual information.", prompt: "How is this knowledge categorized?" },
    { title: "Historical Erasure", desc: "Technological systems mirroring historical power imbalances.", prompt: "Whose history is prioritized?" }
  ];

  return (
    <section id="navigator" className="py-24 bg-brand-bg">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading title="Bias Navigator" subtitle="STATION 03 // Classification" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {issues.map((issue, idx) => (
            <motion.div 
              key={issue.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 panel-glass group hover:border-brand-rose transition-colors cursor-default rounded-sm"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-8 h-8 border border-brand-rose/40 flex items-center justify-center group-hover:bg-brand-burgundy transition-colors">
                  <span className="text-[10px] font-mono">0{idx + 1}</span>
                </div>
                <div className="text-[10px] mono opacity-40 uppercase tracking-tighter">Issue Node</div>
              </div>
              <h3 className="text-lg font-serif mb-2">{issue.title}</h3>
              <p className="text-xs text-brand-fg/60 leading-relaxed mb-6 font-light">
                {issue.desc}
              </p>
              <div className="pt-4 border-t border-brand-muted-white">
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-brand-rose block mb-2 font-bold italic">Critical Inquiry</span>
                <p className="text-xs italic font-serif opacity-80 opacity-60">“{issue.prompt}”</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ComparativeTool = () => {
  const [slotA, setSlotA] = useState<{ img: string | null, type: string }>({ img: null, type: "AI" });
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [handoff, setHandoff] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [pasteJson, setPasteJson] = useState('');
  const [slotB, setSlotB] = useState<{ img: string | null, type: string }>({ img: null, type: "Real" });
  const [topic, setTopic] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any>(()=>hostReport('comparison')?.report ?? null);
  useEffect(() => {
    const report=hostReport('comparison'); if(!report?.imageFileIds) return;
    hostImage(report.imageFileIds[0]).then(u=>{if(u) setSlotA(s=>({...s,img:u}))});
    hostImage(report.imageFileIds[1]).then(u=>{if(u) setSlotB(s=>({...s,img:u}))});
  }, []);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = (slot: 'A' | 'B', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (slot === 'A') setFileA(file); else setFileB(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (slot === 'A') setSlotA({ ...slotA, img: reader.result as string });
        else setSlotB({ ...slotB, img: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCompare = async () => {
    if (!fileA || !fileB) {setError('Upload both images in this session to compare.'); return;}
    setAnalyzing(true); setError(null); setHandoff('');
    try {
      const message=await requestAnalysis('comparison',[fileA,fileB],{topic,imageAType:slotA.type,imageBType:slotB.type});
      setHandoff(message);
    } catch(e:any) {setError(e.message || 'Unable to send comparison to ChatGPT.');}
    finally {setAnalyzing(false)}
  };
  const importComparison=()=>{
    try {setComparisonResult(parsePastedReport(pasteJson,'comparison'));setShowImport(false);setHandoff('Report imported into the original comparison layout.');setError(null)}
    catch(e:any){setError(e.message)}
  };

  const scenarios = [
    {
      slot: 'A',
      data: slotA,
      title: "Archetype Analysis A",
      subtitle: `[Source: ${slotA.type}]`,
      indicators: [
        { label: "Resolution Quality", value: 0, status: "Not assessed" },
        { label: "Metadata Richness", value: 0, status: "Not verified" },
      ],
      description: `Source label: ${slotA.type} (user provided). Origin and context are not independently verified.`,
      color: "bg-brand-burgundy",
      abstractImg: (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
          <rect width="100" height="100" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" className="text-brand-rose" />
          <path d="M20 50 L80 50" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      )
    },
    {
      slot: 'B',
      data: slotB,
      title: "Archetype Analysis B",
      subtitle: `[Source: ${slotB.type}]`,
      indicators: [
        { label: "Resolution Quality", value: 0, status: "Not assessed" },
        { label: "Metadata Richness", value: 0, status: "Not verified" },
      ],
      description: `Source label: ${slotB.type} (user provided). Origin and context are not independently verified.`,
      color: "bg-brand-rose",
      abstractImg: (
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
          <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <path d="M50 20 L50 80" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1 1" />
        </svg>
      )
    }
  ];

  return (
    <section id="comparison" className="py-24 bg-brand-bg relative overflow-hidden">
      <InteractiveGridBackground />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <SectionHeading title="Comparative Scenario" subtitle="STATION 04 // Side-by-Side Analysis" />
        
        <div className="mt-12 bg-black/40 panel-glass p-8 border-brand-rose/20 mb-8">
          <div className="max-w-xl">
            <label className="text-[10px] font-mono uppercase tracking-[0.3em] text-brand-rose mb-2 block">Comparison Context // Topic Description</label>
            <input 
              type="text" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Vernacular architecture vs AI generated 'Hogan' interiors"
              className="w-full bg-brand-bg/50 border border-brand-muted-white p-4 text-sm text-brand-fg focus:border-brand-rose outline-none font-sans"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {scenarios.map((s, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="panel-glass rounded-sm overflow-hidden flex flex-col group border-brand-rose/20"
            >
              <div className="aspect-video bg-brand-bg/50 relative flex items-center justify-center border-b border-brand-muted-white">
                {s.data.img ? (
                  <img src={s.data.img} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Upload" />
                ) : (
                  <div className="flex flex-col items-center">
                    {s.abstractImg}
                    <button 
                      onClick={() => document.getElementById(`upload-${s.slot}`)?.click()}
                      className="mt-4 text-[10px] font-mono border border-brand-rose/40 px-3 py-1 hover:bg-brand-burgundy transition-colors"
                    >
                      Upload Comparative Image
                    </button>
                  </div>
                )}
                <input 
                  type="file" 
                  id={`upload-${s.slot}`} 
                  className="hidden" 
                  onChange={(e) => handleUpload(s.slot as 'A' | 'B', e)} 
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <div className="text-[10px] bg-black/60 px-2 py-1 mono font-bold text-brand-rose border border-brand-rose/20">
                    {s.subtitle}
                  </div>
                  <select 
                    value={s.data.type}
                    onChange={(e) => {
                      if (s.slot === 'A') setSlotA({ ...slotA, type: e.target.value });
                      else setSlotB({ ...slotB, type: e.target.value });
                    }}
                    className="text-[10px] bg-brand-burgundy px-2 py-1 mono text-white outline-none border-none cursor-pointer"
                  >
                    <option value="AI">AI Generated</option>
                    <option value="Real">Human Authored</option>
                  </select>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-serif text-brand-fg">{s.title}</h3>
                  {s.data.img && (
                    <button onClick={() => {
                      if (s.slot === 'A') {setSlotA({ ...slotA, img: null }); setFileA(null);}
                      else {setSlotB({ ...slotB, img: null }); setFileB(null);}
                    }} className="text-[10px] font-mono opacity-40 hover:opacity-100">Reset</button>
                  )}
                </div>
                <p className="text-xs text-brand-fg/50 italic leading-relaxed min-h-[40px]">
                  {s.description}
                </p>

                <div className="space-y-4">
                  {s.indicators.map((ind) => (
                    <div key={ind.label}>
                      <div className="flex justify-between text-[9px] font-mono uppercase tracking-[0.1em] mb-1">
                        <span className="opacity-60">{ind.label}</span>
                        <span className="text-brand-rose italic">{ind.status}</span>
                      </div>
                      <div className="w-full bg-brand-muted-white h-0.5 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: `${ind.value}%` }}
                          transition={{ duration: 1.5, delay: 0.2 }}
                          className={`h-full ${s.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button 
            disabled={!slotA.img || !slotB.img || analyzing}
            onClick={handleCompare}
            className="group flex items-center gap-4 bg-brand-burgundy text-brand-fg px-12 py-6 font-mono tracking-[0.3em] uppercase text-xs hover:bg-brand-rose hover:text-brand-bg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {analyzing ? (
              <>
                <RotateCw className="animate-spin w-4 h-4" />
                <span>Comparing Archetypes...</span>
              </>
            ) : (
              <>
                <Scale className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                <span>Analyze with ChatGPT</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 border border-brand-rose/20 bg-brand-burgundy/10 p-5 space-y-3">
          <p className="text-xs text-brand-rose font-mono uppercase tracking-widest">ChatGPT analysis connection · no API key</p>
          <p className="text-xs text-brand-fg/70">{handoff || 'Inside a compatible ChatGPT app, your images are sent to ChatGPT. In an ordinary browser, a research brief is copied; upload the images in ChatGPT separately.'}</p>
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="inline-block mr-3 text-xs text-brand-rose underline">Open ChatGPT</a>
          <button onClick={()=>setShowImport(v=>!v)} className="text-xs border border-brand-rose/50 px-3 py-2 text-brand-rose">{showImport?'Close JSON import':'Import ChatGPT JSON report'}</button>
          {showImport && <div className="space-y-2"><textarea value={pasteJson} onChange={e=>setPasteJson(e.target.value)} placeholder="Paste JSON with visualAnalysis, culturalBias, dataJusticeVerdict" rows={5} className="w-full bg-black/40 border border-brand-muted-white p-3 text-xs"/><button onClick={importComparison} className="bg-brand-burgundy px-4 py-2 text-xs">Load into comparison panels</button></div>}
        </div>
        <AnimatePresence>
          {comparisonResult && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 bg-white/5 border border-brand-rose/20 p-12 relative"
            >
              <div className="absolute -top-4 right-12 bg-brand-burgundy px-4 py-1 text-[10px] font-mono uppercase tracking-widest">Comparison Report: 04-X</div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div>
                  <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-[0.3em] mb-6 border-b border-brand-muted-white pb-2 flex items-center gap-2">
                    <Eye size={12} /> Visual Logic Audit
                  </h4>
                  <p className="text-sm font-serif italic text-brand-fg/80 leading-loose">{comparisonResult.visualAnalysis}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-[0.3em] mb-6 border-b border-brand-muted-white pb-2 flex items-center gap-2">
                    <AlertTriangle size={12} /> Cultural Bias Assessment
                  </h4>
                  <p className="text-sm font-serif italic text-brand-fg/80 leading-loose">{comparisonResult.culturalBias}</p>
                </div>
              </div>

              <div className="mt-12 p-8 bg-brand-burgundy/10 border border-brand-rose/30">
                <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-[0.3em] mb-4">Ethical Verdict</h4>
                <p className="text-lg font-serif italic text-brand-fg">“{comparisonResult.dataJusticeVerdict}”</p>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 p-4 bg-brand-burgundy/20 border border-brand-burgundy text-brand-fg text-xs text-center font-mono"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

const InvisibleDataset = () => {
  const steps = [
    { label: "World", icon: <Globe size={20} /> },
    { label: "Documentation", icon: <Feather size={20} /> },
    { label: "Dataset", icon: <Database size={20} /> },
    { label: "Model", icon: <Layers size={20} /> },
    { label: "Output", icon: <Eye size={20} /> },
    { label: "Imagination", icon: <Users size={20} /> }
  ];

  return (
    <section id="dataset" className="py-24 bg-brand-burgundy-dark/20 relative overflow-hidden border-y border-brand-muted-white">
      <div className="max-w-7xl mx-auto px-6 relative z-10 text-brand-fg">
        <SectionHeading title="The Invisible Dataset" subtitle="STATION 02 // Process Mapping" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-12 relative">
          <div className="hidden md:block absolute top-[60px] left-0 right-0 h-px bg-brand-rose/10" />
          
          {steps.map((step, idx) => (
            <div key={step.label} className="relative flex flex-col items-center group flex-1">
              <motion.div 
                whileHover={{ scale: 1.1, backgroundColor: '#8b1e1e' }}
                className="w-16 h-16 rounded-sm border border-brand-rose/20 bg-brand-charcoal/80 flex items-center justify-center z-10 transition-colors mb-4 backdrop-blur-sm"
              >
                {step.icon}
              </motion.div>
              <div className="text-center">
                <span className="text-[9px] font-mono text-brand-rose opacity-60 block mb-1">NODE:0{idx + 1}</span>
                <h4 className="text-xs font-mono uppercase tracking-[0.2em]">{step.label}</h4>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-brand-rose mb-6 border-b border-brand-muted-white pb-2 font-bold">Research Lexicon</h4>
            <div className="space-y-6">
              {[
                { term: "Latent Space", def: "A multi-dimensional mathematical space where the AI maps visual concepts. Biased distances here result in cultural flattening." },
                { term: "Training Data", def: "The massive corpus of images and text used to teach the model. Imbalances here are the primary source of 'algorithmic erasure'." },
                { term: "Weights & Biases", def: "The learned parameters that determine which visual features (textures, shapes) are prioritized during generation." },
                { term: "Tokenization", def: "The process of breaking down prompts into discrete units. Poor tokenization can fail to distinguish distinct cultural subtitles." }
              ].map((item) => (
                <div key={item.term} className="group">
                  <h5 className="text-xs font-mono text-brand-fg mb-1 group-hover:text-brand-rose transition-colors">{item.term}</h5>
                  <p className="text-xs text-brand-fg/40 leading-relaxed font-light">{item.def}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="panel-glass p-8 flex flex-col justify-center">
             <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-1 h-auto bg-brand-burgundy" />
                  <div>
                    <h5 className="text-[10px] font-mono uppercase tracking-widest text-brand-rose mb-2 font-bold">Concept: Data Exhaust</h5>
                    <p className="text-xs text-brand-fg/60 leading-relaxed italic font-serif">
                      The unintentional traces left behind by digital interaction. In spatial images, this often manifests as 'tourist-gaze' perspectives dominating the archive.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-1 h-auto bg-brand-rose" />
                  <div>
                    <h5 className="text-[10px] font-mono uppercase tracking-widest text-brand-rose mb-2 font-bold">Concept: Algorithmic Redlining</h5>
                    <p className="text-xs text-brand-fg/60 leading-relaxed italic font-serif">
                      Digital systems reinforcing historical geographical exclusion by under-rendering or mis-rendering specific zip codes or cultural enclaves.
                    </p>
                  </div>
                </div>
             </div>
          </div>
        </div>

        <div className="mt-12 bg-black/40 p-8 border border-brand-muted-white flex flex-col md:flex-row gap-8 justify-between text-center italic font-serif text-sm opacity-80 decoration-brand-burgundy underline underline-offset-8">
           <p>“What is well represented gets reproduced.”</p>
           <p>“What is missing gets misunderstood.”</p>
           <p>“What is distorted gets repeated.”</p>
        </div>
      </div>
    </section>
  );
};

const ResearchHub = () => {
  const [activeTheme, setActiveTheme] = useState<string | null>("Data Justice Frameworks");

  const themes = [
    { 
      name: "Data Justice Frameworks", 
      resource: "Design Justice Network", 
      url: "https://designjustice.org/",
      definition: "An approach to design that is led by marginalized communities and that aims explicitly to challenge, rather than reproduce, structural inequalities.",
      related: ["Indigenous Data Sovereignty", "Spatial Justice Ethics"]
    },
    { 
      name: "Indigenous Data Sovereignty", 
      resource: "GIDA Global", 
      url: "https://www.gida-global.org/",
      definition: "The right of Indigenous peoples to govern the collection, ownership, and application of data about their people, lifeways, and lands.",
      related: ["Data Justice Frameworks", "Inclusive Spatial Design"]
    },
    { 
      name: "Algorithmic Bias Studies", 
      resource: "Algorithmic Justice League", 
      url: "https://www.ajl.org/",
      definition: "Research dedicated to identifying and mitigating racial and gender bias in automated systems and facial recognition technology.",
      related: ["Human-Centered AI", "Visual Culture Theory"]
    },
    { 
      name: "Visual Culture Theory", 
      resource: "Nicholas Mirzoeff / Visual Culture", 
      url: "#",
      definition: "The study of the social construction of the visual, exploring how images dictate power relationships in the modern world.",
      related: ["Algorithmic Bias Studies", "Spatial Justice Ethics"]
    },
    { 
      name: "Spatial Justice Ethics", 
      resource: "Edward Soja / Seeking Spatial Justice", 
      url: "#",
      definition: "Exploring how social justice is fundamentally tied to geographical space and the equitable distribution of resources across landscape.",
      related: ["Data Justice Frameworks", "Inclusive Spatial Design"]
    },
    { 
      name: "Human-Centered AI", 
      resource: "Stanford HAI", 
      url: "https://hai.stanford.edu/",
      definition: "A discipline focused on designing AI systems that improve the human condition and prioritize human agency and well-being.",
      related: ["Algorithmic Bias Studies", "Responsible Innovation"]
    },
    { 
      name: "Responsible Innovation", 
      resource: "CENELEC / Ethics by Design", 
      url: "#",
      definition: "Integrating ethical foresight into the R&D process to ensure technological progress aligns with societal values.",
      related: ["Human-Centered AI", "Data Justice Frameworks"]
    },
    { 
      name: "Inclusive Spatial Design", 
      resource: "The Funambulist", 
      url: "https://thefunambulist.net/",
      definition: "Decolonizing architectural practices and creating spaces that accommodate a plurality of bodies and cultural identities.",
      related: ["Spatial Justice Ethics", "Indigenous Data Sovereignty"]
    }
  ];

  return (
    <section id="research" className="py-24 bg-brand-bg relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <SectionHeading title="Ethics Research Hub" subtitle="STATION 08 // Network Synthesis" />
            <p className="text-sm font-light leading-loose text-brand-fg/60 max-w-lg mb-8">
              A curated collection of research vectors exploring the intersection of digital justice, technical bias, and architectural representation.
            </p>
            
            <div className="space-y-4">
              {themes.map((theme) => (
                <button
                  key={theme.name}
                  onClick={() => setActiveTheme(theme.name)}
                  className={`w-full text-left p-4 border-l-2 transition-all group flex justify-between items-center ${
                    activeTheme === theme.name 
                      ? "border-brand-rose bg-white/5" 
                      : "border-brand-muted-white hover:border-brand-rose/40 hover:bg-white/2"
                  }`}
                >
                  <span className={`text-xs font-mono uppercase tracking-[0.2em] transition-colors ${
                    activeTheme === theme.name ? "text-brand-fg" : "text-brand-fg/40 group-hover:text-brand-fg/70"
                  }`}>
                    {theme.name}
                  </span>
                  <Plus size={12} className={`transition-transform ${activeTheme === theme.name ? "rotate-45 text-brand-rose" : "opacity-20"}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait">
              {activeTheme ? (
                <motion.div
                  key={activeTheme}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="panel-glass p-12 h-full flex flex-col"
                >
                  <div className="mb-12">
                     <span className="text-[10px] font-mono text-brand-rose uppercase tracking-[0.4em] mb-4 block">Selected Theme</span>
                     <h3 className="text-3xl font-serif text-brand-fg leading-tight">{activeTheme}</h3>
                  </div>

                  <div className="space-y-8 flex-1">
                    <div>
                      <h4 className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3">Foundational Concept</h4>
                      <p className="text-sm font-serif italic text-brand-fg/80 leading-relaxed bg-brand-burgundy/5 p-6 border-l border-brand-rose/20">
                        "{themes.find(t => t.name === activeTheme)?.definition}"
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3">Primary Resource</h4>
                      {themes.find(t => t.name === activeTheme)?.url === "#" ? (
                        <div className="flex items-center gap-4 p-4 border border-dashed border-brand-muted-white opacity-40">
                          <div className="bg-brand-muted-white p-3 text-white">
                            <BookOpen size={20} />
                          </div>
                          <div>
                            <p className="text-xs font-mono uppercase tracking-widest text-brand-fg">
                              {themes.find(t => t.name === activeTheme)?.resource}
                            </p>
                            <p className="text-[10px]">Pending Digital Publication</p>
                          </div>
                        </div>
                      ) : (
                        <a 
                          href={themes.find(t => t.name === activeTheme)?.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-4 p-4 border border-brand-muted-white hover:border-brand-rose transition-all group"
                        >
                          <div className="bg-brand-burgundy p-3 text-white">
                            <BookOpen size={20} />
                          </div>
                          <div>
                            <p className="text-xs font-mono uppercase tracking-widest text-brand-fg group-hover:text-brand-rose">
                              {themes.find(t => t.name === activeTheme)?.resource}
                            </p>
                            <p className="text-[10px] text-white/40">External Source // Peer Reviewed</p>
                          </div>
                        </a>
                      )}
                    </div>

                    <div>
                      <h4 className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3">Related Terms</h4>
                      <div className="flex flex-wrap gap-2">
                        {themes.find(t => t.name === activeTheme)?.related?.map((term) => (
                          <button
                            key={term}
                            onClick={() => setActiveTheme(term)}
                            className="text-[10px] font-mono uppercase tracking-wider px-3 py-1 border border-brand-rose/20 hover:border-brand-rose text-brand-rose/80 hover:text-brand-rose transition-all"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 pt-8 border-t border-brand-muted-white">
                    <div className="flex gap-4 items-center opacity-30">
                       <div className="w-2 h-2 rounded-full bg-brand-rose animate-pulse" />
                       <span className="text-[9px] font-mono uppercase tracking-[0.2em]">Contextual data loaded from Latent Archive</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center border border-dashed border-brand-muted-white opacity-20">
                   <Filter size={48} />
                   <p className="text-[10px] font-mono uppercase mt-4 tracking-widest">Select a theme to expand</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

const LatentArcheology = ({ onAnalysisComplete }: { onAnalysisComplete: (result: any) => void }) => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("Midjourney");
  const [date, setDate] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [loadMsg, setLoadMsg] = useState("Initializing Forensic Engine...");
  const msgPool = [
    "Preparing research brief...",
    "Uploading selected image to ChatGPT...",
    "Requesting a situated visual reading...",
    "Submitting critical questions...",
    "Preparing revised-prompt request...",
    "Transferring analysis into conversation..."
  ];

  useEffect(() => {
    let interval: any;
    if (analyzing) {
      let i = 0;
      interval = setInterval(() => {
        setLoadMsg(msgPool[i % msgPool.length]);
        i++;
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [analyzing]);

  const [result, setResult] = useState<any>(()=>hostReport('forensic')?.report ?? null);
  const [handoff, setHandoff] = useState('');
  const [pasteJson, setPasteJson] = useState('');
  const [showImport, setShowImport] = useState(false);
  useEffect(() => {
    const host=hostReport('forensic');
    if(host?.report) onAnalysisComplete(host.report);
    if(host?.imageFileIds?.[0]) hostImage(host.imageFileIds[0]).then(u=>{if(u)setPreview(u)});
  }, []);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if(!image) return;
    setAnalyzing(true); setError(null); setHandoff('');
    try {
      const message=await requestAnalysis('forensic',[image],{topic,platform,generationDate:date});
      setHandoff(message);
    } catch(e:any) {setError(e.message||'Unable to send the image to ChatGPT.');}
    finally {setAnalyzing(false)}
  };
  const importForensic=()=>{
    try {const report=parsePastedReport(pasteJson,'forensic');setResult(report);onAnalysisComplete(report);setShowImport(false);setError(null);setHandoff('Report loaded into your original forensic and reframing stations.');}
    catch(e:any){setError(e.message)}
  };

  return (
    <section id="archeology" className="py-24 bg-brand-bg relative overflow-hidden">
      <InteractiveGridBackground />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <SectionHeading title="Latent Archaeology" subtitle="STATION 05 // Forensic Audit" />
        
        {error && <ErrorAlert message={error} onRetry={analyzeImage} />}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
          {/* Upload Area */}
          <div className="panel-glass p-8 border-brand-rose/20 rounded-sm">
            <div 
              className={`aspect-square border-2 border-dashed border-brand-muted-white rounded-sm flex flex-col items-center justify-center p-8 transition-all relative overflow-hidden ${preview ? 'border-brand-rose/40' : 'hover:border-brand-rose/40 cursor-pointer'}`}
              onClick={() => !preview && document.getElementById('fileInput')?.click()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                  <button 
                    onClick={() => { setImage(null); setPreview(null); setResult(null); }}
                    className="absolute top-4 right-4 bg-brand-burgundy p-2 rounded-sm text-white hover:bg-brand-rose transition-colors z-10"
                  >
                    <RotateCw size={16} />
                  </button>
                </>
              ) : (
                <div className="text-center group">
                  <div className="w-16 h-16 bg-brand-muted-white flex items-center justify-center mx-auto mb-4 group-hover:bg-brand-burgundy transition-colors">
                    <Upload className="text-brand-fg/40 group-hover:text-white" />
                  </div>
                  <p className="text-xs font-mono uppercase tracking-widest text-brand-fg/60">Upload AI Image</p>
                  <p className="text-[10px] text-brand-fg/30 mt-2">PNG, JPG up to 10MB</p>
                </div>
              )}
              <input type="file" id="fileInput" className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>

            <div className="mt-8 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-brand-rose">Topic / Intent Description</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., A contemporary Diné living room with traditional weaving..."
                  className="w-full bg-black/40 border border-brand-muted-white p-3 text-xs text-brand-fg focus:border-brand-rose outline-none font-sans h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-brand-rose">Platform</label>
                  <select 
                    value={platform} 
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full bg-black/40 border border-brand-muted-white p-3 text-xs text-brand-fg focus:border-brand-rose outline-none appearance-none font-mono"
                  >
                    <option value="Midjourney">Midjourney</option>
                    <option value="DALL-E 3">DALL-E 3</option>
                    <option value="Stable Diffusion">Stable Diffusion</option>
                    <option value="Adobe Firefly">Adobe Firefly</option>
                    <option value="Ideogram">Ideogram</option>
                    <option value="Other">Other / Unknown</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-brand-rose">Gen. Date</label>
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-black/40 border border-brand-muted-white p-3 text-xs text-brand-fg focus:border-brand-rose outline-none font-mono" 
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={analyzeImage}
              disabled={!image || analyzing}
              className="w-full mt-8 bg-brand-burgundy hover:bg-brand-rose text-brand-fg py-4 font-mono text-xs uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-not-allowed group flex items-center justify-center gap-3"
            >
              {analyzing ? (
                <>
                  <RotateCw className="animate-spin w-4 h-4" />
                  <span>{loadMsg}</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze with ChatGPT</span>
                </>
              )}
            </button>
            <div className="mt-5 space-y-3 border-t border-brand-rose/20 pt-4">
              <p className="text-xs text-brand-fg/60">{handoff || 'No model API key required. ChatGPT developer-app access enables an integrated workflow; elsewhere, paste the brief and upload this image in ChatGPT.'}</p>
              <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="inline-block mr-3 text-xs text-brand-rose underline">Open ChatGPT</a>
              <button onClick={()=>setShowImport(v=>!v)} className="text-xs text-brand-rose border border-brand-rose/40 px-3 py-2">{showImport?'Close JSON import':'Import ChatGPT analysis as JSON'}</button>
              {showImport && <div className="space-y-2"><textarea value={pasteJson} onChange={e=>setPasteJson(e.target.value)} placeholder="Paste ChatGPT JSON: biasRisks, generationLogic, dataReferences, criticalVerdict, recommendations, improvedPrompt, contextualTimeline" rows={6} className="w-full bg-black/40 border border-brand-muted-white p-3 text-xs"/><button onClick={importForensic} className="bg-brand-burgundy px-4 py-2 text-xs">Display report + revised prompt</button></div>}
            </div>
          </div>

          {/* Results Area */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {analyzing ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 bg-white/5 border border-brand-muted-white"
                >
                  <div className="w-24 h-24 mb-6 relative">
                    <motion.div 
                      className="absolute inset-0 border border-brand-rose/20 rounded-full"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Layers className="text-brand-rose animate-pulse" />
                    </div>
                  </div>
                  <h4 className="text-serif text-lg mb-2">Deciphering Patterns</h4>
                  <p className="text-xs font-mono opacity-40 uppercase tracking-widest">Cross-referencing dataset cultural markers</p>
                </motion.div>
              ) : result ? (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="panel-glass p-6 border-l-2 border-brand-burgundy">
                    <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-widest mb-3 flex items-center gap-2">
                       <AlertTriangle size={12} /> Bias Risks Detected
                    </h4>
                    <ul className="space-y-2">
                      {result.biasRisks.map((risk: string, i: number) => (
                        <li key={i} className="text-sm font-serif italic text-brand-fg/80 border-b border-brand-muted-white pb-2 flex gap-3">
                          <span className="text-brand-rose">0{i+1}</span> {risk}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="panel-glass p-4">
                      <h4 className="text-[10px] font-mono uppercase opacity-40 tracking-widest mb-2">Representational Logic (Interpretation)</h4>
                      <p className="text-xs leading-relaxed text-brand-fg/70">{result.generationLogic}</p>
                    </div>
                    <div className="panel-glass p-4 border-brand-rose/10">
                      <h4 className="text-[10px] font-mono uppercase opacity-40 tracking-widest mb-2">Possible Data Gaps (Not Verified)</h4>
                      <p className="text-xs leading-relaxed text-brand-fg/70">{result.dataReferences}</p>
                    </div>
                  </div>

                  <div className="p-8 border border-brand-rose bg-brand-burgundy/10 backdrop-blur-sm">
                    <h4 className="text-[10px] font-mono uppercase text-brand-rose tracking-widest mb-4">Critical Verdict</h4>
                    <p className="text-serif text-lg italic leading-relaxed">
                      “{result.criticalVerdict}”
                    </p>
                  </div>
                </motion.div>
              ) : error ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-brand-burgundy/5 border border-brand-burgundy/20">
                  <AlertTriangle className="text-brand-burgundy mb-4" />
                  <p className="text-sm font-serif">{error}</p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white/5 border border-brand-muted-white border-dashed">
                  <Eye className="text-brand-fg/20 mb-4" size={48} />
                  <p className="text-xs font-mono opacity-40 uppercase tracking-widest max-w-[200px]">
                    Waiting for input to initiate forensic scan
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

const ResponsibleReframing = ({ result }: { result: any }) => {
  if (!result || !result.recommendations) return null;

  return (
    <section id="reframing" className="py-24 bg-brand-burgundy-dark/10 border-t border-brand-muted-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <InteractiveGridBackground />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <SectionHeading title="Responsible Reframing" subtitle="STATION 06 // Remediation" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
          {/* Recommendations */}
          <div className="space-y-6">
            <h3 className="text-xs font-mono uppercase tracking-[0.3em] font-bold text-brand-rose mb-6 flex items-center gap-2">
              <Lightbulb size={16} /> Representation Strategy
            </h3>
            <div className="space-y-4">
              {result.recommendations.map((rec: string, i: number) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-6 bg-white/5 border border-brand-muted-white hover:border-brand-rose/40 transition-all group"
                >
                  <div className="flex gap-4">
                    <span className="text-brand-rose font-mono text-lg">0{i+1}</span>
                    <p className="text-sm font-serif italic text-brand-fg leading-relaxed">
                      {rec}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Prompt Refinement */}
          <div className="space-y-6">
            <h3 className="text-xs font-mono uppercase tracking-[0.3em] font-bold text-brand-rose mb-6 flex items-center gap-2">
              <PenTool size={16} /> Prompt for Authenticity
            </h3>
            <div className="panel-glass p-8 border-brand-burgundy/40 relative bg-black/20">
              <div className="absolute top-4 right-6 text-[10px] font-mono text-brand-rose opacity-40">Refinement v1.0</div>
              <p className="text-[10px] font-mono uppercase tracking-widest opacity-40 mb-4">Proposed Latent Instruction:</p>
              <div onClick={()=>navigator.clipboard?.writeText(result.improvedPrompt)} title="Copy revised prompt" className="bg-brand-burgundy/5 p-6 border border-brand-rose/20 mb-6 group cursor-pointer hover:border-brand-rose transition-colors">
                <p className="text-sm font-serif italic text-brand-fg/90 leading-relaxed group-hover:text-brand-fg">
                  “{result.improvedPrompt}”
                </p>
                <div className="mt-4 flex justify-end">
                   <span className="text-[9px] font-mono uppercase text-brand-rose opacity-0 group-hover:opacity-100 transition-opacity">Click to copy prompt</span>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="bg-brand-burgundy/20 p-2 text-brand-rose rounded-sm mt-1">
                   <Sparkles size={16} />
                </div>
                <div>
                  <h4 className="text-[10px] font-mono uppercase tracking-widest text-brand-rose mb-1">Impact Analysis</h4>
                  <p className="text-[11px] font-sans text-brand-fg/60 leading-relaxed">
                    This prompt leverages "hyper-specific material precision" to bypass high-level stereotypical tokens in the model's latent architecture.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border border-brand-muted-white bg-white/5">
              <h4 className="text-[10px] font-mono uppercase opacity-40 mb-2">Ethics Note: Precision over Genericity</h4>
              <p className="text-xs text-brand-fg/50 leading-relaxed italic font-serif">
                Responsible AI use in architecture requires moving beyond aesthetic adjectives toward technical and cultural descriptors that exist in higher-fidelity regions of the training data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ContextualTimeline = ({ result }: { result: any }) => {
  if (!result || !result.contextualTimeline) return null;
  
  return (
    <section id="timeline" className="py-24 bg-brand-bg relative border-t border-brand-muted-white">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading title="Dynamic Contextual Timeline" subtitle="STATION 07 // Situated History" />
        
        <div className="mt-16 relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-brand-muted-white hidden md:block" />
          <div className="space-y-12">
            {result.contextualTimeline.map((evt: any, i: number) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative flex flex-col md:flex-row items-center gap-8 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
              >
                <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-brand-rose border-4 border-brand-bg rounded-full hidden md:block z-10" />
                <div className="flex-1 w-full md:w-1/2">
                  <div className={`panel-glass p-8 hover:border-brand-rose/40 transition-all ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <span className="text-2xl font-mono text-brand-rose mb-2 block">{evt.year}</span>
                    <h4 className="text-xl font-serif text-brand-fg mb-4">{evt.title}</h4>
                    <p className="text-xs text-brand-fg/50 italic leading-relaxed">
                      {evt.description}
                    </p>
                  </div>
                </div>
                <div className="flex-1 hidden md:block" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const About = () => {
  const team = [
    { 
      name: "Rana Abudayyeh", 
      role: "Principal Investigator // Associate Professor, College of Architecture + Design, University of Tennessee, Knoxville" 
    }
  ];

  return (
    <section id="about" className="py-32 bg-brand-charcoal text-brand-fg relative overflow-hidden border-t border-brand-rose/10">
      <InteractiveGridBackground />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <SectionHeading title="System Disclosure" subtitle="PROJECT // Origin & Intent" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mt-16">
          <div className="lg:col-span-12">
            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               className="bg-brand-burgundy/10 p-12 border-l-4 border-brand-rose"
            >
              <h3 className="text-[10px] font-mono text-brand-rose uppercase tracking-[0.4em] mb-4 font-bold italic">The Mission Statement</h3>
              <p className="text-[28px] font-serif leading-tight italic">
                “From Pixel to Places aims to decode the hidden structural logic of generative artificial intelligence, exposing where it reproduces historical inequities and developing new technical literacies for a more representative digital world.”
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-8 space-y-12">
            <div>
              <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-brand-rose mb-6 flex items-center gap-3">
                <CheckCircle2 size={16} /> Research Methodology
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h5 className="text-lg font-serif">Forensic Latent Extraction</h5>
                  <p className="text-sm font-light leading-relaxed text-brand-fg/60">
                    We utilize forensic auditing techniques to probe the 'latent space' of diffusion models, identifying the weighted distances between concepts and how these distances translate into visual bias.
                  </p>
                </div>
                <div className="space-y-4">
                  <h5 className="text-lg font-serif">Comparative Data Benchmarking</h5>
                  <p className="text-sm font-light leading-relaxed text-brand-fg/60">
                    By contrasting synthetic generations against verified historical archives and primary on-site documentation, we quantify the 'fidelity gap' in architectural representation.
                  </p>
                </div>
                <div className="space-y-4">
                  <h5 className="text-lg font-serif">Critical Prompt Remediation</h5>
                  <p className="text-sm font-light leading-relaxed text-brand-fg/60">
                    Beyond identification, our methodology focuses on building counter-libraries and refined prompt syntax that circumvent stereotypical training biases.
                  </p>
                </div>
                <div className="space-y-4">
                  <h5 className="text-lg font-serif">Multi-Scalar Analysis</h5>
                  <p className="text-sm font-light leading-relaxed text-brand-fg/60">
                    Our analysis ranges from the individual pixel (material texture) to the city-scale (urban patterns), ensuring that bias is addressed at every level of the built environment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-brand-rose mb-6 flex items-center gap-3">
              <Users size={16} /> The Team
            </h4>
            <div className="space-y-6">
              {team.map((member, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="panel-glass p-6 group hover:bg-brand-burgundy/10 transition-all border-brand-rose/20"
                >
                  <h5 className="text-lg font-serif mb-1 group-hover:text-brand-rose transition-colors">{member.name}</h5>
                  <p className="text-[10px] font-mono uppercase tracking-widest opacity-40">{member.role}</p>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-12 p-8 border border-dashed border-brand-muted-white opacity-40">
               <p className="text-[10px] font-mono leading-relaxed italic">
                 Supported by Interior Design Educators Special Projects Grant and Dean's Excellence Award, College of Architecture + Design, University of Tennessee, Knoxville.
               </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 bg-black border-t border-brand-muted-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex gap-4 items-center">
            <div className="w-8 h-8 bg-brand-burgundy flex items-center justify-center">
              <Layers className="text-brand-fg w-4 h-4" />
            </div>
            <span className="font-serif text-lg text-brand-fg">Pixel to Places</span>
          </div>

          <div className="flex gap-8 text-[10px] font-mono uppercase tracking-[0.2em] text-brand-fg/40">
            <a href="#research" className="hover:text-brand-rose transition-colors">Research hub</a>
            <a href="#about" className="hover:text-brand-rose transition-colors">Digital Ethics</a>
            <a href="#about" className="hover:text-brand-rose transition-colors">About the Project</a>
          </div>

          <div className="text-[10px] font-mono text-brand-rose italic opacity-80">
            Better data. Better representation. Better futures.
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <p className="text-[9px] font-mono uppercase tracking-widest opacity-20">© 2024 Pixel to Places // Spatial Bias Forensics Lab</p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [archeologyResult, setArcheologyResult] = useState<any>(null);

  return (
    <div className="min-h-screen bg-brand-bg selection:bg-brand-burgundy flex flex-col">
      <Nav />
      <main className="flex-1">
        <Hero />
        <InvisibleDataset />
        <BiasNavigator />
        <ComparativeTool />
        <LatentArcheology onAnalysisComplete={(res) => setArcheologyResult(res)} />
        <AnimatePresence>
          {archeologyResult && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <ResponsibleReframing result={archeologyResult} />
              <ContextualTimeline result={archeologyResult} />
            </motion.div>
          )}
        </AnimatePresence>
        <ResearchHub />
        <About />
      </main>
      <Footer />
    </div>
  );
}
