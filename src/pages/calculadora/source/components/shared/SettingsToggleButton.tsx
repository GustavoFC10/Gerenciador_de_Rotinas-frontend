import { Settings } from 'lucide-react'

import { focusRing } from '../../../../../constants/designTokens'

export function SettingsToggleButton({
  label,
  pressed,
  onClick,
  variant = 'primary',
  className = '',
}: {
  label: string
  pressed: boolean
  onClick: () => void
  variant?: 'primary' | 'secondary'
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      className={`grid size-8 cursor-pointer place-items-center rounded-[var(--radius-control)] ${focusRing} ${className}`}
      onClick={onClick}
    >
      <Settings
        size={variant === 'secondary' ? 14 : 18}
        aria-hidden="true"
        className="calculator-settings-icon"
        data-active={pressed || undefined}
      />
    </button>
  )
}
