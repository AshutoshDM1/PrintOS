'use client';

interface ProductWireframeProps {
  categorySlug: string;
  productSlug: string;
  shape?: string;
  orientation?: 'portrait' | 'landscape';
  dimensionLabel?: string;
  compact?: boolean;
}

type Archetype =
  | 'roll-label'
  | 'sticker-sheet'
  | 'clear-decal'
  | 'sticker'
  | 'bib'
  | 'pass'
  | 'mtb-plate'
  | 'stamp'
  | 'trophy'
  | 'plaque'
  | 'signage'
  | 'wood-tag';

function resolveArchetype(categorySlug: string, productSlug: string): Archetype {
  if (productSlug.includes('roll')) return 'roll-label';
  if (productSlug.includes('sheet')) return 'sticker-sheet';
  if (productSlug.includes('clear') || productSlug.includes('decal')) return 'clear-decal';
  if (productSlug.includes('pass')) return 'pass';
  if (productSlug.includes('plaque')) return 'plaque';
  if (productSlug.includes('tag') || productSlug.includes('keychain')) return 'wood-tag';
  if (productSlug.includes('sign')) return 'signage';

  switch (categorySlug) {
    case 'race-event-numbers':
      return 'bib';
    case 'mtb-boards':
      return 'mtb-plate';
    case 'stamps':
      return 'stamp';
    case 'trophies':
      return 'trophy';
    case 'laser-cut-work':
      return 'signage';
    default:
      return 'sticker';
  }
}

