import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'

import { GlobalStyles } from '../styles/GlobalStyles'
import QueryProvider from './providers/QueryProvider'
import { router } from './router'

const App = () => (
  <QueryProvider>
    <GlobalStyles />
    <RouterProvider router={router} />
    <Toaster theme='dark' position='bottom-right' richColors duration={2000} />
  </QueryProvider>
)

export default App
