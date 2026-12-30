# KHIDKI OS — Engine & Architecture Reference (`ENGINE.md`)

**Display Name:** KHIDKI OS  
**Tagline:** *"Apni Duniya, Apni Khidki"*  
**Version:** `1.0.0` (Build `2026.12.29`)  
**Language System:** Natural Hinglish (English alphabet only, zero Devanagari script)  
**Design Reference:** Windows 11 desktop UX (Mica/Acrylic surfaces, centered taskbar, Snap Layouts) with original KHIDKI branding, icons, and wallpapers.

---

## 1. High-Level Architecture

KHIDKI OS runs as a **sandboxed multi-process Electron desktop environment** hosting a React + TypeScript + Tailwind CSS shell inside a single native macOS window (`arm64`).

```mermaid
flowchart TB
    subgraph Main["Electron Main Process (electron/main.ts)"]
        FS["Sandboxed FS Engine<br/>resolveSafePath()"]
        DB["JSON Database Store<br/>settings, notes, trash, notifications"]
        SYS["System Telemetry & Power<br/>CPU, RAM, Storage, Restart, Shutdown"]
        LOG["Audit Logger<br/>khidki-system.log"]
    end

    subgraph Preload["Secure Bridge (electron/preload.ts)"]
        CB["contextBridge.exposeInMainWorld<br/>window.khidkiAPI"]
    end

    subgraph Renderer["Sandboxed React Renderer (src/)"]
        SVC["khidkiService.ts<br/>(IPC + Browser Fallback)"]
        SHELL["OS Shell (App.tsx)<br/>Boot → Login → Desktop"]
        WM["Window Manager<br/>Drag, Resize, Snap, z-index"]
        APPS["9 Built-in Applications<br/>Files, Browser, Hisab, Tasveer,<br/>Yaadein, Likho, Command, Jugaad, Kachra"]
    end

    Renderer -->|"Strict async IPC"| Preload
    Preload -->|"ipcRenderer.invoke"| Main
    FS --> DISK["~/Library/Application Support/KHIDKI-OS/"]
    DB --> DISK
    LOG --> DISK
```

