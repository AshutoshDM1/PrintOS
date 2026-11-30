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
  const boxH = isLandscape ? 98 : 130;
  const boxX = (240 - boxW) / 2;
  const boxY = (180 - boxH) / 2;

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 240 180"
        className={compact ? 'w-full max-w-[210px] h-auto' : 'w-full max-w-[300px] h-auto'}
        role="img"
        aria-label={`${productSlug.replaceAll('-', ' ')} wireframe preview`}
      >
        <defs>
          <pattern id="wf-grid" width="12" height="12" patternUnits="userSpaceOnUse">
            <path
              d="M 12 0 L 0 0 0 12"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="0.75"
            />
          </pattern>
          <pattern id="wf-checker" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="currentColor" fillOpacity="0.07" />
            <rect x="5" y="5" width="5" height="5" fill="currentColor" fillOpacity="0.07" />
          </pattern>
        </defs>

        {!compact && (
          <rect
            x="6"
            y="6"
            width="228"
            height="168"
            rx="14"
            fill="url(#wf-grid)"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        )}

        {/* Render product-specific wireframe silhouette */}
        {archetype === 'roll-label' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <ellipse cx="76" cy="90" rx="34" ry="44" fill="white" fillOpacity="0.6" />
            <ellipse cx="76" cy="90" rx="14" ry="18" strokeDasharray="3 3" />
            <path d="M 76 46 L 190 46 L 190 134 L 76 134" fill="white" fillOpacity="0.45" />
            <rect x="118" y="60" width="28" height="60" rx="4" strokeDasharray="3 2" />
            <rect x="154" y="60" width="28" height="60" rx="4" strokeDasharray="3 2" />
            <line x1="124" y1="82" x2="140" y2="82" strokeOpacity="0.5" />
            <line x1="160" y1="82" x2="176" y2="82" strokeOpacity="0.5" />
          </g>
        )}

        {archetype === 'sticker-sheet' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="48" y="22" width="144" height="136" rx="8" fill="white" fillOpacity="0.55" />
            <circle cx="88" cy="60" r="20" strokeDasharray="3 2" />
            <rect x="122" y="40" width="46" height="40" rx="8" strokeDasharray="3 2" />
            <rect x="68" y="96" width="52" height="40" rx="8" strokeDasharray="3 2" />
            <polygon points="150,94 170,134 130,134" strokeDasharray="3 2" />
          </g>
        )}

        {(archetype === 'sticker' || archetype === 'clear-decal') && (
          <g stroke="currentColor" strokeWidth="1.75" fill="none">
            {shape === 'circle' ? (
              <>
                <circle
                  cx="120"
                  cy="90"
                  r="54"
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : 'white'}
                  fillOpacity={archetype === 'clear-decal' ? 1 : 0.65}
                />
                <circle
                  cx="120"
                  cy="90"
                  r="45"
                  strokeDasharray="4 3"
                  strokeOpacity="0.55"
                  strokeWidth="1.1"
                />
              </>
            ) : shape === 'die-cut' ? (
              <>
                <path
                  d="M 120 28 C 148 28 164 46 168 68 C 176 92 162 132 140 144 C 122 152 96 150 82 136 C 64 118 68 78 78 56 C 88 36 102 28 120 28 Z"
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : 'white'}
                  fillOpacity={archetype === 'clear-decal' ? 1 : 0.65}
                />
                <path
                  d="M 120 38 C 142 38 156 52 158 72 C 164 90 152 124 134 134 C 120 140 100 138 90 128 C 76 114 78 82 86 64 C 94 46 106 38 120 38 Z"
                  strokeDasharray="4 3"
                  strokeOpacity="0.55"
                  strokeWidth="1.1"
                />
              </>
            ) : (
              <>
                <rect
                  x={boxX}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx={shape === 'rounded-rect' ? 18 : 4}
                  fill={archetype === 'clear-decal' ? 'url(#wf-checker)' : 'white'}
                  fillOpacity={archetype === 'clear-decal' ? 1 : 0.65}
                />
                <rect
                  x={boxX + 8}
                  y={boxY + 8}
                  width={boxW - 16}
                  height={boxH - 16}
                  rx={shape === 'rounded-rect' ? 12 : 2}
                  strokeDasharray="4 3"
                  strokeOpacity="0.55"
                  strokeWidth="1.1"
                />
              </>
            )}
            <line x1="94" y1="86" x2="146" y2="86" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="104" y1="98" x2="136" y2="98" strokeOpacity="0.35" strokeWidth="1.5" />
          </g>
        )}

        {archetype === 'bib' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="48" y="34" width="144" height="112" rx="6" fill="white" fillOpacity="0.65" />
            <circle cx="58" cy="44" r="3" />
            <circle cx="182" cy="44" r="3" />
            <circle cx="58" cy="136" r="3" />
            <circle cx="182" cy="136" r="3" />
            <rect x="64" y="48" width="112" height="16" rx="2" strokeDasharray="3 2" />
            <text
              x="120"
              y="108"
              textAnchor="middle"
              fill="currentColor"
              fillOpacity="0.7"
              stroke="none"
              fontSize="28"
              fontWeight="600"
            >
              042
            </text>
          </g>
        )}

        {archetype === 'pass' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="76" y="22" width="88" height="136" rx="10" fill="white" fillOpacity="0.65" />
            <rect x="106" y="30" width="28" height="6" rx="3" />
            <rect x="90" y="48" width="60" height="44" rx="4" strokeDasharray="3 2" />
            <line x1="90" y1="108" x2="150" y2="108" strokeOpacity="0.6" />
            <line x1="96" y1="120" x2="144" y2="120" strokeOpacity="0.4" />
            <rect x="106" y="130" width="28" height="18" rx="2" strokeDasharray="2 2" />
          </g>
        )}

        {archetype === 'mtb-plate' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <path
              d="M 62 34 L 178 34 L 186 72 L 166 142 Q 120 154 74 142 L 54 72 Z"
              fill="white"
              fillOpacity="0.65"
            />
            <rect x="76" y="42" width="14" height="5" rx="2" />
            <rect x="150" y="42" width="14" height="5" rx="2" />
            <text
              x="120"
              y="108"
              textAnchor="middle"
              fill="currentColor"
              fillOpacity="0.7"
              stroke="none"
              fontSize="28"
              fontWeight="600"
            >
              108
            </text>
          </g>
        )}

        {archetype === 'stamp' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="60" y="98" width="120" height="44" rx="4" fill="white" fillOpacity="0.65" />
            <rect x="68" y="106" width="104" height="28" strokeDasharray="3 2" />
            <path d="M 96 98 L 104 62 Q 120 52 136 62 L 144 98" fill="white" fillOpacity="0.5" />
            <circle cx="120" cy="48" r="14" fill="white" fillOpacity="0.65" />
          </g>
        )}

        {archetype === 'trophy' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <polygon points="120,24 156,56 144,118 96,118 84,56" fill="white" fillOpacity="0.65" />
            <line x1="104" y1="68" x2="136" y2="68" strokeOpacity="0.55" />
            <line x1="108" y1="80" x2="132" y2="80" strokeOpacity="0.4" />
            <rect x="82" y="118" width="76" height="28" rx="4" fill="white" fillOpacity="0.8" />
            <rect x="96" y="125" width="48" height="14" rx="2" strokeDasharray="3 2" />
          </g>
        )}

        {archetype === 'plaque' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="60" y="26" width="120" height="128" rx="6" fill="white" fillOpacity="0.65" />
            <rect x="72" y="38" width="96" height="104" rx="3" strokeDasharray="3 2" />
            <line x1="88" y1="70" x2="152" y2="70" strokeOpacity="0.6" />
            <line x1="94" y1="86" x2="146" y2="86" strokeOpacity="0.4" />
            <line x1="98" y1="102" x2="142" y2="102" strokeOpacity="0.4" />
          </g>
        )}

        {archetype === 'signage' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <rect x="44" y="44" width="152" height="92" rx="8" fill="white" fillOpacity="0.65" />
            <circle cx="54" cy="54" r="3" />
            <circle cx="186" cy="54" r="3" />
            <circle cx="54" cy="126" r="3" />
            <circle cx="186" cy="126" r="3" />
            <text
              x="120"
              y="98"
              textAnchor="middle"
              fill="currentColor"
              fillOpacity="0.7"
              stroke="none"
              fontSize="20"
              fontWeight="600"
              letterSpacing="2"
            >
              LASER CUT
            </text>
          </g>
        )}

        {archetype === 'wood-tag' && (
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            <path
              d="M 86 42 L 154 42 L 166 56 L 166 138 L 74 138 L 74 56 Z"
              fill="white"
              fillOpacity="0.65"
            />
            <circle cx="120" cy="56" r="6" />
            <line x1="94" y1="88" x2="146" y2="88" strokeOpacity="0.55" />
            <line x1="100" y1="104" x2="140" y2="104" strokeOpacity="0.4" />
          </g>
        )}

        {/* Dimension label in full mode */}
        {!compact && dimensionLabel && (
          <g>
            <rect
              x="74"
              y="156"
              width="92"
              height="16"
              rx="8"
              fill="currentColor"
              fillOpacity="0.88"
            />
            <text x="120" y="167" textAnchor="middle" fill="white" fontSize="9" fontWeight="500">
              {dimensionLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
