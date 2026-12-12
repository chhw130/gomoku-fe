import { Badge, Box, Button, HStack, Stack, Text } from '@chakra-ui/react'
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
    <Stack gap="3">
      {SEATS.map((color) => {
        const player = players.find((p) => p.color === color)
        return (
          <HStack key={color} justify="space-between" borderWidth="1px" rounded="md" px="4" py="3">
            <HStack gap="2">
              <Text fontWeight="semibold">{COLOR_LABEL[color]}</Text>
              {player && color === me && <Badge>나</Badge>}
            </HStack>
            {player ? (
              <Badge colorPalette={player.ready ? 'green' : 'gray'}>{player.ready ? '준비 완료' : '준비 중'}</Badge>
            ) : (
              <Text textStyle="sm" color="fg.muted">
                상대를 기다리는 중
              </Text>
            )}
          </HStack>
        )
      })}

      <Box>
        <Button
          w="full"
          variant={mine?.ready ? 'outline' : 'solid'}
          disabled={disabled || started || !hasOpponent}
          onClick={() => onReadyChange(!mine?.ready)}
        >
          {mine?.ready ? '준비 취소' : '준비'}
        </Button>
        {!hasOpponent && !started && (
          <Text mt="2" textStyle="sm" color="fg.muted">
            상대가 들어오면 준비할 수 있습니다.
          </Text>
        )}
      </Box>
    </Stack>
  )
}
