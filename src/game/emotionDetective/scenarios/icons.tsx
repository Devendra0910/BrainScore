import type { ReactNode } from "react";

/** Small reusable scene-prop icons for scenario illustrations (section 8).
 * Deliberately simple/flat, matching the rest of BrainScore's vector icon
 * language — these set the scene, they never carry the emotional answer. */

const STROKE = "#44403C";

export type IconKey =
  | "ice-cream-intact"
  | "ice-cream-dropped"
  | "toy-car-intact"
  | "toy-car-broken"
  | "balloon-up"
  | "balloon-popped"
  | "gift-closed"
  | "gift-open-desired"
  | "gift-open-different"
  | "puzzle-complete"
  | "puzzle-scattered"
  | "trophy"
  | "game-controller"
  | "birthday-cake"
  | "rain-cloud"
  | "sun-cloud"
  | "phone-notification"
  | "bike-upright"
  | "bike-fallen"
  | "star-badge"
  | "book-shared"
  | "empty-hands";

function IconFrame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" width="64" height="64" role="img" aria-hidden>
      {children}
    </svg>
  );
}

const ICONS: Record<IconKey, ReactNode> = {
  "ice-cream-intact": (
    <>
      <path d="M38 50 L62 50 L50 85 Z" fill="#E8B07A" stroke={STROKE} strokeWidth={3} />
      <circle cx={50} cy={38} r={18} fill="#F5C7A8" stroke={STROKE} strokeWidth={3} />
      <circle cx={38} cy={44} r={11} fill="#F08FA2" stroke={STROKE} strokeWidth={3} />
    </>
  ),
  "ice-cream-dropped": (
    <>
      <path d="M44 30 L60 30 L52 55 Z" fill="#E8B07A" stroke={STROKE} strokeWidth={3} opacity={0.5} />
      <ellipse cx={52} cy={78} rx={22} ry={9} fill="#F08FA2" stroke={STROKE} strokeWidth={3} />
      <circle cx={30} cy={66} r={7} fill="#F5C7A8" stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "toy-car-intact": (
    <>
      <rect x={20} y={48} width={60} height={20} rx={6} fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <path d="M30 48 L40 30 L62 30 L70 48 Z" fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <circle cx={34} cy={70} r={9} fill="#2B2320" />
      <circle cx={66} cy={70} r={9} fill="#2B2320" />
    </>
  ),
  "toy-car-broken": (
    <>
      <rect x={18} y={50} width={46} height={18} rx={6} fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <circle cx={30} cy={70} r={9} fill="#2B2320" />
      <circle cx={70} cy={44} r={9} fill="#2B2320" opacity={0.6} />
      <path d="M66 52 L80 60 M78 50 L72 66" stroke={STROKE} strokeWidth={3} />
    </>
  ),
  "balloon-up": (
    <>
      <ellipse cx={50} cy={38} rx={20} ry={24} fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <path d="M50 62 L47 85" stroke={STROKE} strokeWidth={2} />
      <path d="M48 60 L52 66 L48 66 Z" fill="#EA580C" />
    </>
  ),
  "balloon-popped": (
    <>
      <path d="M38 30 L46 42 M50 24 L50 40 M62 30 L54 42" stroke={STROKE} strokeWidth={3} strokeLinecap="round" />
      <path d="M30 50 L70 50" stroke={STROKE} strokeWidth={2} strokeDasharray="4 4" />
      <path d="M48 60 L45 85" stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "gift-closed": (
    <>
      <rect x={28} y={46} width={44} height={36} fill="#2563EB" stroke={STROKE} strokeWidth={3} />
      <rect x={28} y={46} width={44} height={10} fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <rect x={46} y={30} width={8} height={52} fill="#EA580C" stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "gift-open-desired": (
    <>
      <rect x={24} y={58} width={52} height={24} fill="#2563EB" stroke={STROKE} strokeWidth={3} />
      <path d="M20 58 L50 40 L80 58 Z" fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <rect x={42} y={44} width={16} height={14} rx={3} fill="#EAB308" stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "gift-open-different": (
    <>
      <rect x={24} y={58} width={52} height={24} fill="#2563EB" stroke={STROKE} strokeWidth={3} />
      <path d="M20 58 L50 40 L80 58 Z" fill="#EA580C" stroke={STROKE} strokeWidth={3} />
      <path d="M40 46 L56 56 M56 46 L40 56" stroke={STROKE} strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  "puzzle-complete": (
    <>
      <rect x={25} y={25} width={50} height={50} rx={6} fill="#16A34A" stroke={STROKE} strokeWidth={3} />
      <line x1={50} y1={25} x2={50} y2={75} stroke={STROKE} strokeWidth={2} />
      <line x1={25} y1={50} x2={75} y2={50} stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "puzzle-scattered": (
    <>
      <rect x={20} y={22} width={22} height={22} rx={4} fill="#16A34A" stroke={STROKE} strokeWidth={3} transform="rotate(-12 31 33)" />
      <rect x={55} y={30} width={22} height={22} rx={4} fill="#16A34A" stroke={STROKE} strokeWidth={3} transform="rotate(10 66 41)" />
      <rect x={30} y={58} width={22} height={22} rx={4} fill="#16A34A" stroke={STROKE} strokeWidth={3} transform="rotate(-6 41 69)" />
    </>
  ),
  trophy: (
    <>
      <path d="M38 28 H62 V48 Q62 64 50 64 Q38 64 38 48 Z" fill="#EAB308" stroke={STROKE} strokeWidth={3} />
      <rect x={44} y={64} width={12} height={10} fill="#EAB308" stroke={STROKE} strokeWidth={2} />
      <rect x={36} y={74} width={28} height={8} rx={2} fill="#EAB308" stroke={STROKE} strokeWidth={2} />
      <path d="M38 32 Q26 32 28 46 Q30 54 38 50" fill="none" stroke={STROKE} strokeWidth={3} />
      <path d="M62 32 Q74 32 72 46 Q70 54 62 50" fill="none" stroke={STROKE} strokeWidth={3} />
    </>
  ),
  "game-controller": (
    <>
      <path d="M26 50 Q26 36 42 36 H58 Q74 36 74 50 Q78 70 66 70 Q58 70 56 60 H44 Q42 70 34 70 Q22 70 26 50 Z" fill="#44403C" stroke={STROKE} strokeWidth={3} />
      <circle cx={36} cy={50} r={3.5} fill="#F5F5F4" />
      <circle cx={36} cy={58} r={3.5} fill="#F5F5F4" />
      <circle cx={32} cy={54} r={3.5} fill="#F5F5F4" />
      <circle cx={40} cy={54} r={3.5} fill="#F5F5F4" />
      <circle cx={64} cy={48} r={4} fill="#EA580C" />
      <circle cx={64} cy={58} r={4} fill="#2563EB" />
    </>
  ),
  "birthday-cake": (
    <>
      <rect x={28} y={56} width={44} height={24} fill="#F08FA2" stroke={STROKE} strokeWidth={3} />
      <rect x={28} y={46} width={44} height={10} fill="#EAB308" stroke={STROKE} strokeWidth={3} />
      <rect x={46} y={30} width={4} height={16} fill="#44403C" />
      <path d="M48 24 Q52 28 48 32 Q44 28 48 24 Z" fill="#EA580C" />
    </>
  ),
  "rain-cloud": (
    <>
      <ellipse cx={50} cy={40} rx={28} ry={16} fill="#D6D3D1" stroke={STROKE} strokeWidth={3} />
      <path d="M38 62 L34 72 M50 62 L46 72 M62 62 L58 72" stroke="#2563EB" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  "sun-cloud": (
    <>
      <circle cx={34} cy={34} r={14} fill="#EAB308" stroke={STROKE} strokeWidth={3} />
      <ellipse cx={58} cy={46} rx={26} ry={15} fill="#F5F5F4" stroke={STROKE} strokeWidth={3} />
    </>
  ),
  "phone-notification": (
    <>
      <rect x={34} y={20} width={32} height={58} rx={6} fill="#2B2320" stroke={STROKE} strokeWidth={3} />
      <rect x={40} y={28} width={20} height={34} fill="#F5F5F4" />
      <circle cx={70} cy={30} r={9} fill="#EA580C" stroke={STROKE} strokeWidth={2} />
    </>
  ),
  "bike-upright": (
    <>
      <circle cx={32} cy={64} r={14} fill="none" stroke={STROKE} strokeWidth={3} />
      <circle cx={68} cy={64} r={14} fill="none" stroke={STROKE} strokeWidth={3} />
      <path d="M32 64 L50 34 L68 64 M44 48 H58 M50 34 L50 24" stroke="#EA580C" strokeWidth={3} fill="none" />
    </>
  ),
  "bike-fallen": (
    <>
      <circle cx={30} cy={70} r={12} fill="none" stroke={STROKE} strokeWidth={3} transform="rotate(20 30 70)" />
      <circle cx={66} cy={55} r={12} fill="none" stroke={STROKE} strokeWidth={3} transform="rotate(20 66 55)" />
      <path d="M30 70 L58 50 L66 55" stroke="#EA580C" strokeWidth={3} fill="none" />
    </>
  ),
  "star-badge": (
    <path d="M50 22 L58 42 L80 42 L62 54 L68 76 L50 62 L32 76 L38 54 L20 42 L42 42 Z" fill="#EAB308" stroke={STROKE} strokeWidth={3} />
  ),
  "book-shared": (
    <>
      <path d="M50 30 L22 36 V74 L50 68 Z" fill="#2563EB" stroke={STROKE} strokeWidth={3} />
      <path d="M50 30 L78 36 V74 L50 68 Z" fill="#EA580C" stroke={STROKE} strokeWidth={3} />
    </>
  ),
  "empty-hands": (
    <>
      <path d="M30 60 Q24 50 30 42 Q36 48 34 58 Z" fill="#F3C19B" stroke={STROKE} strokeWidth={2.5} />
      <path d="M70 60 Q76 50 70 42 Q64 48 66 58 Z" fill="#F3C19B" stroke={STROKE} strokeWidth={2.5} />
      <path d="M34 58 Q50 70 66 58" fill="none" stroke={STROKE} strokeWidth={2} strokeDasharray="3 4" />
    </>
  ),
};

export function SceneIcon({ icon }: { icon: IconKey }) {
  return <IconFrame>{ICONS[icon]}</IconFrame>;
}
