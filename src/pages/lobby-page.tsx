import { Box, Button, Container, Grid, Heading, Stack, Text } from '@chakra-ui/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { Board, type PlacedStone } from '../components/board'
import { ApiError } from '../lib/http'
import { createRoom, roomQueryOptions } from '../lib/room'

const SAMPLE_STONES: PlacedStone[] = [
  { x: 7, y: 7, color: 'BLACK' },
  { x: 8, y: 6, color: 'WHITE' },
  { x: 8, y: 8, color: 'BLACK' },
  { x: 6, y: 6, color: 'WHITE' },
  { x: 9, y: 9, color: 'BLACK' },
  { x: 10, y: 10, color: 'WHITE' },
  { x: 6, y: 8, color: 'BLACK' },
]

export function LobbyPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const create = useMutation({
    mutationFn: createRoom,
    onSuccess: (room) => {
      queryClient.setQueryData(roomQueryOptions(room.id).queryKey, room)
      navigate(`/rooms/${room.id}`)
    },
  })

  const errorMessage =
    create.error instanceof ApiError
      ? create.error.message
      : create.error && '방을 만들지 못했습니다.'

  return (
    <Container maxW="5xl" py={{ base: '12', md: '24' }}>
      <Grid
        templateColumns={{ base: '1fr', md: '1fr 1fr' }}
        gap={{ base: '10', md: '16' }}
        alignItems="center"
      >
        <Stack gap="6" maxW="sm">
          <Stack gap="3">
            <Text textStyle="sm" color="fg.muted" letterSpacing="wide">
              2인 실시간 대국
            </Text>
            <Heading as="h1" fontSize="5xl" fontWeight="bold" letterSpacing="tight" lineHeight="1">
              오목
            </Heading>
          </Stack>
          <Text color="fg.muted" lineHeight="tall">
            방을 만들고 링크를 상대에게 보내세요. 같은 방에 들어온 두 사람이 모두 준비하면 대국이
            시작됩니다.
          </Text>
          <Box>
            <Button
              size="lg"
              bg="ink"
              color="paper"
              rounded="sm"
              px="8"
              _hover={{ bg: 'black' }}
              loading={create.isPending}
              onClick={() => create.mutate()}
            >
              방 만들기
            </Button>
            {errorMessage && (
              <Text mt="3" textStyle="sm" color="fg.error">
                {errorMessage}
              </Text>
            )}
          </Box>
        </Stack>
        <Box maxW="md" w="full" justifySelf={{ md: 'end' }}>
          <Board stones={SAMPLE_STONES} />
        </Box>
      </Grid>
    </Container>
  )
}
