import definePlugin from "@utils/types";

import { createCursorEffects } from "./effects";

let effects: ReturnType<typeof createCursorEffects> | undefined;

export default definePlugin({
    name: "ShadowHubCursor",
    description: "Accent-colored mouse tail and click ripple for the system24 // shadow hub theme.",
    authors: [{ name: "ShadowGrey000", id: 0n }],

    start() {
        effects = createCursorEffects();
        effects.start();
    },
    stop() {
        effects?.stop();
        effects = undefined;
    }
});
