import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { 
  Zap, 
  Activity, 
  Cpu, 
  Search, 
  AlertTriangle, 
  Info,
  Layers,
  Settings2,
  Gauge
} from "lucide-react";

const tabs = [
  { id: "Ideal", label: "Two-Winding", icon: <Layers size={18} /> },
  { id: "Auto", label: "Auto-transformer", icon: <Zap size={18} /> },
  { id: "Instrument", label: "CT / PT / CVT", icon: <Gauge size={18} /> },
  { id: "Parts", label: "Parts Explorer", icon: <Search size={18} /> },
  { id: "Faults", label: "Faults & DGA", icon: <AlertTriangle size={18} /> },
];

const partDetails = {
  Core: { title: "Magnetic Core", text: "High-permeability silicon steel laminations. Provides a low-reluctance path for magnetic flux, defining the coupling between windings." },
  HV: { title: "HV Winding", text: "Higher turns, lower current. Requires extensive insulation (paper/oil) to withstand severe dielectric stress and transient overvoltages." },
  LV: { title: "LV Winding", text: "Fewer turns, higher current. Typically wound closer to the core to minimize insulation requirements and reduce leakage reactance." },
  Oil: { title: "Insulating Oil", text: "Mineral oil or ester fluid. Acts as the primary dielectric medium and core/winding coolant via convective heat transfer." },
  Tank: { title: "Main Tank", text: "Steel encapsulation. Must withstand vacuum during filling, pressure from oil expansion, and contain electromagnetic shielding for stray flux." },
  Radiator: { title: "Radiator Bank", text: "Provides extended surface area for natural or forced (fan/pump) cooling of the insulating oil." },
  Conservator: { title: "Conservator Tank", text: "Expansion vessel placed above the main tank to absorb oil volume changes due to thermal cycling." },
  Breather: { title: "Silica-Gel Breather", text: "Extracts moisture from incoming air as the conservator \"breathes\", preventing oil dielectric degradation." },
  Buchholz: { title: "Buchholz Relay", text: "Mechanical fault detector for oil-filled units. Traps generated gases (alarms) and detects severe oil surges (trips)." },
  Bushing: { title: "Bushings", text: "Condenser or solid insulators guiding high-voltage conductors safely through the grounded tank to external connections." },
  OLTC: { title: "On-Load Tap Changer", text: "Complex electromechanical switch adjusting the winding tap connections under load to regulate system voltage." },
};

const dgaProfiles = {
  "Partial Discharge": [
    { gas: "H₂", value: 85, fill: "#818cf8" },
    { gas: "CH₄", value: 15, fill: "#94a3b8" },
    { gas: "C₂H₆", value: 5, fill: "#94a3b8" },
    { gas: "C₂H₄", value: 2, fill: "#94a3b8" },
    { gas: "C₂H₂", value: 0, fill: "#f87171" },
    { gas: "CO", value: 10, fill: "#fbbf24" },
  ],
  "Low Thermal (< 300°C)": [
    { gas: "H₂", value: 20, fill: "#818cf8" },
    { gas: "CH₄", value: 60, fill: "#facc15" },
    { gas: "C₂H₆", value: 45, fill: "#facc15" },
    { gas: "C₂H₄", value: 10, fill: "#94a3b8" },
    { gas: "C₂H₂", value: 0, fill: "#f87171" },
    { gas: "CO", value: 25, fill: "#fbbf24" },
  ],
  "High Thermal (> 700°C)": [
    { gas: "H₂", value: 30, fill: "#818cf8" },
    { gas: "CH₄", value: 40, fill: "#facc15" },
    { gas: "C₂H₆", value: 15, fill: "#94a3b8" },
    { gas: "C₂H₄", value: 90, fill: "#fb923c" },
    { gas: "C₂H₂", value: 5, fill: "#f87171" },
    { gas: "CO", value: 40, fill: "#fbbf24" },
  ],
  "High Energy Arcing": [
    { gas: "H₂", value: 70, fill: "#818cf8" },
    { gas: "CH₄", value: 20, fill: "#94a3b8" },
    { gas: "C₂H₆", value: 5, fill: "#94a3b8" },
    { gas: "C₂H₄", value: 30, fill: "#fb923c" },
    { gas: "C₂H₂", value: 100, fill: "#ef4444" },
    { gas: "CO", value: 15, fill: "#fbbf24" },
  ],
  "Paper Degradation": [
    { gas: "H₂", value: 15, fill: "#818cf8" },
    { gas: "CH₄", value: 10, fill: "#94a3b8" },
    { gas: "C₂H₆", value: 5, fill: "#94a3b8" },
    { gas: "C₂H₄", value: 5, fill: "#94a3b8" },
    { gas: "C₂H₂", value: 0, fill: "#f87171" },
    { gas: "CO", value: 90, fill: "#fbbf24" },
  ],
};

