import { useSyncExternalStore } from 'react';
import { Menu } from '@animate-ui/react/primitives/base-ui/menu';
import { Check, ChevronDown } from 'lucide-react';

const MOBILE_MEDIA_QUERY = '(max-width: 639px)';

const subscribeToMobileViewport = (onChange) => {
  if (typeof window === 'undefined') return () => {};
  const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
};

const getMobileSnapshot = () => (
  typeof window !== 'undefined' && window.matchMedia(MOBILE_MEDIA_QUERY).matches
);

function DropdownSelect({
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder = 'Choose an option',
  compact = false,
  className = '',
}) {
  const isMobileViewport = useSyncExternalStore(subscribeToMobileViewport, getMobileSnapshot, () => false);
  const selectedOption = options.find((option) => String(option.value) === String(value));
  const displayLabel = selectedOption?.label ?? placeholder;

  const handleValueChange = (nextValue) => {
    const selected = options.find((option) => String(option.value) === String(nextValue));
    onValueChange?.(selected ? selected.value : nextValue);
  };

  return (
    <Menu.Root>
      <Menu.Trigger
        type="button"
        aria-label={ariaLabel}
        className={`option-dropdown-trigger${compact ? ' is-compact' : ''} ${className}`.trim()}
      >
        <span className="option-dropdown-current">{displayLabel}</span>
        <ChevronDown className="option-dropdown-chevron" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="option-dropdown-positioner"
          side={isMobileViewport ? 'top' : 'bottom'}
          sideOffset={6}
          align="start"
        >
          <Menu.Popup className="option-dropdown-popup">
            <Menu.RadioGroup value={String(value ?? '')} onValueChange={handleValueChange}>
              {options.map((option) => (
                <Menu.RadioItem
                  key={option.key ?? String(option.value)}
                  value={String(option.value)}
                  closeOnClick
                  disabled={option.disabled}
                  className="option-dropdown-item"
                >
                  <Menu.RadioItemIndicator className="option-dropdown-indicator">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </Menu.RadioItemIndicator>
                  <span className="option-dropdown-label">{option.label}</span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export default DropdownSelect;
