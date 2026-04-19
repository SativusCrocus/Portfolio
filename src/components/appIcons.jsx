export const FinderIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" {...props}>
    <circle cx="16" cy="16" r="11" strokeWidth="1.3" opacity="0.25" />
    <circle cx="16" cy="16" r="11" strokeWidth="1.6" />
    <ellipse cx="16" cy="16" rx="14.5" ry="4.2" strokeWidth="1.1" opacity="0.75" transform="rotate(-22 16 16)" />
    <circle cx="12" cy="13.5" r="1.2" fill="currentColor" />
    <circle cx="20" cy="13.5" r="1.2" fill="currentColor" />
    <path d="M12 20c1.3 1.6 2.6 2.4 4 2.4s2.7-.8 4-2.4" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const TerminalIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" {...props}>
    <rect x="3.5" y="5.5" width="25" height="21" rx="2.4" strokeWidth="1.5" />
    <path d="M8 14l4 3-4 3" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="14" y1="21" x2="23" y2="21" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="6.5" cy="8.5" r="0.7" fill="currentColor" />
    <circle cx="9" cy="8.5" r="0.7" fill="currentColor" />
    <circle cx="11.5" cy="8.5" r="0.7" fill="currentColor" />
  </svg>
);

export const SafariIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" {...props}>
    <circle cx="16" cy="16" r="12" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="1.6" fill="currentColor" />
    <g transform="rotate(38 16 16)">
      <path d="M16 5 L18.2 16 L16 22 Z" fill="currentColor" opacity="0.9" />
      <path d="M16 27 L13.8 16 L16 10 Z" fill="currentColor" opacity="0.45" />
    </g>
    <circle cx="16" cy="5.5" r="0.8" fill="currentColor" />
    <circle cx="16" cy="26.5" r="0.8" fill="currentColor" />
  </svg>
);

export const ResumeIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" {...props}>
    <path d="M8 4 L20 4 L25.5 9.5 L25.5 28 L8 28 Z" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M20 4 L20 9.5 L25.5 9.5" strokeWidth="1.5" strokeLinejoin="round" />
    <line x1="11" y1="14" x2="22" y2="14" strokeWidth="1.3" strokeLinecap="round" />
    <line x1="11" y1="18" x2="22" y2="18" strokeWidth="1.3" strokeLinecap="round" />
    <line x1="11" y1="22" x2="17.5" y2="22" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const ContactIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" {...props}>
    <rect x="4" y="7.5" width="24" height="17" rx="2.2" strokeWidth="1.5" />
    <path d="M4 9.5 L16 18 L28 9.5" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M4 23 L12 17" strokeWidth="1.3" opacity="0.6" />
    <path d="M28 23 L20 17" strokeWidth="1.3" opacity="0.6" />
  </svg>
);

export const APP_ICONS = {
  finder:   <FinderIcon />,
  terminal: <TerminalIcon />,
  safari:   <SafariIcon />,
  resume:   <ResumeIcon />,
  contact:  <ContactIcon />,
};