function Stat({ label, value, sub, highlight = false }) {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className={`relative overflow-hidden rounded-2xl p-5 ${highlight ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-200' : 'bg-white/60 backdrop-blur-xl border border-white/50 shadow-sm'}`}
    >
      <div className={`text-xs uppercase tracking-wider font-semibold ${highlight ? 'text-indigo-100' : 'text-slate-500'}`}>{label}</div>
      <div className={`mt-2 text-3xl font-bold tracking-tight ${highlight ? 'text-white' : 'text-slate-900'}`}>{value}</div>
      {sub && <div className={`mt-2 text-xs font-medium ${highlight ? 'text-indigo-200' : 'text-slate-500'}`}>{sub}</div>}
      
      {/* Decorative background glow for highlighted stats */}
      {highlight && (
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      )}
    </motion.div>
  );
}

function Slider({ label, min, max, step = 1, value, onChange, suffix = "", icon }) {
  return (
    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/50 p-5 shadow-sm transition-all hover:shadow-md">
      <div className="mb-4 flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          {icon && <span className="text-indigo-500">{icon}</span>}
          {label}
        </span>
        <span className="rounded-lg bg-indigo-50 text-indigo-700 px-3 py-1 font-mono font-bold shadow-inner">
          {value}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
      />
      <div className="mt-2 flex justify-between text-xs font-medium text-slate-400">
        <span>{min}{suffix}</span>
        <span>{max}{suffix}</span>
      </div>
    </div>
  );
}

function FluxAnimation() {
  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none" style={{ opacity: 0.3 }}>
      <motion.rect
        x="30%" y="20%" width="40%" height="60%" rx="16"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="4"
        strokeDasharray="10 10"
        animate={{ strokeDashoffset: [0, -20] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
      />
    </svg>
  );
}

function Coil({ turns = 8, label, side = "left", active = false }) {
  // Visual representation of turns (limit to a reasonable max drawing count)
  const drawTurns = Math.min(Math.max(3, Math.round(turns / 40)), 12);
  
  return (
    <div className="flex flex-col items-center gap-3 relative z-10">
      <div className={`text-sm font-bold bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-slate-700`}>{label}</div>
      <svg width="100" height="200" viewBox="0 0 100 200" className="drop-shadow-md">
        {/* Core Leg */}
        <rect x="35" y="10" width="30" height="180" rx="4" fill="url(#coreGradient)" stroke="#94a3b8" />
        <defs>
          <linearGradient id="coreGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="copper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        
        {/* Windings */}
        {Array.from({ length: drawTurns }).map((_, i) => {
          const spacing = 160 / drawTurns;
          const yPos = 20 + i * spacing;
          return (
            <motion.path
              key={i}
              d={`M ${side === "left" ? 10 : 35} ${yPos} Q ${side === "left" ? 50 : 50} ${yPos+15} ${side === "left" ? 65 : 90} ${yPos}`}
              fill="none"
              stroke="url(#copper)"
              strokeWidth="10"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
            />
          );
        })}
        
        {/* Current Animation Overlay */}
        {active && Array.from({ length: drawTurns }).map((_, i) => {
          const spacing = 160 / drawTurns;
          const yPos = 20 + i * spacing;
          return (
            <motion.circle
              key={`dot-${i}`}
              r="3"
              fill="#fbbf24"
              className="drop-shadow-glow"
              animate={{ 
                cx: [side === "left" ? 10 : 35, side === "left" ? 65 : 90],
                cy: [yPos, yPos + (side === "left" ? 10 : -10)],
                opacity: [0, 1, 0]
              }}
              transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
            />
          );
        })}
      </svg>
    </div>
  );
}

function IdealTransformerSim() {
  const [vp, setVp] = useState(11000);
  const [np, setNp] = useState(600);
  const [ns, setNs] = useState(240);
  const [rLoad, setRLoad] = useState(25);

  const values = useMemo(() => {
    const a = np / ns;
    const vs = vp / a;
    const is = rLoad > 0 ? vs / rLoad : 0;
    const ip = is / a;
    const reflected = rLoad * (a * a);
    const powerOut = vs * is;
    return { a, vs, is, ip, reflected, powerOut };
  }, [vp, np, ns, rLoad]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Slider icon={<Zap size={16}/>} label="Primary Voltage" min={110} max={33000} step={110} value={vp} onChange={setVp} suffix=" V" />
          <Slider icon={<Layers size={16}/>} label="Primary Turns" min={100} max={2000} value={np} onChange={setNp} suffix="" />
          <Slider icon={<Layers size={16}/>} label="Secondary Turns" min={20} max={1000} value={ns} onChange={setNs} suffix="" />
          <Slider icon={<Settings2 size={16}/>} label="Load Resistance" min={1} max={100} value={rLoad} onChange={setRLoad} suffix=" Ω" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 pt-2">
          <Stat label="Turns Ratio (a)" value={values.a.toFixed(2)} sub={values.a > 1 ? "Step-Down" : "Step-Up"} highlight={true} />
          <Stat label="Secondary Voltage" value={`${values.vs.toFixed(1)} V`} sub="Vs = Vp / a" />
          <Stat label="Reflected Impedance" value={`${values.reflected.toFixed(1)} Ω`} sub="Z' = a² × Z_load" />
          <Stat label="Primary Current" value={`${values.ip.toFixed(2)} A`} sub={`Is = ${values.is.toFixed(2)} A`} />
          <Stat label="Power Transfer" value={`${(values.powerOut / 1000).toFixed(2)} kW`} sub="Assuming 100% Efficiency" />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 shadow-2xl border border-slate-700 flex flex-col items-center justify-center min-h-[400px]">
        {/* Core Frame Background */}
        <div className="absolute inset-x-12 inset-y-16 border-[30px] border-slate-800 rounded-2xl shadow-inner z-0" />
        <FluxAnimation />
        
        <div className="w-full flex justify-between items-center z-10 px-4">
          <div className="text-center">
            <Coil turns={np} label="PRIMARY" side="left" active={true} />
            <div className="mt-4 text-indigo-300 font-mono font-bold">{vp}V</div>
          </div>
          
          <motion.div 
            className="flex flex-col items-center justify-center bg-slate-800/80 backdrop-blur-md p-4 rounded-xl border border-slate-600"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            <div className="text-slate-400 text-xs font-bold tracking-widest uppercase mb-1">Magnetic Flux</div>
            <div className="flex gap-2">
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }}>⟲</motion.div>
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}>⟳</motion.div>
            </div>
          </motion.div>

          <div className="text-center">
            <Coil turns={ns} label="SECONDARY" side="right" active={values.is > 0} />
            <div className="mt-4 text-purple-300 font-mono font-bold">{values.vs.toFixed(0)}V</div>
          </div>
        </div>
        
        <div className="absolute bottom-4 inset-x-0 text-center text-xs text-slate-500 font-medium tracking-wide">
          IDEAL MODEL: ZERO LEAKAGE FLUX • ZERO CORE LOSS • ZERO COPPER LOSS
        </div>
      </div>
    </div>
  );
}

