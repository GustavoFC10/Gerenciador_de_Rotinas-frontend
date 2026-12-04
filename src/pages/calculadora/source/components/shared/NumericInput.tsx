import { useId, useState, type InputHTMLAttributes } from 'react'

import { formatAliquotaPercentDisplay } from '../../utils/formatters'
import '../../../../../components/ui/primitives.css'

type NumericInputProps = InputHTMLAttributes<HTMLInputElement> & {
  kind: 'currency' | 'percent'
}

export function NumericInput({
  kind,
  className = 'input',
  value,
  placeholder,
  onChange,
  onBlur,
  onKeyDown,
  'aria-describedby': describedBy,
  ...props
}: NumericInputProps) {
  const unitId = useId()
  const [editingPercent, setEditingPercent] = useState(false)
  const percent = kind === 'percent'
  let displayValue = value
  if (percent && typeof value === 'string') {
    displayValue = editingPercent
      ? value.replace(/%$/, '')
      : formatAliquotaPercentDisplay(value)
  }

  const input = (
    <input
      {...props}
      className={`ui-control ${percent ? 'pr-8' : ''} ${className}`}
      type="text"
      inputMode={kind === 'currency' ? 'numeric' : 'decimal'}
      value={displayValue}
      placeholder={percent ? placeholder?.replace(/%$/, '') : placeholder}
      aria-describedby={
        percent ? [describedBy, unitId].filter(Boolean).join(' ') : describedBy
      }
      onChange={(event) => {
        const input = event.currentTarget
        const start = input.selectionStart ?? input.value.length
        const end = input.selectionEnd ?? start
        const currency = kind === 'currency'
        const significant = currency ? /\d/g : /[\d.,]/g
        const count = (text: string) => (text.match(significant) ?? []).length
        const leadingDecimal =
          !currency && /^[.,]/.test(input.value.replace(/[%\s]/g, ''))
        // Currency groups can change width; preserve digits to the right of the caret.
        const startCount =
          count(
            currency ? input.value.slice(start) : input.value.slice(0, start),
          ) + (leadingDecimal && start > 0 ? 1 : 0)
        const endCount =
          count(currency ? input.value.slice(end) : input.value.slice(0, end)) +
          (leadingDecimal && end > 0 ? 1 : 0)
        if (percent) setEditingPercent(true)
        onChange?.(event)

        queueMicrotask(() => {
          if (input.ownerDocument.activeElement !== input) return
          const positions = Array.from(
            input.value.matchAll(significant),
            (match) => match.index,
          )
          const position = (offset: number) => {
            if (currency) {
              return offset > 0
                ? (positions[Math.max(0, positions.length - offset)] ?? 0)
                : (positions.at(-1) ?? -1) + 1
            }
            return offset > 0
              ? (positions[Math.min(offset, positions.length) - 1] ?? -1) + 1
              : 0
          }
          input.setSelectionRange(position(startCount), position(endCount))
        })
      }}
      onBlur={(event) => {
        if (percent) setEditingPercent(false)
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const input = event.currentTarget
        const caret = input.selectionStart
        if (
          kind !== 'currency' ||
          caret === null ||
          caret !== input.selectionEnd
        )
          return
        // Skip formatting separators so deleting next to a group or comma removes a digit.
        if (
          event.key === 'Backspace' &&
          caret > 0 &&
          /\D/.test(input.value[caret - 1])
        ) {
          const previousDigit = input.value.slice(0, caret).search(/\d\D*$/)
          if (previousDigit >= 0)
            input.setSelectionRange(previousDigit + 1, previousDigit + 1)
        } else if (
          event.key === 'Delete' &&
          /\D/.test(input.value[caret] ?? '')
        ) {
          const nextDigit = input.value.slice(caret).search(/\d/)
          if (nextDigit >= 0)
            input.setSelectionRange(caret + nextDigit, caret + nextDigit)
        }
      }}
    />
  )

  if (!percent) return input

  return (
    <div className="relative">
      {input}
      <span
        id={unitId}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[var(--color-text-muted)]"
      >
        %
      </span>
    </div>
  )
}
