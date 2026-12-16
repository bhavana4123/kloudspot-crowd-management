// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
} from 'vitest'

import i18n from '../src/i18n'

import en from '../src/i18n/locals/en.json'
import ar from '../src/i18n/locals/ar.json'

describe('Translation dictionaries', () => {
  it('contains Arabic translations for English keys', () => {
    const arabicKeys = Object.keys(ar)

    const missingKeys = Object.keys(en).filter(
      (key) => !arabicKeys.includes(key)
    )

    expect(missingKeys).toEqual([])
  })

  it('contains no empty English translations', () => {
    const emptyKeys = Object.entries(en)
      .filter(([, value]) => !value.trim())
      .map(([key]) => key)

    expect(emptyKeys).toEqual([])
  })

  it('contains no empty Arabic translations', () => {
    const emptyKeys = Object.entries(ar)
      .filter(([, value]) => !value.trim())
      .map(([key]) => key)

    expect(emptyKeys).toEqual([])
  })

  it('contains required authentication translations', () => {
    const requiredKeys = [
      'login',
      'email',
      'password',
      'logout',
      'invalidLogin',
      'networkError',
      'loginError',
      'loggingIn',
    ]

    for (const key of requiredKeys) {
      expect(en).toHaveProperty(key)
      expect(ar).toHaveProperty(key)
    }
  })

  it('contains required dashboard translations', () => {
    const requiredKeys = [
      'overview',
      'crowdEntries',
      'liveOccupancy',
      'avgDwellTime',
      'demographics',
      'notifications',
      'today',
      'yesterday',
      'last7Days',
    ]

    for (const key of requiredKeys) {
      expect(en).toHaveProperty(key)
      expect(ar).toHaveProperty(key)
    }
  })

  it('preserves interpolation placeholders', () => {
    const arabicDictionary =
      ar as Record<string, string>

    for (const [key, value] of Object.entries(en)) {
      const englishPlaceholders = (
        value.match(/\{\{[^}]+\}\}/g) ?? []
      ).sort()

      const arabicPlaceholders = (
        arabicDictionary[key]?.match(
          /\{\{[^}]+\}\}/g
        ) ?? []
      ).sort()

      expect(
        arabicPlaceholders,
        `Placeholder mismatch for ${key}`
      ).toEqual(englishPlaceholders)
    }
  })
})

describe('Language switching', () => {
  beforeEach(async () => {
    localStorage.clear()
    await i18n.changeLanguage('en')
  })

  it('uses English translations', () => {
    expect(i18n.t('overview')).toBe(en.overview)
  })

  it('switches to Arabic translations', async () => {
    await i18n.changeLanguage('ar')

    expect(i18n.t('overview')).toBe(ar.overview)
  })

  it('sets RTL direction for Arabic', async () => {
    await i18n.changeLanguage('ar')

    expect(
      document.documentElement.dir
    ).toBe('rtl')

    expect(
      document.documentElement.lang
    ).toBe('ar')
  })

  it('sets LTR direction for English', async () => {
    await i18n.changeLanguage('ar')
    await i18n.changeLanguage('en')

    expect(
      document.documentElement.dir
    ).toBe('ltr')

    expect(
      document.documentElement.lang
    ).toBe('en')
  })

  it('persists Arabic language preference', async () => {
    await i18n.changeLanguage('ar')

    expect(
      localStorage.getItem('kloudspot_language')
    ).toBe('ar')
  })

  it('persists English language preference', async () => {
    await i18n.changeLanguage('ar')
    await i18n.changeLanguage('en')

    expect(
      localStorage.getItem('kloudspot_language')
    ).toBe('en')
  })

  it('interpolates duration values in English', () => {
    const result = i18n.t('duration', {
      minutes: 5,
      seconds: 30,
    })

    expect(result).toContain('5')
    expect(result).toContain('30')
    expect(result).not.toContain('{{')
  })

  it('interpolates duration values in Arabic', async () => {
    await i18n.changeLanguage('ar')

    const result = i18n.t('duration', {
      minutes: 5,
      seconds: 30,
    })

    expect(result).toContain('5')
    expect(result).toContain('30')
    expect(result).not.toContain('{{')
  })
})