export function ProductWireframe({
  categorySlug,
  productSlug,
  shape,
  orientation = 'portrait',
  dimensionLabel,
  compact = false,
}: ProductWireframeProps) {
  const archetype = resolveArchetype(categorySlug, productSlug);
  const isLandscape = orientation === 'landscape';

  // Core bounding box inside 240x180 viewBox
  const boxW = isLandscape ? 148 : 110;
  const boxH = isLandscape ? 96 : 126;
  const boxX = (240 - boxW) / 2;
  const boxY = (180 - boxH) / 2 - (compact ? 0 : 6);

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 240 180"
        className={compact ? 'w-full max-w-[205px] h-auto' : 'w-full max-w-[310px] h-auto'}
        role="img"
        aria-label={`${productSlug.replaceAll('-', ' ')} wireframe preview`}
      >
        <defs>
          <pattern id="wf-checker" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#171717" fillOpacity="0.09" />
            <rect x="5" y="5" width="5" height="5" fill="#171717" fillOpacity="0.09" />
          </pattern>
        </defs>

        {/* Crisp corner registration marks in full mode (no background grid) */}
        {!compact && (
          <g stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.25" strokeLinecap="round">
            <path d="M 18 26 L 18 16 L 28 16" fill="none" />
            <path d="M 212 16 L 222 16 L 222 26" fill="none" />
            <path d="M 18 142 L 18 152 L 28 152" fill="none" />
            <path d="M 212 152 L 222 152 L 222 142" fill="none" />
          </g>
        )}

        {/* 1. Roll Packaging Labels */}
        {archetype === 'roll-label' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {/* Tactile offset shadow */}
            <path
              d="M 80 48 L 198 48 L 198 134 L 80 134 Z"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <ellipse
              cx="78"
              cy="91"
              rx="36"
              ry="43"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            {/* Unwinding backing strip */}
            <path d="M 74 44 L 194 44 L 194 130 L 74 130 Z" fill="#FFFFFF" />
            {/* Individual die-cut labels on strip */}
            <rect
              x="116"
              y="56"
              width="32"
              height="62"
              rx="5"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.5"
            />
            <rect
              x="156"
              y="56"
              width="30"
              height="62"
              rx="5"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.5"
            />
            <line x1="123" y1="74" x2="141" y2="74" strokeWidth="1.75" />
            <line x1="125" y1="84" x2="139" y2="84" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="163" y1="74" x2="179" y2="74" strokeWidth="1.75" />
            <line x1="165" y1="84" x2="177" y2="84" strokeOpacity="0.45" strokeWidth="1.5" />
            {/* 3D Roll cylinder drawn on top for clean seam */}
            <ellipse cx="74" cy="87" rx="35" ry="43" fill="#FFFFFF" />
            <ellipse
              cx="74"
              cy="87"
              rx="26"
              ry="33"
              fill="none"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            <ellipse cx="74" cy="87" rx="14" ry="18" fill="#E5E7EB" />
            <ellipse
              cx="74"
              cy="87"
              rx="8"
              ry="11"
              fill="#FFFFFF"
              strokeDasharray="3 2.5"
              strokeWidth="1.4"
            />
          </g>
        )}

        {/* 2. Kiss-Cut Sticker Sheets */}
        {archetype === 'sticker-sheet' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="52"
              y="24"
              width="144"
              height="132"
              rx="10"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="48" y="20" width="144" height="132" rx="10" fill="#FFFFFF" />
            <circle
              cx="88"
              cy="58"
              r="21"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.6"
            />
            <rect
              x="122"
              y="38"
              width="48"
              height="40"
              rx="8"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.6"
            />
            <rect
              x="68"
              y="94"
              width="54"
              height="40"
              rx="8"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.6"
            />
            <polygon
              points="152,92 174,134 130,134"
              fill="#F8FAFC"
              strokeDasharray="4 2.5"
              strokeWidth="1.6"
            />
          </g>
        )}

        {/* 3. Custom Stickers & Clear Decals */}
        {(archetype === 'sticker' || archetype === 'clear-decal') && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {shape === 'circle' ? (
              <>
                <circle
                  cx="124"
                  cy="88"
                  r="53"
                  fill="currentColor"
                  fillOpacity="0.12"
                  stroke="none"
                />
                <circle
                  cx="120"
                  cy="84"
                  r="53"
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : '#FFFFFF'}
                />
                <circle
                  cx="120"
                  cy="84"
                  r="44"
                  fill="none"
                  strokeDasharray="4 3"
                  strokeOpacity="0.5"
                  strokeWidth="1.25"
                />
              </>
            ) : shape === 'die-cut' ? (
              <>
                <path
                  d="M 124 28 C 152 28 168 46 172 68 C 180 92 166 130 144 142 C 126 150 100 148 86 134 C 68 116 72 78 82 56 C 92 36 106 28 124 28 Z"
                  fill="currentColor"
                  fillOpacity="0.12"
                  stroke="none"
                />
                <path
                  d="M 120 24 C 148 24 164 42 168 64 C 176 88 162 126 140 138 C 122 146 96 144 82 130 C 64 112 68 74 78 52 C 88 32 102 24 120 24 Z"
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : '#FFFFFF'}
                />
                <path
                  d="M 120 34 C 142 34 156 48 158 68 C 164 86 152 118 134 128 C 120 134 100 132 90 122 C 76 108 78 78 86 60 C 94 42 106 34 120 34 Z"
                  fill="none"
                  strokeDasharray="4 3"
                  strokeOpacity="0.5"
                  strokeWidth="1.25"
                />
              </>
            ) : (
              <>
                <rect
                  x={boxX + 4}
                  y={boxY + 4}
                  width={boxW}
                  height={boxH}
                  rx={shape === 'rounded-rect' ? 18 : 6}
                  fill="currentColor"
                  fillOpacity="0.12"
                  stroke="none"
                />
                <rect
                  x={boxX}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx={shape === 'rounded-rect' ? 18 : 6}
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : '#FFFFFF'}
                />
                <rect
                  x={boxX + 9}
                  y={boxY + 9}
                  width={boxW - 18}
                  height={boxH - 18}
                  rx={shape === 'rounded-rect' ? 11 : 3}
                  fill="none"
                  strokeDasharray="4 3"
                  strokeOpacity="0.5"
                  strokeWidth="1.25"
                />
              </>
            )}
            <line x1="94" y1="80" x2="146" y2="80" strokeOpacity="0.55" strokeWidth="1.75" />
            <line x1="104" y1="92" x2="136" y2="92" strokeOpacity="0.35" strokeWidth="1.75" />
          </g>
        )}

        {/* 4. Race & Event Bibs */}
        {archetype === 'bib' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="50"
              y="32"
              width="148"
              height="112"
              rx="8"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="46" y="28" width="148" height="112" rx="8" fill="#FFFFFF" />
            <circle cx="57" cy="39" r="3.5" fill="#E5E7EB" />
            <circle cx="183" cy="39" r="3.5" fill="#E5E7EB" />
            <circle cx="57" cy="129" r="3.5" fill="#E5E7EB" />
            <circle cx="183" cy="129" r="3.5" fill="#E5E7EB" />
            <rect
              x="64"
              y="42"
              width="112"
              height="16"
              rx="3"
              fill="#F8FAFC"
              strokeDasharray="3 2.5"
              strokeWidth="1.4"
            />
            <text
              x="120"
              y="106"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="32"
              fontWeight="600"
              letterSpacing="2"
            >
              042
            </text>
          </g>
        )}

        {/* 5. Event VIP Passes */}
        {archetype === 'pass' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="80"
              y="22"
              width="88"
              height="132"
              rx="10"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="76" y="18" width="88" height="132" rx="10" fill="#FFFFFF" />
            <rect x="106" y="26" width="28" height="6" rx="3" fill="#E5E7EB" />
            <rect
              x="90"
              y="44"
              width="60"
              height="42"
              rx="5"
              fill="#F8FAFC"
              strokeDasharray="3 2.5"
              strokeWidth="1.4"
            />
            <line x1="90" y1="102" x2="150" y2="102" strokeWidth="1.75" />
            <line x1="96" y1="114" x2="144" y2="114" strokeOpacity="0.45" strokeWidth="1.5" />
            <rect
              x="106"
              y="124"
              width="28"
              height="16"
              rx="2"
              strokeDasharray="2.5 2"
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* 6. MTB Number Plates */}
        {archetype === 'mtb-plate' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 66 32 L 182 32 L 190 70 L 170 138 Q 124 150 78 138 L 58 70 Z"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <path
              d="M 62 28 L 178 28 L 186 66 L 166 134 Q 120 146 74 134 L 54 66 Z"
              fill="#FFFFFF"
            />
            <rect x="76" y="36" width="16" height="6" rx="2.5" fill="#E5E7EB" />
            <rect x="148" y="36" width="16" height="6" rx="2.5" fill="#E5E7EB" />
            <text
              x="120"
              y="102"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="30"
              fontWeight="600"
              letterSpacing="1"
            >
              108
            </text>
          </g>
        )}

        {/* 7. Stamps */}
        {archetype === 'stamp' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="64"
              y="96"
              width="120"
              height="44"
              rx="6"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="60" y="92" width="120" height="44" rx="6" fill="#FFFFFF" />
            <rect
              x="68"
              y="100"
              width="104"
              height="28"
              rx="3"
              fill="#F8FAFC"
              strokeDasharray="3.5 2.5"
              strokeWidth="1.5"
            />
            <path d="M 96 92 L 104 58 Q 120 48 136 58 L 144 92 Z" fill="#F8FAFC" />
            <circle cx="120" cy="44" r="14" fill="#FFFFFF" />
          </g>
        )}

        {/* 8. Trophies */}
        {archetype === 'trophy' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon
              points="124,24 160,56 148,116 100,116 88,56"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <polygon points="120,20 156,52 144,112 96,112 84,52" fill="#FFFFFF" />
            <line x1="104" y1="64" x2="136" y2="64" strokeWidth="1.75" />
            <line x1="108" y1="76" x2="132" y2="76" strokeOpacity="0.45" strokeWidth="1.5" />
            <rect x="82" y="112" width="76" height="28" rx="5" fill="#F8FAFC" />
            <rect
              x="96"
              y="119"
              width="48"
              height="14"
              rx="2"
              fill="#FFFFFF"
              strokeDasharray="3 2"
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* 9. Award Plaques */}
        {archetype === 'plaque' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="64"
              y="26"
              width="120"
              height="124"
              rx="8"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="60" y="22" width="120" height="124" rx="8" fill="#FFFFFF" />
            <rect
              x="72"
              y="34"
              width="96"
              height="100"
              rx="4"
              fill="#F8FAFC"
              strokeDasharray="3.5 2.5"
              strokeWidth="1.5"
            />
            <line x1="88" y1="66" x2="152" y2="66" strokeWidth="1.75" />
            <line x1="94" y1="82" x2="146" y2="82" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="98" y1="98" x2="142" y2="98" strokeOpacity="0.45" strokeWidth="1.5" />
          </g>
        )}

        {/* 10. Laser-Cut Signage */}
        {archetype === 'signage' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="48"
              y="42"
              width="152"
              height="92"
              rx="10"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <rect x="44" y="38" width="152" height="92" rx="10" fill="#FFFFFF" />
            <circle cx="54" cy="48" r="3" fill="#E5E7EB" />
            <circle cx="186" cy="48" r="3" fill="#E5E7EB" />
            <circle cx="54" cy="120" r="3" fill="#E5E7EB" />
            <circle cx="186" cy="120" r="3" fill="#E5E7EB" />
            <text
              x="120"
              y="91"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="19"
              fontWeight="600"
              letterSpacing="2.5"
            >
              LASER CUT
            </text>
          </g>
        )}

        {/* 11. Laser-Cut Wooden Tags */}
        {archetype === 'wood-tag' && (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 90 40 L 158 40 L 170 54 L 170 134 L 78 134 L 78 54 Z"
              fill="currentColor"
              fillOpacity="0.12"
              stroke="none"
            />
            <path d="M 86 36 L 154 36 L 166 50 L 166 130 L 74 130 L 74 50 Z" fill="#FFFFFF" />
            <circle cx="120" cy="52" r="6" fill="#E5E7EB" />
            <line x1="94" y1="84" x2="146" y2="84" strokeWidth="1.75" />
            <line x1="100" y1="100" x2="140" y2="100" strokeOpacity="0.45" strokeWidth="1.5" />
          </g>
        )}

        {/* Crisp dimension badge in full mode */}
        {!compact && dimensionLabel && (
          <g>
            <rect x="74" y="155" width="92" height="20" rx="10" fill="#171717" />
            <text
              x="120"
              y="168.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="500"
            >
              {dimensionLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
