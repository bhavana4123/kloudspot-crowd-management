import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('kloudspot_token')

  if (token && config.url !== '/api/auth/login') {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url !== '/api/auth/login' &&
      error.config?.headers?.Authorization ===
        `Bearer ${sessionStorage.getItem('kloudspot_token')}`
    ) {
      sessionStorage.removeItem('kloudspot_token')
      window.dispatchEvent(new Event('auth:expired'))
    }

    return Promise.reject(error)
  }
)

export default apiClient