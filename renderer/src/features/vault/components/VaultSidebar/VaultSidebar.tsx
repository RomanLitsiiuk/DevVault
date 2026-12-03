import styled from 'styled-components'

import { borderWidths, colors } from '../../../../styles'
import VaultSidebarHeader from '../VaultSidebarHeader/VaultSidebarHeader'

const Sidebar = styled.aside`
  background: ${colors.background.sidebar};
  border-right: ${borderWidths.default} solid ${colors.border.default};
`

const VaultSidebar = () => (
  <Sidebar aria-label='Environments'>
    <VaultSidebarHeader />
  </Sidebar>
)

export default VaultSidebar
