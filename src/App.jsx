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
      <main className="absolute inset-0 pt-7 pb-24 flex items-center justify-center pointer-events-none">
        <div className="flex flex-col items-center gap-2 select-none">
          <h1 className="font-heading text-5xl text-amber text-glow tracking-[0.22em] uppercase opacity-40">
            SativusCrocus
          </h1>
          <p className="text-[10px] text-amber/35 tracking-[0.5em] uppercase">
            Desktop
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
