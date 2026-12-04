import { NumericInput } from '../shared/NumericInput'

import type { ChangeEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { PresuncaoIRPJItem } from '../../types/calculo'

interface Props {
  item: PresuncaoIRPJItem
  canRemove: boolean
  onChange: (
    id: number,
    field: keyof Omit<PresuncaoIRPJItem, 'id'>,
    value: string,
  ) => void
  onRemove: (id: number) => void
}

export function PresuncaoIRPJItemComponent({
  item,
  canRemove,
  onChange,
  onRemove,
}: Props) {
  return (
    <div
      style={{
        padding: 14,
        border: '1px solid var(--border)',
        borderRadius: 10,
        backgroundColor: 'var(--background)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: 8,
          alignItems: 'end',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              fontWeight: 500,
            }}
          >
            Valor
          </label>
          <NumericInput
            kind="currency"
            aria-label="Valor da presunção IRPJ"
            className="input"
            type="text"
            inputMode="numeric"
            placeholder="R$ 0,00"
            value={item.valor}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              onChange(item.id, 'valor', e.target.value)
            }
            style={{ fontSize: '14px', padding: '8px 10px' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label
            style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              fontWeight: 500,
            }}
          >
            Presunção IRPJ
          </label>
          <div style={{ position: 'relative' }}>
            <select
              className="select ui-control"
              value={item.reducao}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                onChange(item.id, 'reducao', e.target.value)
              }
              style={{
                fontSize: '13px',
                padding: '8px 32px 8px 10px',
                appearance: 'none',
                width: '100%',
              }}
            >
              <option value="0.016">1,6%</option>
              <option value="0.08">8%</option>
              <option value="0.16">16%</option>
              <option value="0.32">32%</option>
            </select>
            <ChevronDown
              size={14}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                color: 'var(--color-text-muted)',
              }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          disabled={!canRemove}
          style={{
            padding: '8px 12px',
            border: '1px solid var(--status-error-border)',
            borderRadius: 6,
            background: 'var(--status-error-soft-bg)',
            color: 'var(--status-error-text)',
            fontWeight: 600,
            fontSize: '13px',
            cursor: !canRemove ? 'not-allowed' : 'pointer',
            opacity: !canRemove ? 0.5 : 1,
          }}
        >
          Remover
        </button>
      </div>
    </div>
  )
}
