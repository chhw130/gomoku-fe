import { Box, Button, chakra, Container, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Board } from '../../components/board'
import { ApiError } from '../../lib/http'
import { roomQueryOptions } from '../../lib/room'
import { ChatPanel } from './chat-panel'
import { CLOSE_CODE, type Color, COLOR_LABEL, type RoomStatus } from './game-message'
import { LeaveDialog } from './leave-dialog'
import { PlayerPanel } from './player-panel'
import { clearRoomStorage } from './room-storage'
import { useCopyInviteLink } from './use-copy-invite-link'
import { type ConnectionStatus, useGameSocket } from './use-game-socket'

const STATUS_LABEL: Record<ConnectionStatus, { text: string; color: string }> = {
  connecting: { text: '연결 중', color: 'orange.400' },
  open: { text: '연결됨', color: 'green.500' },
  closed: { text: '연결 끊김', color: 'red.500' },
}

export function RoomPage() {
  const { roomId = '' } = useParams()
  const room = useQuery(roomQueryOptions(roomId))
  const roomGone = room.error instanceof ApiError && room.error.status === 404

  useEffect(() => {
    if (roomGone) {
      clearRoomStorage(roomId)
    }
  }, [roomGone, roomId])

  if (room.error) {
    return (
      <Notice
        message={
          room.error instanceof ApiError ? room.error.message : '방 정보를 불러오지 못했습니다.'
        }
      />
    )
  }

  return <GameRoom roomId={roomId} />
}

function GameRoom({ roomId }: { roomId: string }) {
  const {
    status,
    closeCode,
    me,
    roomStatus,
    winner,
    players,
    entries,
    error,
    opponentTyping,
    setReady,
    sendChat,
    setTyping,
    leave,
  } = useGameSocket(roomId)
  const copyInviteLink = useCopyInviteLink(roomId)
  const navigate = useNavigate()
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false)

  function confirmLeave() {
    leave()
    navigate('/')
  }

  function handleLeave() {
    if (roomStatus === 'PLAYING') {
      setLeaveDialogOpen(true)
      return
    }
    confirmLeave()
  }

  if (closeCode === CLOSE_CODE.ROOM_FULL) {
    return <Notice message="이미 두 사람이 들어와 있는 방입니다." />
  }
  if (closeCode === CLOSE_CODE.ROOM_NOT_FOUND) {
    return <Notice message="방을 찾을 수 없습니다." />
  }
  if (closeCode === CLOSE_CODE.REPLACED) {
    return <Notice message="다른 탭에서 이 방을 열었습니다. 그 탭에서 계속하세요." />
  }
  if (closeCode === CLOSE_CODE.BAD_PLAYER_ID) {
    return <Notice message="접속 정보가 올바르지 않습니다. 새로고침해 주세요." />
  }

  const disconnected = status !== 'open'
  const label = STATUS_LABEL[status]

  return (
    <Container maxW="6xl" py={{ base: '6', md: '10' }}>
      <Flex
        justify="space-between"
        align="center"
        pb="4"
        mb="6"
        borderBottomWidth="1px"
        borderColor="line"
        gap="4"
        wrap="wrap"
      >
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
          <Button
            size="sm"
            variant="outline"
            rounded="sm"
            borderColor="ink"
            color="ink"
            onClick={copyInviteLink}
          >
            초대 링크 복사
          </Button>
          <Button
            size="sm"
            variant="ghost"
            rounded="sm"
            color="fg.muted"
            _hover={{ color: 'red.600', bg: 'red.50' }}
            onClick={handleLeave}
          >
            방 나가기
          </Button>
        </HStack>
      </Flex>
      <LeaveDialog
        open={leaveDialogOpen}
        onOpenChange={setLeaveDialogOpen}
        onConfirm={confirmLeave}
      />

      <Grid
        templateColumns={{ base: '1fr', lg: 'minmax(0, 640px) 340px' }}
        justifyContent="center"
        gap={{ base: '6', lg: '10' }}
        alignItems={{ base: 'start', lg: 'stretch' }}
      >
        <Box maxW="640px" w="full" mx="auto">
          <Board dimmed={roomStatus !== 'PLAYING'}>
            <BoardMessage
              me={me}
              roomStatus={roomStatus}
              winner={winner}
              hasOpponent={players.length === 2}
              onCopyInviteLink={copyInviteLink}
            />
          </Board>
        </Box>

        <Box position={{ lg: 'relative' }}>
          <Stack gap="6" position={{ lg: 'absolute' }} inset={{ lg: '0' }}>
            <PlayerPanel
              me={me}
              players={players}
              roomStatus={roomStatus}
              disabled={disconnected}
              onReadyChange={setReady}
            />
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

type BoardMessageProps = {
  me: Color | null
  roomStatus: RoomStatus
  winner: Color | null
  hasOpponent: boolean
  onCopyInviteLink: () => void
}

function boardText(me: Color | null, roomStatus: RoomStatus, winner: Color | null) {
  if (roomStatus === 'FINISHED') {
    return winner && winner === me ? '상대가 돌아오지 않아 기권승했습니다.' : '대국이 끝났습니다.'
  }
  if (roomStatus === 'PLAYING' && me) {
    return `대국 중입니다. 당신은 ${COLOR_LABEL[me]}입니다.`
  }
  return '두 사람 모두 준비하면 시작합니다.'
}

function BoardMessage({
  me,
  roomStatus,
  winner,
  hasOpponent,
  onCopyInviteLink,
}: BoardMessageProps) {
  if (roomStatus === 'WAITING' && !hasOpponent) {
    return (
      <Stack
        bg="paper"
        px="5"
        py="4"
        rounded="sm"
        boxShadow="md"
        align="center"
        gap="3"
        textAlign="center"
      >
        <Text textStyle="sm" fontWeight="medium">
          상대를 기다리고 있습니다.
        </Text>
        <chakra.button
          type="button"
          onClick={onCopyInviteLink}
          display="inline-flex"
          alignItems="center"
          gap="2"
          px="4"
          py="2"
          rounded="sm"
          bg="ink"
          color="paper"
          textStyle="sm"
          fontWeight="semibold"
          cursor="pointer"
          transition="background 0.15s"
          _hover={{ bg: 'black' }}
          _focusVisible={{ outline: '2px solid', outlineColor: 'ink', outlineOffset: '2px' }}
        >
          초대 링크 복사하기
        </chakra.button>
        <Text textStyle="xs" color="fg.muted">
          링크를 받은 상대가 들어오면 이 판에서 대국합니다.
        </Text>
      </Stack>
    )
  }

  return (
    <Text
      bg="paper"
      px="4"
      py="2"
      rounded="sm"
      textStyle="sm"
      fontWeight="medium"
      boxShadow="sm"
      textAlign="center"
    >
      {boardText(me, roomStatus, winner)}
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
