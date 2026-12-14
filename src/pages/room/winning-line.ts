import type { Move } from './game-message'

const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
]

export function findWinningLine(moves: Move[]): Move[] {
  const last = moves.at(-1)
  if (!last) {
    return []
  }
  const grid = new Map(moves.map((move) => [`${move.x}-${move.y}`, move]))
  const sameColorAt = (x: number, y: number) => {
    const move = grid.get(`${x}-${y}`)
    return move?.color === last.color ? move : undefined
  }
  for (const [dx, dy] of DIRECTIONS) {
    const line = [last]
    for (const sign of [1, -1]) {
      let x = last.x + dx * sign
      let y = last.y + dy * sign
      let move = sameColorAt(x, y)
      while (move) {
        line.push(move)
        x += dx * sign
        y += dy * sign
        move = sameColorAt(x, y)
      }
    }
    if (line.length >= 5) {
      return line
    }
  }
  return []
}
