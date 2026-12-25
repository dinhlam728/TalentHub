import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './app/App'
import { useSession } from './modules/auth/stores/session'
import { configureApiAuth } from './shared/api/client'
import { queryClient } from './shared/query/queryClient'

configureApiAuth({
  getAccessToken: () => useSession.getState().accessToken,
  onUnauthorized: () => useSession.getState().setAccessToken(null),
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
