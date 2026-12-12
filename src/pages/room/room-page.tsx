import { Box, Button, Clipboard, Container, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { Board } from '../../components/board'
import { ApiError } from '../../lib/http'
import { inviteUrl, roomQueryOptions } from '../../lib/room'
import { ChatPanel } from './chat-panel'
import { CLOSE_CODE, type Color, COLOR_LABEL } from './game-message'
import { PlayerPanel } from './player-panel'
import { type ConnectionStatus, useGameSocket } from './use-game-socket'

const STATUS_LABEL: Record<ConnectionStatus, { text: string; color: string }> = {
  connecting: { text: '연결 중', color: 'orange.400' },
  open: { text: '연결됨', color: 'green.500' },
  closed: { text: '연결 끊김', color: 'red.500' },
}

export function RoomPage() {
  const { roomId = '' } = useParams()
  const room = useQuery(roomQueryOptions(roomId))

  if (room.error) {
    return <Notice message={room.error instanceof ApiError ? room.error.message : '방 정보를 불러오지 못했습니다.'} />
  }

  return <GameRoom roomId={roomId} />
}

function GameRoom({ roomId }: { roomId: string }) {
  const { status, closeCode, me, players, startedColor, entries, error, opponentTyping, setReady, sendChat, setTyping } = useGameSocket(roomId)

  if (closeCode === CLOSE_CODE.ROOM_FULL) {
    return <Notice message="이미 두 사람이 들어와 있는 방입니다." />
  }
  if (closeCode === CLOSE_CODE.ROOM_NOT_FOUND) {
    return <Notice message="방을 찾을 수 없습니다." />
  }

  const disconnected = status !== 'open'
  const label = STATUS_LABEL[status]

  return (
    <Container maxW="6xl" py={{ base: '6', md: '10' }}>
      <Flex justify="space-between" align="center" pb="4" mb="6" borderBottomWidth="1px" borderColor="line" gap="4" wrap="wrap">
        <HStack gap="4" align="baseline">
          <Text asChild fontSize="xl" fontWeight="bold" letterSpacing="tight">
            <Link to="/">오목</Link>
          </Text>
          <Text textStyle="sm" color="fg.muted" fontFamily="mono">
            {roomId}
          </Text>
        </HStack>
        <HStack gap="4">
          <HStack gap="1.5">
            <Box boxSize="2" rounded="full" bg={label.color} />
            <Text textStyle="sm" color="fg.muted">
              {label.text}
            </Text>
          </HStack>
          <Clipboard.Root value={inviteUrl(roomId)}>
            <Clipboard.Trigger asChild>
              <Button size="sm" variant="outline" rounded="sm" borderColor="ink" color="ink">
                <Clipboard.Indicator copied="복사했습니다">초대 링크 복사</Clipboard.Indicator>
              </Button>
            </Clipboard.Trigger>
          </Clipboard.Root>
        </HStack>
      </Flex>

      <Grid templateColumns={{ base: '1fr', lg: 'minmax(0, 640px) 340px' }} justifyContent="center" gap={{ base: '6', lg: '10' }} alignItems={{ base: 'start', lg: 'stretch' }}>
        <Box maxW="640px" w="full" mx="auto">
          <Board dimmed={!startedColor}>
            <BoardMessage startedColor={startedColor} hasOpponent={players.length === 2} />
          </Board>
        </Box>

        <Box position={{ lg: 'relative' }}>
          <Stack gap="6" position={{ lg: 'absolute' }} inset={{ lg: '0' }}>
            <PlayerPanel me={me} players={players} started={startedColor !== null} disabled={disconnected} onReadyChange={setReady} />
            <ChatPanel
              me={me}
              entries={entries}
              error={error}
              disabled={disconnected}
              opponentTyping={opponentTyping}
              onSend={sendChat}
              onTypingChange={setTyping}
            />
          </Stack>
        </Box>
      </Grid>
    </Container>
  )
}

function BoardMessage({ startedColor, hasOpponent }: { startedColor: Color | null; hasOpponent: boolean }) {
  const text = startedColor
    ? `대국이 시작됐습니다. 당신은 ${COLOR_LABEL[startedColor]}입니다.`
    : hasOpponent
      ? '두 사람 모두 준비하면 시작합니다.'
      : '상대를 기다리고 있습니다. 초대 링크를 보내세요.'

  return (
    <Text bg="paper" px="4" py="2" rounded="sm" textStyle="sm" fontWeight="medium" boxShadow="sm" textAlign="center">
      {text}
    </Text>
  )
}

function Notice({ message }: { message: string }) {
  return (
    <Container maxW="md" py="24">
      <Stack gap="5" align="flex-start">
        <Text fontSize="lg" fontWeight="medium">
          {message}
        </Text>
        <Button asChild rounded="sm" bg="ink" color="paper" _hover={{ bg: 'black' }}>
          <Link to="/">새 방 만들기</Link>
        </Button>
      </Stack>
    </Container>
  )
}
