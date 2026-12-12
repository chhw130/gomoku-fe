import { ChakraProvider, createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { Toaster } from './toaster'

const config = defineConfig({
  globalCss: {
    body: { bg: 'paper', color: 'ink' },
  },
  theme: {
    keyframes: {
      typingDot: {
        '0%, 80%, 100%': { opacity: '0.25', transform: 'translateY(0)' },
        '40%': { opacity: '1', transform: 'translateY(-2px)' },
      },
    },
    tokens: {
      fonts: {
        body: {
          value:
            'Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
        },
        heading: {
          value:
            'Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
        },
        mono: { value: 'ui-monospace, "SF Mono", Menlo, monospace' },
      },
      colors: {
        paper: { value: '#f4f1ea' },
        ink: { value: '#1f1d1a' },
        line: { value: '#d9d3c7' },
        wood: { value: '#dcb877' },
      },
    },
  },
})

const system = createSystem(defaultConfig, config)

export function Provider({ children }: { children: ReactNode }) {
  return (
    <ChakraProvider value={system}>
      {children}
      <Toaster />
    </ChakraProvider>
  )
}
