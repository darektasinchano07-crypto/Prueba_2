// TOTI wordmark. The "O" is an arched doorway with a setting sun at its sill —
// the same arch the visitor walks through on the facade.
export const LOGO_VB = [178, 64];

const T = (x) => `M${x} 0H${x + 44}V4.2H${x + 24.4}V64H${x + 19.6}V4.2H${x}Z`;

const ARCH =
  'M58 64V21A21 21 0 0 1 100 21V64Z' + // outer
  'M62.6 59.6V21A16.4 16.4 0 0 1 95.4 21V59.6Z'; // inner (evenodd hole)

const SUN = 'M70.4 59.6A8.6 8.6 0 0 1 87.6 59.6Z';
const I = 'M172 0H176.8V64H172Z';

export const LOGO_PATHS = [
  { d: T(0) + T(114) + ARCH + I, part: 'ink' },
  { d: SUN, part: 'sun' },
];

export function logoSVG({ cls = '', title = 'TOTI', sun = 'var(--gold)' } = {}) {
  return `<svg class="logo ${cls}" viewBox="0 0 ${LOGO_VB[0]} ${LOGO_VB[1]}" role="img" aria-label="${title}">
    <path d="${LOGO_PATHS[0].d}" fill="currentColor" fill-rule="evenodd"/>
    <path class="logo-sun" d="${SUN}" fill="${sun}"/>
  </svg>`;
}

// Arch outline for the loader (stroke-drawn).
export const ARCH_STROKE = 'M4 140V48A44 44 0 0 1 92 48V140';
