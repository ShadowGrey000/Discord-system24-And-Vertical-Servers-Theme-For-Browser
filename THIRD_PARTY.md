# Third-party styles

The browser extension and the desktop theme adapt the following MIT-licensed projects, downloaded on 2026-10-31:

- [system24](https://github.com/refact0r/system24), refact0r, theme version 2.1.0. Source: `https://refact0r.github.io/system24/build/system24.css`. License: `licenses/system24.txt`.
- [midnight](https://github.com/refact0r/midnight-discord), refact0r. Source: `https://refact0r.github.io/midnight-discord/build/midnight.css`. License: `licenses/midnight.txt`.
- [HorizontalServerList](https://github.com/DiscordStyles/HorizontalServerList), DiscordStyles / Gibbu, theme version 3.0.0, consulted during layout development. Its license is retained in `licenses/horizontal-server-list.txt`; the extension and the desktop theme use their own adapter for Discord's current grid, based on its rotation technique.

Class names were updated on 2026-12-24 using the rename in system24 commit `3e8da5a239` and midnight commit `9bc3edbe71`.

Extension changes: bundled local CSS, removed all remote imports and font/image downloads, gated selectors behind an opt-in root attribute, namespaced registered properties and animation names, and added saved browser appearance controls. Uses locally installed monospace fonts. No Vencord or BetterDiscord is required.

Desktop theme (`theme/system24-shadow-hub.theme.css`): starts from the options file of system24 and imports `https://refact0r.github.io/system24/build/system24.css` when Discord starts. That file imports midnight from the same host and fonts from Google Fonts. The top server bar, the shadow hub look, and transparent calls are added in this repository.

Independent project, unaffiliated with Discord or the original theme authors.
