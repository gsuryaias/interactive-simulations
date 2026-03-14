import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Brain, LayoutGrid, Waves, MemoryStick, Blocks, Check, X } from "lucide-react";
const Card = ({ className, children }) => <div className={className}>{children}</div>;
const CardHeader = ({ children }) => <div className="p-4 border-b border-white/10">{children}</div>;
const CardTitle = ({ className, children }) => <h3 className={className}>{children}</h3>;
const CardContent = ({ className, children }) => <div className={`p-4 ${className||""}`}>{children}</div>;
const Button = ({ className, children, onClick }) => <button onClick={onClick} className={className}>{children}</button>;

function limited(value) {
  return value ? "Limited" : false;
}

function adaptable(value) {
  return value ? "Adaptable" : false;
}

const colorMap = {
  cyan: {
    accent: "text-cyan-400",
    border: "border-cyan-500/40",
    bg: "bg-cyan-500/10",
    glow: "shadow-cyan-500/20",
    fill: "fill-cyan-400",
    stroke: "stroke-cyan-400",
    soft: "bg-cyan-950/40",
    line: "stroke-cyan-500/50",
    button: "border-cyan-400 text-cyan-300 hover:bg-cyan-500/10",
  },
  orange: {
    accent: "text-orange-400",
    border: "border-orange-500/40",
    bg: "bg-orange-500/10",
    glow: "shadow-orange-500/20",
    fill: "fill-orange-400",
    stroke: "stroke-orange-400",
    soft: "bg-orange-950/40",
    line: "stroke-orange-500/50",
    button: "border-orange-400 text-orange-300 hover:bg-orange-500/10",
  },
  emerald: {
    accent: "text-emerald-400",
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/10",
    glow: "shadow-emerald-500/20",
    fill: "fill-emerald-400",
    stroke: "stroke-emerald-400",
    soft: "bg-emerald-950/40",
    line: "stroke-emerald-500/50",
    button: "border-emerald-400 text-emerald-300 hover:bg-emerald-500/10",
  },
  violet: {
    accent: "text-violet-400",
    border: "border-violet-500/40",
    bg: "bg-violet-500/10",
    glow: "shadow-violet-500/20",
    fill: "fill-violet-400",
    stroke: "stroke-violet-400",
    soft: "bg-violet-950/40",
    line: "stroke-violet-500/50",
    button: "border-violet-400 text-violet-300 hover:bg-violet-500/10",
  },
  amber: {
    accent: "text-amber-400",
    border: "border-amber-500/40",
    bg: "bg-amber-500/10",
    glow: "shadow-amber-500/20",
    fill: "fill-amber-400",
    stroke: "stroke-amber-400",
    soft: "bg-amber-950/40",
    line: "stroke-amber-500/50",
    button: "border-amber-400 text-amber-300 hover:bg-amber-500/10",
  },
};

