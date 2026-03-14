import { useState, useEffect, useRef } from "react";

const ARCHS = ["MLP", "CNN", "RNN", "LSTM", "Transformer"];

const COLORS = {
  MLP: { primary: "#00e5ff", secondary: "#0097a7", bg: "#001a1f" },
  CNN: { primary: "#ff6d00", secondary: "#e65100", bg: "#1a0d00" },
  RNN: { primary: "#76ff03", secondary: "#558b2f", bg: "#0d1a00" },
  LSTM: { primary: "#d500f9", secondary: "#7b1fa2", bg: "#160020" },
  Transformer: { primary: "#ffea00", secondary: "#f9a825", bg: "#1a1600" },
};

// ─── MLP ────────────────────────────────────────────────────────────────────
function MLPViz({ color, animate }) {
  const layers = [3, 4, 4, 2];
  const w = 500, h = 300;
  const layerX = layers.map((_, i) => 80 + i * 120);
  const nodePositions = layers.map((n, li) =>
    Array.from({ length: n }, (_, ni) => ({
      x: layerX[li],
      y: (h / (n + 1)) * (ni + 1),
    }))
  );

  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse((p) => (p + 1) % 60), 50);
    return () => clearInterval(t);
  }, [animate]);

  const progress = pulse / 60;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full">
      {/* Connections */}
      {nodePositions.slice(0, -1).map((layer, li) =>
        layer.flatMap((from, fi) =>
          nodePositions[li + 1].map((to, ti) => {
            const lineProg = Math.max(0, Math.min(1, progress * 4 - li));
            return (
              <line
                key={`${li}-${fi}-${ti}`}
                x1={from.x} y1={from.y}
                x2={to.x} y2={to.y}
                stroke={color.primary}
                strokeOpacity={0.15 + lineProg * 0.4}
                strokeWidth={lineProg > 0.5 ? 1.5 : 0.8}
              />
            );
          })
        )
      )}
      {/* Nodes */}
      {nodePositions.map((layer, li) =>
        layer.map((pos, ni) => {
          const glow = Math.max(0, Math.min(1, progress * 4 - li + 0.5));
          return (
            <g key={`${li}-${ni}`}>
              <circle cx={pos.x} cy={pos.y} r={14} fill={color.bg} stroke={color.secondary} strokeWidth={1.5} />
              <circle cx={pos.x} cy={pos.y} r={10} fill={color.primary} fillOpacity={0.15 + glow * 0.6} />
              <circle cx={pos.x} cy={pos.y} r={5} fill={color.primary} fillOpacity={0.4 + glow * 0.6} />
            </g>
          );
        })
      )}
      {/* Labels */}
      {["Input", "Hidden 1", "Hidden 2", "Output"].map((label, i) => (
        <text key={i} x={layerX[i]} y={h - 8} textAnchor="middle" fill={color.primary} fillOpacity={0.6} fontSize={10} fontFamily="monospace">
          {label}
        </text>
      ))}
    </svg>
  );
}

