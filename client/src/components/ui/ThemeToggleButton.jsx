import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';

// Theme-transition interaction adapted from Skiper UI Skiper26, used with attribution:
// https://skiper-ui.com/v1/skiper26
export default function ThemeToggleButton({ theme, onToggle, className = '' }) {
  const buttonRef = useRef(null);
  const isDark = theme === 'dark';
  const prefersReducedMotion = useReducedMotion();

  const handleToggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    const root = document.documentElement;
    const rect = buttonRef.current?.getBoundingClientRect();

    if (rect) {
      root.style.setProperty('--theme-reveal-x', `${rect.left + rect.width / 2}px`);
      root.style.setProperty('--theme-reveal-y', `${rect.top + rect.height / 2}px`);
    }

    const updateTheme = () => flushSync(() => onToggle(nextTheme));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (document.startViewTransition && !prefersReducedMotion) {
      document.startViewTransition(updateTheme);
    } else {
      onToggle(nextTheme);
    }
  };

  return (
    <button
      ref={buttonRef}
      className={`theme-toggle-control ${className}`}
      onClick={handleToggle}
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <motion.svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        animate={{ rotate: isDark ? 180 : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <circle cx="12" cy="12" r="9" fill="var(--bg-card)" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
      </motion.svg>
    </button>
  );
}
