import { Box, Button, HStack, Input, Stack, Text } from '@chakra-ui/react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CHAT_MAX_LENGTH, type ChatMessage, type Color } from './game-message'

type Props = {
  me: Color | null
  chats: ChatMessage[]
  error: string | null
  disabled: boolean
  onSend: (text: string) => void
}

function formatTime(sentAt: string) {
  return new Date(sentAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
}

export function ChatPanel({ me, chats, error, disabled, onSend }: Props) {
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) {
      list.scrollTop = list.scrollHeight
    }
  }, [chats])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      return
    }
    onSend(trimmed)
    setText('')
  }

  return (
    <Stack gap="3" borderWidth="1px" rounded="md" p="4" h="96">
      <Text fontWeight="semibold">채팅</Text>
      <Stack ref={listRef} flex="1" overflowY="auto" gap="2">
        {chats.length === 0 && (
          <Text textStyle="sm" color="fg.muted">
            아직 메시지가 없습니다.
          </Text>
        )}
        {chats.map((chat, index) => {
          const mine = chat.from === me
          return (
            <Box key={index} alignSelf={mine ? 'flex-end' : 'flex-start'} maxW="80%">
              <Box bg={mine ? 'colorPalette.solid' : 'bg.muted'} colorPalette="blue" color={mine ? 'colorPalette.contrast' : 'fg'} px="3" py="2" rounded="lg">
                <Text textStyle="sm" whiteSpace="pre-wrap" wordBreak="break-word">
                  {chat.text}
                </Text>
              </Box>
              <Text textStyle="xs" color="fg.muted" textAlign={mine ? 'end' : 'start'}>
                {mine ? '나' : '상대'} · {formatTime(chat.sentAt)}
              </Text>
            </Box>
          )
        })}
      </Stack>
      {error && (
        <Text textStyle="sm" color="fg.error">
          {error}
        </Text>
      )}
      <form onSubmit={handleSubmit}>
        <HStack>
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={CHAT_MAX_LENGTH}
            placeholder="메시지 입력"
            disabled={disabled}
          />
          <Button type="submit" disabled={disabled || !text.trim()}>
            전송
          </Button>
        </HStack>
      </form>
    </Stack>
  )
}
