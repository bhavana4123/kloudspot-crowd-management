// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  renderHook,
  act,
  cleanup,
} from '@testing-library/react'

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import type { ReactNode } from 'react'

import {
  AuthProvider,
  useAuth,
} from '../src/context/AuthContext'

import { authApi } from '../src/api/auth.api'

vi.mock('../src/api/auth.api', () => ({
  authApi: {
    login: vi.fn(),
  },
}))

function createTestWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  function Wrapper({
    children,
  }: {
    children: ReactNode
  }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </QueryClientProvider>
    )
  }

  return {
    Wrapper,
    queryClient,
  }
}

describe('AuthContext', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.resetAllMocks()
  })

  afterEach(() => {
    cleanup()
    sessionStorage.clear()
  })

  it('starts unauthenticated without a token', () => {
    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.token).toBeNull()
  })

  it('restores an existing session token', () => {
    sessionStorage.setItem(
      'kloudspot_token',
      'existing-test-token'
    )

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    expect(result.current.isAuthenticated).toBe(true)

    expect(result.current.token).toBe(
      'existing-test-token'
    )
  })

  it('logs in successfully and stores the token', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: 'new-test-token',
    } as Awaited<ReturnType<typeof authApi.login>>)

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    await act(async () => {
      await result.current.login(
        'test@example.com',
        'test-password'
      )
    })

    expect(authApi.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'test-password',
    })

    expect(result.current.isAuthenticated).toBe(true)

    expect(result.current.token).toBe(
      'new-test-token'
    )

    expect(
      sessionStorage.getItem('kloudspot_token')
    ).toBe('new-test-token')
  })

  it('rejects an empty authentication token', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: '',
    } as Awaited<ReturnType<typeof authApi.login>>)

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    await act(async () => {
      await expect(
        result.current.login(
          'test@example.com',
          'test-password'
        )
      ).rejects.toThrow(
        'Invalid authentication response'
      )
    })

    expect(result.current.isAuthenticated).toBe(false)

    expect(
      sessionStorage.getItem('kloudspot_token')
    ).toBeNull()
  })

  it('rejects a whitespace-only token', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: '   ',
    } as Awaited<ReturnType<typeof authApi.login>>)

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    await act(async () => {
      await expect(
        result.current.login(
          'test@example.com',
          'test-password'
        )
      ).rejects.toThrow(
        'Invalid authentication response'
      )
    })

    expect(result.current.isAuthenticated).toBe(false)
  })

  it('handles rejected login requests', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      new Error('Unauthorized')
    )

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    await act(async () => {
      await expect(
        result.current.login(
          'test@example.com',
          'wrong-password'
        )
      ).rejects.toThrow('Unauthorized')
    })

    expect(result.current.isAuthenticated).toBe(false)

    expect(
      sessionStorage.getItem('kloudspot_token')
    ).toBeNull()
  })

  it('clears the session on logout', () => {
    sessionStorage.setItem(
      'kloudspot_token',
      'test-token'
    )

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    act(() => {
      result.current.logout()
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.token).toBeNull()

    expect(
      sessionStorage.getItem('kloudspot_token')
    ).toBeNull()
  })

  it('clears cached data on logout', () => {
    const {
      Wrapper,
      queryClient,
    } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    queryClient.setQueryData(
      ['private-data'],
      { value: 'private' }
    )

    act(() => {
      result.current.logout()
    })

    expect(
      queryClient.getQueryData(['private-data'])
    ).toBeUndefined()
  })

  it('clears previous cached data on login', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: 'new-token',
    } as Awaited<ReturnType<typeof authApi.login>>)

    const {
      Wrapper,
      queryClient,
    } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    queryClient.setQueryData(
      ['previous-user-data'],
      { value: 'private' }
    )

    await act(async () => {
      await result.current.login(
        'test@example.com',
        'test-password'
      )
    })

    expect(
      queryClient.getQueryData(
        ['previous-user-data']
      )
    ).toBeUndefined()
  })

  it('clears authentication when the session expires', () => {
    sessionStorage.setItem(
      'kloudspot_token',
      'expired-token'
    )

    const { Wrapper } = createTestWrapper()

    const { result } = renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    act(() => {
      window.dispatchEvent(
        new Event('auth:expired')
      )
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.token).toBeNull()

    expect(
      sessionStorage.getItem('kloudspot_token')
    ).toBeNull()
  })

  it('clears cached data when the session expires', () => {
    const {
      Wrapper,
      queryClient,
    } = createTestWrapper()

    renderHook(
      () => useAuth(),
      { wrapper: Wrapper }
    )

    queryClient.setQueryData(
      ['analytics'],
      { count: 100 }
    )

    act(() => {
      window.dispatchEvent(
        new Event('auth:expired')
      )
    })

    expect(
      queryClient.getQueryData(['analytics'])
    ).toBeUndefined()
  })
})