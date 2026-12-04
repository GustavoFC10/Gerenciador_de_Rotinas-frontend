import { ChevronDown } from 'lucide-react'

import Button from '../../../../../components/ui/Button'

export function TaxSettingsButton({
  open,
  onClick,
}: {
  open: boolean
  onClick: () => void
}) {
  return (
    <Button
      size="lg"
      aria-expanded={open}
      className="mt-6 w-full cursor-pointer justify-between text-left"
      onClick={onClick}
    >
      Configurações Tributárias
      <ChevronDown
        size={18}
        aria-hidden="true"
        className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
      />
    </Button>
  )
}
