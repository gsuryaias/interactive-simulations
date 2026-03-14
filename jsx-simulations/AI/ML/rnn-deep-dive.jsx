import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, Activity, Waves, Clock, Info } from "lucide-react";

// ─── Animated Tanh Curve ─────────────────────────────────────────────────────
function TanhCurve({ active }) {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const x = (i / 59) * 80 - 40;
    const y = Math.tanh(x / 10);
    return [(i / 59) * 100, (1 - (y + 1) / 2) * 60];
  });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg viewBox="0 0 100 60" style={{ width: 90, height: 54 }}>
      <line x1={0} y1={30} x2={100} y2={30} className="stroke-slate-600/50" strokeWidth={1} />
      <line x1={50} y1={0} x2={50} y2={60} className="stroke-slate-600/50" strokeWidth={1} />
      <path d={d} fill="none" className={active ? "stroke-emerald-400" : "stroke-slate-500"} strokeWidth={2}
        style={{ transition: "stroke 0.4s" }} />
    </svg>
  );
}

// ─── RNN Block Internals ──────────────────────────────────────────────────────
function RNNBlockDetail({ animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse(p => (p + 1) % 100), 40);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 100;

  const glow = (start, end, pad = 0.08) => {
    return Math.max(0, Math.min(1, (p - start + pad) / (end - start + pad * 2)));
  };

  const g0 = glow(0, 0.15);    // x_t input
  const g1 = glow(0.1, 0.3);   // h_prev
  const g2 = glow(0.25, 0.45); // concat / Wx + Wh
  const g3 = glow(0.4, 0.6);   // tanh activation
  const g4 = glow(0.55, 0.75); // h_t output
  const g5 = glow(0.7, 0.9);   // y_t output

  const sig = (v, min = 0.15, max = 1) => min + v * (max - min);

  return (
    <svg viewBox="0 0 560 340" className="w-full h-full max-h-[400px]">
      <rect x={10} y={10} width={540} height={320} rx={16}
        className="fill-slate-900 border stroke-slate-700/50" strokeWidth={1.5} />

      {/* x_t */}
      <rect x={22} y={140} width={70} height={34} rx={6}
        className="fill-slate-800" stroke="#38bdf8" strokeOpacity={sig(g0)} strokeWidth={2} />
      <text x={57} y={158} textAnchor="middle" fill="#38bdf8" fillOpacity={sig(g0)}
        fontSize={12} className="font-mono font-bold">x_t</text>
      <text x={57} y={170} textAnchor="middle" fill="#38bdf8" fillOpacity={0.6}
        fontSize={9} className="font-mono">input(t)</text>

      {/* h_prev */}
      <rect x={22} y={210} width={70} height={34} rx={6}
        className="fill-slate-800" stroke="#f59e0b" strokeOpacity={sig(g1)} strokeWidth={2} />
      <text x={57} y={228} textAnchor="middle" fill="#f59e0b" fillOpacity={sig(g1)}
        fontSize={12} className="font-mono font-bold">h_t-1</text>
      <text x={57} y={240} textAnchor="middle" fill="#f59e0b" fillOpacity={0.6}
        fontSize={9} className="font-mono">prev state</text>

      <line x1={92} y1={157} x2={148} y2={157} stroke="#38bdf8" strokeOpacity={sig(g0)} strokeWidth={2.5} />
      <polygon points="144,153 154,157 144,161" fill="#38bdf8" fillOpacity={sig(g0)} />

      <line x1={92} y1={227} x2={148} y2={227} stroke="#f59e0b" strokeOpacity={sig(g1)} strokeWidth={2.5} />
      <polygon points="144,223 154,227 144,231" fill="#f59e0b" fillOpacity={sig(g1)} />

      <rect x={155} y={140} width={55} height={34} rx={6} className="fill-slate-800" stroke="#38bdf8" strokeOpacity={sig(g2, 0.4)} strokeWidth={1.5} />
      <text x={182} y={158} textAnchor="middle" fill="#38bdf8" opacity={sig(g2, 0.4)} fontSize={11} className="font-mono font-bold">W_x</text>

      <rect x={155} y={210} width={55} height={34} rx={6} className="fill-slate-800" stroke="#f59e0b" strokeOpacity={sig(g2, 0.4)} strokeWidth={1.5} />
      <text x={182} y={228} textAnchor="middle" fill="#f59e0b" opacity={sig(g2, 0.4)} fontSize={11} className="font-mono font-bold">W_h</text>

      <line x1={210} y1={157} x2={255} y2={190} stroke="#38bdf8" strokeOpacity={sig(g2)} strokeWidth={2} />
      <line x1={210} y1={227} x2={255} y2={197} stroke="#f59e0b" strokeOpacity={sig(g2)} strokeWidth={2} />

      <circle cx={270} cy={193} r={20} className="fill-slate-800" stroke="#10b981" strokeOpacity={sig(g2)} strokeWidth={2} />
      <text x={270} y={199} textAnchor="middle" fill="#10b981" fillOpacity={sig(g2)} fontSize={18} className="font-bold">+</text>

      <text x={270} y={148} textAnchor="middle" className="fill-slate-400 font-mono" fontSize={10}>b (bias)</text>
      <line x1={270} y1={154} x2={270} y2={170} className="stroke-slate-500" strokeOpacity={sig(g2) * 0.7} strokeWidth={1.5} strokeDasharray="3 3" />
      <polygon points="266,168 270,172 274,168" className="fill-slate-500" fillOpacity={sig(g2) * 0.7} />

      <line x1={290} y1={193} x2={335} y2={193} stroke="#10b981" strokeOpacity={sig(g3)} strokeWidth={2.5} />
      <polygon points="330,189 340,193 330,197" fill="#10b981" fillOpacity={sig(g3)} />

      <rect x={342} y={165} width={90} height={56} rx={8} className="fill-slate-800" stroke="#10b981" strokeOpacity={sig(g3, 0.3)} strokeWidth={2} />
      <text x={387} y={182} textAnchor="middle" fill="#10b981" fillOpacity={sig(g3, 0.3)} fontSize={11} className="font-mono font-bold">tanh</text>
      <g transform="translate(347, 184)">
        <TanhCurve active={g3 > 0.4} />
      </g>

      <line x1={432} y1={193} x2={490} y2={193} stroke="#10b981" strokeOpacity={sig(g4)} strokeWidth={2.5} />
      <polygon points="485,189 495,193 485,197" fill="#10b981" fillOpacity={sig(g4)} />

      <rect x={497} y={175} width={55} height={36} rx={6} className="fill-slate-800" stroke="#10b981" strokeOpacity={sig(g4)} strokeWidth={2} style={{ filter: g4 > 0.6 ? `drop-shadow(0 0 8px #10b981)` : "none" }} />
      <text x={524} y={196} textAnchor="middle" fill="#10b981" fillOpacity={sig(g4)} fontSize={14} className="font-mono font-bold">h_t</text>

      <path d={`M 524 175 Q 524 70 270 70 Q 80 70 57 140`} fill="none" stroke="#f59e0b" strokeOpacity={sig(g5) * 0.8} strokeWidth={2} strokeDasharray="6 4" />
      <polygon points="51,142 57,132 63,142" fill="#f59e0b" fillOpacity={sig(g5) * 0.8} />
      <text x={290} y={60} textAnchor="middle" fill="#f59e0b" fillOpacity={0.8} fontSize={10} className="font-mono font-bold tracking-widest">
        Becomes h_(t-1) at next step
      </text>

      <rect x={22} y={280} width={516} height={42} rx={8} className="fill-slate-950 border border-slate-800" />
      <text x={280} y={300} textAnchor="middle" className="fill-emerald-400 font-mono font-bold" fontSize={12}>
        h_t  =  tanh ( W_x · x_t  +  W_h · h_(t-1)  +  b )
      </text>
      <text x={280} y={315} textAnchor="middle" className="fill-slate-500 font-mono" fontSize={10}>
        Equation for processing one token in sequence
      </text>
    </svg>
  );
}

