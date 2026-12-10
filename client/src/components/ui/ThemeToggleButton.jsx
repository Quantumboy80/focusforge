import { flushSync } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';

// Theme-transition interaction adapted from Skiper UI Skiper26, used with attribution:
// https://skiper-ui.com/v1/skiper26
export default function ThemeToggleButton({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';
  const prefersReducedMotion = useReducedMotion();

  const handleToggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    const updateTheme = () => flushSync(() => onToggle(nextTheme));
    const reduceMotion = prefersReducedMotion
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(updateTheme);
      return;
    }

    onToggle(nextTheme);
  };

  const iconDuration = prefersReducedMotion ? 0 : 0.5;

  return (
    <button
      className={`theme-toggle-control ${className}`}
      onClick={handleToggle}
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <motion.svg
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <motion.g
          animate={{ rotate: isDark ? -180 : 0 }}
          transition={{ duration: iconDuration, ease: 'easeInOut' }}
        >
          <path
            d="M120 67.5C149.25 67.5 172.5 90.75 172.5 120C172.5 149.25 149.25 172.5 120 172.5"
            fill="var(--bg)"
          />
          <path
            d="M120 67.5C90.75 67.5 67.5 90.75 67.5 120C67.5 149.25 90.75 172.5 120 172.5"
            fill="var(--text-h)"
          />
        </motion.g>
        <motion.path
          animate={{ rotate: isDark ? 180 : 0 }}
          transition={{ duration: iconDuration, ease: 'easeInOut' }}
          d="M120 3.75C55.5 3.75 3.75 55.5 3.75 120C3.75 184.5 55.5 236.25 120 236.25C184.5 236.25 236.25 184.5 236.25 120C236.25 55.5 184.5 3.75 120 3.75ZM120 214.5V172.5C90.75 172.5 67.5 149.25 67.5 120C67.5 90.75 90.75 67.5 120 67.5V25.5C172.5 25.5 214.5 67.5 214.5 120C214.5 172.5 172.5 214.5 120 214.5Z"
          fill="var(--bg)"
        />
      </motion.svg>
    </button>
  );
}
