import { Routes, Route, Link as RouterLink } from "react-router-dom";
import { Activity } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";

export default function App() {
  return (
    <div className="min-h-screen bg-ink-950">
      <header className="border-b border-ink-800">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4 sm:px-6">
          <RouterLink to="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-signal">
              <Activity size={16} className="text-ink-950" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-ink-100">
              Signal
            </span>
          </RouterLink>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/links/:id" element={<Analytics />} />
        </Routes>
      </main>
    </div>
  );
}
