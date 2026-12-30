export interface WallpaperPreset {
  id: string;
  name: string;
  subtitle: string;
  cssBackground: string;
  previewGradient: string;
  accentHint: string;
}

const DARK_BLOOM_SVG = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <radialGradient id="bg" cx="50%" cy="48%" r="72%">
      <stop offset="0%" stop-color="#0d2a5c"/>
      <stop offset="52%" stop-color="#081a3b"/>
      <stop offset="100%" stop-color="#030a18"/>
    </radialGradient>
    <linearGradient id="p1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#2563eb" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#1e3a8a" stop-opacity="0.65"/>
    </linearGradient>
    <linearGradient id="p2" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.95"/>
      <stop offset="60%" stop-color="#1d4ed8" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="p3" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.82"/>
      <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#1e40af" stop-opacity="0.72"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="42%">
      <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/>
    </radialGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#020617" flood-opacity="0.55"/>
    </filter>
  </defs>
  <rect width="1920" height="1080" fill="url(#bg)"/>
  <ellipse cx="960" cy="540" rx="680" ry="420" fill="url(#glow)"/>
  <g filter="url(#softShadow)" transform="translate(960 545)">
    <path d="M-380 -10 C-330 -240 -120 -360 120 -310 C310 -270 430 -120 420 55 C250 -40 40 -115 -140 -60 C-260 -20 -330 50 -380 -10 Z" fill="url(#p1)" transform="rotate(-14)"/>
    <path d="M-340 40 C-270 -195 -40 -310 190 -245 C365 -195 450 -45 390 130 C230 15 45 -50 -130 5 C-240 40 -300 95 -340 40 Z" fill="url(#p2)" transform="rotate(10)"/>
    <path d="M-300 105 C-205 -115 20 -215 235 -140 C385 -85 430 60 335 215 C195 95 25 35 -125 85 C-220 115 -265 155 -300 105 Z" fill="url(#p3)" transform="rotate(32)"/>
    <path d="M-240 165 C-135 -45 85 -125 270 -40 C385 15 395 150 280 270 C150 155 -5 100 -135 145 C-200 170 -220 195 -240 165 Z" fill="url(#p1)" fill-opacity="0.72" transform="rotate(56)"/>
    <path d="M-210 -80 C-150 -255 45 -320 200 -230 C300 -170 335 -55 280 65 C155 -40 0 -85 -130 -35 C-180 -15 -200 -45 -210 -80 Z" fill="#93c5fd" fill-opacity="0.45" transform="rotate(-38)"/>
  </g>
</svg>`);

const LIGHT_BLOOM_SVG = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <radialGradient id="lbg" cx="50%" cy="46%" r="72%">
      <stop offset="0%" stop-color="#f8fbff"/>
      <stop offset="55%" stop-color="#dbeafe"/>
      <stop offset="100%" stop-color="#bfdbfe"/>
    </radialGradient>
    <linearGradient id="lp1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#2563eb" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#60a5fa" stop-opacity="0.82"/>
    </linearGradient>
    <linearGradient id="lp2" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.88"/>
      <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.72"/>
    </linearGradient>
    <filter id="lshadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="20" flood-color="#1e40af" flood-opacity="0.24"/>
    </filter>
  </defs>
  <rect width="1920" height="1080" fill="url(#lbg)"/>
  <g filter="url(#lshadow)" transform="translate(960 540)">
    <path d="M-380 -10 C-330 -240 -120 -360 120 -310 C310 -270 430 -120 420 55 C250 -40 40 -115 -140 -60 C-260 -20 -330 50 -380 -10 Z" fill="url(#lp1)" transform="rotate(-14)"/>
    <path d="M-340 40 C-270 -195 -40 -310 190 -245 C365 -195 450 -45 390 130 C230 15 45 -50 -130 5 C-240 40 -300 95 -340 40 Z" fill="url(#lp2)" transform="rotate(10)"/>
    <path d="M-300 105 C-205 -115 20 -215 235 -140 C385 -85 430 60 335 215 C195 95 25 35 -125 85 C-220 115 -265 155 -300 105 Z" fill="url(#lp1)" fill-opacity="0.85" transform="rotate(32)"/>
    <path d="M-240 165 C-135 -45 85 -125 270 -40 C385 15 395 150 280 270 C150 155 -5 100 -135 145 C-200 170 -220 195 -240 165 Z" fill="#60a5fa" fill-opacity="0.72" transform="rotate(56)"/>
    <path d="M-210 -80 C-150 -255 45 -320 200 -230 C300 -170 335 -55 280 65 C155 -40 0 -85 -130 -35 C-180 -15 -200 -45 -210 -80 Z" fill="#eff6ff" fill-opacity="0.72" transform="rotate(-38)"/>
  </g>
</svg>`);

