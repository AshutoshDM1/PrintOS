import {
  blur,
  transition as motionTransition,
  scale,
  useTempoTransition,
} from '@animate-ui/react/utils/motion';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle, Copy } from 'reicon-react';

interface CopyIconSwapProps {
  copied: boolean;
  size?: number;
}

export function CopyIconSwap({ copied, size = 14 }: CopyIconSwapProps) {
  const swap = useTempoTransition(motionTransition.swap);

  return (
    <span className="relative inline-flex shrink-0 items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? 'copied' : 'copy'}
          initial={{ opacity: 0, scale: scale.icon, filter: blur.icon }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', transition: swap }}
          exit={{ opacity: 0, scale: scale.icon, filter: blur.icon, transition: swap }}
          className="inline-flex items-center justify-center"
        >
          {copied ? (
            <CheckCircle size={size} weight="Filled" className="text-emerald-500" />
          ) : (
            <Copy size={size} weight="Filled" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
