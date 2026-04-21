import { Navbar } from './components/Navbar';
import { Welcome } from './components/Welcome';
import { Dock } from './components/Dock';
import { Windows } from './components/Windows';
import { BackgroundCanvas } from './components/BackgroundCanvas';

function App() {
  return (
    <div className="relative h-full w-full bg-space-void text-amber font-mono overflow-hidden no-select">
      <BackgroundCanvas />
      <Navbar />
      <main className="absolute inset-0 pt-7 pb-24 flex items-end justify-center pointer-events-none">
        <div className="flex flex-col items-center gap-1.5 select-none mb-4">
          <p className="text-[9px] text-amber/35 tracking-[0.5em] uppercase">
            Click any icon · or run
            <span className="mx-2 px-2 py-0.5 rounded border border-amber/25 text-amber/70 font-mono">open&nbsp;terminal</span>
          </p>
        </div>
      </main>
      <Windows />
      <Dock />
      <Welcome />
    </div>
  );
}

export default App;
