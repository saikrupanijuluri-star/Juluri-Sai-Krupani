import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Terminal } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans overflow-x-hidden">
      
      {/* Header */}
      <nav className="h-16 flex items-center justify-between px-6 md:px-8 bg-slate-900/50 border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-fuchsia-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)] shrink-0">
             <Terminal className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight uppercase hidden sm:block">Sonic<span className="text-cyan-400">Snake</span></span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Current Session</span>
            <span className="text-xl md:text-2xl font-mono text-cyan-400 font-bold">
              SCORE: {score.toString().padStart(4, '0')}
            </span>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-fuchsia-500/50 p-1 hidden md:flex shrink-0">
            <div className="w-full h-full bg-slate-800 rounded-full flex items-center justify-center text-xs">P1</div>
          </div>
        </div>
      </nav>

      {/* Main Grid */}
      <main className="flex-1 flex flex-col lg:flex-row p-4 md:p-6 gap-6 relative">
        <aside className="w-full lg:w-80 flex flex-col gap-4">
          <div className="flex-1 bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Now Playing</h3>
            <MusicPlayer />
          </div>
        </aside>

        <section className="flex-1 flex flex-col items-center justify-center">
            <SnakeGame onScoreChange={setScore} />
        </section>

        <aside className="w-full lg:w-80 flex flex-col gap-4">
          <div className="flex-1 bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Telemetry Data</h3>
            <div className="space-y-4 text-slate-300 text-sm">
                <div className="flex items-start gap-4 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                  <span className="text-cyan-400 font-bold font-mono text-xs mt-0.5">01</span>
                  <p className="text-xs"><span className="text-white font-bold">W A S D</span> or <span className="text-white font-bold">ARROWS</span> to maneuver.</p>
                </div>
                <div className="flex items-start gap-4 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                  <span className="text-cyan-400 font-bold font-mono text-xs mt-0.5">02</span>
                  <p className="text-xs"><span className="text-white font-bold">SPACE</span> to pause/resume physics.</p>
                </div>
                <div className="flex items-start gap-4 p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                  <span className="text-cyan-400 font-bold font-mono text-xs mt-0.5">03</span>
                  <p className="text-xs">Eat <span className="text-fuchsia-400 font-bold">Neon Orbs</span> to grow and increase your score.</p>
                </div>
            </div>
          </div>
          <div className="h-32 bg-gradient-to-br from-cyan-900/40 to-slate-900/40 border border-cyan-500/20 backdrop-blur-lg rounded-2xl p-4 flex flex-col justify-center">
            <span className="text-[10px] uppercase text-cyan-400 mb-1">Energy Core Status</span>
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full w-[65%] bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
            </div>
            <span className="text-xs mt-2 text-slate-400">Sync rate: 98.4%</span>
          </div>
        </aside>
      </main>

    </div>
  );
}
