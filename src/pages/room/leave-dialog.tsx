import { Button, Dialog, Portal, Text } from '@chakra-ui/react'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function LeaveDialog({ open, onOpenChange, onConfirm }: Props) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => onOpenChange(details.open)}
      role="alertdialog"
      placement="center"
      size="sm"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content rounded="sm" bg="paper">
            <Dialog.Header>
              <Dialog.Title>대국 중에 나갈까요?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text textStyle="sm" color="fg.muted">
                지금 나가면 기권패로 처리되고 상대가 승리합니다. 이 방으로 다시 돌아올 수 없습니다.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline" rounded="sm" borderColor="ink" color="ink">
                  계속 두기
                </Button>
              </Dialog.ActionTrigger>
              <Button
                rounded="sm"
                bg="red.600"
                color="white"
                _hover={{ bg: 'red.700' }}
                onClick={onConfirm}
              >
                기권하고 나가기
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
