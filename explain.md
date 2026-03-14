# Interactive Simulations Platform Guide

This document explains step-by-step how a new Vite-React application is set up, alongside a high-level overview of how the current Interactive Simulations platform auto-discovers and renders your components end-to-end.

---

## 1. How to Setup a New Vite-React Project (From Scratch)

If you ever need to create another modern React workspace using Vite, follow these standard steps:

### Step 1: Scaffolding with Vite
Vite is a fast build tool and development server. You can initialize a new React project by running:
```bash
npx create-vite@latest my-app --template react
cd my-app
```
*(Note for this project: We specifically ensured Vite `^6.0.0` was used to ensure compatibility with Tailwind CSS v4's Vite plugin without needing legacy peer dependencies).*

### Step 2: Install Base Dependencies
Install standard React packages and anything missing:
```bash
npm install
```

### Step 3: Setup Tailwind CSS (v4)
Tailwind makes it easy to add minimal and beautiful UI styles.
```bash
npm install tailwindcss @tailwindcss/vite
```
In your `vite.config.js`, integrate it as a plugin:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```
Finally, open your `src/index.css` and simply add:
```css
@import "tailwindcss";
```

### Step 4: Install Extra Application Libraries
For building interactive interfaces, router-based navigation, and beautiful icons/charts, we install:
```bash
npm install react-router-dom lucide-react recharts framer-motion
```

---

## 2. End-to-End Flow of the Current Application

This simulation workspace was intentionally designed to be **Zero-Config**. You should just be able to write `.jsx` files and have them instantly appear. Here is the flow of how that is achieved:

### A. The Entry Point
1. **`index.html`**: The HTML shell that Vite serves directly to the browser. It injects a script tag pointing to `src/main.jsx`.
2. **`src/main.jsx`**: This is the React bootstrapper. It imports your global CSS (`index.css`), establishes React's `StrictMode`, and mounts the root `<App />` component into the DOM.

### B. Core Application Logic (`src/App.jsx`)
This file is the brain of the platform. Here is how it functions to build your library:

1. **Auto-Discovery via Vite Glob Imports**: 
   Instead of manually importing every simulation file you make, Vite provides `import.meta.glob('../jsx-simulations/**/*.{jsx,tsx}')`. 
   When the app builds, Vite automatically scans the `jsx-simulations` folder and creates a map of all relative file paths to dynamic import functions.

2. **Route and Metadata Generation**:
   The script iterates over all discovered file paths and extracts metadata:
   - It strips out the folder prefix (`../jsx-simulations/`) and file extensions to generate a clean URL ID.
   - It intelligently checks if the simulation is inside a sub-folder. If so, it uses that folder name as a **Category/Group**.
   - It maps everything to a React element loaded lazily via `React.lazy()`.

3. **The Index Page (Library Dashboard)**:
   At the root route `/`, the `<IndexPage />` component iterates over the grouped array of routes and renders UI cards. It uses `lucide-react` icons (like `Folder` and `PlayCircle`) combined with Tailwind classes to create a minimal, dynamic hover-friendly look.

4. **Dynamic Routing and Rendering**:
   When a user clicks on a simulation card, `react-router-dom` handles the navigation to `/simulations/[your-file-name]`.
   - The `<SimulationLayout />` renders a sticky "Back to Library" navbar at the top of the browser.
   - Using React's `<Suspense>` fallback, it shows a loading spinner briefly, and then renders the exact simulation component you built!

---

## 3. How to Add a New Simulation

Because of the auto-discovery flow mentioned above, adding a new topic requires zero wiring or routing setup.

1. **Create the File**: 
   Inside `jsx-simulations/`, create a new file like `capacitor_basics.jsx`.
   *(Optional)*: If you want it grouped under a category, create a folder for it (e.g., `jsx-simulations/electrical/capacitor_basics.jsx`).
2. **Write Your React Code**:
   Build your interactive simulation utilizing hooks (`useState`, `useMemo`), `recharts`, and `framer-motion`. Ensure your main component is assigned as a default export (`export default function CapacitorBasics()`).
3. **Save and View**:
   The moment you hit save, Vite’s Hot Module Reloading (HMR) will kick in, and your new simulation will populate as a card inside the Local Library Dashboard instantly!
