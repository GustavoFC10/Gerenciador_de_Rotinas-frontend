import type { InputHTMLAttributes } from 'react'
import '../../../../../components/ui/primitives.css'

type NumericInputProps = InputHTMLAttributes<HTMLInputElement> & {
  kind: 'currency' | 'percent'
}

export function NumericInput({
  kind,
  className = 'input',
  onChange,
  onFocus,
  onClick,
  onKeyDown,
  ...props
}: NumericInputProps) {
  function moveBeforePercent(input: HTMLInputElement) {
    if (
      kind === 'percent' &&
      input.value.endsWith('%') &&
      input.selectionStart === input.selectionEnd &&
      input.selectionStart === input.value.length
    ) {
      input.setSelectionRange(input.value.length - 1, input.value.length - 1)
    }
  }

  return (
    <input
      {...props}
      className={`ui-control ${className}`}
      type="text"
      inputMode={kind === 'currency' ? 'numeric' : 'decimal'}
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
      onFocus={(event) => {
        moveBeforePercent(event.currentTarget)
        onFocus?.(event)
      }}
      onClick={(event) => {
        moveBeforePercent(event.currentTarget)
        onClick?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const input = event.currentTarget
        if (event.key === 'Backspace') moveBeforePercent(input)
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
}
