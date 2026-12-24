// Turns the plugin's settings into CSS that overrides the options in
// theme/system24-shadow-hub.theme.css. Kept free of Vencord imports so it can be tested on its own.
export const swatches = { cyan: "#79c7d6", red: "#ff4545", green: "#50c878", purple: "#b388ff", amber: "#ffab40" };

export const defaults = {
    accent: swatches.cyan,
    movingLights: true,
    pauseUnfocused: false,
    lightColor: "",
    lightBrightness: 75,
    lightSpeed: 1,
    accentCursor: true,
    mouseTail: true,
    clickRipple: true,
    panelOpacity: 84,
    panelSpacing: 12,
    borderThickness: 1,
    topServers: true,
    serverIconSize: 48,
    panelLabels: true,
    transparentCalls: true
};

const isColor = value => /^#[0-9a-f]{6}$/i.test(value);
const number = (value, min, max, fallback) => Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
const onOff = value => value ? "on" : "off";

const arrow = (color, opacity) => `<path d='M2 2v22l6.5-5.8L13 26l3.4-1.8-4.5-7.7H21z' fill='#0c0c0c' stroke='${color}' stroke-width='1.8'/><path d='M4.5 6.2v12.2l3.9-3.6h6.8z' fill='${color}' opacity='${opacity}'/>`;
const svg = (size, view, body) => `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${view} ${view}'>${body}</svg>`.replace(/[<>#]/g, encodeURIComponent)}")`;

// The variables the theme sets for each of its own accents.
export function accentVariables(color) {
    const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));
    return {
        "--hub-accent": color,
        "--hub-accent-rgb": rgb.join(" "),
        "--hub-accent-bg": `color-mix(in srgb, ${color} 18%, #0c0c0c)`,
        "--hub-cursor": svg(26, 28, arrow(color, ".26")),
        "--hub-cursor-press": svg(32, 32, `<rect x='1.5' y='1.5' width='15' height='15' fill='${color}' fill-opacity='.2' stroke='${color}' stroke-width='1.4'/><g transform='translate(7.14 7.14) scale(.9286)'>${arrow(color, ".6")}</g>`)
    };
}

export function themeCss(settings) {
    const value = { ...defaults, ...settings };
    const accent = isColor(value.accent) ? value.accent.toLowerCase() : defaults.accent;
    const swatch = Object.keys(swatches).find(name => swatches[name] === accent);
    const root = {
        "--shadow-hub-animations": onOff(value.movingLights),
        "--shadow-hub-pause-unfocused": onOff(value.pauseUnfocused),
        "--shadow-hub-light-brightness": number(value.lightBrightness, 0, 100, defaults.lightBrightness) + "%",
        "--shadow-hub-light-speed": number(value.lightSpeed, 0.1, 5, defaults.lightSpeed),
        "--shadow-hub-cursor": onOff(value.accentCursor),
        "--shadow-hub-panel-opacity": number(value.panelOpacity, 0, 100, defaults.panelOpacity) + "%"
    };
    const body = {
        "--gap": number(value.panelSpacing, 0, 40, defaults.panelSpacing) + "px",
        "--border-thickness": number(value.borderThickness, 0, 6, defaults.borderThickness) + "px",
        "--horizontal-servers": onOff(value.topServers),
        "--server-icon-size": number(value.serverIconSize, 24, 72, defaults.serverIconSize) + "px",
        "--panel-labels": onOff(value.panelLabels),
        "--transparent-calls": onOff(value.transparentCalls)
    };
    if (isColor(value.lightColor)) root["--shadow-hub-light-color"] = value.lightColor;
    if (swatch) root["--shadow-hub-accent"] = swatch;
    else Object.assign(body, accentVariables(accent));
    const block = (selector, variables) => `${selector} {\n${Object.entries(variables).map(([name, text]) => `    ${name}: ${text};`).join("\n")}\n}\n`;
    // One step more specific than the theme's own :root and body blocks.
    return block(":root:root", root) + block("html body", body);
}
