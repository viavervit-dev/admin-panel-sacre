import { createBrowserRouter, RouterProvider } from 'react-router'

// Página raíz temporal
function HomePage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-4xl font-bold mb-4">Sacré Admin Panel</h1>
      <p className="text-muted-foreground">Listo para empezar a desarrollar.</p>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
])

export function App() {
  return <RouterProvider router={router} />
}