// ─── CNN ────────────────────────────────────────────────────────────────────
function CNNViz({ color, animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse((p) => (p + 1) % 80), 50);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 80;

  const stages = [
    { label: "Input", x: 40, w: 50, h: 100, depth: 3, color: color.secondary },
    { label: "Conv1\n32 filters", x: 140, w: 40, h: 80, depth: 8, color: color.primary },
    { label: "Pool", x: 230, w: 30, h: 50, depth: 8, color: color.secondary },
    { label: "Conv2\n64 filters", x: 310, w: 25, h: 40, depth: 12, color: color.primary },
    { label: "FC", x: 390, w: 20, h: 80, depth: 2, color: color.primary },
    { label: "Output", x: 450, w: 15, h: 30, depth: 1, color: color.secondary },
  ];

  return (
    <svg viewBox="0 0 520 200" className="w-full h-full">
      {stages.map((s, i) => {
        const glow = Math.max(0, Math.min(1, p * 6 - i + 0.5));
        const layers = Math.min(s.depth, 6);
        return (
          <g key={i}>
            {Array.from({ length: layers }, (_, li) => (
              <rect
                key={li}
                x={s.x + li * 3}
                y={100 - s.h / 2 - li * 2}
                width={s.w}
                height={s.h}
                rx={2}
                fill={s.color}
                fillOpacity={0.08 + glow * 0.15}
                stroke={s.color}
                strokeOpacity={0.3 + glow * 0.5}
                strokeWidth={1}
              />
            ))}
            <text x={s.x + s.w / 2 + layers * 1.5} y={165} textAnchor="middle"
              fill={color.primary} fillOpacity={0.6} fontSize={8} fontFamily="monospace">
              {s.label}
            </text>
            {i < stages.length - 1 && (
              <line
                x1={s.x + s.w + layers * 3} y1={100}
                x2={stages[i + 1].x} y2={100}
                stroke={color.primary} strokeOpacity={0.3 + glow * 0.5} strokeWidth={1.5}
                strokeDasharray="4 2"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ─── RNN ────────────────────────────────────────────────────────────────────
function RNNViz({ color, animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse((p) => (p + 1) % 60), 50);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 60;

  const steps = 4;
  const cx = (i) => 80 + i * 110;
  const cy = 130;

  return (
    <svg viewBox="0 0 500 250" className="w-full h-full">
      {/* Time arrows between cells */}
      {Array.from({ length: steps - 1 }, (_, i) => {
        const glow = Math.max(0, Math.min(1, p * steps - i));
        return (
          <g key={`arrow-${i}`}>
            <line x1={cx(i) + 32} y1={cy} x2={cx(i + 1) - 32} y2={cy}
              stroke={color.primary} strokeOpacity={0.3 + glow * 0.6} strokeWidth={2} />
            <polygon
              points={`${cx(i + 1) - 32},${cy - 5} ${cx(i + 1) - 20},${cy} ${cx(i + 1) - 32},${cy + 5}`}
              fill={color.primary} fillOpacity={0.3 + glow * 0.6}
            />
          </g>
        );
      })}
      {/* Self-loop on middle cell */}
      <path d={`M ${cx(1) + 10} ${cy - 30} Q ${cx(1) + 10} ${cy - 70} ${cx(1) - 10} ${cy - 30}`}
        fill="none" stroke={color.primary} strokeOpacity={0.4} strokeWidth={1.5} strokeDasharray="4 2" />
      <polygon points={`${cx(1) - 10},${cy - 30} ${cx(1) - 20},${cy - 42} ${cx(1)},${cy - 42}`}
        fill={color.primary} fillOpacity={0.4} />
      <text x={cx(1)} y={cy - 75} textAnchor="middle" fill={color.primary} fillOpacity={0.5} fontSize={9} fontFamily="monospace">hidden state</text>

      {/* Cells */}
      {Array.from({ length: steps }, (_, i) => {
        const glow = Math.max(0, Math.min(1, p * steps - i + 0.5));
        return (
          <g key={`cell-${i}`}>
            {/* Input arrow */}
            <line x1={cx(i)} y1={cy + 70} x2={cx(i)} y2={cy + 32}
              stroke={color.secondary} strokeOpacity={0.5} strokeWidth={1.5} />
            <polygon points={`${cx(i) - 5},${cy + 34} ${cx(i)},${cy + 24} ${cx(i) + 5},${cy + 34}`}
              fill={color.secondary} fillOpacity={0.5} />
            <text x={cx(i)} y={cy + 85} textAnchor="middle" fill={color.secondary}
              fillOpacity={0.6} fontSize={9} fontFamily="monospace">x{i + 1}</text>

            {/* Output arrow */}
            <line x1={cx(i)} y1={cy - 32} x2={cx(i)} y2={cy - 65}
              stroke={color.primary} strokeOpacity={0.4 + glow * 0.4} strokeWidth={1.5} />
            <polygon points={`${cx(i) - 5},${cy - 63} ${cx(i)},${cy - 73} ${cx(i) + 5},${cy - 63}`}
              fill={color.primary} fillOpacity={0.4 + glow * 0.4} />
            <text x={cx(i)} y={cy - 78} textAnchor="middle" fill={color.primary}
              fillOpacity={0.4 + glow * 0.4} fontSize={9} fontFamily="monospace">y{i + 1}</text>

            {/* Cell box */}
            <rect x={cx(i) - 30} y={cy - 30} width={60} height={60} rx={6}
              fill={color.bg} stroke={color.primary} strokeOpacity={0.4 + glow * 0.5} strokeWidth={1.5} />
            <rect x={cx(i) - 22} y={cy - 22} width={44} height={44} rx={4}
              fill={color.primary} fillOpacity={0.05 + glow * 0.15} />
            <text x={cx(i)} y={cy + 4} textAnchor="middle" fill={color.primary}
              fillOpacity={0.7 + glow * 0.3} fontSize={11} fontFamily="monospace" fontWeight="bold">RNN</text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── LSTM ────────────────────────────────────────────────────────────────────
function LSTMViz({ color, animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse((p) => (p + 1) % 80), 50);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 80;

  const gates = [
    { label: "Forget\nGate", symbol: "σ", x: 120, desc: "What to forget" },
    { label: "Input\nGate", symbol: "σ", x: 210, desc: "What to store" },
    { label: "Cell\nUpdate", symbol: "tanh", x: 290, desc: "New values" },
    { label: "Output\nGate", symbol: "σ", x: 380, desc: "What to output" },
  ];

  return (
    <svg viewBox="0 0 520 260" className="w-full h-full">
      {/* Cell state line at top */}
      <line x1={30} y1={55} x2={490} y2={55} stroke={color.primary} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="6 2" />
      <text x={10} y={59} fill={color.primary} fillOpacity={0.7} fontSize={9} fontFamily="monospace">C</text>
      <text x={495} y={59} fill={color.primary} fillOpacity={0.7} fontSize={9} fontFamily="monospace">C'</text>

      {/* Multiply / Add ops on cell state line */}
      {[{ x: 155, op: "×" }, { x: 260, op: "+" }, { x: 415, op: "×" }].map(({ x, op }, i) => {
        const glow = Math.max(0, Math.min(1, p * 5 - i));
        return (
          <g key={`op-${i}`}>
            <circle cx={x} cy={55} r={12} fill={color.bg} stroke={color.primary} strokeOpacity={0.4 + glow * 0.5} strokeWidth={1.5} />
            <text x={x} y={59} textAnchor="middle" fill={color.primary} fillOpacity={0.5 + glow * 0.5} fontSize={12} fontFamily="monospace">{op}</text>
          </g>
        );
      })}

      {/* Gates */}
      {gates.map((g, i) => {
        const glow = Math.max(0, Math.min(1, p * 5 - i + 0.5));
        return (
          <g key={`gate-${i}`}>
            {/* Vertical line from gate to cell state */}
            <line x1={g.x} y1={67} x2={g.x} y2={120}
              stroke={color.primary} strokeOpacity={0.3 + glow * 0.5} strokeWidth={1.5} />

            {/* Gate circle */}
            <circle cx={g.x} cy={140} r={22} fill={color.bg} stroke={color.primary}
              strokeOpacity={0.3 + glow * 0.6} strokeWidth={1.5} />
            <circle cx={g.x} cy={140} r={17} fill={color.primary} fillOpacity={0.05 + glow * 0.2} />
            <text x={g.x} y={144} textAnchor="middle" fill={color.primary}
              fillOpacity={0.6 + glow * 0.4} fontSize={g.symbol === "tanh" ? 8 : 11} fontFamily="monospace">{g.symbol}</text>

            {/* Input line from bottom */}
            <line x1={g.x} y1={162} x2={g.x} y2={195}
              stroke={color.secondary} strokeOpacity={0.4} strokeWidth={1.5} />

            {/* Labels */}
            <text x={g.x} y={212} textAnchor="middle" fill={color.primary}
              fillOpacity={0.5 + glow * 0.3} fontSize={8} fontFamily="monospace">{g.label.split("\n")[0]}</text>
            <text x={g.x} y={222} textAnchor="middle" fill={color.primary}
              fillOpacity={0.5 + glow * 0.3} fontSize={8} fontFamily="monospace">{g.label.split("\n")[1]}</text>
          </g>
        );
      })}

      {/* tanh before output */}
      <circle cx={415} cy={100} r={14} fill={color.bg} stroke={color.primary} strokeOpacity={0.5} strokeWidth={1.5} />
      <text x={415} y={104} textAnchor="middle" fill={color.primary} fillOpacity={0.7} fontSize={7} fontFamily="monospace">tanh</text>

      {/* Input/hidden state arrows */}
      <line x1={30} y1={195} x2={490} y2={195} stroke={color.secondary} strokeOpacity={0.4} strokeWidth={2} />
      <text x={10} y={199} fill={color.secondary} fillOpacity={0.7} fontSize={9} fontFamily="monospace">h,x</text>

      {/* Output */}
      <line x1={415} y1={86} x2={415} y2={67} stroke={color.primary} strokeOpacity={0.5} strokeWidth={1.5} />
      <line x1={415} y1={86} x2={490} y2={86} stroke={color.primary} strokeOpacity={0.5} strokeWidth={1.5} />
      <text x={495} y={90} fill={color.primary} fillOpacity={0.7} fontSize={9} fontFamily="monospace">h'</text>
    </svg>
  );
}

// ─── Transformer ─────────────────────────────────────────────────────────────
function TransformerViz({ color, animate }) {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setInterval(() => setPulse((p) => (p + 1) % 90), 50);
    return () => clearInterval(t);
  }, [animate]);
  const p = pulse / 90;

  const encBlocks = [
    { y: 180, label: "Positional\nEncoding" },
    { y: 140, label: "Multi-Head\nAttention" },
    { y: 95, label: "Add & Norm" },
    { y: 55, label: "Feed\nForward" },
    { y: 15, label: "Add & Norm" },
  ];

  const decBlocks = [
    { y: 180, label: "Positional\nEncoding" },
    { y: 140, label: "Masked MH\nAttention" },
    { y: 100, label: "Cross\nAttention" },
    { y: 60, label: "Feed\nForward" },
    { y: 20, label: "Add & Norm" },
  ];

  return (
    <svg viewBox="0 0 520 260" className="w-full h-full">
      {/* Encoder column */}
      <text x={130} y={240} textAnchor="middle" fill={color.primary} fillOpacity={0.5} fontSize={10} fontFamily="monospace" fontWeight="bold">ENCODER</text>
      {encBlocks.map((b, i) => {
        const glow = Math.max(0, Math.min(1, p * 6 - i + 0.5));
        return (
          <g key={`enc-${i}`}>
            <rect x={50} y={b.y + 18} width={160} height={22} rx={4}
              fill={color.primary} fillOpacity={0.07 + glow * 0.15}
              stroke={color.primary} strokeOpacity={0.25 + glow * 0.5} strokeWidth={1} />
            <text x={130} y={b.y + 33} textAnchor="middle" fill={color.primary}
              fillOpacity={0.5 + glow * 0.5} fontSize={8.5} fontFamily="monospace">{b.label.replace("\n", " ")}</text>
          </g>
        );
      })}

      {/* Decoder column */}
      <text x={390} y={240} textAnchor="middle" fill={color.secondary} fillOpacity={0.5} fontSize={10} fontFamily="monospace" fontWeight="bold">DECODER</text>
      {decBlocks.map((b, i) => {
        const glow = Math.max(0, Math.min(1, p * 6 - i - 1));
        return (
          <g key={`dec-${i}`}>
            <rect x={310} y={b.y + 18} width={160} height={22} rx={4}
              fill={color.secondary} fillOpacity={0.07 + glow * 0.15}
              stroke={color.secondary} strokeOpacity={0.25 + glow * 0.5} strokeWidth={1} />
            <text x={390} y={b.y + 33} textAnchor="middle" fill={color.secondary}
              fillOpacity={0.5 + glow * 0.5} fontSize={8.5} fontFamily="monospace">{b.label.replace("\n", " ")}</text>
          </g>
        );
      })}

      {/* Cross attention arrow */}
      <path d="M 210 118 Q 260 118 310 118" fill="none"
        stroke={color.primary} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="4 2" />
      <polygon points="308,113 318,118 308,123" fill={color.primary} fillOpacity={0.5} />

      {/* Attention visualization */}
      {[0, 1, 2].map((i) =>
        [0, 1, 2].map((j) => (
          <line key={`att-${i}-${j}`}
            x1={70 + i * 30} y1={157}
            x2={70 + j * 30} y2={157}
            stroke={color.primary}
            strokeOpacity={0.06 + Math.random() * 0.1}
            strokeWidth={0.8}
          />
        ))
      )}

      {/* Input/Output labels */}
      <text x={130} y={258} textAnchor="middle" fill={color.primary} fillOpacity={0.4} fontSize={8} fontFamily="monospace">Inputs (tokens)</text>
      <text x={390} y={258} textAnchor="middle" fill={color.secondary} fillOpacity={0.4} fontSize={8} fontFamily="monospace">Outputs (tokens)</text>

      {/* Output probabilities */}
      <rect x={355} y={5} width={70} height={14} rx={3}
        fill={color.secondary} fillOpacity={0.1} stroke={color.secondary} strokeOpacity={0.4} strokeWidth={1} />
      <text x={390} y={15} textAnchor="middle" fill={color.secondary} fillOpacity={0.7} fontSize={8} fontFamily="monospace">Linear + Softmax</text>
    </svg>
  );
}

// ─── Description Cards ───────────────────────────────────────────────────────
const DESCRIPTIONS = {
  MLP: {
    tagline: "The foundation — fully connected layers",
    points: [
      "Every neuron connects to every neuron in the next layer",
      "Information flows one direction: input → hidden → output",
      "No spatial or temporal awareness",
      "Learns via backpropagation + gradient descent",
    ],
    useCase: "Tabular data, classification, regression",
  },
  CNN: {
    tagline: "Spatial pattern detector — shared weights",
    points: [
      "Convolutional filters slide over input, detecting local features",
      "Pooling layers downsample and add spatial invariance",
      "Weight sharing drastically reduces parameters",
      "Stacked layers build from edges → textures → shapes → objects",
    ],
    useCase: "Images, video, audio spectrograms",
  },
  RNN: {
    tagline: "Memory across time — sequential processing",
    points: [
      "Hidden state carries information from previous time steps",
      "Same weights applied at every time step (parameter sharing)",
      "Suffers from vanishing gradients over long sequences",
      "Processes sequences one token at a time",
    ],
    useCase: "Time series, early NLP, speech",
  },
  LSTM: {
    tagline: "Selective memory — gated cell state",
    points: [
      "Cell state acts as a 'conveyor belt' preserving long-range info",
      "Forget gate: decides what to erase from memory",
      "Input gate: decides what new information to store",
      "Output gate: decides what to pass to next step",
    ],
    useCase: "Long sequences, translation, speech recognition",
  },
  Transformer: {
    tagline: "Attention is all you need — parallel processing",
    points: [
      "Self-attention: every token attends to every other token simultaneously",
      "No recurrence — processes entire sequence at once (parallelizable)",
      "Multi-head attention captures different relationship types",
      "Positional encoding injects sequence order information",
    ],
    useCase: "LLMs (GPT, BERT), vision, multimodal AI",
  },
};

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("MLP");
  const [animating, setAnimating] = useState(true);
  const color = COLORS[active];
  const desc = DESCRIPTIONS[active];

  const VizComponents = { MLP: MLPViz, CNN: CNNViz, RNN: RNNViz, LSTM: LSTMViz, Transformer: TransformerViz };
  const VizComp = VizComponents[active];

  return (
    <div style={{ fontFamily: "'Courier New', monospace", background: "#0a0a0f", minHeight: "100vh", color: "#e0e0e0" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e1e2e", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: color.primary, boxShadow: `0 0 10px ${color.primary}` }} />
        <span style={{ fontSize: 13, letterSpacing: "0.15em", color: "#888", textTransform: "uppercase" }}>Neural Architecture Explorer</span>
      </div>

      {/* Architecture Tabs */}
      <div style={{ display: "flex", gap: 4, padding: "12px 24px", borderBottom: "1px solid #1e1e2e", flexWrap: "wrap" }}>
        {ARCHS.map((arch) => {
          const c = COLORS[arch];
          const isActive = arch === active;
          return (
            <button
              key={arch}
              onClick={() => setActive(arch)}
              style={{
                padding: "6px 16px", border: `1px solid ${isActive ? c.primary : "#2a2a3a"}`,
                borderRadius: 4, background: isActive ? `${c.primary}18` : "transparent",
                color: isActive ? c.primary : "#666", fontSize: 12, cursor: "pointer",
                letterSpacing: "0.1em", transition: "all 0.2s",
                boxShadow: isActive ? `0 0 12px ${c.primary}44` : "none",
              }}
            >
              {arch}
            </button>
          );
        })}
        <button
          onClick={() => setAnimating((a) => !a)}
          style={{
            marginLeft: "auto", padding: "6px 16px", border: `1px solid #2a2a3a`,
            borderRadius: 4, background: animating ? "#1a1a2a" : "transparent",
            color: animating ? color.primary : "#555", fontSize: 11, cursor: "pointer",
            letterSpacing: "0.08em", transition: "all 0.2s",
          }}
        >
          {animating ? "⏸ PAUSE" : "▶ ANIMATE"}
        </button>
      </div>

      {/* Main Content */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, minHeight: "calc(100vh - 120px)" }}>
        {/* Visualization Panel */}
        <div style={{ borderRight: "1px solid #1e1e2e", padding: 24, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 11, color: color.primary, letterSpacing: "0.15em", marginBottom: 8, opacity: 0.7 }}>
            ARCHITECTURE / {active}
          </div>
          <div style={{
            flex: 1, background: color.bg, border: `1px solid ${color.primary}22`,
            borderRadius: 8, padding: 16, display: "flex", alignItems: "center", justifyContent: "center",
            minHeight: 260, boxShadow: `inset 0 0 40px ${color.primary}08`,
          }}>
            <VizComp color={color} animate={animating} />
          </div>
          {/* Tagline */}
          <div style={{ marginTop: 16, padding: "8px 12px", background: `${color.primary}10`, borderLeft: `3px solid ${color.primary}`, borderRadius: "0 4px 4px 0" }}>
            <span style={{ fontSize: 12, color: color.primary, letterSpacing: "0.05em" }}>{desc.tagline}</span>
          </div>
        </div>

        {/* Info Panel */}
        <div style={{ padding: 24 }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: "0.15em", marginBottom: 20 }}>HOW IT WORKS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {desc.points.map((point, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{
                  width: 20, height: 20, borderRadius: "50%", background: `${color.primary}20`,
                  border: `1px solid ${color.primary}50`, display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, fontSize: 10, color: color.primary, marginTop: 1,
                }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: 12.5, color: "#bbb", lineHeight: 1.6, letterSpacing: "0.02em" }}>{point}</span>
              </div>
            ))}
          </div>

          {/* Use Case */}
          <div style={{ marginTop: 24, padding: 12, border: "1px solid #1e1e2e", borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: "#555", letterSpacing: "0.12em", marginBottom: 6 }}>PRIMARY USE CASE</div>
            <div style={{ fontSize: 12, color: color.secondary }}>{desc.useCase}</div>
          </div>

          {/* Quick comparison */}
          <div style={{ marginTop: 16, padding: 12, border: "1px solid #1e1e2e", borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: "#555", letterSpacing: "0.12em", marginBottom: 10 }}>QUICK COMPARE</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { label: "Parallelizable", values: { MLP: true, CNN: true, RNN: false, LSTM: false, Transformer: true } },
                { label: "Handles Sequences", values: { MLP: false, CNN: false, RNN: true, LSTM: true, Transformer: true } },
                { label: "Spatial Aware", values: { MLP: false, CNN: true, RNN: false, LSTM: false, Transformer: false } },
              ].map((attr) => {
                const val = attr.values[active];
                return (
                  <div key={attr.label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 9, color: "#555", marginBottom: 4 }}>{attr.label}</div>
                    <div style={{
                      fontSize: 16, color: val ? color.primary : "#333",
                    }}>{val ? "✓" : "✗"}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
