import { Box, Button, HStack, Stack, Text } from '@chakra-ui/react'
import { Stone } from '../../components/stone'
import { type Color, COLOR_LABEL, type PlayerState, type RoomStatus } from './game-message'
import { readyButtonLabel, readyHint } from './ready-text'

type Props = {
  me: Color | null
  players: PlayerState[]
  roomStatus: RoomStatus
  disabled: boolean
  onReadyChange: (ready: boolean) => void
}

type SeatStatus =
  'empty' | 'waiting' | 'ready' | 'playing' | 'finished' | 'rematch' | 'disconnected'

const SEATS: Color[] = ['BLACK', 'WHITE']

const SEAT_STYLE: Record<SeatStatus, { label: string; row: object; tag: object }> = {
  empty: {
    label: '빈 자리',
    row: { borderStyle: 'dashed', borderColor: 'gray.300', bg: 'transparent' },
    tag: { color: 'fg.subtle', borderColor: 'gray.300', borderStyle: 'dashed' },
  },
  waiting: {
    label: '준비 전',
    row: { borderColor: 'line', bg: 'white' },
    tag: { color: 'orange.700', borderColor: 'orange.300', bg: 'orange.50' },
  },
  ready: {
    label: '준비 완료',
    row: { borderColor: 'green.600', bg: 'green.50' },
    tag: { color: 'white', borderColor: 'green.600', bg: 'green.600' },
  },
  playing: {
    label: '대국 중',
    row: { borderColor: 'ink', bg: 'white' },
    tag: { color: 'paper', borderColor: 'ink', bg: 'ink' },
  },
  finished: {
    label: '대국 종료',
    row: { borderColor: 'line', bg: 'white' },
    tag: { color: 'fg.muted', borderColor: 'line', bg: 'bg.muted' },
  },
  rematch: {
    label: '다시 하기',
    row: { borderColor: 'green.600', bg: 'green.50' },
    tag: { color: 'white', borderColor: 'green.600', bg: 'green.600' },
  },
  disconnected: {
    label: '연결 끊김',
    row: { borderStyle: 'dashed', borderColor: 'red.400', bg: 'red.50' },
    tag: { color: 'red.700', borderColor: 'red.300', bg: 'white' },
  },
}

function seatStatus(player: PlayerState | undefined, roomStatus: RoomStatus): SeatStatus {
  if (!player) return 'empty'
  if (!player.connected) return 'disconnected'
  if (roomStatus === 'PLAYING') return 'playing'
  if (roomStatus === 'FINISHED') return player.ready ? 'rematch' : 'finished'
  return player.ready ? 'ready' : 'waiting'
}

export function PlayerPanel({ me, players, roomStatus, disabled, onReadyChange }: Props) {
  const mine = players.find((player) => player.color === me)
  const opponent = players.find((player) => player.color !== me)
  const hasOpponent = players.length === 2

  return (
    <Stack gap="2">
      {SEATS.map((color) => {
        const player = players.find((p) => p.color === color)
        const status = seatStatus(player, roomStatus)
        const style = SEAT_STYLE[status]
        return (
          <HStack
            key={color}
            justify="space-between"
            px="3"
            py="3"
            borderWidth="1px"
            rounded="sm"
            {...style.row}
          >
            <HStack gap="3">
              {player ? (
                <Stone color={color} size="5" />
              ) : (
                <Box
                  boxSize="5"
                  rounded="full"
                  borderWidth="1px"
                  borderStyle="dashed"
                  borderColor="gray.400"
                />
              )}
              <Text fontWeight="semibold" color={player ? 'ink' : 'fg.subtle'}>
                {COLOR_LABEL[color]}
              </Text>
              <Text textStyle="sm" color="fg.muted">
                {player ? (color === me ? '나' : '상대') : '상대를 기다리는 중'}
              </Text>
            </HStack>
            <Text
              textStyle="xs"
              fontWeight="semibold"
              px="2"
              py="0.5"
              borderWidth="1px"
              rounded="sm"
              whiteSpace="nowrap"
              {...style.tag}
            >
              {status === 'ready' || status === 'rematch' ? '✓ ' : ''}
              {style.label}
            </Text>
          </HStack>
        )
      })}

      {roomStatus !== 'PLAYING' && (
        <Stack gap="2" pt="2">
          <Button
            rounded="sm"
            bg={mine?.ready ? 'transparent' : 'ink'}
            color={mine?.ready ? 'ink' : 'paper'}
            borderWidth="1px"
            borderColor="ink"
            _hover={{ bg: mine?.ready ? 'blackAlpha.50' : 'black' }}
            disabled={disabled || !hasOpponent}
            onClick={() => onReadyChange(!mine?.ready)}
          >
            {readyButtonLabel(roomStatus, mine?.ready ?? false)}
          </Button>
          <Text textStyle="xs" color="fg.muted">
            {readyHint(roomStatus, mine, opponent)}
          </Text>
        </Stack>
      )}
    </Stack>
  )
}
