import { useWindowStore } from '../stores/useWindowStore';
import { Window } from './Window';
import { APP_ICONS, FinderIcon, TerminalIcon, SafariIcon, ResumeIcon, ContactIcon } from './appIcons';
import { Safari } from '../apps/Safari';
import { Resume } from '../apps/Resume';
import { Finder } from '../apps/Finder';
import { Contact } from '../apps/Contact';
import { FileWindow } from '../apps/FileWindow';
import { Terminal } from '../apps/Terminal';

const Placeholder = ({ name, step }) => (
  <div className="h-full flex flex-col items-center justify-center gap-3 p-8 text-center">
    <h2 className="font-heading text-2xl text-amber text-glow uppercase tracking-[0.2em]">
      {name}
    </h2>
    <p className="text-[11px] text-amber/55 tracking-[0.25em] uppercase">
      Rendering stub · Step&nbsp;{step}
    </p>
  </div>
);

const APP_COMPONENTS = {
  finder: Finder,
  safari: Safari,
  resume: Resume,
  contact: Contact,
  terminal: Terminal,
  file: FileWindow,
};

const FILE_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M5 2 L12 2 L16 6 L16 18 L5 18 Z" />
    <path d="M12 2 L12 6 L16 6" />
  </svg>
);

export function Windows() {
  const windows = useWindowStore((s) => Object.values(s.windows));

  return (
    <>
      {windows.map((w) => {
        const Comp = APP_COMPONENTS[w.appId] ?? (() => <Placeholder name={w.title} step="?" />);
        const icon = APP_ICONS[w.appId] ?? (w.appId === 'file' ? FILE_ICON : null);
        return (
          <Window key={w.id} id={w.id} title={w.title} icon={icon}>
            <Comp payload={w.payload} windowId={w.id} />
          </Window>
        );
      })}
    </>
  );
}

export default Windows;
