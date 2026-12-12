import { Box, type BoxProps } from '@chakra-ui/react'

export type StoneColor = 'BLACK' | 'WHITE'

type Props = { color: StoneColor; size?: BoxProps['boxSize'] } & Omit<BoxProps, 'color'>

export function Stone({ color, size = '4', ...rest }: Props) {
  return (
    <Box
      boxSize={size}
      flexShrink={0}
      rounded="full"
      bg={color === 'BLACK' ? '#1a1a1a' : '#fbfaf7'}
      borderWidth="1px"
      borderColor={color === 'BLACK' ? '#000' : '#a8a196'}
      {...rest}
    />
  )
}
