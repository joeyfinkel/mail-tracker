const MAX_FONT_SIZE = 21;
const TEXT_WIDTH = 54;

/** The shapes of a label across the bottom of a 64 by 64 icon. The rounded corners follow the icon's tile. */
export function getIconLabel(label: string) {
  return {
    background: '#FFB020',
    color: '#1D2466',
    fontFamily: 'Manrope, system-ui, Helvetica, Arial, sans-serif',
    // Capital letters are roughly three quarters as wide as the font size.
    fontSize: Math.min(MAX_FONT_SIZE, TEXT_WIDTH / (label.length * 0.75)),
    path: 'M0 41H64V49A15 15 0 0 1 49 64H15A15 15 0 0 1 0 49Z',
    textY: 52.5,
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

  const { background, color, fontFamily, fontSize, path, textY } = getIconLabel(label);
  const text = `<text x="32" y="${textY}" dy=".36em" text-anchor="middle" font-family="${fontFamily}" font-size="${fontSize}" font-weight="800" fill="${color}">${escapeXml(label)}</text>`;

  return svg.replace('</svg>', `<g transform="scale(${size / 64})"><path d="${path}" fill="${background}"/>${text}</g></svg>`);
}
