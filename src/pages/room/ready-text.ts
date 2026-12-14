import type { PlayerState, RoomStatus } from './game-message'

export function readyButtonLabel(roomStatus: RoomStatus, ready: boolean) {
  if (roomStatus === 'FINISHED') {
    return ready ? '다시 하기 취소' : '다시 하기'
  }
  return ready ? '준비 취소' : '준비'
}

export function readyHint(
  roomStatus: RoomStatus,
  mine: PlayerState | undefined,
  opponent: PlayerState | undefined,
) {
  const rematch = roomStatus === 'FINISHED'
  if (!opponent) {
    return rematch
      ? '상대가 나갔습니다. 초대 링크로 새 상대를 부를 수 있습니다.'
      : '상대가 들어오면 준비할 수 있습니다.'
  }
  if (!opponent.connected) {
    return '상대가 다시 연결돼야 시작할 수 있습니다.'
  }
  if (rematch) {
    if (opponent.ready && !mine?.ready) {
      return '상대가 다시 하기를 원합니다. 누르면 흑백을 바꿔 바로 시작합니다.'
    }
    return mine?.ready
      ? '상대도 누르면 흑백을 바꿔 바로 시작합니다.'
      : '두 사람 모두 누르면 흑백을 바꿔 새 판을 시작합니다.'
  }
  return mine?.ready ? '상대가 준비하면 바로 시작합니다.' : '두 사람 모두 준비하면 바로 시작합니다.'
}
