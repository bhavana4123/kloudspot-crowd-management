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
  render,
  screen,
  fireEvent,
  cleanup,
} from '@testing-library/react'

import { I18nextProvider } from 'react-i18next'

import i18n from '../src/i18n'
import DateFilter from '../src/components/DateFilter'

import en from '../src/i18n/locals/en.json'
import ar from '../src/i18n/locals/ar.json'

describe('DateFilter', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the date range selector', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="today"
          onChange={vi.fn()}
        />
      </I18nextProvider>
    )

    expect(
      screen.getByRole('combobox')
    ).toBeTruthy()
  })

  it('renders all three date options', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="today"
          onChange={vi.fn()}
        />
      </I18nextProvider>
    )

    expect(
      screen.getAllByRole('option')
    ).toHaveLength(3)
  })

  it('displays the selected date range', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="yesterday"
          onChange={vi.fn()}
        />
      </I18nextProvider>
    )

    const select = screen.getByRole(
      'combobox'
    ) as HTMLSelectElement

    expect(select.value).toBe('yesterday')
  })

  it('calls onChange when the date changes', () => {
    const onChange = vi.fn()

    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="today"
          onChange={onChange}
        />
      </I18nextProvider>
    )

    fireEvent.change(
      screen.getByRole('combobox'),
      {
        target: {
          value: 'last7days',
        },
      }
    )

    expect(onChange).toHaveBeenCalledWith(
      'last7days'
    )
  })

  it('renders English labels', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="today"
          onChange={vi.fn()}
        />
      </I18nextProvider>
    )

    expect(
      screen.getByRole('option', {
        name: en.today,
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('option', {
        name: en.yesterday,
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('option', {
        name: en.last7Days,
      })
    ).toBeTruthy()
  })

  it('renders Arabic labels', async () => {
    await i18n.changeLanguage('ar')

    render(
      <I18nextProvider i18n={i18n}>
        <DateFilter
          value="today"
          onChange={vi.fn()}
        />
      </I18nextProvider>
    )

    expect(
      screen.getByRole('option', {
        name: ar.today,
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('option', {
        name: ar.yesterday,
      })
    ).toBeTruthy()

    expect(
      screen.getByRole('option', {
        name: ar.last7Days,
      })
    ).toBeTruthy()
  })
})