const architectures = {
  MLP: {
    label: "MLP",
    icon: Brain,
    color: "cyan",
    tagline: "Fully connected feed-forward network",
    useCase: "Tabular data, basic classification and regression",
    how: [
      "Every neuron connects to all neurons in the next layer.",
      "Information flows left to right from input to hidden layers to output.",
      "It treats inputs as a flat list of features rather than space or time.",
      "It learns patterns through backpropagation across dense layers.",
    ],
    strengths: ["Simple", "Fast on small problems", "Strong baseline"],
    limits: ["No spatial awareness", "No memory", "Parameter-heavy"],
    compare: { parallel: true, sequence: false, spatial: false, longMemory: false },
    summary: "Best when your input is a flat vector of features. This is the classic starter architecture.",
  },
  CNN: {
    label: "CNN",
    icon: LayoutGrid,
    color: "orange",
    tagline: "Convolution-based pattern detector",
    useCase: "Images, vision, and spatial feature extraction",
    how: [
      "Small filters slide across the input and detect local patterns.",
      "Early layers detect edges and textures while deeper layers detect shapes and objects.",
      "Weights are shared across positions, making CNNs efficient for image-like data.",
      "Pooling and downsampling compress spatial detail while preserving strong signals.",
    ],
    strengths: ["Spatial awareness", "Parameter sharing", "Excellent for vision"],
    limits: ["Weak on long sequences", "Less natural for text than Transformers"],
    compare: { parallel: true, sequence: limited(true), spatial: true, longMemory: false },
    summary: "Best when nearby pixels or local neighborhoods matter. CNNs specialize in spatial structure.",
  },
  RNN: {
    label: "RNN",
    icon: Waves,
    color: "emerald",
    tagline: "Sequence model with recurrent state",
    useCase: "Time series and token-by-token sequence modeling",
    how: [
      "It processes one step at a time instead of all positions at once.",
      "A hidden state carries forward a small memory of previous inputs.",
      "It is useful when order matters, such as words in a sentence or points in time.",
      "It struggles when important information is far back in the sequence.",
    ],
    strengths: ["Handles order", "Compact sequential memory", "Intuitive sequence model"],
    limits: ["Hard to parallelize", "Vanishing gradients", "Weak long-range memory"],
    compare: { parallel: false, sequence: true, spatial: false, longMemory: false },
    summary: "Think of it as reading a sentence one word at a time while trying to remember what came before.",
  },
  LSTM: {
    label: "LSTM",
    icon: MemoryStick,
    color: "violet",
    tagline: "RNN with gated long-term memory",
    useCase: "Longer sequences, forecasting, and pre-Transformer language tasks",
    how: [
      "It adds a cell state that behaves like a conveyor belt for memory.",
      "Forget, input, and output gates control what is erased, stored, and exposed.",
      "This helps it preserve useful information over longer spans than a vanilla RNN.",
      "It still runs sequentially, so training is slower than fully parallel models.",
    ],
    strengths: ["Longer memory", "Better sequence retention", "More stable than vanilla RNN"],
    limits: ["Sequential bottleneck", "More complex", "Often outperformed by Transformers"],
    compare: { parallel: false, sequence: true, spatial: false, longMemory: true },
    summary: "An upgraded RNN that decides what to remember and what to forget through gates.",
  },
  Transformer: {
    label: "Transformer",
    icon: Blocks,
    color: "amber",
    tagline: "Attention-based global context model",
    useCase: "Language models, multimodal systems, and long-context reasoning",
    how: [
      "It looks at all tokens together during training instead of strictly one by one.",
      "Self-attention lets each token weigh how relevant every other token is.",
      "Positional information is added so the model still knows order.",
      "Parallel training and strong long-range context made Transformers dominant in modern AI.",
    ],
    strengths: ["Global context", "Highly parallel", "State of the art for language"],
    limits: ["Compute-heavy", "Attention cost grows with sequence length"],
    compare: { parallel: true, sequence: true, spatial: adaptable(true), longMemory: true },
    summary: "Best when relationships can span the whole input. It learns what to pay attention to across the entire context.",
  },
};

function Dot({ x, y, className = "" }) {
  return <circle cx={x} cy={y} r="8" className={className} />;
}

function Arrow({ x1, y1, x2, y2, color = "white" }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeOpacity="0.65" strokeWidth="1.8" />
      <polygon points={`${x2},${y2} ${x2 - 7},${y2 - 4} ${x2 - 7},${y2 + 4}`} fill={color} fillOpacity="0.7" />
    </g>
  );
}

function Labels({ items }) {
  return items.map(([label, x]) => (
    <text key={label} x={x} y="305" textAnchor="middle" className="fill-slate-400 text-[12px]">
      {label}
    </text>
  ));
}

function Stat({ label, value }) {
  const isTrue = value === true;
  const isFalse = value === false;

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
      <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className="flex items-center justify-center gap-2 text-sm text-slate-200">
        {isTrue ? <Check className="h-4 w-4" /> : null}
        {isFalse ? <X className="h-4 w-4" /> : null}
        <span>{isTrue ? "Yes" : isFalse ? "No" : value}</span>
      </div>
    </div>
  );
}

