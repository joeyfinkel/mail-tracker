const MAX_FONT_SIZE = 11;
const TEXT_WIDTH = 32;

/** The shapes of a diagonal ribbon across the top right corner of a 64 by 64 icon. */
export function getIconLabel(label: string) {
  return {
    background: '#FFB020',
    color: '#1D2466',
    fontFamily: 'Manrope, system-ui, Helvetica, Arial, sans-serif',
    // Capital letters are roughly three quarters as wide as the font size.
    fontSize: Math.min(MAX_FONT_SIZE, TEXT_WIDTH / (label.length * 0.75)),
    path: 'M26 0H43L64 21V38Z',
    textTransform: 'translate(49.25 14.75) rotate(45)',
  };
}

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

/** Adds a label, such as "DEV", to any square SVG icon. Returns the icon unchanged when there is no label. */
export function addIconLabel(svg: string, label: string | undefined) {
  const size = Number(svg.match(/viewBox="0 0 ([\d.]+) /)?.[1]);

  if (!label) {
    return svg;
  }

  if (!size) {
    throw new Error('The icon needs a viewBox that starts at 0 0');
  }

  const { background, color, fontFamily, fontSize, path, textTransform } = getIconLabel(label);
  const text = `<text transform="${textTransform}" dy=".36em" text-anchor="middle" font-family="${fontFamily}" font-size="${fontSize}" font-weight="800" fill="${color}">${escapeXml(label)}</text>`;

  return svg.replace('</svg>', `<g transform="scale(${size / 64})"><path d="${path}" fill="${background}"/>${text}</g></svg>`);
}
