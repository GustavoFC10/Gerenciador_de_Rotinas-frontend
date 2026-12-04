import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import {
  AuthContext,
  type AuthContextValue,
} from '../contexts/authContextDefinition'
import type { ModuleSummary } from '../types/modules'
import HubPage from './HubPage'

function renderHub(
  modules: ModuleSummary[],
  role: 'owner' | 'admin' | 'member' = 'member',
) {
  const activeMembership = {
    id: 'member-1',
    displayName: 'Colaborador',
    role,
    status: 'active',
    organization: {
      id: 'org-1',
      name: 'Escritório',
      slug: 'escritorio',
      timezone: 'America/Sao_Paulo',
    },
    modules,
  }
  const auth: AuthContextValue = {
    activeMembership,
    memberships: [activeMembership],
    session: null,
    user: null,
    isAuthenticated: true,
    isInitializing: false,
    initializationError: null,
    login: async () => {
      throw new Error('not used')
    },
    logout: async () => {},
    selectActiveMembership: async () => {},
    refreshSession: async () => {},
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  try {
    return renderToStaticMarkup(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <AuthContext.Provider value={auth}>
            <HubPage />
          </AuthContext.Provider>
        </QueryClientProvider>
      </MemoryRouter>,
    )
  } finally {
    queryClient.clear()
  }
}

describe('HubPage module access', () => {
  it('offers Honorários only with its explicit read action', () => {
    const access: ModuleSummary = {
      module: 'honorarios',
      role: 'viewer',
      globalAccess: false,
      actions: ['read'],
      sectors: [],
    }
    expect(renderHub([access])).toContain('href="/honorarios"')
    expect(renderHub([{ ...access, actions: [] }], 'owner')).not.toContain(
      'href="/honorarios"',
    )
    expect(renderHub([], 'owner')).not.toContain('href="/honorarios"')
  })
  it('offers Equipe to an owner without any operational module', () => {
    const markup = renderHub([], 'owner')
    expect(markup).toContain('href="/equipe"')
    expect(markup).toContain('Acessar equipe')
    expect(markup).not.toContain('Nenhum módulo de trabalho disponível')
    expect(markup).not.toContain('href="/processos"')
    expect(markup).not.toContain('href="/"')
  })

  it('shows only Processos to a process-only member', () => {
    const markup = renderHub([
      {
        module: 'processes',
        globalAccess: false,
        actions: ['read'],
        sectors: [
          { id: 'reg', name: 'Regularidade', role: 'reg', actions: ['read'] },
        ],
      },
    ])
    expect(markup).toContain('href="/processos"')
    expect(markup).toContain('Regularidade')
    expect(markup).not.toContain('href="/"')
    expect(markup).not.toContain('href="/configuracoes/modulos"')
  })

  it('does not infer Processos access from the owner role', () => {
    const markup = renderHub(
      [
        {
          module: 'routines',
          globalAccess: true,
          actions: ['read'],
          sectors: [],
        },
      ],
      'owner',
    )
    expect(markup).toContain('href="/"')
    expect(markup).not.toContain('href="/processos"')
    expect(markup).toContain('href="/equipe"')
  })

  it('keeps Equipe unavailable to an admin even with no modules', () => {
    const markup = renderHub([], 'admin')
    expect(markup).not.toContain('href="/cadastro-empresas"')
    expect(markup).toContain('href="/calculadora"')
    expect(markup).not.toContain('href="/configuracoes/modulos"')
    expect(markup).not.toContain('href="/equipe"')
    expect(markup).not.toContain('href="/processos"')
  })

  it.each(['owner', 'admin', 'member'] as const)(
    'offers the global calculator to a %s without module grants',
    (role) => {
      const markup = renderHub([], role)
      expect(markup).toContain('href="/calculadora"')
      expect(markup).toContain('Acessar calculadora tributária')
    },
  )

  it('does not expose the company registry module to a regular member', () => {
    const markup = renderHub([], 'member')
    expect(markup).not.toContain('href="/cadastro-empresas"')
  })

  it('offers Empresas to a member with an explicit companies grant', () => {
    const markup = renderHub([
      {
        module: 'companies',
        globalAccess: false,
        sectors: [],
        actions: ['read'],
      },
    ])
    expect(markup).toContain('href="/cadastro-empresas"')
    expect(markup).toContain('Acessar empresas')
  })
  it.each(['owner', 'admin', 'member'] as const)(
    'offers Perfil to %s without module grants',
    (role) => {
      const markup = renderHub([], role)
      expect(markup).toContain('Acessar perfil')
      expect(markup).toContain('href="/perfil"')
    },
  )
})
