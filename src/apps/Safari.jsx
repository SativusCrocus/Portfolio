import { profile, projects } from '../projects';
import { useWindowStore } from '../stores/useWindowStore';

export function Safari() {
  const open = useWindowStore(s => s.open);
  return (
    <div className="h-full overflow-auto text-amber-glow">
      <header className="p-4 border-b border-amber/20 text-center text-xs">
        <a href={profile} target="_blank" rel="noreferrer">
          github.com/SativusCrocus ↗
        </a>
      </header>
      <section className="p-5">
        <h2 className="text-2xl mb-2">Selected repositories</h2>
        <p className="text-sm mb-6">Explore the source and read the engineering notes on GitHub.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(project => (
            <a key={project.name} href={project.url} target="_blank" rel="noreferrer"
              className="glass rounded-xl p-4 hover:bg-amber/20 focus:bg-amber/20">
              <h3 className="text-lg">{project.name} ↗</h3>
              <p className="text-sm my-3">{project.summary}</p>
              <span className="text-xs text-amber">{project.stack.join(' · ')}</span>
            </a>
          ))}
        </div>
        <button className="mt-6 underline text-sm"
          onClick={() => open('finder', { title: 'Finder', width: 780, height: 520 })}>
          Browse recent repositories in Finder →
        </button>
      </section>
    </div>
  );
}
