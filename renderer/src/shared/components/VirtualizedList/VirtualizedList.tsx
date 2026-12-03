import { defaultRangeExtractor, useVirtualizer, type Range } from '@tanstack/react-virtual'
import { LoaderCircle } from 'lucide-react'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import styled, { keyframes } from 'styled-components'

import { colors, sizes, spacing } from '../../../styles'
import ErrorPill from '../ErrorPill/ErrorPill'

const Area = styled.div`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
`

const ErrorArea = styled.div`
  padding: 0 ${spacing.l} ${spacing.s};
`

const ScrollArea = styled.div`
  grid-row: 2;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  padding-inline: ${spacing.l};
`

const List = styled.ul`
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Row = styled.li`
  position: absolute;
  inset: 0 0 auto;
`

const Status = styled.div`
  grid-row: 2;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: ${spacing.s};
  padding: ${spacing.l};
  color: ${colors.text.secondary};
  text-align: center;
`

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const Spinner = styled(LoaderCircle)`
  animation: ${spin} 800ms linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

type Props<T> = {
  items: readonly T[]
  getItemId: (item: T) => string
  estimatedItemHeight: number
  renderItem: (item: T) => ReactNode
  loading: boolean
  loadingMessage: string
  emptyMessage: string
  error?: { message: string; onRetry: () => void }
}

const VirtualizedList = <T,>({
  items,
  getItemId,
  estimatedItemHeight,
  renderItem,
  loading,
  loadingMessage,
  emptyMessage,
  error
}: Props<T>) => {
  const scrollRef = useRef<HTMLDivElement>(null)

  const [focusedId, setFocusedId] = useState<string | null>(null)

  const focusedIndex = useMemo(
    () => (focusedId === null ? -1 : items.findIndex((item) => getItemId(item) === focusedId)),
    [focusedId, getItemId, items]
  )

  const rangeExtractor = useCallback(
    (range: Range) => {
      const visible = defaultRangeExtractor(range)
      if (focusedIndex === -1) return visible

      const neighbors = [focusedIndex - 1, focusedIndex, focusedIndex + 1].filter(
        (index) => index >= 0 && index < range.count
      )
      return [...new Set([...visible, ...neighbors])].sort((a, b) => a - b)
    },
    [focusedIndex]
  )

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: useCallback((index: number) => getItemId(items[index]), [getItemId, items]),
    estimateSize: () => estimatedItemHeight,
    rangeExtractor,
    gap: Number.parseFloat(spacing.xs),
    paddingStart: Number.parseFloat(spacing.xs),
    paddingEnd: Number.parseFloat(spacing.l)
  })

  return (
    <Area>
      {error && (
        <ErrorArea>
          <ErrorPill {...error} />
        </ErrorArea>
      )}
      {items.length > 0 ? (
        <ScrollArea ref={scrollRef}>
          <List
            role='list'
            style={{ height: virtualizer.getTotalSize() }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocusedId(null)
            }}
          >
            {virtualizer.getVirtualItems().map(({ key, index, start }) => {
              const item = items[index]
              return (
                <Row
                  key={key}
                  ref={virtualizer.measureElement}
                  data-index={index}
                  aria-posinset={index + 1}
                  aria-setsize={items.length}
                  style={{ transform: `translateY(${start}px)` }}
                  onFocus={() => setFocusedId(getItemId(item))}
                >
                  {renderItem(item)}
                </Row>
              )
            })}
          </List>
        </ScrollArea>
      ) : loading ? (
        <Status role='status'>
          <Spinner size={sizes.icon.md} aria-hidden='true' />
          {loadingMessage}
        </Status>
      ) : (
        !error && <Status role='status'>{emptyMessage}</Status>
      )}
    </Area>
  )
}

export default VirtualizedList
