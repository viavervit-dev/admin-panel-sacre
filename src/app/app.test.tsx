import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './app'
import { AppProviders } from './providers'

// Smoke test: el árbol completo (providers + router) monta sin errores
describe('App', () => {
  it('monta la ruta raíz sin fallar', () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    )
    expect(screen.getByRole('heading', { name: 'Sacré Admin Panel' })).toBeInTheDocument()
  })
})
