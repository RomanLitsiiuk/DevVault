import { Outlet } from 'react-router-dom'
import styled from 'styled-components'

import { VaultSidebar } from '../../../features/vault/components'
import { SIDEBAR_MIN_WIDTH, SIDEBAR_WIDTH } from '../../../styles/constants'

const Layout = styled.div`
  display: grid;
  grid-template-columns:
    clamp(${SIDEBAR_MIN_WIDTH}, 35vw, ${SIDEBAR_WIDTH})
    minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  height: 100%;
`

const Main = styled.main`
  overflow: auto;
  overscroll-behavior: contain;
`

const VaultLayout = () => (
  <Layout>
    <VaultSidebar />
    <Main>
      <Outlet />
    </Main>
  </Layout>
)

export default VaultLayout
