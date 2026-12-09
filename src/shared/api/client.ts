// Cliente HTTP base para consumir la API
// Usa fetch nativo con cookies httponly para autenticación (managed by backend)

type RequestConfig = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: unknown
  timeout?: number
}

type ApiError = {
  status: number
  message: string
  data?: unknown
}

const API_URL = import.meta.env.VITE_API_URL
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT, 10)

// Interceptor para manejar respuestas de error
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = {
      status: response.status,
      message: response.statusText,
    }
    
    try {
      error.data = await response.json()
    } catch {
      // Si no puede parsear JSON, dejar data undefined
    }
    
    throw error
  }
  
  // Para respuestas 204 No Content
  if (response.status === 204) {
    return {} as T
  }
  
  return response.json()
}

// Cliente HTTP principal
export async function apiClient<T>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> {
  const { method = 'GET', headers = {}, body, timeout = API_TIMEOUT } = config
  
  const url = `${API_URL}${endpoint}`
  
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: 'include', // Enviar cookies httponly automáticamente
    })
    
    return await handleResponse<T>(response)
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw {
          status: 408,
          message: 'Timeout: la petición tardó demasiado',
        } as ApiError
      }
      
      throw {
        status: 0,
        message: error.message || 'Error de red',
      } as ApiError
    }
    
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

// Métodos de conveniencia
export const api = {
  get: <T>(endpoint: string, config?: Omit<RequestConfig, 'method' | 'body'>) =>
    apiClient<T>(endpoint, { ...config, method: 'GET' }),
  
  post: <T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>) =>
    apiClient<T>(endpoint, { ...config, method: 'POST', body }),
  
  put: <T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>) =>
    apiClient<T>(endpoint, { ...config, method: 'PUT', body }),
  
  patch: <T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>) =>
    apiClient<T>(endpoint, { ...config, method: 'PATCH', body }),
  
  delete: <T>(endpoint: string, config?: Omit<RequestConfig, 'method' | 'body'>) =>
    apiClient<T>(endpoint, { ...config, method: 'DELETE' }),
}
