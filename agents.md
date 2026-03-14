# AI Agent Generation Guidelines: SOTA Interactive Simulations

This document acts as the definitive guide and prompt template for AI models (like Gemini, ChatGPT, Claude) generating new JSX simulation files for this platform.

By adhering to these rules, the platform maintains a consistent, premium, "State-of-the-Art" (SOTA) user experience across all educational topics.

---

## 🎨 1. SOTA UX/UI Design Language

### Glassmorphism & Depth
- **Panels & Cards**: Use semi-transparent backgrounds with backdrop blur. Example: `bg-white/60 backdrop-blur-xl border border-white/50 shadow-sm` or for dark mode `bg-slate-900/50 backdrop-blur-md border-white/10`.
- **Glows**: Accentuate important sections with large, blurred, absolute-positioned div glows behind the main content. Example: `absolute w-96 h-96 bg-indigo-600 rounded-full blur-3xl opacity-20 pointer-events-none`.

### Typography & Colors
- **Palette**: Avoid flat primary colors. Use Tailwind's extensive palette. Leverage `slate` for neutral backgrounds, and vibrant tones like `emerald`, `indigo`, `cyan`, or `purple` for accents.
- **Text**: Use varying font weights. Headers should be `tracking-tight font-extrabold`. Use `font-mono` for technical variables and code-like data. Use gradient text for main titles: `bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200`.

### Animation & Interaction
- **Framer Motion**: *Must* be used for all structural transitions.
  - Page/Card entries: `initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}`.
  - Interactive states: Use `<motion.div whileHover={{ scale: 1.02 }} />`.
  - Tab transition badges: Use `<motion.div layoutId="activeTabIndicator" />` for smooth sliding tab markers.
- **Icons**: Always integrate `lucide-react` icons to provide semantic meaning to buttons, tabs, and headers.

### Layout Mechanics
- **Header**: Large, padded, usually dark-themed with the ambient blur glows mentioned above.
- **Navigation (Tabs)**: Must be `sticky top-[80px] z-50` (to clear the global app nav bar). Use a pill or blocked horizontal list of buttons.
- **Content Grid**: Often utilizes an asymmetrical grid for simulations vs. theory. Example: `grid gap-8 lg:grid-cols-[1.2fr_0.8fr]`.

---

## 🤖 2. The Universal Generation Prompt

Copy and paste the prompt below to any LLM when you want to create a new simulation. Fill in the `[TOPIC]` and `[SPECIFICS]` brackets.

```markdown
You are an expert Educational UX Engineer and Domain Expert. I need you to create a new interactive React simulation component for my educational platform. 

**Topic**: [INSERT TOPIC HERE, e.g., PID Controllers, Fourier Transforms, Quantum Sorting]
**Specific requirements**: [INSERT SPECIFICS HERE, e.g., "Must have an interactive SVG showing a spring-mass-damper system", "Needs sliders for Kp, Ki, Kd"]

**CRITICAL PLATFORM CONVENTIONS & STYLING**:
1. **Tech Stack**: Use React, Tailwind CSS (v4 compatible), `framer-motion`, `lucide-react`, and `recharts` (if charts are needed). 
2. **Single File Structure**: The entire simulation must be contained within a single `.jsx` file. Export the main component as the `default`. Do not use external CSS files, rely entirely on Tailwind utility classes.
3. **State of the Art (SOTA) Aesthetics**: 
   - Implement heavily glassmorphic layouts. Use classes like `bg-white/60 backdrop-blur-xl border border-white/50` for light cards, or `bg-slate-900/50 backdrop-blur-md` for dark focus areas.
   - Headers should have deep backgrounds with large, blurred color orbs in `absolute` positioning behind them (e.g., `blur-3xl opacity-20`).
   - Use gradient text for primary headings.
4. **Layout & Navigation**:
   - Wrap the main interface in a max-width container (`max-w-7xl mx-auto`).
   - If the topic is complex, break it down into interactive Tabs. 
   - The Tab bar must have `className="sticky top-[80px] z-50 ..."` so it stays visible but doesn't overlap the parent app's navigation.
   - Active tabs should utilize `<motion.div layoutId="uniqueTabName">` for smooth sliding background highlights.
5. **Interactive Core**:
   - Provide heavily visual, custom-built SVG graphics wrapped in `framer-motion` for animations. 
   - Use interactive `input[type="range"]` sliders mapped to React `useState` / `useMemo` to control the physics/math of the simulation in real-time.
   - Do NOT just spit out text. This is a *visual laboratory*. If describing a component, show it graphically and allow the user to click/hover it.
6. **Robustness**: Ensure the code does not rely on missing imports (e.g. no Shadcn UI generic imports, build your own styled divs).

Please generate the complete, production-ready React JSX code following these exact aesthetic and technical requirements.
```
