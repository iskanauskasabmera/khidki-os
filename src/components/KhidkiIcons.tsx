import React from 'react';
import { AppId } from '../types/khidki';

interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * UnifiedKHIDKI OS Studio Icon Pack
 * Cohesive 64x64 squircle geometry, inner specular glass rims, crisp vector precision.
 */
export const KhidkiLogo: React.FC<LogoProps> = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="KHIDKI OS Logo"
  >
    <defs>
      <linearGradient id="kLogoBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="52%" stopColor="#2563eb" />
        <stop offset="100%" stopColor="#0ea5e9" />
      </linearGradient>
      <linearGradient id="kLogoGlow" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="50%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#f97316" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#kLogoBg)" />
    <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.32" strokeWidth="1.5" />
    {/* Outer arched jharokha-inspired modern window frame */}
    <path d="M16 26C16 17.1634 23.1634 10 32 10C40.8366 10 48 17.1634 48 26V48C48 50.2091 46.2091 52 44 52H20C17.7909 52 16 50.2091 16 48V26Z" fill="white" fillOpacity="0.18" />
    {/* Warm sunrise glass right pane */}
    <path d="M33.5 14C39.8513 14.5 44.5 19.6 44.5 26V31.5H33.5V14Z" fill="url(#kLogoGlow)" />
    {/* Crisp sky glass left pane */}
    <path d="M19.5 26C19.5 19.6 24.1487 14.5 30.5 14V31.5H19.5V26Z" fill="#e0f2fe" fillOpacity="0.95" />
    {/* Bottom frosted panes */}
    <rect x="19.5" y="34.5" width="11" height="13.5" rx="3" fill="#bae6fd" fillOpacity="0.9" />
    <rect x="33.5" y="34.5" width="11" height="13.5" rx="3" fill="#f8fafc" fillOpacity="0.92" />
    <circle cx="39.5" cy="22.5" r="2.5" fill="white" fillOpacity="0.88" />
  </svg>
);

