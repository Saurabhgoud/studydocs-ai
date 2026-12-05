function base(props) {
  return {
    width: props.size || 20,
    height: props.size || 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
}

export function IconDashboard(props) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" />
    </svg>
  );
}

export function IconDoc(props) {
  return (
    <svg {...base(props)}>
      <path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5Z" />
      <path d="M14 3.5v5h4.5" />
      <path d="M9 13.5h6M9 17h6" />
    </svg>
  );
}

export function IconBot(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 4V2.8" />
      <circle cx="12" cy="2.4" r="0.6" fill="currentColor" />
      <rect x="4.5" y="6.5" width="15" height="11" rx="3" />
      <circle cx="9.3" cy="11.6" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="11.6" r="0.7" fill="currentColor" stroke="none" />
      <path d="M9.5 14.8c.7.6 1.6.9 2.5.9s1.8-.3 2.5-.9" />
      <path d="M4.5 11H3M21 11h-1.5" />
    </svg>
  );
}

export function IconNote(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 20h8" />
      <path d="M16.9 4.6a2.1 2.1 0 0 1 3 3L8.5 19l-4 1 1-4Z" />
    </svg>
  );
}

export function IconQuiz(props) {
  return (
    <svg {...base(props)}>
      <path d="M9 6.5h11M9 12.5h11M9 18.5h11" />
      <path d="m3.5 6.8 1.2 1.2 2-2.2" />
      <path d="m3.5 12.8 1.2 1.2 2-2.2" />
      <path d="m3.5 18.8 1.2 1.2 2-2.2" />
    </svg>
  );
}

export function IconCards(props) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="7.5" width="13" height="13" rx="2.5" />
      <path d="M8 7.5v-1A2.5 2.5 0 0 1 10.5 4h8A2.5 2.5 0 0 1 21 6.5v8a2.5 2.5 0 0 1-2.5 2.5H16" />
    </svg>
  );
}

export function IconSettings(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9" />
      <circle cx="15" cy="7.5" r="2.1" />
      <circle cx="9" cy="16.5" r="2.1" />
    </svg>
  );
}

export function IconLogout(props) {
  return (
    <svg {...base(props)}>
      <path d="M14 4.5H7.5A1.5 1.5 0 0 0 6 6v12a1.5 1.5 0 0 0 1.5 1.5H14" />
      <path d="M10.5 12H21M17.8 8.8 21 12l-3.2 3.2" />
    </svg>
  );
}

export function IconSearch(props) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

export function IconMenu(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconClose(props) {
  return (
    <svg {...base(props)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function IconUpload(props) {
  return (
    <svg {...base(props)}>
      <path d="M7 18.5a4.8 4.8 0 0 1-.4-9.6 6 6 0 0 1 11.6 1.2A4.2 4.2 0 0 1 17.5 18.5" />
      <path d="M12 12.5v8M8.8 15.4 12 12.2l3.2 3.2" />
    </svg>
  );
}

export function IconArrowRight(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h15M14.5 6 20 12l-5.5 6" />
    </svg>
  );
}

export function IconChat(props) {
  return (
    <svg {...base(props)}>
      <path d="M20 4.8A1.8 1.8 0 0 0 18.2 3H5.8A1.8 1.8 0 0 0 4 4.8v9.4A1.8 1.8 0 0 0 5.8 16H9v4.2L14.4 16h3.8a1.8 1.8 0 0 0 1.8-1.8Z" />
      <circle cx="8.6" cy="9.5" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12" cy="9.5" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="9.5" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconTrophy(props) {
  return (
    <svg {...base(props)}>
      <path d="M7 4h10v5.5a5 5 0 0 1-10 0Z" />
      <path d="M7 5.5H4.5a2.5 2.5 0 0 0 2.6 4.4M17 5.5h2.5a2.5 2.5 0 0 1-2.6 4.4" />
      <path d="M12 14.5V17M8.5 20.5h7M12 17c-.6 1-1 2.2-1.2 3.5h2.4c-.2-1.3-.6-2.5-1.2-3.5Z" />
    </svg>
  );
}

export function IconSparkle(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9Z" />
      <path d="M18.6 15.6l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" />
    </svg>
  );
}

export function IconTrash(props) {
  return (
    <svg {...base(props)}>
      <path d="M4 6.5h16M9.5 6V4.8A.8.8 0 0 1 10.3 4h3.4a.8.8 0 0 1 .8.8V6M6.5 6.5l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12" />
      <path d="M10 10.5v6M14 10.5v6" />
    </svg>
  );
}

export function IconCap(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 5 2.8 9.3 12 13.6l9.2-4.3Z" />
      <path d="M6.5 11.3v4.2c0 1.2 2.5 2.7 5.5 2.7s5.5-1.5 5.5-2.7v-4.2" />
      <path d="M21.2 9.3v4.4" />
    </svg>
  );
}

export function IconRocket(props) {
  return (
    <svg {...base(props)}>
      <path d="M12 2.8c2.8 1.8 4.3 5 4.3 8.4l-4.3 4.3-4.3-4.3c0-3.4 1.5-6.6 4.3-8.4Z" />
      <circle cx="12" cy="9" r="1.9" />
      <path d="M7.7 13.2c-1.2.5-2 1.8-2.2 3.6l2.9-1M16.3 13.2c1.2.5 2 1.8 2.2 3.6l-2.9-1M10.5 17.5c.3 1.4.8 2.6 1.5 3.7.7-1.1 1.2-2.3 1.5-3.7" />
    </svg>
  );
}

export function IconBook(props) {
  return (
    <svg {...base(props)}>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7Z" />
      <path d="M5 18.5A1.5 1.5 0 0 1 6.5 17H19v3.5H6.5A1.5 1.5 0 0 1 5 19Z" />
    </svg>
  );
}
