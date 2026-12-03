import { RouterProvider } from 'react-router-dom'

import { GlobalStyles } from '../styles/GlobalStyles'
import QueryProvider from './providers/QueryProvider'
import { router } from './router'

const App = () => (
  <QueryProvider>
    <GlobalStyles />
    <RouterProvider router={router} />
  </QueryProvider>
)

export default App
