// Replace each placeholder with a page-relative path, e.g. "photos/awards/certificate.webp".
window.AWARDS = [
  { image: certificatePlaceholder(1, "#89621d"), title: "Frame 1", alt: "Frame 1 placeholder certificate with a gold border" },
  { image: certificatePlaceholder(2, "#425f70"), title: "Frame 2", alt: "Frame 2 placeholder certificate with a blue border" },
  { image: certificatePlaceholder(3, "#764337"), title: "Frame 3", alt: "Frame 3 placeholder certificate with a russet border" },
  { image: certificatePlaceholder(4, "#514465"), title: "Frame 4", alt: "Frame 4 placeholder certificate with a violet border" },
  { image: certificatePlaceholder(5, "#406256"), title: "Frame 5", alt: "Frame 5 placeholder certificate with a green border" },
];

function certificatePlaceholder(number: number, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="510" viewBox="0 0 720 510">
    <rect width="720" height="510" fill="#fffdf6"/>
    <g fill="none" stroke="${accent}">
      <rect x="6" y="6" width="708" height="498" stroke-width="4"/>
      <rect x="15" y="15" width="690" height="480"/>
      <path stroke-width="2" d="M26 66q40 0 40-40h588q0 40 40 40v378q-40 0-40 40H66q0-40-40-40Z"/>
      <path d="M180 220h360M145 310h430M192 325h336M108 418h144M468 418h144" opacity=".65" stroke-width="2"/>
    </g>
    <g text-anchor="middle" fill="${accent}">
      <path d="M360 54l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z"/>
      <text x="360" y="154" font-family="Georgia,serif" font-size="52" letter-spacing="5">CERTIFICATE</text>
      <text x="360" y="191" font-family="Arial,sans-serif" font-size="17" letter-spacing="6">OF RECOGNITION</text>
      <text x="360" y="277" font-family="Georgia,serif" font-style="italic" font-size="48">Frame ${number}</text>
      <path d="M339 404l-12 52 18-12 10 15 5-50 5 50 10-15 18 12-12-52Z"/>
    </g>
    <circle cx="360" cy="391" r="36" fill="#eed08a" stroke="#aa7932" stroke-width="4"/>
    <circle cx="360" cy="391" r="26" fill="#c89b47" stroke="#fff6cd" stroke-width="3"/>
    <path d="M360 372l5 13 14 1-11 9 3 14-11-8-11 8 3-14-11-9 14-1Z" fill="#fff6cd"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
