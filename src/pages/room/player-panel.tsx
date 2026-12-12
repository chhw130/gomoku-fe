import { Button, HStack, Stack, Text } from '@chakra-ui/react'
import { Stone } from '../../components/stone'
import { type Color, COLOR_LABEL, type PlayerState } from './game-message'

type Props = {
  me: Color | null
  players: PlayerState[]
  started: boolean
  disabled: boolean
  onReadyChange: (ready: boolean) => void
}

const SEATS: Color[] = ['BLACK', 'WHITE']

export function PlayerPanel({ me, players, started, disabled, onReadyChange }: Props) {
  const mine = players.find((player) => player.color === me)
  const hasOpponent = players.length === 2

  return (
    <Stack gap="0">
      {SEATS.map((color) => {
        const player = players.find((p) => p.color === color)
        return (
          <HStack key={color} justify="space-between" py="3" borderBottomWidth="1px" borderColor="line">
            <HStack gap="3">
              <Stone color={color} />
              <Text fontWeight="medium">{COLOR_LABEL[color]}</Text>
              {player && (
                <Text textStyle="sm" color="fg.muted">
                  {color === me ? '나' : '상대'}
                </Text>
              )}
            </HStack>
            <Text textStyle="sm" color={!started && player?.ready ? 'green.700' : 'fg.muted'} fontWeight={!started && player?.ready ? 'medium' : 'normal'}>
              {!player ? '빈 자리' : started ? '대국 중' : player.ready ? '준비 완료' : '준비 전'}
            </Text>
          </HStack>
        )
      })}

      {!started && (
        <Stack gap="2" pt="4">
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
            {mine?.ready ? '준비 취소' : '준비'}
          </Button>
          <Text textStyle="xs" color="fg.muted">
            {hasOpponent ? '두 사람 모두 준비하면 바로 시작합니다.' : '상대가 들어오면 준비할 수 있습니다.'}
          </Text>
        </Stack>
      )}
    </Stack>
  )
}
