import { Box, Button, HStack, Stack, Text } from '@chakra-ui/react'
import { Stone } from '../../components/stone'
import { type Color, COLOR_LABEL, type PlayerState, type RoomStatus } from './game-message'
import { readyButtonLabel, readyHint } from './ready-text'
import { TurnBar, TurnClock } from './turn-timer'

type Props = {
  me: Color | null
  players: PlayerState[]
  roomStatus: RoomStatus
  turn: Color | null
  turnDeadline: number | null
  disabled: boolean
  onReadyChange: (ready: boolean) => void
  onResign: () => void
}

type SeatStatus =
  'empty' | 'waiting' | 'ready' | 'turn' | 'playing' | 'finished' | 'rematch' | 'disconnected'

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
  turn: {
    label: '두는 중',
    row: { borderColor: 'ink', bg: 'white', boxShadow: 'inset 4px 0 0 0 var(--chakra-colors-ink)' },
    tag: { color: 'paper', borderColor: 'ink', bg: 'ink' },
  },
  playing: {
    label: '대국 중',
    row: { borderColor: 'line', bg: 'transparent' },
    tag: { color: 'fg.muted', borderColor: 'line', bg: 'transparent' },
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

function seatStatus(
  player: PlayerState | undefined,
  roomStatus: RoomStatus,
  turn: Color | null,
): SeatStatus {
  if (!player) return 'empty'
  if (!player.connected) return 'disconnected'
  if (roomStatus === 'PLAYING') return player.color === turn ? 'turn' : 'playing'
  if (roomStatus === 'FINISHED') return player.ready ? 'rematch' : 'finished'
  return player.ready ? 'ready' : 'waiting'
}

export function PlayerPanel({
  me,
  players,
  roomStatus,
  turn,
  turnDeadline,
  disabled,
  onReadyChange,
  onResign,
}: Props) {
  const mine = players.find((player) => player.color === me)
  const opponent = players.find((player) => player.color !== me)
  const hasOpponent = players.length === 2

  return (
    <Stack gap="2">
      {SEATS.map((color) => {
        const player = players.find((p) => p.color === color)
        const status = seatStatus(player, roomStatus, turn)
        const style = SEAT_STYLE[status]
        const isTurn = status === 'turn'
        const canResign = roomStatus === 'PLAYING' && color === me
        return (
          <Stack
            key={color}
            gap="0"
            borderWidth="1px"
            rounded="sm"
            overflow="hidden"
            transition="background 0.15s, border-color 0.15s"
            {...style.row}
          >
            <HStack justify="space-between" px="3" py="3">
              <HStack gap="3" opacity={status === 'playing' ? 0.6 : 1}>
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
              <HStack gap="2">
                {isTurn && <TurnClock deadline={turnDeadline} />}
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
                {canResign && (
                  <Button
                    size="2xs"
                    variant="outline"
                    rounded="sm"
                    borderColor="line"
                    color="fg.muted"
                    _hover={{ color: 'red.700', borderColor: 'red.300', bg: 'red.50' }}
                    disabled={disabled}
                    onClick={onResign}
                  >
                    기권
                  </Button>
                )}
              </HStack>
            </HStack>
            {isTurn && <TurnBar deadline={turnDeadline} />}
          </Stack>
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
