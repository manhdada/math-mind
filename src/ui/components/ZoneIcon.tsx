import type { ZoneId } from '../../game/zones'

/** Biểu tượng SVG cho từng khu vực trên bản đồ. */
export function ZoneIcon({ id, size = 64 }: { id: ZoneId; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      {id === 'village' && (
        <>
          <ellipse cx="32" cy="54" rx="28" ry="7" fill="#7bed9f" />
          <rect x="10" y="30" width="20" height="20" rx="3" fill="#ffeaa7" stroke="#e17055" strokeWidth="2" />
          <path d="M7 32 L20 18 L33 32Z" fill="#e17055" />
          <rect x="17" y="40" width="6" height="10" fill="#a0522d" />
          <rect x="34" y="26" width="22" height="24" rx="3" fill="#fab1a0" stroke="#d63031" strokeWidth="2" />
          <path d="M31 28 L45 14 L59 28Z" fill="#d63031" />
          <text x="45" y="44" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">+</text>
        </>
      )}
      {id === 'forest' && (
        <>
          <ellipse cx="32" cy="55" rx="28" ry="6" fill="#55efc4" />
          <rect x="13" y="38" width="5" height="14" fill="#8d5524" />
          <path d="M15.5 8 L4 40 L27 40Z" fill="#00b894" />
          <rect x="40" y="36" width="6" height="16" fill="#8d5524" />
          <circle cx="43" cy="26" r="16" fill="#20bf6b" />
          <text x="43" y="31" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">×</text>
        </>
      )}
      {id === 'castle' && (
        <>
          <rect x="12" y="24" width="40" height="30" fill="#a29bfe" stroke="#6c5ce7" strokeWidth="2" />
          <rect x="8" y="14" width="12" height="40" fill="#a29bfe" stroke="#6c5ce7" strokeWidth="2" />
          <rect x="44" y="14" width="12" height="40" fill="#a29bfe" stroke="#6c5ce7" strokeWidth="2" />
          <path d="M8 14 L14 4 L20 14Z M44 14 L50 4 L56 14Z" fill="#6c5ce7" />
          <path d="M27 54 V42 a5 5 0 0 1 10 0 V54Z" fill="#6c5ce7" />
          <text x="32" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">?</text>
        </>
      )}
      {id === 'cave' && (
        <>
          <path d="M4 56 Q8 14 32 10 Q56 14 60 56Z" fill="#74b9ff" stroke="#0984e3" strokeWidth="2" />
          <path d="M18 56 Q20 30 32 28 Q44 30 46 56Z" fill="#2d3436" />
          <circle cx="27" cy="44" r="2.5" fill="#ffeaa7" />
          <circle cx="37" cy="44" r="2.5" fill="#ffeaa7" />
        </>
      )}
      {id === 'kingdom' && (
        <>
          <ellipse cx="32" cy="56" rx="28" ry="5" fill="#ffd3e8" />
          <rect x="14" y="30" width="36" height="24" fill="#fd79a8" stroke="#e84393" strokeWidth="2" />
          <path d="M10 32 L32 8 L54 32Z" fill="#fdcb6e" stroke="#e17055" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="23" r="4" fill="#fff" />
          <rect x="19" y="37" width="9" height="9" fill="#74b9ff" stroke="#0984e3" strokeWidth="1.5" />
          <path d="M36 46 L45 46 L40.5 37Z" fill="#55efc4" stroke="#00b894" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="28" y="46" width="8" height="8" fill="#e84393" />
        </>
      )}
      {id === 'tower' && (
        <>
          <rect x="22" y="16" width="20" height="40" fill="#dfe6e9" stroke="#636e72" strokeWidth="2" />
          <path d="M18 16 L32 2 L46 16Z" fill="#636e72" />
          <circle cx="32" cy="28" r="5" fill="#ffeaa7" stroke="#636e72" strokeWidth="2" />
          <rect x="28" y="42" width="8" height="14" fill="#636e72" />
        </>
      )}
    </svg>
  )
}
