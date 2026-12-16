// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest'

import {
  render,
  screen,
  cleanup,
} from '@testing-library/react'

import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router-dom'

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import { AuthProvider } from '../src/context/AuthContext'
import ProtectedRoute from '../src/routes/ProtectedRoute'

vi.mock('../src/api/auth.api', () => ({
  authApi: {
    login: vi.fn(),
  },
}))

function renderProtectedRoute(
  path = '/overview'
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              path="/login"
              element={<div>Login Page</div>}
            />

            <Route element={<ProtectedRoute />}>
              <Route
                path="/overview"
                element={<div>Overview Page</div>}
              />

              <Route
                path="/crowd-entries"
                element={
                  <div>Crowd Entries Page</div>
                }
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  afterEach(() => {
    cleanup()
    sessionStorage.clear()
  })

  it('redirects unauthenticated users to login', async () => {
    renderProtectedRoute()

    expect(
      await screen.findByText('Login Page')
    ).toBeTruthy()

    expect(
      screen.queryByText('Overview Page')
    ).toBeNull()
  })

  it('allows authenticated users to access overview', () => {
    sessionStorage.setItem(
      'kloudspot_token',
      'test-token'
    )

    renderProtectedRoute()

    expect(
      screen.getByText('Overview Page')
    ).toBeTruthy()
  })

  it('protects the crowd entries page', async () => {
    renderProtectedRoute('/crowd-entries')

    expect(
      await screen.findByText('Login Page')
    ).toBeTruthy()

    expect(
      screen.queryByText('Crowd Entries Page')
    ).toBeNull()
  })

  it('allows authenticated access to crowd entries', () => {
    sessionStorage.setItem(
      'kloudspot_token',
      'test-token'
    )

    renderProtectedRoute('/crowd-entries')

    expect(
      screen.getByText('Crowd Entries Page')
    ).toBeTruthy()
  })
})