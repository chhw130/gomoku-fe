import { Box, Text } from '@chakra-ui/react'
import { TURN_LIMIT_MS } from './game-message'
import { useCountdown } from './use-countdown'

const URGENT_MS = 10_000

export function TurnClock({ deadline }: { deadline: number | null }) {
  const remaining = useCountdown(deadline)
  if (remaining === null) {
    return null
  }
  const seconds = Math.ceil(remaining / 1000)

  return (
    <Text
      textStyle="sm"
      fontFamily="mono"
      fontWeight="semibold"
      fontVariantNumeric="tabular-nums"
      color={remaining <= URGENT_MS ? 'red.600' : 'ink'}
      minW="7"
      textAlign="right"
    >
      {seconds}초
    </Text>
  )
}

export function TurnBar({ deadline }: { deadline: number | null }) {
  const remaining = useCountdown(deadline)
  if (remaining === null) {
    return null
  }

  return (
    <Box h="2px" bg="line" overflow="hidden">
      <Box
        h="full"
        w={`${(remaining / TURN_LIMIT_MS) * 100}%`}
        bg={remaining <= URGENT_MS ? 'red.600' : 'ink'}
        transition="width 0.2s linear"
      />
    </Box>
  )
}
