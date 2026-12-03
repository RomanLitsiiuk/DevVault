import { Plus, ShieldCheck } from 'lucide-react'
import { useMatch, useNavigate } from 'react-router-dom'
import styled from 'styled-components'

import { colors, radii, sizes, spacing, typography } from '../../../../styles'
import VaultSearch from '../VaultSearch/VaultSearch'

const SidebarHeader = styled.header`
  display: grid;
  gap: ${spacing.l};
  padding: ${spacing.l};
`

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: ${spacing.m};
  font-size: ${typography.fontSize.lg};
  font-weight: ${typography.fontWeight.semibold};
`

const BrandBadge = styled.span`
  display: grid;
  place-items: center;
  width: ${sizes.control.md};
  height: ${sizes.control.md};
  border-radius: ${radii.md};
  background: ${colors.accent.default};
  color: ${colors.text.inverse};
`

const BrandIcon = styled(ShieldCheck)`
  width: ${sizes.icon.md};
  height: ${sizes.icon.md};
`

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: ${colors.text.secondary};
  font-size: ${typography.fontSize.sm};
  font-weight: ${typography.fontWeight.medium};
`

const AddButton = styled.button`
  display: grid;
  place-items: center;
  width: ${sizes.control.sm};
  height: ${sizes.control.sm};
  padding: 0;
  border: 0;
  border-radius: ${radii.sm};
  background: ${colors.accent.default};
  color: ${colors.text.inverse};
  cursor: pointer;

  &:disabled {
    background: ${colors.accent.subtle};
    color: ${colors.text.secondary};
    cursor: default;
  }
`

const AddIcon = styled(Plus)`
  width: ${sizes.icon.sm};
  height: ${sizes.icon.sm};
`

type Props = {
  search: string
  onSearchChange: (value: string) => void
}

const VaultSidebarHeader = ({ search, onSearchChange }: Props) => {
  const navigate = useNavigate()
  const isCreating = useMatch('/vault/new') !== null

  const openCreatePage = () => {
    void navigate('/vault/new', { state: { returnToPrevious: true } })
  }

  return (
    <SidebarHeader>
      <Brand>
        <BrandBadge>
          <BrandIcon aria-hidden='true' />
        </BrandBadge>
        DevVault
      </Brand>
      <Toolbar>
        <span>Environments</span>
        <AddButton
          type='button'
          aria-label='Add environment'
          disabled={isCreating}
          onClick={openCreatePage}
        >
          <AddIcon aria-hidden='true' />
        </AddButton>
      </Toolbar>
      <VaultSearch query={search} onQueryChange={onSearchChange} />
    </SidebarHeader>
  )
}

export default VaultSidebarHeader
