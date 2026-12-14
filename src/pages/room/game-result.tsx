import { Button, HStack, Stack, Text } from '@chakra-ui/react'
import { Stone } from '../../components/stone'
import { type Color, COLOR_LABEL, type GameOverReason, type PlayerState } from './game-message'
import { readyButtonLabel, readyHint } from './ready-text'

type Props = {
  me: Color | null
  winner: Color | null
  reason: GameOverReason
  moveCount: number
  mine: PlayerState | undefined
  opponent: PlayerState | undefined
  disabled: boolean
  onReadyChange: (ready: boolean) => void
  onCopyInviteLink: () => void
  onHide: () => void
}

function reasonText(reason: GameOverReason, won: boolean) {
  if (reason === 'FIVE_IN_A_ROW') {
    return won ? '다섯 개를 이었습니다.' : '상대가 다섯 개를 이었습니다.'
  }
  if (reason === 'RESIGNED') {
    return won ? '상대가 기권했습니다.' : '기권했습니다.'
  }
  return won ? '상대가 나가 기권승했습니다.' : '대국에서 나갔습니다.'
}

export function GameResult({
  me,
  winner,
  reason,
  moveCount,
  mine,
  opponent,
  disabled,
  onReadyChange,
  onCopyInviteLink,
  onHide,
}: Props) {
  const won = winner !== null && winner === me

  return (
    <Stack
      w="full"
      maxW="sm"
      gap="4"
      px="6"
      py="5"
      bg="paper/75"
      borderWidth="1px"
      borderColor="ink"
      rounded="sm"
      boxShadow="lg"
    >
      <HStack justify="space-between" align="center">
        <HStack gap="3">
          {winner && <Stone color={winner} size="7" />}
          <Text fontSize="2xl" fontWeight="bold" letterSpacing="tight">
            {winner ? `${COLOR_LABEL[winner]} 승리` : '대국 종료'}
          </Text>
        </HStack>
        <Text
          textStyle="sm"
          fontWeight="semibold"
          px="2"
          py="0.5"
          rounded="sm"
          bg={won ? 'ink' : 'transparent'}
          color={won ? 'paper' : 'ink'}
          borderWidth="1px"
          borderColor="ink"
        >
          {won ? '이겼습니다' : '졌습니다'}
        </Text>
      </HStack>

      <Text textStyle="sm" color="fg.muted">
        {reasonText(reason, won)} · {moveCount}수
      </Text>

      <HStack gap="2">
        {opponent ? (
          <Button
            flex="1"
            rounded="sm"
            bg={mine?.ready ? 'transparent' : 'ink'}
            color={mine?.ready ? 'ink' : 'paper'}
            borderWidth="1px"
            borderColor="ink"
            _hover={{ bg: mine?.ready ? 'blackAlpha.50' : 'black' }}
            disabled={disabled}
            onClick={() => onReadyChange(!mine?.ready)}
          >
            {readyButtonLabel('FINISHED', mine?.ready ?? false)}
          </Button>
        ) : (
          <Button
            flex="1"
            rounded="sm"
            bg="ink"
            color="paper"
            _hover={{ bg: 'black' }}
            onClick={onCopyInviteLink}
          >
            초대 링크 복사
          </Button>
        )}
        <Button variant="outline" rounded="sm" borderColor="ink" color="ink" onClick={onHide}>
          판 보기
        </Button>
      </HStack>

      <Text textStyle="xs" color="fg.muted">
        {readyHint('FINISHED', mine, opponent)}
      </Text>
    </Stack>
  )
}
