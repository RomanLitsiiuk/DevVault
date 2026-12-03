import { RouterProvider } from 'react-router-dom'

import { GlobalStyles } from '../styles/GlobalStyles'
import { router } from './router'

const App = () => (
  <>
    <GlobalStyles />
    <RouterProvider router={router} />
  </>
)

export default App
