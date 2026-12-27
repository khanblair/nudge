import { PALETTES } from './palettes';

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const modes = PALETTES.flatMap((p) => [
  { name: `${p.name} light`, c: p.light },
  { name: `${p.name} dark`, c: p.dark },
]);

// The limits are the ones in docs/ui-tokens.md.
describe.each(modes)('$name', ({ c }) => {
  it('keeps text readable', () => {
    for (const ink of [c.text, c.textMuted, c.warning]) expect(contrast(ink, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.text, c.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps marks and control borders visible', () => {
    for (const mark of [c.accent, c.success, c.danger, c.control]) {
      expect(contrast(mark, c.surface)).toBeGreaterThanOrEqual(3);
    }
  });
});