function ArchitectureDiagram({ selected }) {
  const architecture = architectures[selected] || architectures.MLP;
  const palette = colorMap[architecture.color] || colorMap.cyan;

  if (selected === "MLP") {
    const left = [90, 170, 250];
    const mid1 = [80, 145, 210, 275];
    const mid2 = [80, 145, 210, 275];
    const right = [125, 225];

    return (
      <svg viewBox="0 0 420 320" className="h-full w-full">
        {left.flatMap((y1) =>
          mid1.map((y2, i) => (
            <line key={`a-${y1}-${y2}-${i}`} x1="70" y1={y1} x2="170" y2={y2} className={palette.line} strokeWidth="1.6" />
          ))
        )}
        {mid1.flatMap((y1) =>
          mid2.map((y2, i) => (
            <line key={`b-${y1}-${y2}-${i}`} x1="170" y1={y1} x2="270" y2={y2} className={palette.line} strokeWidth="1.3" opacity="0.75" />
          ))
        )}
        {mid2.flatMap((y1) =>
          right.map((y2, i) => (
            <line key={`c-${y1}-${y2}-${i}`} x1="270" y1={y1} x2="370" y2={y2} className={palette.line} strokeWidth="1.2" opacity="0.75" />
          ))
        )}
        {left.map((y) => (
          <Dot key={`mlp-left-${y}`} x="70" y={y} className={`${palette.fill} ${palette.stroke}`} />
        ))}
        {mid1.map((y) => (
          <Dot key={`mlp-mid1-${y}`} x="170" y={y} className={`${palette.fill} ${palette.stroke}`} />
        ))}
        {mid2.map((y) => (
          <Dot key={`mlp-mid2-${y}`} x="270" y={y} className={`${palette.fill} ${palette.stroke}`} />
        ))}
        {right.map((y) => (
          <Dot key={`mlp-right-${y}`} x="370" y={y} className={`${palette.fill} ${palette.stroke}`} />
        ))}
        <Labels items={[["Input", 70], ["Hidden 1", 170], ["Hidden 2", 270], ["Output", 370]]} />
      </svg>
    );
  }

  if (selected === "CNN") {
    return (
      <svg viewBox="0 0 420 320" className="h-full w-full">
        <rect x="35" y="70" width="95" height="95" rx="8" className={`${palette.bg} ${palette.stroke}`} strokeWidth="1.5" />
        {Array.from({ length: 4 }).map((_, r) =>
          Array.from({ length: 4 }).map((__, c) => (
            <rect
              key={`cnn-grid-${r}-${c}`}
              x={46 + c * 20}
              y={81 + r * 20}
              width="15"
              height="15"
              rx="2"
              className={palette.fill}
              opacity={0.55 + (r + c) * 0.04}
            />
          ))
        )}
        <rect x="75" y="100" width="38" height="38" rx="4" className="fill-transparent stroke-white/80" strokeWidth="2" strokeDasharray="4 4" />
        <Arrow x1={130} y1={118} x2={190} y2={118} color="white" />
        <rect x="200" y="90" width="70" height="70" rx="6" className={`${palette.bg} ${palette.stroke}`} strokeWidth="1.5" />
        {Array.from({ length: 3 }).map((_, i) => (
          <rect
            key={`cnn-feature-${i}`}
            x={212 + i * 14}
            y={103 + i * 8}
            width="30"
            height="30"
            rx="3"
            className={palette.fill}
            opacity={0.55 + i * 0.18}
          />
        ))}
        <Arrow x1={270} y1={118} x2={325} y2={118} color="white" />
        <rect x="332" y="97" width="42" height="42" rx="4" className={palette.fill} opacity="0.75" />
        <rect x="386" y="92" width="12" height="52" rx="3" className={palette.fill} opacity="0.9" />
        <text x="52" y="195" className={`text-[12px] ${palette.accent} fill-current`}>Image</text>
        <text x="198" y="195" className={`text-[12px] ${palette.accent} fill-current`}>Feature maps</text>
        <text x="332" y="195" className={`text-[12px] ${palette.accent} fill-current`}>Pooling</text>
        <text x="366" y="195" className={`text-[12px] ${palette.accent} fill-current`}>Classifier</text>
      </svg>
    );
  }

  if (selected === "RNN") {
    const xs = [65, 155, 245, 335];

    return (
      <svg viewBox="0 0 420 320" className="h-full w-full">
        {xs.map((x, i) => (
          <g key={`rnn-${x}`}>
            <rect x={x - 28} y="115" width="56" height="56" rx="12" className={`${palette.bg} ${palette.stroke}`} strokeWidth="1.5" />
            <text x={x} y="148" textAnchor="middle" className={`text-[16px] ${palette.accent} fill-current font-semibold`}>
              h{i + 1}
            </text>
            <line x1={x} y1="171" x2={x} y2="225" className={palette.line} strokeWidth="1.6" />
            <circle cx={x} cy="244" r="16" className={palette.fill} opacity="0.85" />
            <text x={x} y="249" textAnchor="middle" className="fill-slate-950 text-[12px] font-bold">
              x{i + 1}
            </text>
          </g>
        ))}
        {xs.slice(0, -1).map((x, i) => (
          <Arrow key={`rnn-arrow-${x}`} x1={x + 30} y1={143} x2={xs[i + 1] - 30} y2={143} color="white" />
        ))}
        <path d="M 93 108 C 93 70, 127 70, 127 108" className="stroke-white/60 fill-none" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="210" y="282" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>
          One step at a time, state passed forward
        </text>
      </svg>
    );
  }

  if (selected === "LSTM") {
    const xs = [80, 190, 300];

    return (
      <svg viewBox="0 0 420 320" className="h-full w-full">
        <line x1="55" y1="70" x2="340" y2="70" className={palette.line} strokeWidth="4" />
        <text x="347" y="75" className={`text-[12px] ${palette.accent} fill-current`}>cell state</text>
        {xs.map((x, i) => (
          <g key={`lstm-${x}`}>
            <rect x={x - 38} y="105" width="76" height="84" rx="14" className={`${palette.bg} ${palette.stroke}`} strokeWidth="1.5" />
            <text x={x} y="128" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>forget</text>
            <text x={x} y="148" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>input</text>
            <text x={x} y="168" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>output</text>
            <circle cx={x} cy="220" r="16" className={palette.fill} opacity="0.88" />
            <text x={x} y="225" textAnchor="middle" className="fill-slate-950 text-[12px] font-bold">
              x{i + 1}
            </text>
            <line x1={x} y1="189" x2={x} y2="204" className={palette.line} strokeWidth="1.4" />
          </g>
        ))}
        {xs.slice(0, -1).map((x, i) => (
          <Arrow key={`lstm-arrow-${x}`} x1={x + 40} y1={147} x2={xs[i + 1] - 40} y2={147} color="white" />
        ))}
        <text x="210" y="282" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>
          Gates decide what to forget, store, and reveal
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 420 320" className="h-full w-full">
      {Array.from({ length: 5 }).map((_, i) => (
        <rect
          key={`transformer-top-${i}`}
          x={50 + i * 45}
          y={90 + (i % 2) * 10}
          width="34"
          height="34"
          rx="8"
          className={palette.fill}
          opacity={0.75 - i * 0.08}
        />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <rect
          key={`transformer-bottom-${i}`}
          x={50 + i * 45}
          y={190 - (i % 2) * 10}
          width="34"
          height="34"
          rx="8"
          className={palette.fill}
          opacity={0.75 - i * 0.08}
        />
      ))}
      {Array.from({ length: 5 }).map((_, i) =>
        Array.from({ length: 5 }).map((__, j) => (
          <line
            key={`transformer-link-${i}-${j}`}
            x1={67 + i * 45}
            y1={124 + (i % 2) * 10}
            x2={67 + j * 45}
            y2={190 - (j % 2) * 10}
            className={palette.line}
            strokeWidth="1.2"
            opacity={0.5 + ((i + j) % 3) * 0.12}
          />
        ))
      )}
      <rect x="315" y="110" width="56" height="96" rx="12" className={`${palette.bg} ${palette.stroke}`} strokeWidth="1.5" />
      <text x="343" y="138" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>Self</text>
      <text x="343" y="156" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>Attention</text>
      <text x="343" y="187" textAnchor="middle" className={`text-[11px] ${palette.accent} fill-current`}>global</text>
      <Arrow x1={284} y1={157} x2={315} y2={157} color="white" />
      <text x="210" y="282" textAnchor="middle" className={`text-[12px] ${palette.accent} fill-current`}>
        Every token can weigh every other token
      </text>
    </svg>
  );
}

export default function NeuralArchitectureVisualizer() {
  const tabs = useMemo(() => Object.keys(architectures), []);
  const [selected, setSelected] = useState(tabs[0]);
  const current = architectures[selected] || architectures.MLP;
  const palette = colorMap[current.color] || colorMap.cyan;
  const CurrentIcon = current.icon;

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-10 text-white shadow-2xl mb-8"
        >
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-cyan-600 rounded-full blur-3xl opacity-30 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-emerald-600 rounded-full blur-3xl opacity-20 pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-cyan-200 text-xs font-bold uppercase tracking-widest mb-6">
              <Brain size={14} /> Machine Learning Architectures
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-cyan-200">
              Neural Architecture Explorer
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed font-medium">
              An interactive visualizer to understand what each architecture is best at, how information flows, and why Transformers became the modern default.
            </p>
          </div>
        </motion.header>

        {/* Dynamic Navigation */}
        <div className="sticky top-[80px] z-50 flex flex-wrap gap-2 bg-slate-950/80 p-2 rounded-2xl backdrop-blur-xl border border-white/10 shadow-lg overflow-x-auto mb-8">
          {tabs.map((tab) => {
            const arch = architectures[tab];
            const Icon = arch.icon;
            const isActive = selected === tab;
            const tabPalette = colorMap[arch.color];

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelected(tab)}
                className={`flex-1 relative flex items-center justify-center gap-2 px-6 py-4 transition-all rounded-xl text-sm font-bold whitespace-nowrap ${isActive ? `text-white shadow-md` : "text-slate-400 hover:text-slate-100 hover:bg-white/5"}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabBadgeML"
                    className={`absolute inset-0 ${tabPalette.bg} ${tabPalette.border} border rounded-xl`}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${isActive ? tabPalette.accent : ""}`} />
                  {tab}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
          <motion.div key={selected} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className={`rounded-3xl border ${palette.border} ${palette.soft} ${palette.glow} shadow-2xl`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className={`text-2xl ${palette.accent}`}>{current.label}</CardTitle>
                    <p className="mt-2 text-slate-300">{current.tagline}</p>
                  </div>
                  <div className={`rounded-2xl border ${palette.border} ${palette.bg} p-3`}>
                    <CurrentIcon className={`h-6 w-6 ${palette.accent}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`rounded-3xl border ${palette.border} ${palette.bg} p-4 md:p-6`}>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-950/60">
                    <ArchitectureDiagram selected={selected} />
                  </div>
                </div>
                <div className={`mt-4 rounded-2xl border ${palette.border} bg-black/20 p-4 text-sm text-slate-300`}>
                  <span className={`${palette.accent} font-medium`}>Mental model:</span> {current.summary}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div key={`${selected}-details`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <Card className="rounded-3xl border border-white/10 bg-white/5">
              <CardHeader>
                <CardTitle className="text-lg text-slate-100">How it works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-300">
                {current.how.map((item, index) => (
                  <div key={`${selected}-how-${index}`} className="flex gap-3">
                    <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${palette.border} ${palette.bg} text-xs ${palette.accent}`}>
                      {index + 1}
                    </div>
                    <p>{item}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-white/10 bg-white/5">
              <CardHeader>
                <CardTitle className="text-lg text-slate-100">Primary use case</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`${palette.accent} text-sm md:text-base`}>{current.useCase}</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border border-white/10 bg-white/5">
              <CardHeader>
                <CardTitle className="text-lg text-slate-100">Quick compare</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Stat label="Parallelizable" value={current.compare.parallel} />
                <Stat label="Handles sequences" value={current.compare.sequence} />
                <Stat label="Spatial awareness" value={current.compare.spatial} />
                <Stat label="Long memory" value={current.compare.longMemory} />
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="rounded-3xl border border-white/10 bg-white/5">
                <CardHeader>
                  <CardTitle className="text-base text-slate-100">Strengths</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-300">
                  {current.strengths.map((strength) => (
                    <div key={`${selected}-strength-${strength}`} className="flex items-center gap-2">
                      <Check className={`h-4 w-4 ${palette.accent}`} />
                      <span>{strength}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-3xl border border-white/10 bg-white/5">
                <CardHeader>
                  <CardTitle className="text-base text-slate-100">Limitations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-300">
                  {current.limits.map((limit) => (
                    <div key={`${selected}-limit-${limit}`} className="flex items-center gap-2">
                      <X className="h-4 w-4 text-slate-400" />
                      <span>{limit}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-5">
          {tabs.map((key) => {
            const arch = architectures[key];
            const archPalette = colorMap[arch.color];
            const Icon = arch.icon;
            const isActive = selected === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                className={`rounded-3xl border p-4 text-left transition-all ${isActive ? `${archPalette.border} ${archPalette.bg}` : "border-white/10 bg-white/5 hover:bg-white/10"}`}
              >
                <div className="mb-3 flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${archPalette.accent}`} />
                  <div className={`font-medium ${archPalette.accent}`}>{arch.label}</div>
                </div>
                <p className="text-sm text-slate-400">{arch.tagline}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
