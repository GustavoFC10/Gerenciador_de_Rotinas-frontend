export function formatMoney(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function parseMoney(value: string): number {
  if (!value.trim()) {
    return 0
  }

  const normalized = value
    .replace(/R\$/g, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

export function toNumberOrZero(value: string): number {
  if (!value.trim()) {
    return 0
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function percent(value: number) {
  return `${(value * 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`
}

export function formatCurrencyInput(value: string): string {
  const onlyNumbers = value.replace(/\D/g, '')
  if (!onlyNumbers) return ''

  const number = Number(onlyNumbers) / 100
  if (!Number.isFinite(number)) return ''

  return formatMoney(number)
}

export function formatAliquotaPercentInput(value: string): string {
  const sign = value.trimStart().startsWith('-') ? '-' : ''
  let raw = value.replace(/[^\d.,]/g, '')
  if (!raw) {
    return ''
  }

  if (/^\d{1,3}(?:\.\d{3})+,\d*$/.test(raw)) {
    raw = raw.replace(/\./g, '')
  } else if (/^\d{1,3}(?:,\d{3})+\.\d*$/.test(raw)) {
    raw = raw.replace(/,/g, '')
  }

  const [integer, ...decimalParts] = raw.split(/[.,]/)
  const whole = integer.replace(/^0+(?=\d)/, '') || '0'
  // Keep a trailing comma and zeros so that the user can finish editing decimals.
  const decimal = decimalParts.length
    ? `,${decimalParts.join('').slice(0, 4)}`
    : ''
  return `${sign}${whole}${decimal}%`
}

export function formatAliquotaPercentDisplay(value: string): string {
  const formatted = formatAliquotaPercentInput(value)
  if (!formatted) return ''

  const [integer, decimal = ''] = formatted.slice(0, -1).split(',')
  return `${integer},${decimal.padEnd(2, '0')}`
}