// ─── Time Series Unrolled View ────────────────────────────────────────────────
function TimeSeriesView({ animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse(p => (p + 1) % 120), 40);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 120;

  const steps = [
    { x: 80,  label: "t = 1", val: "x₁\n102", pred: false },
    { x: 190, label: "t = 2", val: "x₂\n105", pred: false },
    { x: 300, label: "t = 3", val: "x₃\n98",  pred: false },
    { x: 410, label: "t = 4", val: "x₄\n110", pred: false },
    { x: 520, label: "t = 5", val: "ŷ₅\n?",   pred: true },
  ];

  const signal = (i) => Math.max(0, Math.min(1, p * 5 - i + 0.5));

  return (
    <svg viewBox="0 0 620 230" className="w-full h-full max-h-[400px]">
      <rect x={5} y={95} width={50} height={30} rx={6} className="fill-slate-800 border stroke-slate-600" strokeWidth={1} />
      <text x={30} y={114} textAnchor="middle" className="fill-slate-400 font-mono" fontSize={10}>h₀=0</text>
      <line x1={55} y1={110} x2={70} y2={110} stroke="#f59e0b" strokeOpacity={0.6} strokeWidth={2} strokeDasharray="3 2" />

      {steps.map((s, i) => {
        const g = signal(i);
        const isPred = s.pred;
        return (
          <g key={i}>
            <line x1={s.x} y1={170} x2={s.x} y2={138} stroke={isPred ? "#a855f7" : "#38bdf8"} strokeOpacity={g * 0.9} strokeWidth={2} />
            <polygon points={`${s.x - 5},${140} ${s.x},${130} ${s.x + 5},${140}`} fill={isPred ? "#a855f7" : "#38bdf8"} fillOpacity={g * 0.9} />

            <rect x={s.x - 30} y={170} width={60} height={42} rx={6} className="fill-slate-900" stroke={isPred ? "#a855f7" : "#38bdf8"} strokeOpacity={Math.max(0.4, g)} strokeWidth={2} strokeDasharray={isPred ? "4 2" : "none"} />
            <text x={s.x} y={186} textAnchor="middle" fill={isPred ? "#a855f7" : "#38bdf8"} fillOpacity={0.9} fontSize={12} className="font-mono font-bold">{s.val.split("\n")[0]}</text>
            <text x={s.x} y={202} textAnchor="middle" fill={isPred ? "#a855f7" : "#38bdf8"} fillOpacity={0.6} fontSize={11} className="font-mono">{s.val.split("\n")[1]}</text>
            <text x={s.x} y={226} textAnchor="middle" className="fill-slate-500 font-mono font-bold tracking-widest" fontSize={10}>{s.label}</text>

            <rect x={s.x - 32} y={82} width={64} height={48} rx={8} className="fill-slate-800" stroke="#10b981" strokeOpacity={0.3 + g * 0.7} strokeWidth={2} style={{ filter: g > 0.6 ? `drop-shadow(0 0 8px rgba(16, 185, 129, 0.4))` : "none" }} />
            <text x={s.x} y={104} textAnchor="middle" fill="#10b981" fillOpacity={0.4 + g * 0.6} fontSize={12} className="font-mono font-bold">RNN</text>
            <text x={s.x} y={120} textAnchor="middle" className="fill-slate-400 font-mono" fontSize={9}>tanh</text>

            {i < steps.length - 1 && (
              <>
                <line x1={s.x + 32} y1={106} x2={steps[i + 1].x - 32} y2={106} stroke="#f59e0b" strokeOpacity={g * 0.9} strokeWidth={2.5} />
                <polygon points={`${steps[i + 1].x - 36},${102} ${steps[i + 1].x - 26},${106} ${steps[i + 1].x - 36},${110}`} fill="#f59e0b" fillOpacity={g * 0.9} />
                <rect x={(s.x + steps[i + 1].x) / 2 - 12} y={97} width={24} height={16} rx={4} className="fill-slate-900 border stroke-amber-500/20" />
                <text x={(s.x + steps[i + 1].x) / 2} y={108} textAnchor="middle" fill="#f59e0b" fillOpacity={g * 0.9 + 0.1} fontSize={10} className="font-mono font-bold">
                  h{i + 1}
                </text>
              </>
            )}

            {isPred && (
              <>
                <line x1={s.x} y1={82} x2={s.x} y2={52} stroke="#10b981" strokeOpacity={g * 0.9} strokeWidth={2.5} />
                <polygon points={`${s.x - 6},${55} ${s.x},${45} ${s.x + 6},${55}`} fill="#10b981" fillOpacity={g * 0.9} />
                <rect x={s.x - 40} y={18} width={80} height={28} rx={6} className="fill-slate-900" stroke="#10b981" strokeOpacity={g} strokeWidth={2} style={{ filter: g > 0.5 ? `drop-shadow(0 0 10px rgba(16, 185, 129, 0.5))` : "none" }} />
                <text x={s.x} y={36} textAnchor="middle" fill="#10b981" fillOpacity={g} fontSize={11} className="font-mono font-bold">
                  Prediction
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ─── Vanishing Gradient Viz ────────────────────────────────────────────────
function GradientViz() {
  const steps = 8;
  return (
    <svg viewBox="0 0 440 140" className="w-full h-full max-h-[300px]">
      <text x={220} y={20} textAnchor="middle" className="fill-red-400 font-mono font-bold tracking-widest uppercase" fontSize={12}>
        Vanishing Gradient Decay
      </text>
      {Array.from({ length: steps }, (_, i) => {
        const ri = steps - 1 - i;
        const opacity = Math.pow(0.55, ri);
        const w = 36, h = 36;
        const x = 20 + i * 52;
        return (
          <g key={i}>
            <rect x={x} y={40} width={w} height={h} rx={6}
              fill="#ef4444" fillOpacity={opacity * 0.6}
              stroke="#ef4444" strokeOpacity={Math.max(0.1, opacity)} strokeWidth={2} 
              style={{ filter: `drop-shadow(0 0 ${opacity * 10}px rgba(239, 68, 68, ${opacity}))`}}
              />
            <text x={x + w / 2} y={62} textAnchor="middle"
              fill="#faca15" fillOpacity={Math.max(0.3, opacity)} fontSize={10} className="font-mono font-bold">t-{ri}</text>
            {i > 0 && (
              <line x1={x - 16} y1={58} x2={x} y2={58}
                stroke="#ef4444" strokeOpacity={Math.max(0.1, Math.pow(0.55, ri + 1))} strokeWidth={2}
                strokeDasharray="4 2" />
            )}
          </g>
        );
      })}
      <rect x={50} y={90} width={340} height={40} rx={8} className="fill-slate-900 border border-red-500/20" />
      <text x={220} y={106} textAnchor="middle" fill="#94a3b8" fontSize={10} className="font-sans font-medium">
        Backpropagation signal <span fill="#ef4444">fades exponentially</span> over long sequences.
      </text>
      <text x={220} y={120} textAnchor="middle" fill="#818cf8" fontSize={10} className="font-sans font-bold">
        Solution: LSTMs and GRUs use gating to create a constant error carousel!
      </text>
    </svg>
  );
}

// ─── Info Panel ───────────────────────────────────────────────────────────────
const INFO = {
  "Block Internals": {
    heading: "Inside the Vanilla RNN Cell",
    icon: <BrainCircuit size={16} className="text-emerald-400" />,
    cards: [
      {
        title: "Model Inputs",
        color: "text-sky-400",
        bg: "bg-sky-500/10",
        border: "border-sky-500/30",
        items: [
          "x_t — The current input vector (e.g. word embedding, time series point).",
          "h_(t-1) — The hidden state carried from the previous time step encoding past context.",
        ],
      },
      {
        title: "Core Computation",
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/30",
        items: [
          "W_x · x_t — Weight matrix applied directly to current input.",
          "W_h · h_(t-1) — Weight matrix applied to previous hidden state.",
          "tanh(·) — The summation squash function introducing non-linearity inside the network.",
        ],
      },
      {
        title: "Forward Outputs",
        color: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/30",
        items: [
          "h_t — The new hidden state passed identically to the next recurrent block.",
          "Parameter Sharing — ALL sequence steps use the exact same W_x and W_h weights.",
        ],
      },
    ],
  },
  "Time Series": {
    heading: "Unrolled Sequence Forecasting",
    icon: <Clock size={16} className="text-sky-400" />,
    cards: [
      {
        title: "Encoding History",
        color: "text-sky-400",
        bg: "bg-sky-500/10",
        border: "border-sky-500/30",
        items: [
          "Data is fed observation by observation sequentially.",
          "At each step, h_t is updated, conceptually compressing the entire historical sequence.",
        ],
      },
      {
        title: "Making an Inference",
        color: "text-purple-400",
        bg: "bg-purple-500/10",
        border: "border-purple-500/30",
        items: [
          "To predict a future value, the final state h_t is passed through a Linear Layer.",
          "Autoregressive modeling allows feeding predictions back in as inputs for multi-step forecasts.",
        ],
      },
    ],
  },
  "Vanishing Gradient": {
    heading: "The Exploding/Vanishing Paradigm",
    icon: <Waves size={16} className="text-red-400" />,
    cards: [
      {
        title: "The Problem",
        color: "text-red-400",
        bg: "bg-red-500/10",
        border: "border-red-500/30",
        items: [
          "Backpropagation Through Time (BPTT) requires chain-rule multiplication across every sequence step.",
          "Because tanh derivative is always < 1, multiplying it 50+ times results in gradients ≈ 0.",
        ],
      },
      {
        title: "Practical Impact",
        color: "text-orange-400",
        bg: "bg-orange-500/10",
        border: "border-orange-500/30",
        items: [
          "RNNs cannot reliably capture long-range dependencies.",
          "The model essentially 'forgets' context from distant past inputs heavily favoring recent data.",
        ],
      },
    ],
  },
};

export default function RNNDeepDive() {
  const tabs = Object.keys(INFO);
  const [tab, setTab] = useState(tabs[0]);
  const [animate, setAnimate] = useState(true);
  const info = INFO[tab];

  const VizMap = {
    "Block Internals": <RNNBlockDetail animate={animate} />,
    "Time Series": <TimeSeriesView animate={animate} />,
    "Vanishing Gradient": <GradientViz />,
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100 md:p-8 selection:bg-emerald-500/30">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-10 text-white shadow-2xl mb-8"
        >
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-emerald-600 rounded-full blur-3xl opacity-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-sky-600 rounded-full blur-3xl opacity-10 pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-emerald-200 text-xs font-bold uppercase tracking-widest mb-6">
              <Activity size={14} /> Sequence Modeling
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-emerald-200">
              Vanilla RNN Deep Dive
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed font-medium">
              Explore the mathematical internals of Recurrent Neural Networks, view the concept of unrolled time-series flow, and uncover why LSTMs were invented.
            </p>
          </div>
        </motion.header>

        {/* Dynamic Navigation */}
        <div className="sticky top-[80px] z-50 flex flex-wrap gap-2 bg-slate-950/80 p-2 rounded-2xl backdrop-blur-xl border border-white/10 shadow-lg overflow-x-auto mb-8">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 relative flex items-center justify-center gap-2 px-6 py-4 transition-all rounded-xl text-sm font-bold whitespace-nowrap ${tab === t ? 'text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {tab === t && (
                <motion.div
                  layoutId="activeTabBadgeRNN"
                  className="absolute inset-0 bg-emerald-600/20 border border-emerald-500/50 rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{t}</span>
            </button>
          ))}
          <button 
            onClick={() => setAnimate(!animate)} 
            className="flex items-center justify-center px-6 py-4 rounded-xl font-bold text-sm tracking-widest uppercase border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
          >
            {animate ? "⏸ Pause Anim" : "▶ Play Anim"}
          </button>
        </div>

        {/* Content Section */}
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          {/* Left Canvas */}
          <motion.div 
            key={tab} 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-3xl border border-white/10 bg-slate-900/50 shadow-2xl flex flex-col p-8 backdrop-blur-md min-h-[450px]"
          >
             <div className="flex items-center gap-3 text-emerald-400 mb-6 font-bold uppercase tracking-widest text-xs">
              <BrainCircuit size={16} /> Data Flow Visualisation
            </div>
            <div className="flex-1 flex items-center justify-center bg-black/40 rounded-2xl border border-white/5 p-4 shadow-inner relative overflow-hidden">
               {/* Grid Background Effect */}
               <div className="absolute inset-0 opacity-10 flex flex-wrap" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
               <div className="relative z-10 w-full h-full flex justify-center items-center">
                 {VizMap[tab]}
               </div>
            </div>
          </motion.div>

          {/* Right Theory Info */}
          <motion.div 
            key={`${tab}-info`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl border border-white/10 bg-white/5 shadow-2xl flex flex-col p-8"
          >
             <div className="flex items-center gap-3 text-white mb-8 border-b border-white/10 pb-4">
              {info.icon} 
              <h2 className="text-2xl font-bold tracking-tight">{info.heading}</h2>
            </div>
            
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {info.cards.map((card, i) => (
                <div key={i} className={`rounded-2xl border p-5 ${card.bg} ${card.border} backdrop-blur-sm transition-transform hover:-translate-y-1`}>
                  <div className={`font-bold tracking-widest uppercase text-xs mb-4 ${card.color}`}>
                    {card.title}
                  </div>
                  <ul className="space-y-3">
                    {card.items.map((item, idx) => (
                      <li key={idx} className="flex gap-3 text-slate-300 text-sm leading-relaxed">
                        <span className={`mt-1 font-bold ${card.color}`}>▹</span>
                        <span className="flex-1">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
