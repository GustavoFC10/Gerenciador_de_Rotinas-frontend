import { useState, type RefObject } from 'react'
import { Download } from 'lucide-react'
import { downloadResultsPdf } from '../utils/downloadResultsPdf'

type Props = {
  targetRef: RefObject<HTMLElement | null>
  fileName: string
}

export function ResultsPdfButton({ targetRef, fileName }: Props) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleDownload = async () => {
    if (!targetRef.current) {
      setMessage('Resultados indisponiveis para baixar.')
      return
    }

    setIsDownloading(true)
    setMessage(null)

    try {
      await downloadResultsPdf({ element: targetRef.current, fileName })
    } catch (error) {
      console.error('Falha ao baixar PDF dos resultados:', error)
      setMessage('Nao foi possivel baixar o PDF agora.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="results-export-row">
      <button
        className="results-export-btn"
        type="button"
        onClick={() => void handleDownload()}
        disabled={isDownloading}
        title="Baixar PDF dos resultados"
      >
        <Download size={16} aria-hidden="true" />
        <span>
          {isDownloading ? 'Preparando PDF...' : 'Baixar PDF dos resultados'}
        </span>
      </button>
      {message ? <p className="results-export-message">{message}</p> : null}
    </div>
  )
}
