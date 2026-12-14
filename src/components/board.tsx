import { Box } from '@chakra-ui/react'
import { type ReactNode, useState } from 'react'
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
  lastStone?: PlacedStone | null
  highlight?: { x: number; y: number }[]
  placeColor?: StoneColor | null
  onPlace?: (x: number, y: number) => void
  dimmed?: boolean
  children?: ReactNode
}

const STONE_FILL: Record<StoneColor, string> = { BLACK: '#1a1a1a', WHITE: '#fbfaf7' }
const STONE_STROKE: Record<StoneColor, string> = { BLACK: '#000', WHITE: '#8f887c' }
const STONE_RADIUS = CELL * 0.45
const HIGHLIGHT_COLOR = '#16a34a'

function position(index: number) {
  return MARGIN + index * CELL
}

export function Board({
  stones = [],
  lastStone = null,
  highlight = [],
  placeColor = null,
  onPlace,
  dimmed = false,
  children,
}: Props) {
  const lines = Array.from({ length: BOARD_SIZE }, (_, i) => position(i))
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null)
  const occupied = new Set(stones.map((stone) => `${stone.x}-${stone.y}`))
  const preview =
    placeColor && hover && !occupied.has(`${hover.x}-${hover.y}`) ? { ...hover, placeColor } : null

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
            r={STONE_RADIUS}
            fill={STONE_FILL[stone.color]}
            stroke={STONE_STROKE[stone.color]}
            strokeWidth="1"
          />
        ))}
        {highlight.map((stone) => (
          <circle
            key={`w${stone.x}-${stone.y}`}
            cx={position(stone.x)}
            cy={position(stone.y)}
            r={STONE_RADIUS + 3}
            fill="none"
            stroke={HIGHLIGHT_COLOR}
            strokeWidth="3"
          />
        ))}
        {lastStone && (
          <circle
            cx={position(lastStone.x)}
            cy={position(lastStone.y)}
            r={CELL * 0.12}
            fill={lastStone.color === 'BLACK' ? '#fbfaf7' : '#1a1a1a'}
          />
        )}
        {preview && (
          <circle
            cx={position(preview.x)}
            cy={position(preview.y)}
            r={STONE_RADIUS}
            fill={STONE_FILL[preview.placeColor]}
            stroke={STONE_STROKE[preview.placeColor]}
            strokeWidth="1"
            opacity="0.45"
            pointerEvents="none"
          />
        )}
        {placeColor && (
          <g onMouseLeave={() => setHover(null)}>
            {lines.map((_, y) =>
              lines.map((_, x) => (
                <rect
                  key={`t${x}-${y}`}
                  x={position(x) - CELL / 2}
                  y={position(y) - CELL / 2}
                  width={CELL}
                  height={CELL}
                  fill="transparent"
                  cursor={occupied.has(`${x}-${y}`) ? 'default' : 'pointer'}
                  onMouseEnter={() => setHover({ x, y })}
                  onClick={() => onPlace?.(x, y)}
                />
              )),
            )}
          </g>
        )}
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
