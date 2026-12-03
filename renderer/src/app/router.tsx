import { createMemoryRouter, Navigate } from 'react-router-dom'

import VaultLayout from './layouts/VaultLayout/VaultLayout'
import CreateEntryPage from './routes/CreateEntryPage'
import DevicesPage from './routes/DevicesPage'
import EditEntryPage from './routes/EditEntryPage'
import EntryDetailsPage from './routes/EntryDetailsPage'

export const router = createMemoryRouter([
  {
    path: '/',
    element: <Navigate to='/vault' replace />
  },
  {
    path: '/vault',
    element: <VaultLayout />,
    children: [
      { index: true, element: null },
      { path: 'devices', element: <DevicesPage /> },
      { path: 'new', element: <CreateEntryPage /> },
      { path: ':entryId', element: <EntryDetailsPage /> },
      { path: ':entryId/edit', element: <EditEntryPage /> }
    ]
  }
])
