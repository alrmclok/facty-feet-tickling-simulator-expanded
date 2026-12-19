import { bus } from './bus'
import { layers } from './layers'

export interface Notice {
  kind: 'toast' | 'big'
  title: string
  text?: string
}

const queue: Notice[] = []
let unread = 0

export function notify(n: Notice) {
  unread += 1
  bus.emit('unread')
  queue.push(n)
  flush()
}

/** Show queued notices only when the game is at a base state. */
function flush() {
  if (!layers.isBase()) return
  while (queue.length) bus.emit('notice', queue.shift())
}

bus.on('layers', flush)

export const unreadCount = () => unread
export function clearUnread() {
  unread = 0
  bus.emit('unread')
}
