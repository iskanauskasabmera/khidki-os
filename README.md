# KHIDKI OS

**Apni Duniya, Apni Khidki**

KHIDKI OS is a **Windows 11-inspired desktop operating environment** built with a secure Electron, React, TypeScript, and Tailwind CSS architecture, featuring an original **KHIDKI** visual identity, cohesive sharp squircle icon pack, embedded **Chrome-style Browser**, multi-selection, MacBook-mapped shortcuts, and natural **Hinglish** language (English alphabet only, zero Devanagari script).

For a deep engineering breakdown (IPC surface, security model, window manager internals, and file map), see **[ENGINE.md](./ENGINE.md)**.

## Highlights

- **Standalone macOS App & DMG**: Self-contained `KHIDKI OS.app` and `KHIDKI OS.dmg` right in the project root — move or launch them anywhere while keeping user data persisted in `~/Library/Application Support/KHIDKI-OS/`.
- **Cohesive Sharp Squircle Icon Pack**: Custom arched jharokha-inspired `KhidkiLogo` (also compiled into `assets/icon.icns`) and redesigned 64×64 glass-rimmed icons for every application (`Files`, `Browser`, `Hisab`, `Tasveer`, `Yaadein`, `Likho`, `Command`, `Jugaad`, `Kachra`).
- **Windows 11-Style Desktop Shell**:
  - Pure-black boot screen with spinning dot ring + full Lock & Sign-In screen (`Andar Chalo`, optional PIN).
  - Centered (or left-aligned) acrylic taskbar with icon-only `Shuru` button, pill `Dhoondo` search bar, active underline indicators, grouped system tray, clock/date, and `Show Desktop` sliver.
  - `640×640` floating `Shuru` menu with live `Dhoondo` app & file search, 6-column Pinned grid, `Sabhi Apps`, `Jaldi Kholo`, user profile, and power options (`Lock Karo`, `Dobara Chalu`, `Band Karo`).
  - `32px`-tall Windows 11 window chrome with flush caption buttons (`─`, `□`, `#c42b1c` `✕`), live edge-drag snapping with translucent preview ghost, and 4-layout hover Snap picker.
  - Multi-selection on **Desktop** (marquee drag box, `Cmd+Click`, `Shift+Click`, `Cmd+A`, bulk launch) and in **Files** (item checkboxes, modifier/range select, `Sab Chuno`, bulk trash).
  - Right-click context menus, Quick Settings flyout, Notification Center (`Soochanaayein`) with calendar, Light (`Ujala`) & Dark (`Andhera`) themes, Night Light (`Raat Mode`), and Brightness overlay.
- **Original Bloom Wallpapers**: Layered translucent ribbon/bloom SVG wallpapers (`Neela Savera` dark & `Halka Ujala` light) plus 4 additional gradient presets.

## Built-In Applications

| App | Purpose |
|---|---|
| **Files** | File explorer (`Kagaz`, `Utaaro`, `Tasveerein`, `Desktop`, `Videos`, `System`) with item checkboxes, multi-select, bulk delete, create/rename/search, Grid/List toggle, and built-in text editor. |
| **Browser** | Chrome-style multi-tab browser (`<webview>` inside Electron) with pill omnibox URL/search bar, Back/Forward/Reload/Home, persistent bookmarks bar, and **KHIDKI Browser** New Tab dashboard. |
| **Hisab** | Calculator with keyboard support and reusable `Pichhla Hisab` history drawer. |
| **Tasveer** | Camera studio with live preview, 5 filters, mirror toggle, postcard fallback mode, and direct save to `Tasveerein`. |
| **Yaadein** | Photo gallery with lightbox viewer, zoom (`60%–240%`), delete to `Kachra`, and one-click `"Wallpaper Set Karo"`. |
| **Likho** | Notes app with 5 colors, pin/unpin, search, word count, auto-save, and `.txt` export to `Kagaz`. |
| **Command** | Custom Hinglish terminal (`help`, `ls`, `cd`, `pwd`, `cat`, `mkdir`, `touch`, `rm`, `echo`, `open`, `theme`, `neofetch`, `whoami`, `date`, `clear`, `history`). |
| **Jugaad** | System settings (`System`, `Rang aur Wallpaper`, `Wi-Fi aur Bluetooth`, `User Profile`, `Storage`, `Shortcut Keys`, `Hamare Baare Mein` with live CPU/RAM/Storage & logs). |
| **Kachra** | Recycle Bin with `Wapas Lao` (restore), `Pakka Hatao` (permanent delete), and `Kachra Khali Karo`. |

## MacBook-Mapped Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd + K` / `Opt + Space` / `F3` | Open `Shuru` menu & `Dhoondo` search |
| `Cmd + E` | Open `Files` Explorer |
| `Cmd + B` | Open `Browser` (Chrome-style) |
| `Cmd + Shift + T` | Open `Command` (Terminal) |
| `Cmd + Shift + N` | Open `Likho` (Notes) |
| `Cmd + Shift + C` | Open `Hisab` (Calculator) |
| `Cmd + ,` | Open `Jugaad` (Settings) |
| `Cmd + D` | Show / Hide Desktop |
| `Cmd + W` / `Cmd + M` | Close / Minimize active window |
| `Cmd + Ctrl + F` / `F11` | Maximize / Restore active window |
| `Cmd + Ctrl + Arrow Keys` | Snap Left / Right / Maximize / Minimize |
| `Cmd + Ctrl + Q` | Lock screen (`Lock Karo`) |
| `Cmd + A` / `Cmd + Click` / `Shift + Click` | Multi-select icons & files |
| `Cmd + Backspace` | Move selected files to `Kachra` |
| `F1` / `F2` / `F5` | Shortcut Keys sheet / Rename file / Refresh |
| `Cmd + T` / `Cmd + L` *(inside Browser)* | New Tab / Focus URL bar |

## Development & Packaging Scripts

```bash
npm install
npm run typecheck
npm run build
npm start          # Run directly in Electron
npm run electron:dev
npm run dist:mac   # Build standalone release/mac-arm64/KHIDKI OS.app & release/KHIDKI OS.dmg
```