### Tech Stack
- **Shell / Runtime:** Electron `33.x` (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`)
- **UI Framework:** React `18.3`, TypeScript `5.7` (strict mode)
- **Bundler:** Vite `6.0` (renderer) + `tsc` CommonJS output (`dist-electron/`)
- **Styling:** Tailwind CSS `3.4` with custom Mica/Acrylic CSS utilities and SVG Bloom wallpapers
- **Icons:** Custom original SVG logo & app icons (`src/components/KhidkiIcons.tsx`) + `lucide-react`
- **Packaging:** `electron-builder` `26.x` producing standalone `KHIDKI OS.app` and `KHIDKI OS.dmg`

---

## 2. Security Model & IPC Bridge

### BrowserWindow Hardening (`electron/main.ts`)
- `contextIsolation: true` — Renderer scripts cannot access Electron internals or Node globals.
- `nodeIntegration: false` — No `require`, `fs`, or `child_process` exposed to UI code.
- `sandbox: true` — Chromium OS-level renderer sandbox is active.
- `webviewTag: true` — Enabled strictly so `BrowserApp` can render real web pages inside isolated Electron `<webview>` guests without exposing Node/IPC to websites.
- **Content Security Policy (`index.html`):** Restricts scripts, images, and media streams to `'self'`, `data:`, `blob:`, and `mediastream:`.
- **Media Permissions:** `session.defaultSession.setPermissionRequestHandler` grants only `media` (for `Tasveer` camera) and `clipboard-read`; everything else is denied.

### Path-Traversal Protection
Every filesystem IPC handler routes paths through `resolveSafePath(relativePath)`:
1. Strips leading slashes and normalizes backslashes to forward slashes.
2. Resolves against `KHIDKI_ROOT` (`~/Library/Application Support/KHIDKI-OS`).
3. Verifies the resolved absolute path is equal to `KHIDKI_ROOT` or starts with `KHIDKI_ROOT + path.sep`.
4. Rejects any `../` escape attempt with an error.

### Complete IPC Surface (`window.khidkiAPI`)

| Namespace | Method | Direction / Purpose |
|---|---|---|
| `system` | `getInfo()` | Returns OS metadata, CPU model/cores, RAM usage, uptime, storage usage, Electron/Node versions |
| `system` | `shutdown()` | Logs event and invokes `app.quit()` (`Band Karo`) |
| `system` | `restart()` | Logs event and invokes `app.relaunch()` + `app.exit(0)` (`Dobara Chalu`) |
| `system` | `log(level, msg)` | Appends timestamped `INFO` / `WARN` / `ERROR` line to `Logs/khidki-system.log` |
| `system` | `getLogs()` | Reads last 150 lines of `Logs/khidki-system.log` |
| `settings` | `get()` / `save(patch)` | Merges and persists settings JSON to `Database/settings.json` |
| `notes` | `getAll()` / `saveAll(notes)` | Persists `Likho` notes array to `Database/notes.json` |
| `notifications` | `getAll()` / `saveAll(list)` | Persists `Soochanaayein` list to `Database/notifications.json` |
| `fs` | `list(relPath)` | Lists directory entries sorted folders-first with size, extension, timestamps |
| `fs` | `readText(relPath)` / `writeText(relPath, content)` | Reads/writes UTF-8 text files inside `KHIDKI-OS` |
| `fs` | `writeBase64(relPath, data)` | Saves binary PNG/media captures (e.g., from `Tasveer`) |
| `fs` | `readDataUrl(relPath)` | Returns MIME-typed `data:` URL for safe rendering in `Yaadein` |
| `fs` | `mkdir(relPath)` / `rename(old, next)` | Creates folders / renames files or directories |
| `fs` | `moveToTrash(relPath)` | Moves item into `System/.kachra/` and indexes metadata in `Database/trash.json` |
| `fs` | `exists(relPath)` / `search(query)` | Existence check and bounded recursive search (max depth 5, max 40 hits) |
| `trash` | `list()` / `restore(id)` | Lists trashed items / restores item to original relative path |
| `trash` | `deletePermanent(id)` / `empty()` | Permanently deletes one item or empties `Kachra` |

### Service Layer Resilience (`src/services/khidkiService.ts`)
UI components never touch `window.khidkiAPI` directly; they import `khidkiService`. When running inside Electron, it binds straight to `window.khidkiAPI`. When previewed in a regular browser, it seamlessly falls back to `localStorage` stubs so UI components remain testable without crashing.

---

## 3. Independent Persistent Filesystem

On every startup, `initializeKhidkiFilesystem()` ensures this exact directory hierarchy exists under `~/Library/Application Support/KHIDKI-OS/`:

```text
KHIDKI-OS/
├── System/
│   ├── manifest.json             # OS name, version, tagline, Hinglish metadata
│   └── .kachra/                  # Internal Recycle Bin storage (hidden)
├── Users/
│   └── Default/
│       ├── Desktop/              # Namaste.txt (seeded default)
│       ├── Documents/            # KHIDKI_Guide.txt (Kagaz)
│       ├── Downloads/            # Sample_Notes.txt (Utaaro)
│       ├── Pictures/             # Subah_Ki_Khidki.svg, Neela_Aasmaan.svg,
│       │                         # Shaam_Ka_Rang.svg + Tasveer captures (Tasveerein)
│       └── Videos/
├── Database/
│   ├── settings.json             # Theme, accent, wallpaper, profile, PIN, toggles
│   ├── notes.json                # Likho notes & pin states
│   ├── notifications.json        # Soochanaayein history & read flags
│   └── trash.json                # Kachra index mapping id -> originalPath
└── Logs/
    └── khidki-system.log         # Timestamped system & file operation audit log
```

Because this path lives under `os.homedir()/Library/Application Support/KHIDKI-OS/`, **all files, photos, notes, and settings persist even when `KHIDKI OS.app` is moved to another folder or launched from the DMG.**

---

## 4. Desktop Shell & Window Management Engine

### Boot → Login → Desktop State Machine
`src/App.tsx` manages `stage: 'boot' | 'login' | 'desktop'`:
1. **Boot (`BootScreen.tsx`):** Pure black screen featuring the `KhidkiLogo`, `"KHIDKI OS"` label, and a CSS-animated spinning dot ring (`win11-spinner`) cycling through 3 Hinglish status messages (~1.85s).
2. **Login (`LoginScreen.tsx`):** Full-screen wallpaper Lock Screen with large clock and date. Clicking or pressing `Enter` / `Space` blurs the backdrop and reveals the circular user avatar. If `settings.pin` is empty, `"Andar Chalo"` unlocks instantly; otherwise validates the user's PIN. Bottom-right controls expose `Wi-Fi` status, `Dobara Chalu`, and `Band Karo`.
3. **Desktop:** Renders the wallpaper, optional Night Light (`Raat Mode`) multiply tint, brightness dimmer overlay, subtle KHIDKI watermark, desktop icon grid, floating windows layer, snap preview ghost, toast alerts, flyouts (`Shuru`, Quick Settings, Notification Center), right-click context menu, and fixed `48px` taskbar.

### Window Manager (`WindowFrame.tsx` + `App.tsx`)
Each open window is tracked as a `WindowState`:
- `id`, `appId`, `title`, `x`, `y`, `width`, `height`, `minWidth`, `minHeight`, `zIndex`, `isMinimized`, `isMaximized`, `snapZone`, `prevBounds`, `launchPayload`.
- **Z-Index Stacking:** A monotonic `zCounter` ref increments on every focus/open so the clicked window always rises cleanly to the top.
- **Title Bar Chrome:** Authentic `32px` height with `16px` app icon, `12px` title, and flush `46px`-wide caption controls:
  - Minimize (`─`) — `"Chhota Karo"`
  - Maximize / Restore (`□`) — `"Bada Karo"` / `"Wapas Chhota Karo"`
  - Close (`✕`) — `"Band Karo"` with Windows `#c42b1c` red hover fill
- **Window Dragging & Un-snapping:** Dragging a maximized/snapped window smoothly restores `prevBounds` proportionally under the cursor before continuing the drag.
- **Live Edge Snapping:** Moving the pointer within edge/corner thresholds displays a translucent `.snap-ghost` preview and snaps on mouse release:
  - Left edge → `left` (50% left half)
  - Right edge → `right` (50% right half)
  - Top edge → `maximized` (100% viewport minus `48px` taskbar)
  - Corners → `top-left`, `top-right`, `bottom-left`, `bottom-right` (25% quadrants)
- **Snap Layout Hover Picker:** Hovering over the Maximize button opens a 4-layout popover (50/50, 66/33, 4-quadrant, full screen).
- **Resizing:** Invisible grab handles along east, west, south, southeast, and southwest edges enforce per-app `minWidth` / `minHeight`.

### Shell Flyouts
- **Taskbar (`Taskbar.tsx`):** Fixed `48px` acrylic bar. Supports center (default) or left alignment (`settings.taskbarAlign`). Contains icon-only `Shuru` button, pill `Dhoondo` search trigger, pinned + running apps with active width-animated underline pills, grouped tray (`Wi-Fi`, `Volume`, `Battery`), stacked clock/date with unread badge dot, and far-right `Show Desktop` sliver.
- **Shuru Menu (`StartMenu.tsx`):** `640×640` floating flyout with `Dhoondo` pill search (live filters apps + recursive `fs.search` files), 6-column Pinned grid, `Sabhi Apps` toggle (alphabetical list), `Jaldi Kholo` quick recommendations, user profile footer, and Power menu (`Lock Karo`, `Dobara Chalu`, `Band Karo`).
- **Quick Settings (`QuickSettings.tsx`):** 6 toggle tiles (`Wi-Fi`, `Bluetooth`, `Raat Mode`, `Dhyan Mode`, `Andhera / Ujala`, `Animations`), Brightness & Volume range sliders (with mute toggle), battery indicator, and `Jugaad` gear button.
- **Notification Center (`NotificationCenter.tsx`):** Stacked `Soochanaayein` list (dismiss individual, `Sab Saaf Karo`, auto mark-read on open) plus live monthly calendar with circular `#0078d4` highlight for today.
- **Context Menu (`ContextMenu.tsx`):** Viewport-clamped right-click menu supporting shortcuts, dividers, disabled states, and outside-click / `Esc` dismissal.

---

## 5. Multi-Selection Engine

### Desktop Multi-Selection (`src/App.tsx`)
- **State:** `selectedDesktopApps: Set<AppId>` + `lastDesktopAnchor: AppId | null` + `desktopIconRefs` DOM map.
- **Marquee (Rubber-Band) Drag:** Mouse-down on empty desktop background tracks `(x1, y1) → (x2, y2)`, renders a translucent `#0078d4` selection rectangle with `#60cdff` border, and performs axis-aligned bounding-box (AABB) collision checks against each icon's `getBoundingClientRect()`.
- **Modifier Selection:**
  - `Cmd + Click` (`Ctrl + Click`) toggles an icon in or out of selection.
  - `Shift + Click` selects the contiguous range from `lastDesktopAnchor` to the clicked icon.
  - `Cmd + A` selects all desktop icons when no input/window is focused.
- **Bulk Launch:** Right-clicking any selected icon when `selectedDesktopApps.size > 1` displays `"X Apps Kholo"` to open all selected applications at once.

### Files Explorer Multi-Selection (`src/apps/FilesApp.tsx`)
- **State:** `selectedPaths: Set<string>` + `lastAnchorPath: string | null`.
- **Item Checkboxes:** Every item in both Grid and List views displays a checkbox on hover (and persistently when selected) matching Windows 11 File Explorer behavior.
- **Controls:** `Cmd + Click` toggle, `Shift + Click` range, `Cmd + A` select all, `Sab Chuno` / `Sab Hatao` toolbar toggle, and `Esc` clear.
- **Bulk Actions:** `"Hatao (N)"` button and `Cmd + Backspace` move all selected items to `Kachra` in a loop and show a consolidated notification. Status bar displays `X items • Y chune gaye`.

---

## 6. Built-In Applications & Functions

| App | Subtitle | Default Size | Core Capabilities |
|---|---|---|---|
| **Files** (`FilesApp.tsx`) | Apni Files aur Folders | `960 × 620` | Sidebar quick access (`Desktop`, `Kagaz`, `Utaaro`, `Tasveerein`, `Videos`, `System`, `Kachra`) with active blue indicator pill; breadcrumbs & Back history; `Naya Folder`, `Nayi File`, `Naam Badlo` (`F2`), bulk `Hatao`; Grid/List view toggle; live search; multi-select checkboxes; built-in text editor with `Save Karo`. |
| **Browser** (`BrowserApp.tsx`) | Chrome Web Browser | `1060 × 680` | Real multi-tab Chromium `<webview>` browser with rounded Chrome-style tab bar, loading spinners, `+` new tab (`Cmd+T`), pill omnibox URL/search bar (`Cmd+L`), Back/Forward/Reload/Home, HTTPS lock indicator, persistent Bookmarks bar + star toggle, and **KHIDKI Browser** New Tab dashboard. |
| **Hisab** (`HisabApp.tsx`) | Calculator | `370 × 560` | Standard arithmetic (`+`, `-`, `×`, `÷`), `%`, `+/-`, decimal, backspace, clear (`C`), full keyboard input, division/error handling (`Galti`), and `Pichhla Hisab` drawer (click any history entry to reuse). |
| **Tasveer** (`TasveerApp.tsx`) | Camera Studio | `820 × 580` | Live webcam preview via `getUserMedia`, 5 CSS filters (`Asli`, `Dhoop`, `Thanda`, `Black & White`, `Purani Yaad`), mirror toggle, shutter flash animation, graceful **KHIDKI Studio Mode** postcard generator when no camera is available, saves PNG directly to `Users/Default/Pictures/`. |
| **Yaadein** (`YaadeinApp.tsx`) | Photo Gallery | `940 × 620` | Loads real image files from `Users/Default/Pictures/` via `fs.readDataUrl`; responsive thumbnail grid; full lightbox viewer with prev/next navigation, zoom (`60%–240%`), delete to `Kachra`, and one-click `"Wallpaper Set Karo"`. |
| **Likho** (`LikhoApp.tsx`) | Notes aur Vichaar | `880 × 580` | Create, edit, search, and delete notes; 5 color accents; pin/unpin (pinned sorted first); live word count (`shabd`); instant auto-save to `Database/notes.json`; one-click **Export** as `.txt` into `Kagaz` (`Documents`). |
| **Command** (`CommandApp.tsx`) | KHIDKI Terminal | `820 × 520` | Custom shell operating inside `KHIDKI-OS` with command history (`↑`/`↓`), color-coded output, and 17 built-in commands (see table below). |
| **Jugaad** (`JugaadApp.tsx`) | System Settings | `940 × 640` | 7 sections: `System` (brightness, volume, Raat Mode, animations, taskbar alignment), `Rang aur Wallpaper` (Light/Dark, 6 accents, 6 wallpapers), `Wi-Fi aur Bluetooth`, `User Profile` (display name + optional PIN), `Storage` (live quota meter + root path), `Shortcut Keys` (MacBook reference), and `Hamare Baare Mein` (CPU/RAM/runtime/uptime + live system log viewer). |
| **Kachra** (`KachraApp.tsx`) | Recycle Bin | `760 × 520` | Displays deleted items with original path & relative timestamp; `Wapas Lao` (restore), `Pakka Hatao` (permanent delete), and `Kachra Khali Karo` (empty bin). |

### Command Terminal Built-In Commands

| Command | Usage | Function |
|---|---|---|
| `help` | `help` | Lists all available commands |
| `ls` | `ls [folder]` | Lists directory contents with sizes |
| `cd` | `cd <folder>` | Changes working directory inside `KHIDKI-OS` |
| `pwd` | `pwd` | Prints current virtual path |
| `cat` | `cat <file>` | Prints text file contents |
| `mkdir` | `mkdir <name>` | Creates a new folder |
| `touch` | `touch <name>` | Creates an empty file |
| `rm` | `rm <name>` | Moves file/folder to `Kachra` |
| `echo` | `echo <text>` | Echoes text to terminal output |
| `open` | `open <app>` | Launches an app (`files`, `browser`, `hisab`, `tasveer`, `yaadein`, `likho`, `jugaad`, `kachra`) |
| `theme` | `theme dark \| light` | Switches OS theme immediately |
| `neofetch` | `neofetch` | Prints ASCII KHIDKI emblem & live system specs |
| `whoami` | `whoami` | Prints current user name and role |
| `date` | `date` | Prints current date and time |
| `history` | `history` | Prints previously executed commands |
| `khidki` | `khidki` | Prints KHIDKI OS greeting |
| `clear` / `cls` | `clear` | Clears terminal output |

---

## 7. MacBook-Mapped Keyboard & Function Keys

Shortcuts are handled globally in `src/App.tsx` (and locally inside `FilesApp.tsx` and `HisabApp.tsx`), respecting active `<input>`/`<textarea>` focus so typing is never hijacked. Both `Cmd` (`metaKey`) and `Ctrl` (`ctrlKey`) are accepted for convenience.

### Desktop & System
| MacBook Shortcut | Action |
|---|---|
| `Cmd + K` or `Opt + Space` or `F3` | Toggle `Shuru` Menu & focus `Dhoondo` search |
| `Cmd + D` | Show / Hide Desktop (minimize/restore all windows) |
| `Cmd + Ctrl + Q` | `Lock Karo` (return to Lock Screen) |
| `Cmd + ,` | Open `Jugaad` (System Settings) |
| `Cmd + R` or `F5` | Refresh Desktop or current `Files` folder |
| `F1` | Open `Jugaad → Shortcut Keys` reference page |
| `Esc` | Close active flyouts / menus / clear selection |

### Window Management & Snapping
| MacBook Shortcut | Action |
|---|---|
| `Cmd + W` | Close active window (`Band Karo`) |
| `Cmd + M` | Minimize active window (`Chhota Karo`) |
| `Cmd + Ctrl + F` or `F11` | Maximize / Restore active window (`Bada Karo`) |
| `Cmd + Ctrl + ←` | Snap active window to **Left Half** |
| `Cmd + Ctrl + →` | Snap active window to **Right Half** |
| `Cmd + Ctrl + ↑` | Snap active window to **Maximized** |
| `Cmd + Ctrl + ↓` | **Minimize** active window |

### Applications, Multi-Select & File Operations
| MacBook Shortcut | Action |
|---|---|
| `Cmd + E` | Open `Files` Explorer |
| `Cmd + B` | Open `Browser` (Chrome-style) |
| `Cmd + T` / `Cmd + L` | New Tab / Focus Omnibox *(inside `Browser`)* |
| `Cmd + Shift + T` | Open `Command` (Terminal) |
| `Cmd + Shift + N` | Open `Likho` (Notes) |
| `Cmd + Shift + C` | Open `Hisab` (Calculator) |
| `Cmd + A` | Select all Desktop icons or all items in `Files` |
| `Cmd + Click` | Toggle item in multi-selection |
| `Shift + Click` | Select contiguous range of items |
| `F2` | Rename selected file/folder in `Files` |
| `Enter` | Open single selected file/folder in `Files` |
| `Cmd + Backspace` | Move selected file(s) to `Kachra` |

> Note: On MacBooks with Touch Bar or media-mapped function keys, press `Fn + F1/F2/F3/F5/F11` if macOS intercepts bare F-keys.

---

## 8. Design System & Hinglish Language Standard

### Visual Tokens (`src/index.css`)
- **Primary Accent:** `#0078d4` (Windows-inspired blue, customizable to Kesariya `#f97316`, Hara `#10b981`, Jamuni `#8b5cf6`, Gulabi `#e11d48`, Firozi `#0d9488`).
- **Mica Surface (`.mica-surface`):** `backdrop-filter: blur(40px) saturate(160%)` over `rgba(243,243,243,0.86)` (light) / `rgba(32,32,32,0.86)` (dark).
- **Acrylic Taskbar (`.acrylic-taskbar`):** `backdrop-filter: blur(36px) saturate(180%)`.
- **Floating Flyouts (`.win11-flyout`):** `blur(48px) saturate(180%)`, layered drop shadow + subtle inner hairline highlight.
- **Wallpapers (`src/constants/wallpapers.ts`):** Self-contained SVG data-URI Bloom artworks (`Neela Savera` dark, `Halka Ujala` light) plus 4 gradient themes (`Shaam Ka Rang`, `Hara Pahad`, `Jamuni Raat`, `Saaf Graphite`).

### Hinglish Terminology Mapping (Zero Devanagari)

| English Concept | KHIDKI Hinglish Term |
|---|---|
| Start | `Shuru` |
| Search | `Dhoondo` |
| Settings | `Jugaad` |
| Calculator | `Hisab` |
| Camera | `Tasveer` |
| Photos | `Yaadein` |
| Notes | `Likho` |
| Recycle Bin | `Kachra` |
| Documents | `Kagaz` |
| Downloads | `Utaaro` |
| Pictures | `Tasveerein` |
| Shutdown | `Band Karo` |
| Restart | `Dobara Chalu` |
| About | `Hamare Baare Mein` |
| Notifications | `Soochanaayein` |
| Select All | `Sab Chuno` |
| Restore | `Wapas Lao` |
| Delete Permanently | `Pakka Hatao` |
| Empty Bin | `Kachra Khali Karo` |

Technical terms (`Wi-Fi`, `Bluetooth`, `CPU`, `RAM`, `Storage`, `PIN`, `Electron`, `Node`) remain in English for clarity.

---

## 9. Build, Packaging & Standalone Relocation

### NPM Scripts (`package.json`)
- `npm run dev` — Start Vite renderer dev server (`http://localhost:5173`).
- `npm run electron:dev` — Run Vite + Electron concurrently with hot reload.
- `npm run typecheck` — Strict TypeScript check on both `tsconfig.json` and `tsconfig.node.json`.
- `npm run build` — Compile renderer (`dist/`) and Electron main/preload (`dist-electron/`).
- `npm start` — Build and launch Electron directly from the project folder.
- `npm run dist:mac` — Full build + `electron-builder --mac dmg dir` outputting `release/KHIDKI OS.dmg` and `release/mac-arm64/KHIDKI OS.app`.

### Standalone Artifacts
- **`KHIDKI OS.app`** — Self-contained `arm64` macOS bundle containing Electron runtime, `Contents/Resources/app.asar` (`dist/`, `dist-electron/`, `assets/icon.png`, `package.json`), and `Contents/Resources/icon.icns` generated via `qlmanage` + `sips` + `iconutil` from `assets/icon.svg`.
- **`KHIDKI OS.dmg`** (`101 MB`) — Distributable macOS disk image containing `KHIDKI OS.app`.
- **Relocation Safe:** Neither artifact references the source repository path at runtime. They can be moved to `/Applications`, Desktop, or shared anywhere while continuing to persist user data inside `~/Library/Application Support/KHIDKI-OS/`.

---

## 10. Source File Map

```text
Khidki OS/
├── KHIDKI OS.app                # Standalone macOS app bundle (ready to move/launch)
├── KHIDKI OS.dmg                # Standalone macOS installer disk image (101 MB)
├── ENGINE.md                    # This engineering & architecture document
├── README.md                    # Quick-start project overview
├── package.json                 # Scripts, dependencies, electron-builder config
├── index.html                   # CSP header & root mount point
├── assets/
│   ├── icon.svg                 # Original KHIDKI window logo source
│   ├── icon.png                 # 1024x1024 rendered PNG
│   └── icon.icns                # Multi-size macOS icon bundle
├── electron/
│   ├── main.ts                  # Main process, FS sandbox, IPC, lifecycle
│   └── preload.ts               # contextBridge exposing window.khidkiAPI
└── src/
    ├── main.tsx                 # React entry point
    ├── index.css                # Tailwind + Mica/Acrylic/spinner CSS
    ├── App.tsx                  # OS shell, window manager, marquee, global shortcuts
    ├── types/khidki.ts          # All TypeScript interfaces & global declarations
    ├── services/khidkiService.ts# Electron IPC wrapper with browser fallback
    ├── constants/
    │   ├── apps.ts              # App registry & Hinglish folder definitions
    │   └── wallpapers.ts        # Original Bloom SVG wallpapers & accent presets
    ├── utils/format.ts          # Byte, uptime, clock, date, and file-type helpers
    ├── components/
    │   ├── KhidkiIcons.tsx      # Cohesive squircle KhidkiLogo & 9 sharp SVG app icons
    │   ├── BootScreen.tsx       # Black boot screen with spinning dot ring
    │   ├── LoginScreen.tsx      # Lock & Sign-In screens with PIN & power controls
    │   ├── WindowFrame.tsx      # 32px Windows 11 chrome, resize, drag-snap, picker
    │   ├── Taskbar.tsx          # Centered acrylic taskbar, tray, clock, show desktop
    │   ├── StartMenu.tsx        # Shuru menu with Dhoondo search & power options
    │   ├── QuickSettings.tsx    # Action Center toggles & brightness/volume sliders
    │   ├── NotificationCenter.tsx # Soochanaayein panel & monthly calendar
    │   └── ContextMenu.tsx      # Viewport-clamped right-click menu
    └── apps/
        ├── FilesApp.tsx         # File explorer with checkboxes & bulk actions
        ├── BrowserApp.tsx       # Chrome-style multi-tab <webview> browser
        ├── HisabApp.tsx         # Calculator with keyboard & history drawer
        ├── TasveerApp.tsx       # Camera studio with filters & postcard fallback
        ├── YaadeinApp.tsx       # Photo gallery, lightbox & wallpaper setter
        ├── LikhoApp.tsx         # Auto-saving notes with pin, colors & export
        ├── CommandApp.tsx       # Custom virtual-FS terminal shell
        ├── JugaadApp.tsx        # Settings, storage, logs, shortcuts, about
        └── KachraApp.tsx        # Recycle bin with restore & permanent delete
```
