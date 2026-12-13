import { Navbar } from './components/Navbar';
import { lazy, Suspense } from 'react';
import { useAudioStore } from './stores/useAudioStore';
import { Dock } from './components/Dock';
import { Windows } from './components/Windows';

const Welcome = lazy(() => import('./components/Welcome'));
const BackgroundCanvas = lazy(() => import('./components/BackgroundCanvas'));
const lightMode =
  matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)').matches ||
  !document.createElement('canvas').getContext('webgl2');

function App() {
  const booted = useAudioStore((s) => s.isBooted);
  if (!lightMode && !booted) {
    return (
      <Suspense fallback={<a href="/">← Portfolio</a>}>
        <Welcome />
      </Suspense>
    );
  }
  return (
    <div className="relative h-full w-full  text-amber font-mono overflow-hidden no-select">
      {!lightMode && (
        <Suspense fallback={null}>
          <BackgroundCanvas />
        </Suspense>
      )}
      <Navbar />
      <main className="absolute inset-0 pt-7 pb-24 flex items-end justify-center pointer-events-none">
        <div className="flex flex-col items-center gap-1.5 select-none mb-4">
          <p className="text-[9px] text-amber/35 tracking-[0.5em] uppercase">
            Choose an app from the dock
          </p>
        </div>
      </main>
      <Windows />
      <Dock />
    </div>
  );
}

export default App;
