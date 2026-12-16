import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import { getDateRange } from '../src/utils/dateRange'

describe('getDateRange', () => {
  beforeEach(() => {
    vi.useFakeTimers()

    vi.setSystemTime(
      new Date('2026-12-16T12:00:00Z')
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns today in UTC', () => {
    const result = getDateRange('today', 'UTC')

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-16T00:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-17T00:00:00Z')
    )
  })

  it('returns yesterday in UTC', () => {
    const result = getDateRange('yesterday', 'UTC')

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-15T00:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-16T00:00:00Z')
    )
  })

  it('returns the last seven calendar days', () => {
    const result = getDateRange('last7days', 'UTC')

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-10T00:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-17T00:00:00Z')
    )
  })

  it('handles Asia/Kolkata timezone', () => {
    const result = getDateRange(
      'today',
      'Asia/Kolkata'
    )

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-15T18:30:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-16T18:30:00Z')
    )
  })

  it('handles Asia/Dubai timezone', () => {
    const result = getDateRange(
      'today',
      'Asia/Dubai'
    )

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-15T20:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-16T20:00:00Z')
    )
  })

  it('handles month boundaries', () => {
    vi.setSystemTime(
      new Date('2026-12-01T12:00:00Z')
    )

    const result = getDateRange('yesterday', 'UTC')

    expect(result.fromUtc).toBe(
      Date.parse('2026-11-30T00:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-01T00:00:00Z')
    )
  })

  it('handles year boundaries', () => {
    vi.setSystemTime(
      new Date('2027-01-01T12:00:00Z')
    )

    const result = getDateRange('yesterday', 'UTC')

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-31T00:00:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2027-01-01T00:00:00Z')
    )
  })

  it('uses the site date instead of the UTC date', () => {
    vi.setSystemTime(
      new Date('2026-12-16T22:00:00Z')
    )

    const result = getDateRange(
      'today',
      'Asia/Kolkata'
    )

    expect(result.fromUtc).toBe(
      Date.parse('2026-12-16T18:30:00Z')
    )

    expect(result.toUtc).toBe(
      Date.parse('2026-12-17T18:30:00Z')
    )
  })

  it('handles daylight saving time starting', () => {
    vi.setSystemTime(
      new Date('2026-03-08T12:00:00Z')
    )

    const result = getDateRange(
      'today',
      'America/New_York'
    )

    expect(result.toUtc - result.fromUtc).toBe(
      23 * 60 * 60 * 1000
    )
  })

  it('handles daylight saving time ending', () => {
    vi.setSystemTime(
      new Date('2026-11-01T12:00:00Z')
    )

    const result = getDateRange(
      'today',
      'America/New_York'
    )

    expect(result.toUtc - result.fromUtc).toBe(
      25 * 60 * 60 * 1000
    )
  })
})