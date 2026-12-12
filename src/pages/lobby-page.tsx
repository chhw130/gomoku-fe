import { Button, Container, Heading, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../lib/http'
import { createRoom } from '../lib/room'

export function LobbyPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate() {
    setLoading(true)
    setError(null)
    try {
      const room = await createRoom()
      navigate(`/rooms/${room.id}`)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '방을 만들지 못했습니다.')
      setLoading(false)
    }
  }

  return (
    <Container maxW="md" py="20">
      <Stack gap="6" align="center" textAlign="center">
        <Heading size="3xl">오목</Heading>
        <Text color="fg.muted">방을 만들고 초대 링크를 보내면 친구와 바로 대국할 수 있습니다.</Text>
        <Button size="lg" loading={loading} onClick={handleCreate}>
          방 만들기
        </Button>
        {error && <Text color="fg.error">{error}</Text>}
      </Stack>
    </Container>
  )
}
