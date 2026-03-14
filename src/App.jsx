import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { BookOpen, Folder, PlayCircle, ArrowLeft, Layers } from 'lucide-react';
import './index.css';

// Dynamically import all JSX/TSX components in jsx-simulations folder
const modules = import.meta.glob('../jsx-simulations/**/*.{jsx,tsx}');

// Transform paths into usable route objects
const routes = Object.keys(modules).map((path) => {
  // e.g., "../jsx-simulations/transformer_interactive_simulator.jsx" -> "transformer_interactive_simulator"
  const cleanPath = path
    .replace('../jsx-simulations/', '')
    .replace(/\.jsx?$|\.tsx?$/, '');
    
  // Subfolders parsing
  const parts = cleanPath.split('/');
  const name = parts.pop();
  const folderPath = parts.length > 0 ? parts.join('/') : '';
  
  // Format title
  const formatName = (str) =>
    str
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const title = formatName(name);
  const folder = folderPath ? formatName(folderPath) : 'Electrical Engineering';
  
  return {
    id: cleanPath,
    path: cleanPath,
    title,
    folder,
    Component: lazy(modules[path]), // Load dynamically
  };
});

// Group simulations by folder for a clean UI
const groupedRoutes = routes.reduce((acc, route) => {
  if (!acc[route.folder]) acc[route.folder] = [];
  acc[route.folder].push(route);
  return acc;
}, {});

function IndexPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-14 text-center">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Interactive Simulations Library
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Discover and experiment with complex concepts through visual, interactive models.
          </p>
        </header>

        <main className="space-y-12">
          {Object.entries(groupedRoutes)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([folder, items]) => (
            <section key={folder}>
              <div className="flex items-center gap-3 mb-6 pb-2 border-b border-slate-200">
                {folder === 'Electrical Engineering' ? <Layers className="text-slate-400 w-6 h-6" /> : <Folder className="text-blue-500 w-6 h-6 fill-blue-500/10" />}
                <h2 className="text-2xl font-bold text-slate-800">
                  {folder}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={`/simulations/${item.id}`}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 hover:shadow-lg hover:ring-blue-300 transition-all duration-300"
                  >
                    <div className="absolute top-0 left-0 w-2 bg-blue-500 h-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500 line-clamp-2">
                         Interactive application to explore {item.title.toLowerCase()}.
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between text-sm font-medium text-blue-600">
                      <span className="flex items-center gap-2">
                        <PlayCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        Open Simulation
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 relative duration-300">
                        &rarr;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
          {routes.length === 0 && (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <Layers className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900">No simulations found</h3>
              <p className="mt-1 text-slate-500">Add a .jsx or .tsx file inside the `jsx-simulations/` directory to get started.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function SimulationLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navigation Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors bg-slate-50 hover:bg-slate-100 py-2 px-4 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Library
            </Link>
          </div>
        </div>
      </div>
      
      {/* Render Dynamic Content */}
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
               <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
               <div className="text-lg font-medium text-slate-600 animate-pulse">Loading simulation...</div>
            </div>
          }
        >
          <Routes>
            {routes.map((route) => (
              <Route
                key={route.id}
                path={route.path}
                element={<route.Component />}
              />
            ))}
            <Route path="*" element={<div className="p-12 text-center text-slate-500">Simulation not found.</div>} />
          </Routes>
        </Suspense>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/simulations/*" element={<SimulationLayout />} />
      </Routes>
    </Router>
  );
}

export default App;
