import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import * as Toast from '@radix-ui/react-toast'
import { Footer, Navbar } from '@components'
import { AppRoutes } from '@/root'
import { useAuthStore } from '@/store'

const App = () => {
  useEffect(() => {
    useAuthStore.getState().initialize()
  }, [])

  return (
    <Toast.Provider swipeDirection="right" duration={4000}>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-slate-50">
          <Navbar />
          <main className="flex-1 pt-16">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </BrowserRouter>
      <Toast.Viewport className="fixed bottom-4 right-4 z-[60] flex max-w-md flex-col gap-2 outline-none" />
    </Toast.Provider>
  )
}

export default App
