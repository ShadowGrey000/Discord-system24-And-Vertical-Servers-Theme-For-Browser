(() => {
  'use strict';
  const controls = {
    fontSize: { min: 12, max: 18, value: 14, unit: 'px', css: '--d24-font-size' },
    spacing: { min: 8, max: 24, value: 12, unit: 'px', css: '--d24-spacing' },
    borderWidth: { min: 1, max: 3, value: 2, unit: 'px', css: '--d24-border-width' }
  };
  // Each style brings its own accent and border until the user picks another.
  const styles = {
    classic: { accent: 'purple', borderWidth: 2 },
    hud: { accent: 'cyan', borderWidth: 1 }
  };
  const accents = ['purple', 'green', 'cyan', 'red', 'amber'];
  const defaults = { enabled: true, horizontal: true, labels: true, glow: false, style: 'classic', motion: true, pause: false, cursor: true,
    accent: styles.classic.accent,
    ...Object.fromEntries(Object.entries(controls).map(([key, spec]) => [key, spec.value])) };
  function normalize(value) {
    const values = value && typeof value === 'object' ? value : {};
    const result = { enabled: values.enabled !== false, horizontal: values.horizontal !== false,
      labels: values.labels !== false, glow: values.glow === true,
      style: Object.hasOwn(styles, values.style) ? values.style : 'classic', motion: values.motion !== false, pause: values.pause === true, cursor: values.cursor !== false,
      accent: accents.includes(values.accent) ? values.accent : 'purple' };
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
  globalThis.D24 = { defaults, controls, normalize, withStyle };
})();
