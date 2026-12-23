export default function ShareKaroLogo({ size = 38, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 group select-none">
      <div className="logo-3d relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            <linearGradient id="skTop" x1="12" y1="6" x2="52" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="skLeft" x1="8" y1="22" x2="32" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C2410C" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
            <linearGradient id="skRight" x1="32" y1="22" x2="56" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
            <linearGradient id="skRing" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          {/* 3D Isometric Cube */}
          <path d="M32 6L54 18.5L32 31L10 18.5L32 6Z" fill="url(#skTop)" />
          <path d="M10 18.5L32 31V57L10 44.5V18.5Z" fill="url(#skLeft)" />
          <path d="M54 18.5L32 31V57L54 44.5V18.5Z" fill="url(#skRight)" />
          {/* Glossy highlight edge */}
          <path d="M32 6L54 18.5L32 31L10 18.5L32 6Z" stroke="url(#skRing)" strokeWidth="1.5" />
          {/* Stylized Share S/Arrows */}
          <path
            d="M23 19C23 15.5 27 13.5 32 13.5C36.5 13.5 39.5 15 41 17.5M41 17.5L41.5 12.5M41 17.5L36 18"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M41 39C39 42.5 35.5 44.5 31 44.5C27 44.5 24 43 22.5 40.5M22.5 40.5L22 45.5M22.5 40.5L27.5 40"
            stroke="#FEF3C7"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`block text-[9px] font-extrabold tracking-[0.22em] uppercase ${dark ? 'text-yellow-300' : 'text-primary-600'}`}>
          Campus Hub
        </span>
        <span className={`block text-xl font-black tracking-tight leading-none ${dark ? 'text-white' : 'text-slate-900'}`}>
          Share<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">Karo</span>
        </span>
      </div>
    </div>
  );
}
