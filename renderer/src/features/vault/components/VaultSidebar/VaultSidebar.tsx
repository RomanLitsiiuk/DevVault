import { useState } from 'react'
import styled from 'styled-components'

import { borderWidths, colors } from '../../../../styles'
import VaultEntryList from '../VaultEntryList/VaultEntryList'
import VaultSidebarHeader from '../VaultSidebarHeader/VaultSidebarHeader'

const Sidebar = styled.aside`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  background: ${colors.background.sidebar};
  border-right: ${borderWidths.default} solid ${colors.border.default};
`

const VaultSidebar = () => {
  const [search, setSearch] = useState('')

  return (
    <Sidebar aria-label='Environments'>
      <VaultSidebarHeader search={search} onSearchChange={setSearch} />
      <VaultEntryList search={search} />
    </Sidebar>
  )
}

export default VaultSidebar
