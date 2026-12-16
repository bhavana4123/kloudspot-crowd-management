import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Navigate,
  useNavigate,
} from 'react-router-dom'

import {
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react'

import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.resolvedLanguage === 'ar'

  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const changeLanguage = (language: 'en' | 'ar') => {
    void i18n.changeLanguage(language)
  }

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (loading) return

    setError('')

    if (!email.trim() || !password) {
      setError('missingFields')
      return
    }

    try {
      setLoading(true)

      await login(email.trim(), password)

      navigate('/overview', {
        replace: true,
      })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          setError('invalidLogin')
        } else if (!err.response) {
          setError('networkError')
        } else {
          setError('loginError')
        }
      } else {
        setError('loginError')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative min-h-screen flex items-center
      justify-center bg-[#344448] bg-cover
      bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "url('/images/login-background.png')",
      }}
    >
      {/* Language selector */}
      <div
        dir="ltr"
        className="absolute top-4 end-4 sm:top-6
        sm:end-6 z-20 flex items-center gap-1
        rounded-full bg-white/95 p-1 shadow-sm"
      >
        <button
          type="button"
          aria-label={t('english')}
          aria-pressed={!isArabic}
          onClick={() => changeLanguage('en')}
          className={`rounded-full px-3 py-1.5
          text-sm font-medium transition-colors ${
            !isArabic
              ? 'bg-[#009596] text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          En
        </button>

        <button
          type="button"
          aria-label={t('arabic')}
          aria-pressed={isArabic}
          onClick={() => changeLanguage('ar')}
          className={`rounded-full px-3 py-1.5
          text-sm font-medium transition-colors ${
            isArabic
              ? 'bg-[#009596] text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          ع
        </button>
      </div>

      {/* Main login layout */}
      <div
        className="relative z-10 w-full max-w-[1440px]
        mx-auto px-4 sm:px-6 pt-24 pb-10
        lg:px-[11.5%] lg:py-20
        flex flex-col lg:flex-row items-center
        justify-between gap-8 lg:gap-12"
      >
        {/* Welcome message */}
        <div className="text-center lg:text-start">
          <h1
            className="text-white text-2xl sm:text-3xl
            font-semibold leading-snug tracking-wide"
          >
            {t('welcome')}

            <br />

            {t('system')}
          </h1>
        </div>

        {/* Login card */}
        <div
          className="w-full max-w-[360px] shrink-0
          bg-white rounded-lg overflow-hidden shadow-xl"
        >
          {/* Kloudspot branding */}
          <div
            className="h-[110px] flex items-center
            justify-center bg-[#105759]
            bg-cover bg-center"
            style={{
              backgroundImage:
                "url('/images/login-card-bg.png')",
            }}
          >
            <div
              dir="ltr"
              className="flex items-center gap-1"
            >
              <img
                src="/images/kloudspot-icon.png"
                alt=""
                className="w-6 h-8 object-contain"
              />

              <span
                className="text-white text-xl
                font-bold tracking-tight"
              >
                kloudspot
              </span>
            </div>
          </div>

          {/* Login form */}
          <form
            onSubmit={handleSubmit}
            aria-busy={loading}
            className="p-5 sm:p-6 space-y-4"
          >
            {/* Email input */}
            <fieldset
              className="border border-gray-300
              rounded-sm px-3
              focus-within:border-[#009596]
              transition-colors min-w-0"
            >
              <legend className="text-xs text-gray-600 px-1">
                <label htmlFor="email">
                  {t('email')} *
                </label>
              </legend>

              <input
                id="email"
                name="email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder={t('emailHint')}
                autoComplete="username"
                required
                disabled={loading}
                className="w-full min-w-0 py-2
                outline-none text-sm text-gray-900
                bg-transparent"
              />
            </fieldset>

            {/* Password input */}
            <fieldset
              className="border border-gray-300
              rounded-sm px-3
              focus-within:border-[#009596]
              transition-colors min-w-0"
            >
              <legend className="text-xs text-gray-600 px-1">
                <label htmlFor="password">
                  {t('password')} *
                </label>
              </legend>

              <div className="flex items-center gap-2">
                <input
                  id="password"
                  name="password"
                  type={
                    showPassword ? 'text' : 'password'
                  }
                  dir="ltr"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder={t('passwordHint')}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full min-w-0 py-2
                  outline-none text-sm text-gray-900
                  bg-transparent"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? t('hidePassword')
                      : t('showPassword')
                  }
                  aria-pressed={showPassword}
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  className="p-1 shrink-0 text-gray-700
                  hover:text-[#009596]
                  transition-colors"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </fieldset>

            {/* Authentication error */}
            {error && (
              <div
                role="alert"
                className="bg-red-50 border
                border-red-200 text-red-600
                text-sm p-3 rounded-md"
              >
                {t(error)}
              </div>
            )}

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#009596]
              hover:bg-[#007f80] text-white
              py-2.5 rounded-lg transition-colors
              disabled:opacity-60
              disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                    aria-hidden="true"
                  />

                  {t('loggingIn')}
                </>
              ) : (
                t('login')
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}