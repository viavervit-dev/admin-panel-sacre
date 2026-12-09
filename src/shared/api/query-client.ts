import { QueryClient } from '@tanstack/react-query'

// Configuración global de React Query
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Tiempo que los datos se consideran frescos
      staleTime: 1000 * 60 * 5, // 5 minutos
      
      // Tiempo que mantiene datos en caché sin usuarios activos
      gcTime: 1000 * 60 * 10, // 10 minutos
      
      // Reintentar peticiones fallidas
      retry: 1,
      
      // No reintentar en errores 401, 403, 404
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Refetch al volver a enfocarla ventana
      refetchOnWindowFocus: true,
      
      // No refetch al reconectar
      refetchOnReconnect: true,
    },
    
    mutations: {
      // No reintentar mutations
      retry: false,
    },
  },
})
