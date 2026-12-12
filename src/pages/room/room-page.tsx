import {
  Badge,
  Box,
  Button,
  Clipboard,
  Container,
  Heading,
  HStack,
  Input,
  InputGroup,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../../lib/http'
import { getRoom, inviteUrl } from '../../lib/room'
import { ChatPanel } from './chat-panel'
import { CLOSE_CODE, COLOR_LABEL } from './game-message'
import { PlayerPanel } from './player-panel'
import { type ConnectionStatus, useGameSocket } from './use-game-socket'

const STATUS_LABEL: Record<ConnectionStatus, { text: string; color: string }> = {
  connecting: { text: '연결 중', color: 'yellow' },
  open: { text: '연결됨', color: 'green' },
  closed: { text: '연결 끊김', color: 'red' },
}

export function RoomPage() {
  const { roomId = '' } = useParams()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getRoom(roomId).catch((e) => setError(e instanceof ApiError ? e.message : '방 정보를 불러오지 못했습니다.'))
  }, [roomId])

  if (error) {
    return (
      <Container maxW="md" py="20">
        <Stack gap="4" align="center">
          <Text color="fg.error">{error}</Text>
          <Button asChild variant="outline">
            <Link to="/">처음으로</Link>
          </Button>
        </Stack>
      </Container>
    )
  }

  return <GameRoom roomId={roomId} />
}

function GameRoom({ roomId }: { roomId: string }) {
  const { status, closeCode, me, players, startedColor, chats, error, setReady, sendChat } = useGameSocket(roomId)
  const label = STATUS_LABEL[status]

  if (closeCode === CLOSE_CODE.ROOM_FULL || closeCode === CLOSE_CODE.ROOM_NOT_FOUND) {
    return (
      <Container maxW="md" py="20">
        <Stack gap="4" align="center">
          <Text color="fg.error">{closeCode === CLOSE_CODE.ROOM_FULL ? '방이 꽉 찼습니다.' : '방을 찾을 수 없습니다.'}</Text>
          <Button asChild variant="outline">
            <Link to="/">처음으로</Link>
          </Button>
        </Stack>
      </Container>
    )
  }

  const disconnected = status !== 'open'

  return (
    <Container maxW="4xl" py="10">
      <Stack gap="6">
        <HStack justify="space-between">
          <Heading size="xl">오목</Heading>
          <Badge colorPalette={label.color}>{label.text}</Badge>
        </HStack>

        <Clipboard.Root value={inviteUrl(roomId)}>
          <Clipboard.Label textStyle="sm" color="fg.muted">
            초대 링크
          </Clipboard.Label>
          <InputGroup endElement={<ClipboardIconButton />}>
            <Clipboard.Input asChild>
              <Input readOnly />
            </Clipboard.Input>
          </InputGroup>
        </Clipboard.Root>

        {startedColor && (
          <Box borderWidth="1px" borderColor="green.muted" bg="green.subtle" rounded="md" px="4" py="3">
            <Text fontWeight="semibold">대국 시작 — 당신은 {COLOR_LABEL[startedColor]}입니다.</Text>
          </Box>
        )}

        <SimpleGrid columns={{ base: 1, md: 2 }} gap="6">
          <PlayerPanel
            me={me}
            players={players}
            started={startedColor !== null}
            disabled={disconnected}
            onReadyChange={setReady}
          />
          <ChatPanel me={me} chats={chats} error={error} disabled={disconnected} onSend={sendChat} />
        </SimpleGrid>
      </Stack>
    </Container>
  )
}

function ClipboardIconButton() {
  return (
    <Clipboard.Trigger asChild>
      <Button size="xs" variant="surface" me="-2">
        <Clipboard.Indicator copied="복사됨">복사</Clipboard.Indicator>
      </Button>
    </Clipboard.Trigger>
  )
}