export const AppIcon: React.FC<{ appId: AppId; size?: number; className?: string }> = ({
  appId,
  size = 40,
  className = '',
}) => {
  switch (appId) {
    case 'files':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="fiBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f8fafc" />
              <stop offset="1" stopColor="#dbeafe" />
            </linearGradient>
            <linearGradient id="fiTab" x1="12" y1="16" x2="52" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3b82f6" />
              <stop offset="1" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="fiFront" x1="12" y1="24" x2="52" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60a5fa" />
              <stop offset="1" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#fiBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="#93c5fd" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M12 20C12 17.7909 13.7909 16 16 16H26L30 20.5H48C50.2091 20.5 52 22.2909 52 24.5V43C52 45.2091 50.2091 47 48 47H16C13.7909 47 12 45.2091 12 43V20Z" fill="url(#fiTab)" />
          <rect x="16" y="23" width="32" height="5" rx="2.5" fill="white" fillOpacity="0.9" />
          <rect x="12" y="26" width="40" height="23" rx="5.5" fill="url(#fiFront)" />
          <rect x="12.6" y="26.6" width="38.8" height="21.8" rx="5" stroke="white" strokeOpacity="0.35" strokeWidth="1.2" />
          <rect x="24" y="35.5" width="16" height="4" rx="2" fill="white" fillOpacity="0.45" />
        </svg>
      );

    case 'browser':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="brTile" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0f172a" />
              <stop offset="1" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="brR" x1="14" y1="12" x2="48" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ff6b6b" />
              <stop offset="1" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="brY" x1="46" y1="22" x2="36" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fde047" />
              <stop offset="1" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="brG" x1="12" y1="26" x2="32" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4ade80" />
              <stop offset="1" stopColor="#16a34a" />
            </linearGradient>
            <linearGradient id="brCore" x1="25" y1="25" x2="39" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60a5fa" />
              <stop offset="1" stopColor="#1d4ed8" />
            </linearGradient>
            <clipPath id="brClip2">
              <circle cx="32" cy="32" r="20" />
            </clipPath>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#brTile)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
          <g clipPath="url(#brClip2)">
            <circle cx="32" cy="32" r="20" fill="url(#brG)" />
            <path d="M12 20C16 14 23 12 32 12C43 12 50 17 53 24H32L21 36L12 20Z" fill="url(#brR)" />
            <path d="M32 24H53C54 27 53 30 53 32C53 43.0457 43.0457 52 32 52H29L40 36L32 24Z" fill="url(#brY)" />
          </g>
          <circle cx="32" cy="32" r="10.2" fill="#f8fafc" />
          <circle cx="32" cy="32" r="7.5" fill="url(#brCore)" />
          <circle cx="29.5" cy="29.5" r="2" fill="white" fillOpacity="0.55" />
        </svg>
      );

    case 'hisab':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="hiBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#27272a" />
              <stop offset="1" stopColor="#09090b" />
            </linearGradient>
            <linearGradient id="hiLed" x1="14" y1="13" x2="50" y2="25" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#hiBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.2" strokeWidth="1.5" />
          <rect x="14" y="13" width="36" height="12" rx="4" fill="url(#hiLed)" />
          <rect x="14" y="30" width="16" height="9" rx="4.5" fill="#3f3f46" />
          <path d="M18.5 34.5H25.5M22 31V38" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="34" y="30" width="16" height="9" rx="4.5" fill="#3f3f46" />
          <path d="M38.5 34.5H45.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="14" y="42" width="16" height="9" rx="4.5" fill="#3f3f46" />
          <path d="M19 44L25 49M25 44L19 49" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <rect x="34" y="42" width="16" height="9" rx="4.5" fill="#f97316" />
          <path d="M38.5 45H45.5M38.5 48.2H45.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'tasveer':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="taBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4c1d95" />
              <stop offset="0.55" stopColor="#1e1b4b" />
              <stop offset="1" stopColor="#0f172a" />
            </linearGradient>
            <radialGradient id="taLens" cx="45%" cy="38%" r="58%">
              <stop stopColor="#38bdf8" />
              <stop offset="0.55" stopColor="#6366f1" />
              <stop offset="1" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#taBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="18" fill="#1e293b" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="2" />
          <circle cx="32" cy="32" r="13.5" fill="url(#taLens)" />
          <circle cx="32" cy="32" r="7" fill="#090d16" fillOpacity="0.72" />
          <circle cx="27.5" cy="27.5" r="3" fill="white" fillOpacity="0.82" />
          <circle cx="48.5" cy="16.5" r="3.2" fill="#fb7185" />
        </svg>
      );

    case 'yaadein':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="yaBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fb923c" />
              <stop offset="0.48" stopColor="#ec4899" />
              <stop offset="1" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#yaBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.32" strokeWidth="1.5" />
          <circle cx="42" cy="20" r="6.5" fill="#fef08a" />
          <path d="M9 47L24 27L35 40L44 30L55 47C55 51.4183 51.4183 55 47 55H17C12.5817 55 9 51.4183 9 47Z" fill="#0f172a" fillOpacity="0.42" />
          <path d="M18 55L36 35L53 55H18Z" fill="white" fillOpacity="0.22" />
        </svg>
      );

    case 'likho':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="liBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef9c3" />
              <stop offset="1" stopColor="#fde047" />
            </linearGradient>
            <linearGradient id="liPen" x1="22" y1="42" x2="48" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ea580c" />
              <stop offset="1" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#liBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="14" y="18" width="22" height="3.5" rx="1.75" fill="#92400e" fillOpacity="0.32" />
          <rect x="14" y="27" width="18" height="3.5" rx="1.75" fill="#92400e" fillOpacity="0.25" />
          <rect x="14" y="36" width="14" height="3.5" rx="1.75" fill="#92400e" fillOpacity="0.22" />
          <rect x="14" y="45" width="28" height="3.5" rx="1.75" fill="#92400e" fillOpacity="0.2" />
          {/* Tilted crisp pen */}
          <path d="M27 41L46 22L50 26L31 45L25.5 46.5L27 41Z" fill="url(#liPen)" />
          <path d="M43.5 19.5L47.5 23.5" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'command':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="coBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0f172a" />
              <stop offset="1" stopColor="#042f2e" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#coBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="#22d3ee" strokeOpacity="0.38" strokeWidth="1.5" />
          <rect x="11" y="13" width="42" height="38" rx="8" fill="#020617" fillOpacity="0.55" stroke="white" strokeOpacity="0.1" />
          <path d="M19 25L29 32L19 39" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="32" y="36.5" width="13" height="4" rx="2" fill="#f59e0b" />
        </svg>
      );

    case 'jugaad':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="juBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#475569" />
              <stop offset="1" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="juCore" x1="22" y1="22" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7dd3fc" />
              <stop offset="1" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#juBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.25" strokeWidth="1.5" />
          <path
            d="M32 13V18M32 46V51M13 32H18M46 32H51M18.6 18.6L22.1 22.1M41.9 41.9L45.4 45.4M45.4 18.6L41.9 22.1M22.1 41.9L18.6 45.4"
            stroke="#f1f5f9"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="11" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="6" fill="url(#juCore)" />
        </svg>
      );

    case 'kachra':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <linearGradient id="kaBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e2e8f0" />
              <stop offset="1" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="kaBin" x1="18" y1="22" x2="46" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#kaBg)" />
          <rect x="3.75" y="3.75" width="56.5" height="56.5" rx="14.25" stroke="white" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M18 22H46L43.5 47C43.2 49.5 41.1 51.5 38.6 51.5H25.4C22.9 51.5 20.8 49.5 20.5 47L18 22Z" fill="url(#kaBin)" stroke="#64748b" strokeWidth="1.5" />
          <rect x="14" y="16" width="36" height="5" rx="2.5" fill="#475569" />
          <rect x="26" y="11.5" width="12" height="4" rx="2" fill="#334155" />
          <line x1="26" y1="28" x2="27" y2="44.5" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="32" y1="28" x2="32" y2="44.5" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="38" y1="28" x2="37" y2="44.5" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
  }
};
