import type { ReactNode } from 'react'

import { ROUTES } from '../constants/routes'
import SidebarWorkspaceLayout from './SidebarWorkspaceLayout'

const directories = {
  companies: {
    title: 'Empresas',
    icon: 'building',
    home: ROUTES.COMPANY_REGISTRY,
    links: [
      { to: ROUTES.COMPANY_REGISTRY, label: 'Empresas', icon: 'building' },
    ],
  },
  team: {
    title: 'Equipe',
    icon: 'people',
    home: ROUTES.EMPLOYEES,
    links: [{ to: ROUTES.EMPLOYEES, label: 'Pessoas', icon: 'people' }],
  },
} as const

export default function DirectoryWorkspaceLayout({
  module,
  children,
}: {
  module: keyof typeof directories
  children: ReactNode
}) {
  return (
    <SidebarWorkspaceLayout
      {...directories[module]}
      idPrefix="directory"
      mainClassName="px-4 py-4 sm:px-6 sm:py-5 lg:px-8"
    >
      <div className="mx-auto w-full max-w-[90rem]">{children}</div>
    </SidebarWorkspaceLayout>
  )
}
