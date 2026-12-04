import { useEffect, useState } from 'react'

import { useAuth } from '../../hooks/useAuth'
import { InicioPage } from './source/pages/InicioPage'
import { LucroPresumidoPage } from './source/pages/LucroPresumidoPage'
import { LucroRealPage } from './source/pages/LucroRealPage'
import { SimplesNacionalPage } from './source/pages/SimplesNacional'

function getCalculatorPath(): string {
  const hashPath = window.location.hash.replace(/^#/, '')
  return hashPath.startsWith('/')
    ? hashPath
    : hashPath
      ? `/${hashPath}`
      : '/app'
}

export default function CalculadoraModulePage() {
  const { logout } = useAuth()
  const [path, setPath] = useState(getCalculatorPath)

  useEffect(() => {
    const handleHashChange = () => setPath(getCalculatorPath())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const pageProps = { canOpenAdmin: false, onLogout: logout }

  if (path === '/simples-nacional')
    return <SimplesNacionalPage {...pageProps} />
  if (path === '/lucro-presumido') return <LucroPresumidoPage {...pageProps} />
  if (path === '/lucro-real') return <LucroRealPage {...pageProps} />

  return <InicioPage {...pageProps} />
}
