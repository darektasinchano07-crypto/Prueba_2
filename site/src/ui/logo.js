// TOTI wordmark — geometric, monoline, wide-set. Drawn on a 40-unit cap height
// so it stays crisp at any size. The O is a perfect circle (the "sun" of the club).
export const LOGO_VB = [156, 40];

export function logoSVG({ title = 'TOTI' } = {}) {
  return `<svg class="logo" viewBox="0 0 ${LOGO_VB[0]} ${LOGO_VB[1]}" role="img" aria-label="${title}">
    <g fill="currentColor">
      <rect x="0" y="0" width="30" height="3.2"/><rect x="13.4" y="0" width="3.2" height="40"/>
      <path fill-rule="evenodd" d="M68 0a20 20 0 1 1 0 40a20 20 0 1 1 0-40Zm0 3.2a16.8 16.8 0 1 0 0 33.6a16.8 16.8 0 1 0 0-33.6Z"/>
      <rect x="104" y="0" width="30" height="3.2"/><rect x="117.4" y="0" width="3.2" height="40"/>
      <rect x="152.8" y="0" width="3.2" height="40"/>
    </g>
  </svg>`;
}
