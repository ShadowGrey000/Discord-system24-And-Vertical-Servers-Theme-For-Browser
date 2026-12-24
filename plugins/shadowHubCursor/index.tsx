import { definePluginSettings } from "@api/Settings";
import { managedStyleRootNode } from "@api/Styles";
import { Button } from "@components/Button";
import { Heading } from "@components/Heading";
import { openPluginModal } from "@components/settings/tabs";
import { SettingsSection } from "@components/settings/tabs/plugins/components/Common";
import { createAndAppendStyle } from "@utils/css";
import definePlugin, { OptionType } from "@utils/types";

import { defaults, swatches, themeCss } from "./controls";
import { createCursorEffects } from "./effects";

let effects: ReturnType<typeof createCursorEffects> | undefined;
let style: HTMLStyleElement | undefined;

function apply() {
    if (!style || !effects) return;
    style.textContent = themeCss(settings.store);
    effects.enabled.tail = settings.store.mouseTail;
    effects.enabled.ripple = settings.store.clickRipple;
}

function ColorSetting({ id, name, description, automatic }: { id: "accent" | "lightColor"; name: string; description: string; automatic?: string; }) {
    const value = settings.use([id])[id] as string;
    const { accent } = settings.use(["accent"]);
    const button = (selected: boolean) => ({
        height: 28,
        minWidth: 28,
        padding: 0,
        cursor: "inherit",
        border: "1px solid var(--border-normal, #555)",
        outline: selected ? "2px solid var(--text-default, #fff)" : "none",
        outlineOffset: 2
    });

    return (
        <SettingsSection name={name} id={id} description={description}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: "4px 2px" }}>
                {automatic && (
                    <button
                        type="button"
                        aria-pressed={!value}
                        style={{ ...button(!value), padding: "0 10px", background: "transparent", color: "var(--text-default, #ddd)", font: "inherit" }}
                        onClick={() => settings.store[id] = ""}
                    >{automatic}</button>
                )}
                {Object.entries(swatches).map(([label, color]) => (
                    <button
                        key={label}
                        type="button"
                        title={label}
                        aria-label={label}
                        aria-pressed={value === color}
                        style={{ ...button(value === color), background: color }}
                        onClick={() => settings.store[id] = color}
                    />
                ))}
                <label style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-default, #ddd)" }}>
                    <input
                        type="color"
                        value={value || accent}
                        style={{ ...button(!!value && !Object.values(swatches).includes(value)), width: 44, background: "transparent" }}
                        onChange={event => settings.store[id] = event.currentTarget.value}
                    />
                    Any color
                </label>
            </div>
        </SettingsSection>
    );
}

const title = (text: string) => ({ type: OptionType.COMPONENT, component: () => <Heading tag="h4">{text}</Heading> }) as const;
const toggle = (key: keyof typeof defaults, displayName: string, description: string) =>
    ({ type: OptionType.BOOLEAN, displayName, description, default: defaults[key] as boolean, onChange: apply }) as const;
const slider = (key: keyof typeof defaults, displayName: string, description: string, markers: number[], unit: string, stickToMarkers = false) => ({
    type: OptionType.SLIDER,
    displayName,
    description,
    markers,
    stickToMarkers,
    default: defaults[key] as number,
    onChange: apply,
    componentProps: {
        onValueRender: (value: number) => `${unit === "x" ? Math.round(value * 100) / 100 : Math.round(value)}${unit}`,
        onMarkerRender: (value: number) => `${value}${unit}`
    }
}) as const;

const settings = definePluginSettings({
    colorsTitle: title("Colors"),
    accent: {
        type: OptionType.COMPONENT,
        default: defaults.accent,
        onChange: apply,
        component: () => <ColorSetting id="accent" name="Accent color" description="Brackets, selected items, buttons, links and the mouse cursor. Light colors are easiest to read." />
    },
    lightsTitle: title("Background lights"),
    movingLights: toggle("movingLights", "Moving lights", "Light beams running along the grid. Also turns the blinking block after the channel name on or off."),
    pauseUnfocused: toggle("pauseUnfocused", "Pause when not focused", "Stop the lights while you use another window."),
    lightColor: {
        type: OptionType.COMPONENT,
        default: defaults.lightColor,
        onChange: apply,
        component: () => <ColorSetting id="lightColor" name="Light color" description="Give the moving lights their own color, or let them follow the accent." automatic="Same as accent" />
    },
    lightBrightness: slider("lightBrightness", "Light brightness", "How bright the moving lights are.", [10, 25, 50, 75, 100], "%"),
    lightSpeed: slider("lightSpeed", "Light speed", "How fast the lights move. 1x is normal.", [0.25, 0.5, 1, 1.5, 2, 3], "x"),
    mouseTitle: title("Mouse"),
    accentCursor: toggle("accentCursor", "Accent cursor", "Arrow in the accent color, with a square around it while you press."),
    mouseTail: toggle("mouseTail", "Mouse tail", "A fading line that follows the mouse."),
    clickRipple: toggle("clickRipple", "Click ripple", "A square that spreads out where you click."),
    layoutTitle: title("Panels and layout"),
    panelOpacity: slider("panelOpacity", "Panel opacity", "Lower shows more of the background behind the panels.", [30, 50, 70, 84, 100], "%"),
    panelSpacing: slider("panelSpacing", "Panel spacing", "Space between panels.", [4, 8, 12, 16, 24], "px"),
    borderThickness: slider("borderThickness", "Border thickness", "Thickness of the lines around panels.", [0, 1, 2, 3], "px", true),
    topServers: toggle("topServers", "Server bar at the top", "Off puts the server list back on the left."),
    serverIconSize: slider("serverIconSize", "Server icon size", "Size of the icons in the top server bar.", [32, 40, 48, 56], "px"),
    panelLabels: toggle("panelLabels", "Panel labels", "Small names on the panel borders, such as chat and members."),
    transparentCalls: toggle("transparentCalls", "Transparent calls", "Show the background behind voice and video calls instead of black."),
    reset: {
        type: OptionType.COMPONENT,
        component: () => <Button variant="secondary" onClick={() => Object.assign(settings.store, defaults)}>Reset to defaults</Button>
    }
});

const plugin = definePlugin({
    name: "ShadowHubCursor",
    description: "Settings for the system24 // shadow hub theme (colors, lights, panels), plus a mouse tail and click ripple. These settings replace the options in the theme file.",
    authors: [{ name: "ShadowGrey000", id: 0n }],
    settings,

    toolboxActions: {
        "Theme settings": () => openPluginModal(plugin)
    },

    start() {
        style = createAndAppendStyle("shadow-hub-controls", managedStyleRootNode);
        effects = createCursorEffects();
        apply();
        effects.start();
    },
    stop() {
        effects?.stop();
        effects = undefined;
        style?.remove();
        style = undefined;
    }
});

export default plugin;
