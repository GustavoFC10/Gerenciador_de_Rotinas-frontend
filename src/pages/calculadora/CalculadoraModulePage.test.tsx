/** @vitest-environment happy-dom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import CalculadoraModulePage from './CalculadoraModulePage'

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    activeMembership: {
      displayName: 'Ana Souza',
      organization: { name: 'Jaralcon' },
    },
  }),
}))

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let host: HTMLDivElement
let root: Root

function RouteProbe() {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <output>{location.hash}</output>
      <button type="button" onClick={() => navigate(-1)}>
        Página anterior
      </button>
    </>
  )
}

async function render(entry: string) {
  await act(async () =>
    root.render(
      <MemoryRouter initialEntries={[entry]}>
        <CalculadoraModulePage />
        <RouteProbe />
      </MemoryRouter>,
    ),
  )
}

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
})

describe('CalculadoraModulePage', () => {
  it('abre o regime do endereço e mantém o perfil e o retorno para os módulos na barra lateral', async () => {
    await render('/calculadora#/lucro-real')

    const sidebar = host.querySelector('#calculadora-sidebar')!
    const main = host.querySelector('main')!
    expect(sidebar.querySelector('[aria-current="page"]')?.textContent).toBe(
      'Lucro Real',
    )
    expect(
      sidebar.querySelector('[aria-label="Voltar aos módulos"]'),
    ).toHaveProperty('pathname', '/hub')
    expect(
      sidebar.querySelector('[aria-label="Abrir perfil de Ana Souza"]'),
    ).toHaveProperty('pathname', '/perfil')
    expect(main.querySelector('h1')?.textContent).toBe('Lucro Real')
    expect(main.querySelector('label[for="compras"]')).not.toBeNull()
    expect(main.querySelector('footer')).toBeNull()

    await act(async () =>
      host
        .querySelector<HTMLAnchorElement>('a[href="#calculadora-main"]')!
        .click(),
    )
    expect(document.activeElement).toBe(main)
    expect(host.querySelector('output')?.textContent).toBe('#/lucro-real')
  })

  it('navega pelos cartões e pelo menu móvel e acompanha o histórico', async () => {
    await render('/calculadora')

    await act(async () =>
      host
        .querySelector<HTMLAnchorElement>('main a[href$="#/simples-nacional"]')!
        .click(),
    )
    expect(host.querySelector('nav [aria-current="page"]')?.textContent).toBe(
      'Simples Nacional',
    )

    const openMenu = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Abrir navegação"]',
    )!
    await act(async () => openMenu.click())
    expect(openMenu.getAttribute('aria-expanded')).toBe('true')

    await act(async () =>
      host
        .querySelector<HTMLAnchorElement>('nav a[href$="#/lucro-presumido"]')!
        .click(),
    )
    expect(openMenu.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelector('nav [aria-current="page"]')?.textContent).toBe(
      'Lucro Presumido',
    )

    await act(async () =>
      [...host.querySelectorAll('button')]
        .find((button) => button.textContent === 'Página anterior')!
        .click(),
    )
    expect(host.querySelector('nav [aria-current="page"]')?.textContent).toBe(
      'Simples Nacional',
    )
  })

  it('exibe a alíquota e atualiza o estado da redução por faturamento', async () => {
    await render('/calculadora#/lucro-real')

    const settings = [
      ...host.querySelectorAll<HTMLButtonElement>('main button'),
    ].find((button) => button.textContent === 'Configurações Tributárias')!
    expect(settings.getAttribute('aria-expanded')).toBe('false')
    expect(settings.querySelector('.calculator-settings-icon')).toBeNull()
    await act(async () => settings.click())
    expect(settings.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('#aliquotaCBS')).toHaveProperty('value', '11,34')

    const gear = () =>
      host.querySelector<HTMLButtonElement>(
        'button[aria-label="Redução por faturamento"]',
      )!
    const reduction = () => host.querySelector<HTMLSelectElement>('#reducao')!
    expect(gear().getAttribute('aria-pressed')).toBe('false')
    expect(gear().firstElementChild?.hasAttribute('data-active')).toBe(false)
    expect(reduction().disabled).toBe(false)

    await act(async () => gear().click())
    expect(gear().getAttribute('aria-pressed')).toBe('true')
    expect(gear().childElementCount).toBe(1)
    expect(gear().firstElementChild?.hasAttribute('data-active')).toBe(true)
    expect(reduction().disabled).toBe(true)
    expect(reduction().selectedOptions[0]?.textContent).toBe(
      'Redução por faturamento',
    )

    await act(async () => settings.click())
    expect(settings.getAttribute('aria-expanded')).toBe('false')
    await act(async () => settings.click())
    expect(gear().getAttribute('aria-pressed')).toBe('true')
    expect(reduction().disabled).toBe(true)

    await act(async () => gear().click())
    expect(gear().getAttribute('aria-pressed')).toBe('false')
    expect(reduction().disabled).toBe(false)
  })

  it('formata a alíquota ao sair do campo sem colocar o símbolo entre os caracteres editáveis', async () => {
    await render('/calculadora#/simples-nacional')
    const settings = host.querySelector<HTMLButtonElement>(
      'main button[aria-expanded]',
    )!
    await act(async () => settings.click())

    const field = host.querySelector<HTMLInputElement>('#aliquotaCBS')!
    const unit = document.getElementById(
      field.getAttribute('aria-describedby')!,
    )
    expect(unit?.textContent).toBe('%')
    const setInputValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!

    for (const [typed, editing, formatted] of [
      ['12,', '12,', '12,00'],
      ['8', '8', '8,00'],
      ['12.1254%', '12,1254', '12,1254'],
      ['1.234,56%', '1234,56', '1234,56'],
      ['', '', ''],
    ]) {
      await act(async () => {
        field.focus()
        setInputValue.call(field, typed)
        field.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(field.value).toBe(editing)

      await act(async () => field.blur())
      expect(field.value).toBe(formatted)
    }
  })
})
