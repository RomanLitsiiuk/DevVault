import { MonitorSmartphone } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import styled from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing } from '../../../../styles'
import VaultEntryList from '../VaultEntryList/VaultEntryList'
import VaultSidebarHeader from '../VaultSidebarHeader/VaultSidebarHeader'

const Sidebar = styled.aside`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  background: ${colors.background.sidebar};
  border-right: ${borderWidths.default} solid ${colors.border.default};
`

const Footer = styled.footer`
  padding: ${spacing.s} ${spacing.l};
  border-top: ${borderWidths.default} solid ${colors.border.default};
`

const DevicesLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${spacing.s};
  min-height: ${sizes.control.md};
  padding-inline: ${spacing.m};
  border-radius: ${radii.sm};
  color: ${colors.text.secondary};
  text-decoration: none;

  &:hover {
    background: ${colors.background.hover};
  }

  &[aria-current='page'] {
    background: ${colors.background.selected};
    color: ${colors.text.accent};
  }
`

const VaultSidebar = () => {
  const [search, setSearch] = useState('')

  return (
    <Sidebar aria-label='Environments'>
      <VaultSidebarHeader search={search} onSearchChange={setSearch} />
      <VaultEntryList search={search} />
      <Footer>
        <DevicesLink to='/vault/devices'>
          <MonitorSmartphone size={sizes.icon.sm} aria-hidden='true' />
          Devices
        </DevicesLink>
      </Footer>
    </Sidebar>
  )
}

export default VaultSidebar
