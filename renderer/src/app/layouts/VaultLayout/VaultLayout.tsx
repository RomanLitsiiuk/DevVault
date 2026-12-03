import { Outlet } from 'react-router-dom'
import styled from 'styled-components'

import { VaultSidebar } from '../../../features/vault/components'
import { SIDEBAR_MIN_WIDTH, SIDEBAR_WIDTH } from '../../../styles/constants'

const Layout = styled.div`
  display: grid;
  grid-template-columns:
    clamp(${SIDEBAR_MIN_WIDTH}, 35vw, ${SIDEBAR_WIDTH})
    minmax(0, 1fr);
  min-height: 100vh;
`

const VaultLayout = () => (
  <Layout>
    <VaultSidebar />
    <main>
      <Outlet />
    </main>
  </Layout>
)

export default VaultLayout