function AutoTransformerSim() {
  const [vin, setVin] = useState(11000);
  const [totalTurns, setTotalTurns] = useState(200);
  const [tapTurns, setTapTurns] = useState(80);
  const [mode, setMode] = useState("step-down");

  const { vCommon, vSeries, ratio, vout, copperSaving, vaRating } = useMemo(() => {
    const commonFraction = tapTurns / totalTurns;
    const seriesFraction = 1 - commonFraction;
    const ratio = mode === "step-down" ? commonFraction : 1 / commonFraction;
    const vout = mode === "step-down" ? vin * commonFraction : vin / commonFraction;
    const copperSaving = (mode === "step-down" ? commonFraction : (totalTurns-tapTurns)/totalTurns) * 100;
    
    return { vCommon: vin * commonFraction, vSeries: vin * seriesFraction, ratio, vout, copperSaving };
  }, [vin, totalTurns, tapTurns, mode]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <div className="flex bg-white/50 backdrop-blur-md p-1 rounded-xl w-max border border-slate-200">
          {["step-down", "step-up"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-6 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                mode === m ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-indigo-600"
              }`}
            >
              {m.replace("-", " ")}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Slider label="Input Voltage" min={110} max={33000} step={110} value={vin} onChange={setVin} suffix=" V" />
          <Slider label="Total Winding Turns" min={100} max={500} value={totalTurns} onChange={(v) => { setTotalTurns(v); setTapTurns(Math.min(tapTurns, v - 1)); }} />
          <Slider label="Tapped Turns" min={10} max={totalTurns - 1} value={tapTurns} onChange={setTapTurns} />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Output Voltage" value={`${vout.toFixed(1)} V`} highlight={true} sub="Direct + Inductive Transfer" />
          <Stat label="Transformation Ratio" value={ratio.toFixed(2)} sub="V_out / V_in" />
          <Stat label="Copper Savings" value={`${copperSaving.toFixed(1)}%`} sub="Vs. Two-Winding Equivalent" />
        </div>
        
        <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 flex gap-4">
          <Info className="text-indigo-500 shrink-0" />
          <p className="text-sm text-indigo-900 leading-relaxed">
            <strong>Key Engineering Tradeoff:</strong> Autotransformers offer significant size, weight, and efficiency advantages due to physical copper savings. However, they lack <em>galvanic isolation</em>—a primary side fault can expose the secondary load directly to high voltages.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-700 p-8 flex flex-col items-center justify-center relative shadow-2xl min-h-[400px]">
        {/* Abstract Winding Visualization */}
        <svg viewBox="0 0 300 400" className="w-full h-full max-h-[350px] overflow-visible">
          {/* Main Core Cylinder */}
          <rect x="120" y="20" width="60" height="360" rx="30" fill="#1e293b" stroke="#334155" strokeWidth="4" />
          
          {/* Windings Path */}
          <motion.path 
            d="M 100 40 Q 150 60 200 40 T 100 80 T 200 120 T 100 160 T 200 200 T 100 240 T 200 280 T 100 320 T 200 360"
            fill="none" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1 }}
          />

          {/* Tap Point Logic */}
          {(() => {
            const tapRatio = tapTurns / totalTurns;
            const tapY = 360 - (320 * tapRatio); // Bottom up
            
            return (
              <g>
                {/* Tap Connection */}
                <circle cx="200" cy={tapY} r="8" fill="#ec4899" className="drop-shadow-lg" />
                <path d={`M 200 ${tapY} L 260 ${tapY}`} stroke="#ec4899" strokeWidth="4" strokeDasharray="4 4" />
                
                {mode === "step-down" ? (
                  <>
                    <text x="40" y="200" fill="#94a3b8" fontSize="14" fontWeight="bold">HV IN</text>
                    <path d="M 80 40 L 100 40" stroke="#94a3b8" strokeWidth="4" />
                    <path d="M 80 360 L 100 360" stroke="#94a3b8" strokeWidth="4" />
                    <text x="270" y={tapY + (360-tapY)/2} fill="#ec4899" fontSize="14" fontWeight="bold">LV OUT</text>
                  </>
                ) : (
                  <>
                    <text x="270" y="200" fill="#94a3b8" fontSize="14" fontWeight="bold">HV OUT</text>
                    <path d="M 200 40 L 260 40" stroke="#94a3b8" strokeWidth="4" />
                    <text x="40" y={tapY + (360-tapY)/2} fill="#ec4899" fontSize="14" fontWeight="bold">LV IN</text>
                  </>
                )}

                {/* Voltage Overlay Blocks */}
                <rect x="130" y={tapY} width="40" height={360-tapY} fill="#ec4899" opacity="0.2" rx="4" />
                <rect x="130" y="40" width="40" height={tapY-40} fill="#3b82f6" opacity="0.2" rx="4" />
                
                <text x="150" y={tapY + (360-tapY)/2} fill="#fbcfe8" fontSize="12" textAnchor="middle" fontWeight="bold" transform="rotate(-90 150 ${tapY + (360-tapY)/2})">
                  COMMON: {Math.round(mode === "step-down" ? vout : vin)}V
                </text>
                <text x="150" y={40 + (tapY-40)/2} fill="#bfdbfe" fontSize="12" textAnchor="middle" fontWeight="bold" transform="rotate(-90 150 ${40 + (tapY-40)/2})">
                  SERIES: {Math.round(vSeries)}V
                </text>
              </g>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}

function InstrumentTransformersSim() {
  const [device, setDevice] = useState("CT");
  const [primaryVoltage, setPrimaryVoltage] = useState(132000);
  const [primaryCurrent, setPrimaryCurrent] = useState(600);
  const [ptRatio, setPtRatio] = useState(1100);
  const [ctRatio, setCtRatio] = useState(120);
  const [burden, setBurden] = useState(2.5);

  const data = useMemo(() => {
    if (device === "PT") {
      const secondaryVoltage = primaryVoltage / ptRatio;
      return {
        headline: "Potential Transformer",
        use: "Scales high system voltage to a safe, standard value for meters and relays.",
        main: `${secondaryVoltage.toFixed(2)} V output`,
        detail: `Ratio ≈ ${ptRatio}:1`,
      };
    }
    if (device === "CVT") {
      const dividerVoltage = primaryVoltage / 100;
      const secondaryVoltage = primaryVoltage / ptRatio;
      return {
        headline: "Capacitive Voltage Transformer",
        use: "Uses a capacitor divider plus electromagnetic unit. Common at Extra High-Voltage (EHV) for economy and carrier coupling.",
        main: `${secondaryVoltage.toFixed(2)} V output`,
        detail: `Divider ≈ ${dividerVoltage.toFixed(0)} V internal`,
      };
    }
    const secondaryCurrent = primaryCurrent / ctRatio;
    const secondaryVA = secondaryCurrent * secondaryCurrent * burden;
    return {
      headline: "Current Transformer",
      use: "Scales line current to a standard low current, typically 1A or 5A, for reliable measurement and protection.",
      main: `${secondaryCurrent.toFixed(2)} A output`,
      detail: `Burden power: ${secondaryVA.toFixed(2)} VA`,
    };
  }, [device, primaryVoltage, primaryCurrent, ptRatio, ctRatio, burden]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start">
      <div className="space-y-6">
        <div className="flex bg-white/50 backdrop-blur-md p-1 rounded-xl w-max border border-slate-200">
          {["CT", "PT", "CVT"].map((d) => (
            <button
              key={d}
              onClick={() => setDevice(d)}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                device === d ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-indigo-600"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {(device === "PT" || device === "CVT") && (
          <div className="grid gap-4 md:grid-cols-2">
            <Slider icon={<Zap size={16}/>} label="Primary Voltage" min={11000} max={400000} step={1000} value={primaryVoltage} onChange={setPrimaryVoltage} suffix=" V" />
            <Slider icon={<Settings2 size={16}/>} label="Voltage Ratio" min={100} max={4000} step={10} value={ptRatio} onChange={setPtRatio} suffix=":1" />
          </div>
        )}

        {device === "CT" && (
          <div className="grid gap-4 md:grid-cols-2">
            <Slider icon={<Activity size={16}/>} label="Primary Current" min={50} max={5000} step={10} value={primaryCurrent} onChange={setPrimaryCurrent} suffix=" A" />
            <Slider icon={<Settings2 size={16}/>} label="CT Ratio" min={10} max={1000} step={5} value={ctRatio} onChange={setCtRatio} suffix=":1" />
            <Slider icon={<Layers size={16}/>} label="Burden" min={0.5} max={10} step={0.1} value={burden} onChange={setBurden} suffix=" Ω" />
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 pt-2">
          <Stat label={data.headline} value={data.main} sub={data.detail} highlight={true} />
          <Stat label="Primary Role" value={device === "CT" ? "Scale Current" : "Scale Voltage"} sub="For relaying and metering" />
          <Stat label="Key Caution" value={device === "CT" ? "Never Open CT" : (device === "CVT" ? "Transient Errors" : "Accuracy Class")} sub="Safety & precision matter" />
        </div>

        <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100 flex gap-4">
          <Info className="text-indigo-500 shrink-0 mt-1" />
          <p className="text-sm text-indigo-900 leading-relaxed font-medium">
            {data.use}
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-700 p-8 flex items-center justify-center relative shadow-2xl min-h-[400px]">
        {/* Visual model for CT/PT/CVT */}
        {device === "CT" ? (
          <svg viewBox="0 0 420 280" className="w-full h-full max-h-[300px] drop-shadow-2xl">
            <motion.circle cx="210" cy="140" r="85" fill="#1e293b" stroke="#334155" strokeWidth="8"
               initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} />
            <circle cx="210" cy="140" r="45" fill="#0f172a" />
            
            <motion.line x1="40" y1="140" x2="380" y2="140" stroke="#f59e0b" strokeWidth="16" strokeLinecap="round"
               initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
            
            {/* Secondary winding wrapped around core */}
            {Array.from({ length: 14 }).map((_, i) => (
               <path key={i} d={`M 170 ${70 + i*10} L 250 ${70 + i*10 + 4}`} stroke="#fbbf24" strokeWidth="3" opacity="0.8" />
            ))}
            
            <text x="210" y="40" textAnchor="middle" fill="#94a3b8" fontSize="16" fontWeight="bold">CT Toroidal Core</text>
            <text x="210" y="135" textAnchor="middle" fill="#78350f" fontSize="14" fontWeight="bold">Primary Conductor</text>
          </svg>
        ) : device === "PT" ? (
          <svg viewBox="0 0 420 280" className="w-full h-full max-h-[300px] drop-shadow-2xl">
            <motion.rect x="100" y="50" width="220" height="180" rx="20" fill="none" stroke="#334155" strokeWidth="40"
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
            
            {/* HV COIL */}
            <rect x="70" y="80" width="50" height="120" rx="8" fill="#3b82f6" opacity="0.3" />
            <motion.path d="M 70 90 Q 120 100 70 110 T 70 130 T 70 150 T 70 170 T 70 190" fill="none" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
            <text x="95" y="40" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold" className="font-mono">HV IN</text>
            
            {/* LV COIL */}
            <rect x="300" y="100" width="50" height="80" rx="8" fill="#ec4899" opacity="0.3" />
            <motion.path d="M 300 110 Q 350 120 300 130 T 300 150 T 300 170" fill="none" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" />
            <text x="325" y="40" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold" className="font-mono">LV OUT</text>
            
            <text x="210" y="145" textAnchor="middle" fill="#94a3b8" fontSize="16" fontWeight="bold">Magnetic Core</text>
          </svg>
        ) : (
          <svg viewBox="0 0 420 320" className="w-full h-full max-h-[320px] drop-shadow-2xl">
            {/* Stack of Capacitors */}
            <motion.line x1="140" y1="40" x2="140" y2="240" stroke="#94a3b8" strokeWidth="4" />
            {Array.from({ length: 4 }).map((_, i) => (
              <g key={i}>
                <line x1="110" y1={70 + i*40} x2="170" y2={70 + i*40} stroke="#3b82f6" strokeWidth="6" />
                <line x1="110" y1={80 + i*40} x2="170" y2={80 + i*40} stroke="#3b82f6" strokeWidth="6" />
              </g>
            ))}
            <text x="140" y="25" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">Capacitor Stack</text>
            <text x="60" y="145" fill="#3b82f6" fontSize="12" fontWeight="bold">HV</text>

            {/* Tap Point */}
            <circle cx="140" cy="200" r="6" fill="#ec4899" />
            <line x1="140" y1="200" x2="220" y2="200" stroke="#94a3b8" strokeWidth="4" />
            
            {/* EM Unit */}
            <rect x="220" y="160" width="100" height="80" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="4" />
            <text x="270" y="150" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="bold">EM Unit</text>
            
            <path d="M 240 180 Q 255 190 240 200 T 240 220" fill="none" stroke="#ec4899" strokeWidth="4" />
            <path d="M 290 190 Q 300 200 290 210" fill="none" stroke="#10b981" strokeWidth="4" />
            
            <line x1="320" y1="200" x2="380" y2="200" stroke="#10b981" strokeWidth="4" />
            <text x="350" y="190" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="bold">LV OUT</text>
          </svg>
        )}
      </div>
    </div>
  );
}

function PartsExplorer() {
  const [active, setActive] = useState("Core");

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl bg-slate-900 shadow-2xl border border-slate-700 p-8 flex items-center justify-center relative min-h-[500px] overflow-hidden">
        {/* Dynamic Background Glow based on active part */}
        <motion.div 
          className="absolute inset-0 opacity-20"
          animate={{
            background: active === "Oil" ? "radial-gradient(circle, #3b82f6 0%, transparent 70%)" : 
                        active === "Core" ? "radial-gradient(circle, #f59e0b 0%, transparent 70%)" :
                        "radial-gradient(circle, #6366f1 0%, transparent 70%)"
          }}
          transition={{ duration: 1 }}
        />
        
        <div className="relative w-full max-w-[600px] aspect-video">
          <svg viewBox="0 0 800 500" className="w-full h-full drop-shadow-2xl">
            {/* Interactive Sub-components defined as SVG groups with framer-motion */}
            
            {/* Core */}
            <motion.g 
              onClick={() => setActive("Core")} className="cursor-pointer"
              whileHover={{ scale: 1.02 }} animate={{ opacity: active === "Core" ? 1 : 0.6 }}
            >
              <rect x="250" y="150" width="300" height="250" rx="10" fill="#cbd5e1" stroke={active === "Core" ? "#f59e0b" : "#475569"} strokeWidth="6" />
              <rect x="350" y="200" width="100" height="150" fill="#1e293b" />
            </motion.g>

            {/* LV Winding */}
            <motion.g 
              onClick={() => setActive("LV")} className="cursor-pointer"
              whileHover={{ scale: 1.05 }} animate={{ opacity: active === "LV" ? 1 : 0.6 }}
            >
              <rect x="230" y="180" width="40" height="190" rx="8" fill="#ef4444" opacity="0.9" />
              <rect x="530" y="180" width="40" height="190" rx="8" fill="#ef4444" opacity="0.9" />
            </motion.g>

            {/* HV Winding */}
            <motion.g 
              onClick={() => setActive("HV")} className="cursor-pointer"
              whileHover={{ scale: 1.05 }} animate={{ opacity: active === "HV" ? 1 : 0.6 }}
            >
              <rect x="200" y="170" width="100" height="210" rx="12" fill="none" stroke="#3b82f6" strokeWidth="12" strokeDasharray="4 8" />
              <rect x="500" y="170" width="100" height="210" rx="12" fill="none" stroke="#3b82f6" strokeWidth="12" strokeDasharray="4 8" />
            </motion.g>

            {/* Main Tank & Oil */}
            <motion.g 
              onClick={() => setActive("Tank")} className="cursor-pointer"
              whileHover={{ y: 2 }} animate={{ opacity: active === "Tank" || active === "Oil" ? 1 : 0.7 }}
            >
              <rect x="150" y="120" width="500" height="320" rx="20" fill={active === "Oil" ? "#bfdbfe" : "none"} fillOpacity="0.1" stroke="#64748b" strokeWidth="8" />
            </motion.g>

            {/* Bushings */}
            <motion.g 
              onClick={() => setActive("Bushing")} className="cursor-pointer"
              whileHover={{ y: -10 }} animate={{ opacity: active === "Bushing" ? 1 : 0.6 }}
            >
              <path d="M 220 120 L 220 40 L 240 40 L 240 120 Z" fill="#94a3b8" />
              <path d="M 210 60 L 250 60 M 210 80 L 250 80 M 210 100 L 250 100" stroke="#f1f5f9" strokeWidth="4" />
              
              <path d="M 520 120 L 520 20 L 550 20 L 550 120 Z" fill="#475569" />
              <path d="M 505 40 L 565 40 M 505 60 L 565 60 M 505 80 L 565 80 M 505 100 L 565 100" stroke="#f1f5f9" strokeWidth="6" />
            </motion.g>

            {/* Conservator & Pipe */}
            <motion.g 
              onClick={() => setActive("Conservator")} className="cursor-pointer"
              whileHover={{ scale: 1.02 }} animate={{ opacity: active === "Conservator" ? 1 : 0.6 }}
            >
              <circle cx="350" cy="50" r="30" fill="#94a3b8" />
              <rect x="350" y="20" width="150" height="60" fill="#94a3b8" />
              <circle cx="500" cy="50" r="30" fill="#94a3b8" />
              <path d="M 400 80 L 400 120" stroke="#64748b" strokeWidth="8" />
            </motion.g>

            {/* Buchholz */}
            <motion.g 
              onClick={() => setActive("Buchholz")} className="cursor-pointer"
              whileHover={{ scale: 1.2 }} animate={{ opacity: active === "Buchholz" ? 1 : 0.6 }}
            >
              <rect x="390" y="90" width="20" height="20" rx="4" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
            </motion.g>

            {/* Radiator */}
            <motion.g 
              onClick={() => setActive("Radiator")} className="cursor-pointer"
              whileHover={{ x: 10 }} animate={{ opacity: active === "Radiator" ? 1 : 0.6 }}
            >
              <rect x="670" y="160" width="60" height="240" fill="none" stroke="#64748b" strokeWidth="4" />
              {[0,1,2,3,4].map(i => (
                <rect key={i} x={675 + i*10} y="170" width="4" height="220" fill="#94a3b8" />
              ))}
              <path d="M 650 180 L 670 180 M 650 380 L 670 380" stroke="#64748b" strokeWidth="8" />
            </motion.g>
            
            {/* Breather */}
            <motion.g
              onClick={() => setActive("Breather")} className="cursor-pointer"
              whileHover={{ y: 5 }} animate={{ opacity: active === "Breather" ? 1 : 0.6 }}
            >
               <path d="M 500 80 L 500 110" stroke="#475569" strokeWidth="4" />
               <rect x="490" y="110" width="20" height="30" rx="4" fill="#38bdf8" />
               <circle cx="500" cy="145" r="5" fill="#bae6fd" />
            </motion.g>

          </svg>
        </div>
      </div>

      <div className="flex flex-col h-full space-y-4">
        <motion.div 
          key={active}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="rounded-3xl bg-gradient-to-br from-indigo-600 to-blue-700 p-8 text-white shadow-xl shadow-indigo-200"
        >
          <div className="flex items-center gap-3 text-indigo-200 mb-2 font-bold uppercase tracking-widest text-xs">
            <Search size={14} /> Component Details
          </div>
          <h3 className="text-3xl font-extrabold mb-4">{partDetails[active].title}</h3>
          <p className="text-indigo-50 leading-relaxed text-lg">{partDetails[active].text}</p>
        </motion.div>

        <div className="flex-1 rounded-3xl bg-white/60 backdrop-blur-md border border-slate-200 p-6 shadow-sm overflow-y-auto max-h-[400px]">
          <h4 className="font-bold text-slate-800 mb-4 px-2">Select to Inspect:</h4>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(partDetails).map(key => (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={`py-2 px-3 text-sm font-semibold rounded-xl text-left transition-all ${
                  active === key 
                    ? "bg-indigo-100 text-indigo-700 shadow-inner" 
                    : "hover:bg-slate-100 text-slate-600 border border-transparent hover:border-slate-200"
                }`}
              >
                {partDetails[key].title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FaultsAndDGA() {
  const [fault, setFault] = useState("High Energy Arcing");
  const data = dgaProfiles[fault];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <div className="rounded-3xl bg-white/60 backdrop-blur-xl border border-white/50 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-6">
            <AlertTriangle className="text-red-500" /> Dissolved Gas Analysis (DGA) Signatures
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-8">
            {Object.keys(dgaProfiles).map(type => (
              <button
                key={type}
                onClick={() => setFault(type)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  fault === type 
                    ? "bg-slate-900 text-white shadow-md transform scale-105" 
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="h-72 w-full mt-4 bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="gas" axisLine={false} tickLine={false} tick={{ fontWeight: 'bold', fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(226, 232, 240, 0.4)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={1000}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Stat label="Key Gas Indicator" value={data.reduce((max, obj) => obj.value > max.value ? obj : max, data[0]).gas} highlight={true} sub="Dominant gas for this fault mode" />
          <Stat label="Recommended Action" value={fault.includes("Arcing") ? "Trip/Isolate" : "Monitor & Sample"} sub="Based on IEEE C57.104 Guidelines" />
        </div>
      </div>

      <div className="rounded-3xl bg-gradient-to-b from-slate-800 to-slate-900 p-8 shadow-2xl text-white border border-slate-700 flex flex-col space-y-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3 pb-4 border-b border-slate-700">
          <Info className="text-indigo-400" /> Interpretation Guide
        </h3>
        
        <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="font-mono text-xl font-bold text-indigo-400 block mb-1">Hydrogen (H₂)</span>
            <span className="text-slate-300 text-sm">Low energy phenomena. Primary indicator for Corona (Partial Discharge). Present in almost all faults.</span>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="font-mono text-xl font-bold text-yellow-400 block mb-1">Methane & Ethane (CH₄ / C₂H₆)</span>
            <span className="text-slate-300 text-sm">Low temperature thermal faults in oil (&lt;300°C). Often indicates blocked cooling or overloaded contacts.</span>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="font-mono text-xl font-bold text-orange-400 block mb-1">Ethylene (C₂H₄)</span>
            <span className="text-slate-300 text-sm">High temperature thermal faults in oil (&gt;700°C). Severe localized hot-spots (e.g. circulating core currents).</span>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="p-4 rounded-2xl bg-red-900/40 border border-red-500/30">
            <span className="font-mono text-xl font-bold text-red-500 block mb-1">Acetylene (C₂H₂)</span>
            <span className="text-slate-300 text-sm">Extremely high temperatures (&gt;3000°C). Indicates sustained Arcing. Any trace amount is a severe warning!</span>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="font-mono text-xl font-bold text-amber-400 block mb-1">CO & CO₂</span>
            <span className="text-slate-300 text-sm">Indicates decomposition of Cellulose (Paper insulation). A high CO/CO₂ ratio signals active paper burning.</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function TransformerInteractiveSimulator() {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans selection:bg-indigo-200">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Header Section */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-10 text-white shadow-2xl"
        >
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-indigo-600 rounded-full blur-3xl opacity-30 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-purple-600 rounded-full blur-3xl opacity-20 pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-indigo-200 text-xs font-bold uppercase tracking-widest mb-6">
              <Zap size={14} /> Power Systems Engineering
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
              Interactive Power Transformer
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed font-medium">
              A state-of-the-art visual laboratory for electrical engineers. Explore electromagnetics, physical construction, and advanced diagnostics (DGA) in real-time.
            </p>
          </div>
        </motion.header>

        {/* Dynamic Navigation */}
        <div className="sticky top-[80px] z-50 flex flex-wrap gap-2 bg-white/60 p-2 rounded-2xl backdrop-blur-xl border border-white shadow-lg overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap transition-all rounded-xl ${
                activeTab === tab.id 
                  ? "text-white shadow-md" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabBadge"
                  className="absolute inset-0 bg-indigo-600 rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {tab.icon} {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="relative min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {activeTab === "Ideal" && <IdealTransformerSim />}
              {activeTab === "Auto" && <AutoTransformerSim />}
              {activeTab === "Instrument" && <InstrumentTransformersSim />}
              {activeTab === "Parts" && <PartsExplorer />}
              {activeTab === "Faults" && <FaultsAndDGA />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
