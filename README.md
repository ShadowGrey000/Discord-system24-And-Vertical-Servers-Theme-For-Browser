# Discord system24 + Top Server Bar

A dark, monospace, square-cornered look for Discord with labeled panels and the server list along the top. It comes in two versions, so you can use it wherever you run Discord:

| Where you use Discord | What to install |
| --- | --- |
| **Browser** (discord.com in Chrome, Edge, Brave, and other Chromium browsers) | The [browser extension](#browser-extension) in [`extension/`](extension/) |
| **Desktop app** with Vencord, Equicord, Vesktop, or BetterDiscord | The [theme file](#desktop-app-theme) in [`theme/`](theme/system24-shadow-hub.theme.css) |

Both are based on refact0r's [system24](https://github.com/refact0r/system24).

![Demo of the desktop app theme: mouse tail, click ripple, switching servers, sending a message, and changing colors, lights, and layout from the settings page](docs/preview/demo.webp)

The desktop app theme with the optional [ShadowHubCursor plugin](#settings-page-mouse-tail-and-click-ripple-optional-plugin). [Watch it as a video](https://shadowgrey000.github.io/Discord-system24-And-Vertical-Servers-Theme-For-Browser/#demo).

**[Open the interactive preview](https://shadowgrey000.github.io/Discord-system24-And-Vertical-Servers-Theme-For-Browser/)** to switch between versions and accents.

## Preview

![Desktop theme cycling through the cyan, red, green, purple, and amber accents](docs/preview/accents.webp)

| Desktop app theme | Browser extension, HUD style |
| :---: | :---: |
| ![Desktop theme: chat view with a top server bar and cyan corner brackets](docs/preview/app-cyan.webp) | ![Extension HUD style: chat view over the grid wallpaper](docs/preview/extension-cyan.webp) |
| **Desktop app, custom colors** | **Browser extension, custom colors** |
| ![Desktop theme with a pink accent and separate turquoise lights](docs/preview/app-custom.webp) | ![Extension HUD style with a pink accent and separate turquoise lights](docs/preview/extension-custom.webp) |
| **Browser extension, Classic style** | **Extension popup** |
| ![Extension Classic style: neutral dark panels with purple accents](docs/preview/extension-classic.webp) | <img src="docs/preview/popup.webp" alt="Extension popup with style, accent, light, and layout settings" width="260"> |

The demo and these previews show a sample page with invented people, servers, and messages, styled by Discord's public web CSS and the files in this repository. In the demo, the plugin's settings are real but their window is redrawn, so it looks a little different in Vencord.

<details>
<summary>Before and after on a real Friends page (Classic style, personal details removed)</summary>

![Before and after comparison of Discord web with the system24 theme](docs/discord-before-after.webp)

| Before | After |
| :---: | :---: |
| ![Native Discord Friends view](docs/Before.png) | ![Discord Friends view with system24](docs/After.png) |

</details>

## Browser extension

### Install

#### One-command installation

This downloads v1.3.3-r1, checks its SHA-256 hash and extracts it into `Discord-system24-v1.3.3-r1` in your home folder. It stops if that folder already exists.

**Windows PowerShell**

```powershell
& { $ErrorActionPreference="Stop"; $d="$HOME/Discord-system24-v1.3.3-r1"; $z=[IO.Path]::GetTempFileName(); try { curl.exe -fLsS "https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/download/v1.3.3-r1/Discord-system24-extension-1.3.3.zip" -o $z; if ($LASTEXITCODE -or (Get-FileHash -LiteralPath $z).Hash -ne "dfc50a3a1fbc89cf78d1dcd7f44a1c752091a036bb733e980b5fc1ebddee2f11") { throw "Download or checksum failed" }; New-Item -ItemType Directory -Path $d | Out-Null; tar.exe -xf $z -C $d; if ($LASTEXITCODE) { throw "Extraction failed" }; Invoke-Item -LiteralPath "$d/extension" } finally { Remove-Item -LiteralPath $z } }
```

**macOS or Linux**

```sh
(set -e; d="$HOME/Discord-system24-v1.3.3-r1"; z=$(mktemp); trap 'rm -f "$z"' EXIT; curl -fsSL "https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/download/v1.3.3-r1/Discord-system24-extension-1.3.3.zip" -o "$z"; (if command -v sha256sum >/dev/null; then sha256sum "$z"; else shasum -a 256 "$z"; fi) | grep -qi "^dfc50a3a1fbc89cf78d1dcd7f44a1c752091a036bb733e980b5fc1ebddee2f11 " || { echo "Checksum failed" >&2; exit 1; }; mkdir "$d"; if command -v unzip >/dev/null; then unzip -q "$z" -d "$d"; else python3 -m zipfile -e "$z" "$d"; fi; echo "$d/extension")
```

Continue with step 2 below. Keep the extension folder in place after loading it.

#### Manual download and browser setup

1. Download `Discord-system24-extension-1.3.3.zip` from the [latest release](https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/latest) and extract it.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**, click **Load unpacked**, and select the extracted `extension` folder.
4. Refresh your Discord tab.

**To update:** replace the files in that folder with the new ones, click the reload icon on the extension's card, and refresh Discord. Your settings are kept.

### Settings

Click the extension icon. Changes apply to open Discord tabs right away.

- **Style:** *Classic* is the original neutral system24 look. *HUD* matches [shadowgrey000.vercel.app](https://shadowgrey000.vercel.app/), with see-through panels over a grid, moving light beams, and an accent cursor with a trail.
- **Accent:** purple, green, cyan, red, amber, or any color you pick with the color box. Light colors are easiest to read.
- **Layout:** server bar on top or on the left, panel labels, text size, panel spacing, and border thickness.
- **Background lights (HUD):** turn them on or off, pause them when Discord isn't focused, give them their own color, and set their brightness and speed.
- **Effects:** accent cursor with a trail (HUD) and text glow on hover.

Scroll over the top bar with a mouse wheel or trackpad to reach more servers. The Discord logo opens Friends.

## Desktop app theme

The Discord desktop app can't load themes by itself. You need one of these client mods first: [Vencord](https://vencord.dev/), [Equicord](https://equicord.org/), [Vesktop](https://vesktop.dev/), or [BetterDiscord](https://betterdiscord.app/). They are unofficial, and Discord's terms don't allow modified clients, so use them at your own risk.

### Vencord, Equicord, or Vesktop

1. Download [`system24-shadow-hub.theme.css`](https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/latest/download/system24-shadow-hub.theme.css).
2. In Discord, open **Settings → Themes** (in the Vencord section) and click **Open Themes Folder**.
3. Move the file into that folder.
4. Back in Discord, click **Load missing Themes** and turn on **system24 // shadow hub**. Turn off other themes.

If you don't need to change options, you can paste this link into the **Online Themes** tab instead. It updates by itself:

```text
https://raw.githubusercontent.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/main/theme/system24-shadow-hub.theme.css
```

### BetterDiscord

1. Download [`system24-shadow-hub.theme.css`](https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/latest/download/system24-shadow-hub.theme.css).
2. In Discord, open **Settings → Themes** (in the BetterDiscord section) and click the folder icon.
3. Move the file into that folder and turn on **system24 // shadow hub**.

### Options

With Vencord, Equicord, or Vesktop you can change these [from inside Discord](#settings-page-mouse-tail-and-click-ripple-optional-plugin) with the optional plugin. Otherwise, open the theme file in a text editor. The options are at the top, each with a comment. Save the file to apply a change.

| Option | Values | What it does |
| --- | --- | --- |
| `--shadow-hub` | `on`, `off` | The look in the previews. `off` gives plain system24 with the colors and font set in the file. |
| `--shadow-hub-accent` | `cyan`, `red`, `green`, `purple`, `amber` | Accent color |
| `--shadow-hub-animations` | `on`, `off` | Moving light beams and blinking cursor block |
| `--shadow-hub-pause-unfocused` | `on`, `off` | Pause the light beams while you use another window. Off by default |
| `--shadow-hub-light-brightness` | `0%` to `100%` | How bright the light beams are |
| `--shadow-hub-light-speed` | such as `0.5` or `2` | How fast the light beams move. `1` is normal |
| `--shadow-hub-light-color` | any CSS color | Gives the light beams their own color. Follows the accent if it's not set |
| `--shadow-hub-cursor` | `on`, `off` | Accent-colored mouse cursor, with a square around it while you press |
| `--shadow-hub-panel-opacity` | `0%` to `100%` | How solid the panels are. `100%` hides the grid |
| `--horizontal-servers` | `on`, `off` | Server list along the top or on the left |
| `--server-icon-size` | such as `48px` | Size of the server icons in the top bar |
| `--transparent-calls` | `on`, `off` | Removes Discord's black, grey, and blue backgrounds behind calls |

### Settings page, mouse tail and click ripple (optional plugin)

The extension's HUD style has these built in. In the desktop app they need a plugin, because a theme is only CSS and can't follow the mouse. The plugin uses your theme's accent color and turns itself off if your system is set to reduce motion.

In Vencord, Equicord, and Vesktop the plugin also adds a settings page, so you can change the theme without editing the file: any accent color, the background lights (on or off, pause when not focused, color, brightness, speed), the mouse effects, and the panels and layout. Changes apply right away. Open it from **Settings → Plugins → ShadowHubCursor**, or from the Vencord Toolbox if you use it. While the plugin is on, its settings replace the same options in the theme file.

**BetterDiscord:** the plugin has the tail and ripple only; change the theme's options in the file. Download [`ShadowHubCursor.plugin.js`](plugins/ShadowHubCursor.plugin.js), move it into your plugins folder (**Settings → Plugins**, folder icon), and turn it on.

**Vencord, Equicord, or Vesktop:** custom plugins only work if you [build the client mod from source](https://docs.vencord.dev/installing/custom-plugins/). Then:

1. Download [`ShadowHubCursor-vencord-plugin.zip`](https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/releases/latest/download/ShadowHubCursor-vencord-plugin.zip) and extract it.
2. Put the `shadowHubCursor` folder into `src/userplugins` in your client mod's source folder. Create `userplugins` if it isn't there.
3. Run `pnpm build`. If Discord isn't using this build yet, also run `pnpm inject`.
4. Restart Discord, open **Settings → Plugins**, turn on **ShadowHubCursor**, and click its settings icon.

**To update the plugin:** replace the folder with the new one, run `pnpm build`, and press Ctrl+R in Discord. Update the theme file too, because the light settings need the matching version.

## If something looks wrong

- **Discord looks unstyled after an update.** Discord renames its CSS classes now and then. Check for a newer version here, then [open an issue](https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/issues).
- **The layout is broken or mixed.** Use one theme at a time. Don't run the extension together with a Vencord theme in the browser.
- **The font is different.** The extension uses fonts installed on your computer: Cascadia Mono, DM Mono, Consolas, or another monospace font. Cascadia Mono comes with Windows 11.
- **Animations don't move.** Both versions turn them off if your system is set to reduce motion. They also stop when Discord is minimized or its tab is hidden, and while you use another window if you turned on **Pause when not focused** (extension) or `--shadow-hub-pause-unfocused` (app theme).

## Privacy

**Extension:** runs only on `https://discord.com/*` and styles only the app itself, not login or marketing pages. Its one permission is `storage`, for your settings. It has no background process, makes no network requests, and doesn't read messages or account data.

**Desktop theme:** CSS only. When Discord starts, it loads the base system24 and midnight styles from `refact0r.github.io` and the DM Mono and Figtree fonts from Google Fonts.

## What has been tested

Version 1.3.0 of both was checked in Edge on a sample page using Discord's public CSS from 2026-12-24: chat and Friends views, all five accents and custom colors, every light setting, top and left server lists, scrolling 60 servers, and notice banners. Version 1.3.1 changed only call backgrounds, which were checked the same way with a mocked-up call layout and Discord's public CSS from 2026-12-26. Version 1.3.3 updates licensing and version labels. The automated extension checks passed. The themes have not been fully checked in a signed-in account, in BetterDiscord, or with expanded server folders, live calls, and narrow windows.

The plugin's tail, ripple and settings were checked on the same page, and it builds with Vencord `39263b0`. The tail, ripple, press effect and settings page have also been confirmed working in the Discord app with Vencord. The BetterDiscord file has not been run in BetterDiscord.

Run the repository checks with `node scripts/verify.mjs`.

## Repository layout

- [`extension/`](extension/): the browser extension
- [`theme/`](theme/): the desktop app theme
- [`plugins/`](plugins/): the optional mouse tail and click ripple for the desktop app
- [`docs/`](docs/): preview images and the [preview site](https://shadowgrey000.github.io/Discord-system24-And-Vertical-Servers-Theme-For-Browser/)
- [`scripts/verify.mjs`](scripts/verify.mjs): checks for the extension, theme, and plugins

## License

Copyright © 2026 ShadowGrey000. All Rights Reserved. Free for personal, non-commercial use. See [LICENSE](LICENSE) for details.

Based on system24 and midnight by refact0r, and HorizontalServerList by DiscordStyles. See [THIRD_PARTY.md](THIRD_PARTY.md) and [`licenses/`](licenses/). Not affiliated with Discord or the original theme authors.
