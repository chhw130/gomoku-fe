import { useCallback } from 'react'
import { inviteUrl } from '../../lib/room'
import { toaster } from '../../lib/toaster'

function copyWithTextarea(text: string) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  return copied
}

async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return copyWithTextarea(text)
    }
  }
  return copyWithTextarea(text)
}

export function useCopyInviteLink(roomId: string) {
  return useCallback(async () => {
    const url = inviteUrl(roomId)
    if (await copyText(url)) {
      toaster.create({
        id: 'invite-link',
        type: 'success',
        title: '초대 링크를 복사했습니다',
        description: url,
        duration: 2500,
      })
      return
    }
    toaster.create({
      id: 'invite-link',
      type: 'error',
      title: '복사하지 못했습니다',
      description: '주소창의 링크를 직접 복사해 상대에게 보내세요.',
      duration: 4000,
    })
  }, [roomId])
}
