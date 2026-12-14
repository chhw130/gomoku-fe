import { Box, Button, chakra, Container, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Board } from '../../components/board'
import { Stone } from '../../components/stone'
import { ApiError } from '../../lib/http'
import { roomQueryOptions } from '../../lib/room'
import { ChatPanel } from './chat-panel'
import { GameResult } from './game-result'
import { CLOSE_CODE, type Color, COLOR_LABEL, type RoomStatus } from './game-message'
import { ConfirmDialog } from './confirm-dialog'
import { PlayerPanel } from './player-panel'
import { TurnClock } from './turn-timer'
import { clearRoomStorage } from './room-storage'
import { useCopyInviteLink } from './use-copy-invite-link'
import { findWinningLine } from './winning-line'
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
    moves,
    turn,
    turnDeadline,
    finishReason,
    entries,
    error,
    opponentTyping,
    setReady,
    sendChat,
    setTyping,
    place,
    resign,
    leave,
  } = useGameSocket(roomId)
  const copyInviteLink = useCopyInviteLink(roomId)
  const navigate = useNavigate()
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false)
  const [resignDialogOpen, setResignDialogOpen] = useState(false)
  const [hiddenResult, setHiddenResult] = useState<string | null>(null)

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

  function confirmResign() {
    setResignDialogOpen(false)
    resign()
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
  const myTurn = roomStatus === 'PLAYING' && me !== null && turn === me && !disconnected
  const finished = roomStatus === 'FINISHED'
  const winningLine = finished ? findWinningLine(moves) : []
  const resultKey = `${winner}-${moves.length}`
  const showResult = finished && hiddenResult !== resultKey
  const mine = players.find((player) => player.color === me)
  const opponent = players.find((player) => player.color !== me)
  const boardOverlay =
    roomStatus === 'WAITING' && !opponent ? (
      <WaitingMessage onCopyInviteLink={copyInviteLink} />
    ) : showResult ? (
      <GameResult
        me={me}
        winner={winner}
        reason={finishReason ?? 'OPPONENT_LEFT'}
        moveCount={moves.length}
        mine={mine}
        opponent={opponent}
        disabled={disconnected}
        onReadyChange={setReady}
        onCopyInviteLink={copyInviteLink}
        onHide={() => setHiddenResult(resultKey)}
      />
    ) : null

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
          <Text fontSize="xl" fontWeight="bold" letterSpacing="tight">
            오목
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
      {status === 'closed' && <ConnectionLost />}
      <ConfirmDialog
        open={leaveDialogOpen}
        title="대국 중에 나갈까요?"
        description="지금 나가면 기권패로 처리되고 상대가 승리합니다. 이 방으로 다시 돌아올 수 없습니다."
        confirmLabel="기권하고 나가기"
        onOpenChange={setLeaveDialogOpen}
        onConfirm={confirmLeave}
      />
      <ConfirmDialog
        open={resignDialogOpen}
        title="기권할까요?"
        description="이번 대국은 상대의 승리로 끝납니다. 방에 남아 다시 하기를 할 수 있습니다."
        confirmLabel="기권하기"
        onOpenChange={setResignDialogOpen}
        onConfirm={confirmResign}
      />

      <Grid
        templateColumns={{ base: '1fr', lg: 'minmax(0, 640px) 340px' }}
        justifyContent="center"
        gap={{ base: '6', lg: '10' }}
        alignItems={{ base: 'start', lg: 'stretch' }}
      >
        <Stack maxW="640px" w="full" mx="auto" gap="3">
          <GameStatus
            me={me}
            roomStatus={roomStatus}
            turn={turn}
            winner={winner}
            moveCount={moves.length}
            turnDeadline={turnDeadline}
            onShowResult={finished && !showResult ? () => setHiddenResult(null) : undefined}
          />
          <Board
            stones={moves}
            lastStone={moves.at(-1) ?? null}
            highlight={winningLine}
            placeColor={myTurn ? me : null}
            onPlace={place}
            dimmed={roomStatus === 'WAITING'}
          >
            {boardOverlay}
          </Board>
        </Stack>

        <Box position={{ lg: 'relative' }}>
          <Stack gap="6" position={{ lg: 'absolute' }} inset={{ lg: '0' }}>
            <PlayerPanel
              me={me}
              players={players}
              roomStatus={roomStatus}
              turn={turn}
              turnDeadline={turnDeadline}
              disabled={disconnected}
              onReadyChange={setReady}
              onResign={() => setResignDialogOpen(true)}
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

type GameStatusProps = {
  me: Color | null
  roomStatus: RoomStatus
  turn: Color | null
  winner: Color | null
  moveCount: number
  turnDeadline: number | null
  onShowResult?: () => void
}

function gameStatus({ me, roomStatus, turn, winner }: GameStatusProps) {
  if (roomStatus === 'FINISHED') {
    if (!winner) {
      return { stone: null, text: '대국이 끝났습니다.', strong: false }
    }
    return {
      stone: winner,
      text:
        winner === me
          ? `${COLOR_LABEL[winner]} 승리. 이겼습니다.`
          : `${COLOR_LABEL[winner]} 승리. 졌습니다.`,
      strong: true,
    }
  }
  if (roomStatus === 'PLAYING' && turn) {
    return {
      stone: turn,
      text: turn === me ? '내 차례입니다.' : '상대 차례입니다.',
      strong: turn === me,
    }
  }
  return { stone: null, text: '두 사람 모두 준비하면 흑부터 둡니다.', strong: false }
}

function GameStatus(props: GameStatusProps) {
  const { stone, text, strong } = gameStatus(props)

  return (
    <HStack
      justify="space-between"
      px="3"
      py="2"
      borderWidth="1px"
      borderColor={strong ? 'ink' : 'line'}
      rounded="sm"
      bg={strong ? 'white' : 'transparent'}
    >
      <HStack gap="2">
        {stone && <Stone color={stone} size="4" />}
        <Text textStyle="sm" fontWeight={strong ? 'semibold' : 'medium'}>
          {text}
        </Text>
      </HStack>
      <HStack gap="3">
        {props.onShowResult && (
          <Button
            size="2xs"
            variant="outline"
            rounded="sm"
            borderColor="ink"
            color="ink"
            onClick={props.onShowResult}
          >
            결과 보기
          </Button>
        )}
        {props.roomStatus !== 'WAITING' && (
          <Text textStyle="xs" color="fg.muted" fontFamily="mono">
            {props.moveCount}수
          </Text>
        )}
        {props.roomStatus === 'PLAYING' && <TurnClock deadline={props.turnDeadline} />}
      </HStack>
    </HStack>
  )
}

function WaitingMessage({ onCopyInviteLink }: { onCopyInviteLink: () => void }) {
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

function ConnectionLost() {
  return (
    <Flex
      mb="6"
      px="4"
      py="3"
      gap="4"
      align="center"
      justify="space-between"
      wrap="wrap"
      borderWidth="1px"
      borderColor="red.300"
      bg="red.50"
      rounded="sm"
    >
      <Stack gap="0.5">
        <Text textStyle="sm" fontWeight="semibold" color="red.700">
          서버와 연결이 끊겼습니다.
        </Text>
        <Text textStyle="xs" color="fg.muted">
          30초 안에 다시 연결하면 같은 자리로 돌아갑니다. 지나면 대국은 기권 처리됩니다.
        </Text>
      </Stack>
      <HStack gap="2">
        <Button
          size="sm"
          rounded="sm"
          bg="ink"
          color="paper"
          _hover={{ bg: 'black' }}
          onClick={() => window.location.reload()}
        >
          다시 연결
        </Button>
        <Button asChild size="sm" variant="outline" rounded="sm" borderColor="ink" color="ink">
          <Link to="/">새 방 만들기</Link>
        </Button>
      </HStack>
    </Flex>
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
