import { Box, Button, HStack, Input, Stack, Text } from '@chakra-ui/react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CHAT_MAX_LENGTH, type ChatEntry, type Color, COLOR_LABEL } from './game-message'

type Props = {
  me: Color | null
  entries: ChatEntry[]
  error: string | null
  disabled: boolean
  opponentTyping: Color | null
  onSend: (text: string) => void
  onTypingChange: (typing: boolean) => void
}

const TYPING_IDLE_MS = 3000

function formatTime(sentAt: string) {
  return new Date(sentAt).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function ChatPanel({
  me,
  entries,
  error,
  disabled,
  opponentTyping,
  onSend,
  onTypingChange,
}: Props) {
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const typingRef = useRef(false)
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(idleTimerRef.current), [])

  function updateTyping(typing: boolean) {
    if (typingRef.current !== typing) {
      typingRef.current = typing
      onTypingChange(typing)
    }
  }

  function handleChange(value: string) {
    setText(value)
    clearTimeout(idleTimerRef.current)
    if (!value.trim()) {
      updateTyping(false)
      return
    }
    updateTyping(true)
    idleTimerRef.current = setTimeout(() => updateTyping(false), TYPING_IDLE_MS)
  }

  useEffect(() => {
    const list = listRef.current
    if (list) {
      list.scrollTop = list.scrollHeight
    }
  }, [entries])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      return
    }
    clearTimeout(idleTimerRef.current)
    updateTyping(false)
    onSend(trimmed)
    setText('')
  }

  return (
    <Stack
      gap="0"
      h={{ base: '96', lg: 'auto' }}
      flex={{ lg: '1' }}
      minH="0"
      borderWidth="1px"
      borderColor="line"
      bg="white"
      rounded="sm"
    >
      <Text
        px="3"
        py="2"
        textStyle="xs"
        color="fg.muted"
        borderBottomWidth="1px"
        borderColor="line"
      >
        채팅
      </Text>
      <Stack ref={listRef} flex="1" overflowY="auto" gap="1" px="3" py="2" h="0" minH="0">
        {entries.length === 0 && (
          <Text textStyle="sm" color="fg.subtle">
            아직 대화가 없습니다.
          </Text>
        )}
        {entries.map((chat, index) =>
          chat.kind === 'notice' ? (
            <HStack key={index} gap="3" py="1.5">
              <Box flex="1" minW="3" h="1px" bg="line" />
              <Text
                textStyle="xs"
                color="fg.muted"
                textAlign="center"
                maxW="85%"
                wordBreak="keep-all"
              >
                {chat.text}
                <Text as="span" ms="2" color="fg.subtle" fontFamily="mono" whiteSpace="nowrap">
                  {formatTime(chat.sentAt)}
                </Text>
              </Text>
              <Box flex="1" minW="3" h="1px" bg="line" />
            </HStack>
          ) : (
            <HStack key={index} align="baseline" gap="2" textStyle="sm">
              <Text
                flexShrink={0}
                fontWeight="semibold"
                color={chat.from === me ? 'ink' : 'fg.muted'}
              >
                {COLOR_LABEL[chat.from]}
                {chat.from === me && '(나)'}
              </Text>
              <Text flex="1" whiteSpace="pre-wrap" wordBreak="break-word">
                {chat.text}
              </Text>
              <Text flexShrink={0} textStyle="xs" color="fg.subtle" fontFamily="mono">
                {formatTime(chat.sentAt)}
              </Text>
            </HStack>
          ),
        )}
      </Stack>
      <HStack h="6" px="3" gap="2" flexShrink={0}>
        {opponentTyping && <TypingIndicator color={opponentTyping} />}
      </HStack>
      {error && (
        <Text px="3" pb="1" textStyle="xs" color="fg.error">
          {error}
        </Text>
      )}
      <form onSubmit={handleSubmit}>
        <HStack gap="0" borderTopWidth="1px" borderColor="line">
          <Input
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            maxLength={CHAT_MAX_LENGTH}
            placeholder={disabled ? '연결되지 않았습니다' : '메시지를 입력하고 Enter'}
            disabled={disabled}
            border="none"
            rounded="none"
            _focusVisible={{ outline: 'none' }}
          />
          <Button type="submit" variant="ghost" rounded="none" disabled={disabled || !text.trim()}>
            보내기
          </Button>
        </HStack>
      </form>
    </Stack>
  )
}

function TypingIndicator({ color }: { color: Color }) {
  return (
    <>
      <HStack gap="1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            boxSize="1.5"
            rounded="full"
            bg="fg.muted"
            animation="typingDot 1.2s ease-in-out infinite"
            animationDelay={`${i * 0.15}s`}
          />
        ))}
      </HStack>
      <Text textStyle="xs" color="fg.muted">
        {COLOR_LABEL[color]}이 입력 중
      </Text>
    </>
  )
}
