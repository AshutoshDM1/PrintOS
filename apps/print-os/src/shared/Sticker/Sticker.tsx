'use client';

import { type CSSProperties, useState } from 'react';
import { motion } from 'motion/react';
import { Sticker as StickItUpSticker, type StickerName } from 'stick-it-up';
import { cn } from '@/lib/utils';

export interface SharedStickerProps {
  /** Sticker name from `stick-it-up` */
  name: StickerName;
  /** Width & height in px or CSS length (default: 64) */
  size?: number | string;
  /** Enable 3D vinyl peel hover effect (default: true) */
  peel?: boolean;
  /** Optional base rotation angle in degrees */
  rotate?: number;
  /** Enable subtle random tilt on hover (default: true) */
  hoverTilt?: boolean;
  /** Render inline inside text/headings */
  inline?: boolean;
  /** Quick toggle to hide a sticker without removing markup */
  hidden?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Sticker({
  name,
  size = 64,
  peel = true,
  rotate = 0,
  hoverTilt = true,
  inline = false,
  hidden = false,
  className,
  style,
}: SharedStickerProps) {
  const [hoverAngle, setHoverAngle] = useState(0);

  if (hidden) return null;

  const handleHoverStart = () => {
    if (!hoverTilt) return;
    // Subtle random tilt between -4.5deg and +4.5deg (excluding 0)
    const sign = Math.random() < 0.5 ? -1 : 1;
    const magnitude = 2 + Math.random() * 2.5;
    setHoverAngle(Number((sign * magnitude).toFixed(2)));
  };

  const handleHoverEnd = () => {
    if (hoverAngle !== 0) setHoverAngle(0);
  };

  return (
    <motion.span
      onHoverStart={handleHoverStart}
      onHoverEnd={handleHoverEnd}
      animate={{ rotate: rotate + hoverAngle }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className={cn(
        inline ? 'inline-flex align-middle' : 'inline-flex',
        'select-none shrink-0',
        className,
      )}
      style={style}
    >
      <StickItUpSticker name={name} size={size} peel={peel} />
    </motion.span>
  );
}

export type { StickerName };
export default Sticker;
