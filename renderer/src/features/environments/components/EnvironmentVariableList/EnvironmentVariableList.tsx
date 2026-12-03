import { Download, Search } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import styled from 'styled-components'

import { Button, ErrorPill, Input } from '../../../../shared/components'
import { borderWidths, colors, radii, sizes, spacing, typography } from '../../../../styles'
import { vaultApi } from '../../../vault/api/api'
import EnvironmentVariableListItem from '../EnvironmentVariableListItem/EnvironmentVariableListItem'

const Section = styled.section`
  display: grid;
  gap: ${spacing.m};
  margin-top: ${spacing.xl};
  container-type: inline-size;
`

const Title = styled.h2`
  margin: 0;
  font-size: ${typography.fontSize.lg};
  font-weight: ${typography.fontWeight.semibold};
`

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${spacing.s};
`

const ExportButton = styled(Button)`
  &:disabled {
    border-color: ${colors.border.default};
    color: ${colors.text.secondary};
    opacity: 0.6;
  }
`

const Panel = styled.div`
  --variable-columns: minmax(0, 2fr) minmax(0, 3fr);

  overflow: hidden;
  border: ${borderWidths.default} solid ${colors.border.default};
  border-radius: ${radii.md};

  @container (max-width: 420px) {
    --variable-columns: minmax(0, 1fr);
  }
`

const ColumnHeaders = styled.div`
  display: grid;
  grid-template-columns: var(--variable-columns);
  gap: ${spacing.m};
  padding: ${spacing.s} ${spacing.m};
  border-bottom: ${borderWidths.default} solid ${colors.border.default};
  background: ${colors.background.sidebar};
  color: ${colors.text.secondary};
  font-size: ${typography.fontSize.sm};
  font-weight: ${typography.fontWeight.medium};

  @container (max-width: 420px) {
    display: none;
  }
`

const List = styled.dl`
  margin: 0;
`

const EmptyMessage = styled.p`
  margin: 0;
  color: ${colors.text.secondary};
`

type Props = {
  entryId: string
  variables: { name: string; value: string }[]
}

const EnvironmentVariableList = ({ entryId, variables }: Props) => {
  const headingId = useId()
  const [search, setSearch] = useState('')
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const hasVariables = variables.length > 0
  const query = search.trim().toLowerCase()
  const matches = variables.filter(({ name }) => name.toLowerCase().includes(query))

  const exportEnv = async () => {
    setExporting(true)
    setExportError('')
    try {
      const result = await vaultApi.exportEnvironment(entryId)
      if (result.status === 'saved') toast.success('.env file exported')
      if (result.status === 'missing') setExportError('This environment was removed.')
      if (result.status === 'unsupported-value') {
        setExportError(
          `${result.name} cannot be written to a .env file without changing its value.`
        )
      }
    } catch {
      setExportError('Could not export the .env file. Try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Section aria-labelledby={headingId}>
      <Header>
        <Title id={headingId}>Variables</Title>
        <ExportButton
          type='button'
          onClick={() => void exportEnv()}
          disabled={!hasVariables || exporting}
        >
          <Download size={sizes.icon.sm} aria-hidden='true' />
          {exporting ? 'Exporting…' : 'Export .env'}
        </ExportButton>
      </Header>
      {exportError && <ErrorPill message={exportError} />}
      {hasVariables && (
        <Input
          type='search'
          aria-label='Search variables'
          placeholder='Search variables…'
          leadingIcon={<Search size={sizes.icon.sm} />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
      {matches.length > 0 ? (
        <Panel>
          <ColumnHeaders aria-hidden='true'>
            <span>Name</span>
            <span>Value</span>
          </ColumnHeaders>
          <List>
            {matches.map(({ name, value }) => (
              <EnvironmentVariableListItem key={name} name={name} value={value} />
            ))}
          </List>
        </Panel>
      ) : (
        <EmptyMessage role='status'>
          {hasVariables ? 'No variables match your search.' : 'No variables in this environment.'}
        </EmptyMessage>
      )}
    </Section>
  )
}

export default EnvironmentVariableList
