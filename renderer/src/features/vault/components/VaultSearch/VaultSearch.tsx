import { Search } from 'lucide-react'
import styled from 'styled-components'

import { borderWidths, colors, radii, sizes, spacing } from '../../../../styles'

const SearchField = styled.div`
  position: relative;
`

const SearchIcon = styled(Search)`
  position: absolute;
  top: 50%;
  left: ${spacing.m};
  width: ${sizes.icon.sm};
  height: ${sizes.icon.sm};
  transform: translateY(-50%);
  pointer-events: none;
  color: ${colors.text.secondary};
`

const SearchInput = styled.input`
  width: 100%;
  height: ${sizes.control.md};
  padding: 0 ${spacing.m};
  padding-inline-start: ${sizes.control.md};
  border: ${borderWidths.default} solid ${colors.border.strong};
  border-radius: ${radii.sm};
  background: ${colors.background.input};
  color: inherit;

  &:focus {
    border-color: ${colors.border.focus};
    outline: none;
    box-shadow: inset 0 0 0 ${borderWidths.default} ${colors.border.focus};
  }

  &::placeholder {
    color: ${colors.text.secondary};
  }
`

const VaultSearch = () => (
  <SearchField>
    <SearchIcon aria-hidden='true' />
    <SearchInput type='search' aria-label='Search environments' placeholder='Search vault…' />
  </SearchField>
)

export default VaultSearch
