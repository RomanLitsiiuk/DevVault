import { Search, X } from 'lucide-react'
import { useRef, useState } from 'react'
import styled from 'styled-components'

import { Input } from '../../../../shared/components'
import { colors, radii, sizes, spacing } from '../../../../styles'

const SearchField = styled.div`
  position: relative;
`

const SearchInput = styled(Input)`
  padding-inline-end: ${sizes.control.md};

  &::-webkit-search-cancel-button {
    display: none;
  }
`

const ClearButton = styled.button`
  position: absolute;
  inset-inline-end: ${spacing.xs};
  top: 50%;
  display: grid;
  place-items: center;
  width: ${sizes.control.sm};
  height: ${sizes.control.sm};
  padding: 0;
  transform: translateY(-50%);
  border: 0;
  border-radius: ${radii.xs};
  background: transparent;
  color: ${colors.text.secondary};
  cursor: pointer;

  &:hover {
    background: ${colors.background.hover};
    color: ${colors.text.primary};
  }
`

const VaultSearch = () => {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const clearSearch = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <SearchField>
      <SearchInput
        ref={inputRef}
        type='search'
        aria-label='Search environments'
        placeholder='Search vault…'
        leadingIcon={<Search size={sizes.icon.sm} />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query && (
        <ClearButton type='button' aria-label='Clear search' onClick={clearSearch}>
          <X size={sizes.icon.sm} aria-hidden='true' />
        </ClearButton>
      )}
    </SearchField>
  )
}

export default VaultSearch
