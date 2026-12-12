import { Toaster as ChakraToaster, Portal, Stack, Toast } from '@chakra-ui/react'
import { toaster } from '../../lib/toaster'

export function Toaster() {
  return (
    <Portal>
      <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
        {(toast) => (
          <Toast.Root width={{ md: 'sm' }} bg="ink" color="paper" rounded="sm" boxShadow="lg">
            <Toast.Indicator color={toast.type === 'error' ? 'red.300' : 'green.300'} />
            <Stack gap="0.5" flex="1" maxW="100%">
              {toast.title && <Toast.Title fontWeight="semibold">{toast.title}</Toast.Title>}
              {toast.description && (
                <Toast.Description textStyle="xs" opacity={0.75} wordBreak="break-all">
                  {toast.description}
                </Toast.Description>
              )}
            </Stack>
          </Toast.Root>
        )}
      </ChakraToaster>
    </Portal>
  )
}
