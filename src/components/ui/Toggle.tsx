import { motion } from 'framer-motion';

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  from?: string;
  to?: string;
  rgb?: string;
}

/** 胶囊拨动开关：开启时填充设备强调色渐变并透出光晕 */
export function Toggle({
  checked,
  onChange,
  label,
  from = 'var(--accent-amber)',
  to = 'var(--accent-clay)',
  rgb = 'var(--rgb-accent-amber)',
}: ToggleProps) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={onChange}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 460, damping: 30 }}
      className="relative inline-flex h-[26px] w-[46px] shrink-0 items-center rounded-full border p-[3px] transition-[background-color,border-color,box-shadow] duration-300"
      style={
        checked
          ? {
              borderColor: 'rgba(255,255,255,0.16)',
              backgroundImage: `linear-gradient(135deg, ${from}, ${to})`,
              boxShadow: `0 0 20px -2px rgba(${rgb}, 0.55), inset 0 1px 0 rgba(255,255,255,0.3)`,
            }
          : {
              borderColor: 'rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(255,255,255,0.06)',
            }
      }
    >
      <motion.span
        className="block h-5 w-5 rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        style={{ backgroundColor: checked ? '#ffffff' : 'rgba(var(--rgb-warm-white),0.72)' }}
        animate={{ x: checked ? 18 : 0 }}
        transition={{ type: 'spring', stiffness: 560, damping: 32, mass: 0.7 }}
      />
    </motion.button>
  );
}
