import { Box } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import type { StoneColor } from './stone'

export const BOARD_SIZE = 15

const STAR_POINTS = [
  [3, 3],
  [3, 11],
  [7, 7],
  [11, 3],
  [11, 11],
]

const LINE_COLOR = '#6b5232'
const CELL = 40
const MARGIN = CELL
const SPAN = CELL * (BOARD_SIZE - 1)
const VIEW = SPAN + MARGIN * 2

export type PlacedStone = { x: number; y: number; color: StoneColor }

type Props = {
  stones?: PlacedStone[]
  dimmed?: boolean
  children?: ReactNode
}

function position(index: number) {
  return MARGIN + index * CELL
}

export function Board({ stones = [], dimmed = false, children }: Props) {
  const lines = Array.from({ length: BOARD_SIZE }, (_, i) => position(i))

  return (
    <Box
      position="relative"
      w="full"
      aspectRatio="1"
      bg="wood"
      rounded="sm"
      boxShadow="inset 0 0 0 1px rgba(0,0,0,0.15)"
    >
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        width="100%"
        height="100%"
        style={{ display: 'block', opacity: dimmed ? 0.55 : 1 }}
      >
        <g stroke={LINE_COLOR} strokeWidth="1.2">
          {lines.map((p) => (
            <line key={`h${p}`} x1={MARGIN} y1={p} x2={MARGIN + SPAN} y2={p} />
          ))}
          {lines.map((p) => (
            <line key={`v${p}`} x1={p} y1={MARGIN} x2={p} y2={MARGIN + SPAN} />
          ))}
        </g>
        {STAR_POINTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={position(x)} cy={position(y)} r="4" fill={LINE_COLOR} />
        ))}
        {stones.map((stone) => (
          <circle
            key={`${stone.x}-${stone.y}`}
            cx={position(stone.x)}
            cy={position(stone.y)}
            r={CELL * 0.45}
            fill={stone.color === 'BLACK' ? '#1a1a1a' : '#fbfaf7'}
            stroke={stone.color === 'BLACK' ? '#000' : '#8f887c'}
            strokeWidth="1"
          />
        ))}
      </svg>
      {children && (
        <Box
          position="absolute"
          inset="0"
          display="flex"
          alignItems="center"
          justifyContent="center"
          p="6"
        >
          {children}
        </Box>
      )}
    </Box>
  )
}