export const KHIDKI_WALLPAPERS: WallpaperPreset[] = [
  {
    id: 'khidki-dusk',
    name: 'Neela Savera',
    subtitle: 'KHIDKI Classic Dark Bloom',
    cssBackground: `url("data:image/svg+xml,${DARK_BLOOM_SVG}") center/cover no-repeat, #040d1f`,
    previewGradient: 'radial-gradient(circle at 50% 45%, #38bdf8 0%, #1d4ed8 46%, #07152e 100%)',
    accentHint: '#0078d4',
  },
  {
    id: 'khidki-bloom',
    name: 'Halka Ujala',
    subtitle: 'KHIDKI Classic Light Bloom',
    cssBackground: `url("data:image/svg+xml,${LIGHT_BLOOM_SVG}") center/cover no-repeat, #dbeafe`,
    previewGradient: 'radial-gradient(circle at 50% 45%, #3b82f6 0%, #93c5fd 52%, #eff6ff 100%)',
    accentHint: '#0067c0',
  },
  {
    id: 'khidki-saffron',
    name: 'Shaam Ka Rang',
    subtitle: 'Warm Sunrise Flow',
    cssBackground:
      'radial-gradient(circle at 68% 30%, rgba(251, 146, 60, 0.55) 0%, rgba(234, 88, 12, 0.28) 38%, transparent 65%), radial-gradient(circle at 22% 75%, rgba(168, 85, 247, 0.42) 0%, transparent 55%), linear-gradient(145deg, #1b102c 0%, #3b1d4a 45%, #7c2d12 100%)',
    previewGradient: 'linear-gradient(135deg, #3b1d4a 0%, #ea580c 60%, #fbbf24 100%)',
    accentHint: '#f97316',
  },
  {
    id: 'khidki-emerald',
    name: 'Hara Pahad',
    subtitle: 'Calm Forest Mist',
    cssBackground:
      'radial-gradient(circle at 52% 28%, rgba(52, 211, 153, 0.35) 0%, rgba(16, 185, 129, 0.18) 42%, transparent 68%), radial-gradient(circle at 80% 80%, rgba(14, 165, 233, 0.32), transparent 50%), linear-gradient(155deg, #041d1c 0%, #0b3b36 48%, #0f2a3e 100%)',
    previewGradient: 'linear-gradient(135deg, #064e3b 0%, #10b981 58%, #0ea5e9 100%)',
    accentHint: '#10b981',
  },
  {
    id: 'khidki-violet',
    name: 'Jamuni Raat',
    subtitle: 'Deep Twilight Glow',
    cssBackground:
      'radial-gradient(circle at 30% 30%, rgba(167, 139, 250, 0.45) 0%, transparent 52%), radial-gradient(circle at 75% 65%, rgba(244, 114, 182, 0.34) 0%, transparent 50%), linear-gradient(140deg, #0f0b1f 0%, #1e1645 48%, #150e2b 100%)',
    previewGradient: 'linear-gradient(135deg, #312e81 0%, #7c3aed 55%, #ec4899 100%)',
    accentHint: '#8b5cf6',
  },
  {
    id: 'khidki-minimal',
    name: 'Saaf Graphite',
    subtitle: 'Minimal Studio Dark',
    cssBackground:
      'radial-gradient(ellipse at 50% 0%, rgba(148, 163, 184, 0.22) 0%, transparent 60%), linear-gradient(180deg, #181c24 0%, #0e1117 100%)',
    previewGradient: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
    accentHint: '#64748b',
  },
];

export const ACCENT_COLORS = [
  { id: 'blue', name: 'Neela', value: '#0078d4' },
  { id: 'saffron', name: 'Kesariya', value: '#f97316' },
  { id: 'emerald', name: 'Hara', value: '#10b981' },
  { id: 'violet', name: 'Jamuni', value: '#8b5cf6' },
  { id: 'rose', name: 'Gulabi', value: '#e11d48' },
  { id: 'teal', name: 'Firozi', value: '#0d9488' },
];
