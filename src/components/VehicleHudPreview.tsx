import React from 'react';
import type { VehicleBannerInfo } from '../game/types';

interface VehicleHudPreviewProps {
  banner: VehicleBannerInfo;
}

export const VehicleHudPreview: React.FC<VehicleHudPreviewProps> = ({ banner }) => {
  const { name, kind, color, accentColor, maxSpeedKmh } = banner;

  return (
    <div
      className="pointer-events-none rounded-md border border-amber-400/55 px-3 py-2 shadow-2xl flex items-center gap-2.5 min-w-[235px]"
      style={{ backgroundColor: 'rgba(11, 15, 20, 0.92)' }}
    >
      <svg
        viewBox="0 0 120 68"
        className="w-24 h-14 shrink-0"
        role="img"
        aria-label={name}
      >
        <ellipse cx="60" cy="56" rx="46" ry="7" fill="rgba(0,0,0,0.55)" />

        {kind === 'police_moto' ? (
          <g>
            {/* Spoked dual-sport tires */}
            <circle cx="30" cy="46" r="11" fill="#18181b" stroke="#cbd5e1" strokeWidth="2.4" />
            <circle cx="30" cy="46" r="5" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="88" cy="46" r="11" fill="#18181b" stroke="#cbd5e1" strokeWidth="2.4" />
            <circle cx="88" cy="46" r="5" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            {/* Rear neon lime-green top box with navy/lime checkerboard */}
            <ellipse cx="22" cy="24" rx="11" ry="8" fill="#9ae600" stroke="#0d2042" strokeWidth="1.4" />
            <rect x="11" y="23" width="22" height="4" fill="#0d2042" />
            <rect x="13" y="23.5" width="3.5" height="3" fill="#9ae600" />
            <rect x="20" y="23.5" width="3.5" height="3" fill="#9ae600" />
            <rect x="27" y="23.5" width="3.5" height="3" fill="#9ae600" />
            {/* Frame & silver engine block */}
            <path d="M30 44 L54 32 L78 24 L88 44" stroke="#1e293b" strokeWidth="5" fill="none" strokeLinecap="round" />
            <rect x="49" y="34" width="14" height="10" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
            {/* Neon lime-green XRE 300 fairing & high beak fender */}
            <path d="M34 30 L68 23 L84 26 L98 33 L82 32 L72 36 L44 35 Z" fill="#9ae600" stroke="#0d2042" strokeWidth="1.4" strokeLinejoin="round" />
            {/* Navy diagonal band + Colombian tricolor stripe */}
            <path d="M63 23.5 L80 26 L78 30 L61 28 Z" fill="#0d2042" />
            <rect x="65" y="29" width="6" height="4" fill="#0d2042" />
            <rect x="71" y="29" width="4" height="4" fill="#9ae600" />
            {/* Seat */}
            <path d="M40 28 L61 26 L61 30 L40 31 Z" fill="#18181b" />
            {/* Forks, headlight & red/blue LED pods */}
            <line x1="76" y1="16" x2="88" y2="44" stroke="#e2e8f0" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="85" cy="24" r="3.4" fill="#fef08a" />
            <rect x="71" y="33" width="4" height="2.4" rx="0.5" fill="#ef4444" />
            <rect x="13" y="30" width="4" height="2.4" rx="0.5" fill="#3b82f6" />
          </g>
        ) : kind === 'moto' ? (
          <g>
            <circle cx="32" cy="46" r="11" fill="#18181b" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="88" cy="46" r="11" fill="#18181b" stroke="#cbd5e1" strokeWidth="2.5" />
            <path d="M32 44 L54 32 L78 24 L88 44" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M44 26 L72 22 L84 30 L52 34 Z" fill={color} stroke="#0f172a" strokeWidth="1.5" />
            <line x1="74" y1="16" x2="84" y2="30" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
            <circle cx="86" cy="28" r="4" fill="#fef08a" />
          </g>
        ) : kind === 'chiva' ? (
          <g>
            <rect x="14" y="14" width="90" height="34" rx="5" fill={color} stroke="#0f172a" strokeWidth="1.8" />
            <rect x="18" y="18" width="80" height="13" rx="2" fill="#0f172a" fillOpacity="0.85" />
            <rect x="14" y="34" width="90" height="6" fill={accentColor} />
            <rect x="26" y="10" width="64" height="4" rx="1" fill="#334155" />
            <circle cx="32" cy="50" r="8" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="86" cy="50" r="8" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
          </g>
        ) : kind === 'suv' ? (
          <g>
            <path
              d="M14 45 L14 31 L24 20 L74 20 L86 30 L106 33 L106 45 Z"
              fill={color}
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M27 23 L70 23 L81 31 L25 31 Z" fill="#0f172a" fillOpacity="0.85" />
            <rect x="28" y="17" width="40" height="3" fill="#334155" />
            <circle cx="11" cy="36" r="6" fill="#171717" />
            <circle cx="33" cy="48" r="8.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="86" cy="48" r="8.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
          </g>
        ) : kind === 'zapatico' ? (
          <g>
            <path
              d="M24 46 L23 33 L28 19 Q52 15 69 19 L84 30 L96 35 L96 46 Z"
              fill={color}
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M31 21 Q52 18 67 21 L79 30 L28 30 Z" fill="#0f172a" fillOpacity="0.86" />
            <line x1="51" y1="19" x2="51" y2="30" stroke={color} strokeWidth="2.4" />
            <rect x="25" y="40" width="69" height="2.6" fill="#111827" />
            <rect x="65" y="14" width="9" height="4" rx="1" fill="#fef08a" stroke="#111827" strokeWidth="1" />
            <rect x="91" y="34" width="5" height="5" fill="#fef08a" />
            <rect x="22" y="29" width="4" height="9" rx="1" fill="#ef4444" />
            <circle cx="38" cy="48" r="7.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.3" />
            <circle cx="80" cy="48" r="7.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.3" />
          </g>
        ) : kind === 'police' ? (
          <g>
            {/* Double-cab pickup body with open rear bed */}
            <path
              d="M11 45 L11 30 L45 30 L50 18 L77 18 L86 29 L109 32 L109 45 Z"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Silver tubular rear roll bar */}
            <path
              d="M44 30 L44 17 L48 17 L48 30 M44 21 L35 30"
              stroke="#cbd5e1"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            {/* Navy upper window frame & dark cab windows */}
            <path d="M51 20 L75 20 L83 29 L48 29 Z" fill="#163885" />
            <path d="M53 21.5 L62 21.5 L62 28.5 L50 28.5 Z" fill="#0f172a" fillOpacity="0.86" />
            <path d="M64.5 21.5 L73.5 21.5 L80 28.5 L64.5 28.5 Z" fill="#0f172a" fillOpacity="0.86" />
            {/* Iconic blue/neon-lime checkerboard beltline */}
            <rect x="12" y="30.5" width="94" height="5" fill="#163885" />
            <rect x="12" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="24" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="36" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="48" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="60" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="72" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="84" y="30.5" width="6" height="2.5" fill="#c2ef19" />
            <rect x="18" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="30" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="42" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="54" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="66" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="78" y="33" width="6" height="2.5" fill="#c2ef19" />
            <rect x="90" y="33" width="6" height="2.5" fill="#c2ef19" />
            {/* Front lime bumper corner accent + black running board */}
            <rect x="99" y="35" width="10" height="8" rx="1" fill="#c2ef19" />
            <rect x="46" y="43" width="36" height="3" rx="1" fill="#1e293b" />
            {/* Colombian flag + POLICÍA accent stripe */}
            <rect x="50" y="37.5" width="6" height="2" fill="#facc15" />
            <rect x="50" y="39.5" width="6" height="1" fill="#1d4ed8" />
            <rect x="50" y="40.5" width="6" height="1" fill="#dc2626" />
            <rect x="58" y="38" width="22" height="3" rx="0.5" fill="#163885" />
            {/* Red/blue roof lightbar */}
            <rect x="57" y="14.5" width="8" height="3.5" rx="0.8" fill="#ef4444" />
            <rect x="65" y="14.5" width="8" height="3.5" rx="0.8" fill="#3b82f6" />
            {/* Tall red taillight & headlight */}
            <rect x="10" y="31" width="3" height="8" rx="0.5" fill="#ef4444" />
            <rect x="104" y="31" width="5" height="4" rx="0.5" fill="#fef08a" />
            {/* Chunky pickup wheels */}
            <circle cx="31" cy="47.5" r="8.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="90" cy="47.5" r="8.5" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
          </g>
        ) : (
          <g>
            <path
              d="M12 46 L14 34 L34 22 L70 22 L86 32 L108 35 L108 46 Z"
              fill={color}
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M36 24 L67 24 L80 32 L28 32 Z" fill="#0f172a" fillOpacity="0.85" />
            {kind === 'taxi' && (
              <rect x="48" y="17" width="14" height="5" rx="1" fill="#fef08a" stroke="#111827" strokeWidth="1" />
            )}
            <rect x="103" y="36" width="5" height="4" fill="#fef08a" />
            <circle cx="32" cy="48" r="8" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="87" cy="48" r="8" fill="#171717" stroke="#cbd5e1" strokeWidth="2.5" />
          </g>
        )}
      </svg>

      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
          Vehículo abordado
        </div>
        <div className="font-display text-xl font-bold text-[#f4f1ea] leading-tight truncate">
          {name}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-sm bg-white/15 overflow-hidden">
            <div
              className="h-full bg-emerald-400"
              style={{ width: `${Math.min(100, Math.round((maxSpeedKmh / 155) * 100))}%` }}
            />
          </div>
          <span className="font-mono-num text-[10px] text-[#f4f1ea]/75">
            {maxSpeedKmh} km/h
          </span>
        </div>
      </div>
    </div>
  );
};
