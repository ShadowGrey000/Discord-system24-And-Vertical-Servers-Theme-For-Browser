(() => {
  'use strict';
  const controls = {
    fontSize: { min: 12, max: 18, value: 14, unit: 'px', css: '--d24-font-size' },
    spacing: { min: 8, max: 24, value: 12, unit: 'px', css: '--d24-spacing' },
    borderWidth: { min: 1, max: 3, value: 2, unit: 'px', css: '--d24-border-width' },
    lightBrightness: { min: 10, max: 100, value: 75, unit: '%', css: '--d24-light-brightness' },
    lightSpeed: { min: 25, max: 300, value: 100, unit: '%', css: '--d24-light-speed' }
  };
  // Each style brings its own accent and border until the user picks another.
  const styles = {
    classic: { accent: 'purple', borderWidth: 2 },
    hud: { accent: 'cyan', borderWidth: 1 }
  };
  // A color setting is one of these names or any '#rrggbb'. An empty light color follows the accent.
  const swatches = { purple: '#b388ff', green: '#50c878', cyan: '#79c7d6', red: '#ff4545', amber: '#ffab40' };
  const isHex = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const hex = value => Object.hasOwn(swatches, value) ? swatches[value] : value;
  const color = (value, fallback) => Object.hasOwn(swatches, value) ? value : isHex(value) ? value.toLowerCase() : fallback;
  const defaults = { enabled: true, horizontal: true, labels: true, glow: false, style: 'classic', motion: true, pause: false, cursor: true,
    accent: styles.classic.accent, lightColor: '',
    ...Object.fromEntries(Object.entries(controls).map(([key, spec]) => [key, spec.value])) };
  function normalize(value) {
    const values = value && typeof value === 'object' ? value : {};
    const result = { enabled: values.enabled !== false, horizontal: values.horizontal !== false,
      labels: values.labels !== false, glow: values.glow === true,
      style: Object.hasOwn(styles, values.style) ? values.style : 'classic', motion: values.motion !== false, pause: values.pause === true, cursor: values.cursor !== false,
      accent: color(values.accent, 'purple'), lightColor: color(values.lightColor, '') };
    for (const [key, spec] of Object.entries(controls)) {
      const number = Number(values[key] ?? spec.value);
      result[key] = Number.isFinite(number) ? Math.max(spec.min, Math.min(spec.max, Math.round(number))) : spec.value;
    }
    return result;
  }
  function withStyle(settings, style) {
    const result = { ...settings, style };
    for (const [key, value] of Object.entries(styles[style])) if (settings[key] === styles[settings.style][key]) result[key] = value;
    return result;
  }
  globalThis.D24 = { defaults, controls, isHex, hex, normalize, withStyle };
})();
