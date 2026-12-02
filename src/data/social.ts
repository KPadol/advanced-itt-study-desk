import { addDoc, collection, doc, getDocFromServer, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, where } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { firebase } from './firebase'

export const usernamesPattern = /^[a-z0-9_]{3,20}$/
export const shareCodeLimit = 32000
export type ShareContent = {
  kind: 'code' | 'note' | 'day-book' | 'link'
  title: string
  text?: string
  url?: string
  task?: string
}
type MessageContent = {
  kind: ShareContent['kind'] | 'text'
  title: string
  text: string
  url: string
  task: string
}
export type Friendship = {
  id: string
  members: [string, string]
  requester: string
  state: 'pending' | 'accepted' | 'closed'
  inviteId: string
  updatedAt?: Timestamp
}
export type FriendMessage = MessageContent & { id: string; sender: string; sentAt?: Timestamp }

function db() {
  if (!firebase) throw new Error('Friends is unavailable. Try again after signing in.')
  return firebase.db
}

const friendPair = (a: string, b: string) => [a, b].sort().join('~')

export function otherFriend(link: Friendship, username: string) {
  return link.members[0] === username ? link.members[1] : link.members[0]
}

function recipientName(value: string, own: string) {
  const username = value.trim().replace(/^@/, '').toLowerCase()
  if (!usernamesPattern.test(username)) throw new Error('Enter a valid student username.')
  if (username === own) throw new Error('Choose another student.')
  return username
}

export function safeSharedUrl(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

export function watchFriendships(username: string, onData: (links: Friendship[]) => void, onError: () => void) {
  return onSnapshot(query(collection(db(), 'friendships'), where('members', 'array-contains', username)), snapshot => {
    const links = snapshot.docs.map(row => ({ ...row.data(), id: row.id }) as Friendship)
    onData(links.filter(link => link.state !== 'closed').sort((a, b) => otherFriend(a, username).localeCompare(otherFriend(b, username))))
  }, onError)
}

export function watchConversation(id: string, count: number, onData: (messages: FriendMessage[]) => void, onError: () => void) {
  const messages = query(collection(db(), 'friendships', id, 'messages'), orderBy('sentAt', 'desc'), limit(count))
  return onSnapshot(messages, snapshot => onData(snapshot.docs.map(row => ({ ...row.data({ serverTimestamps: 'estimate' }), id: row.id }) as FriendMessage).reverse()), onError)
}

function messageFields(sender: string, content: MessageContent) {
  return { ...content, sender, sentAt: serverTimestamp() }
}

export async function inviteFriend(own: string, input: string, share?: ShareContent) {
  const name = recipientName(input, own)
  const firestore = db()
  const relation = doc(firestore, 'friendships', friendPair(own, name))
  const target = doc(firestore, 'usernames', name)
  const attachment = doc(collection(relation, 'messages'))
  if (share?.kind === 'code' && (!share.text?.trim() || share.text.length > shareCodeLimit)) {
    throw new Error('Choose a Python file with 1–32,000 characters.')
  }
  const content = share && { ...share, text: share.text ?? '', url: share.url ?? '', task: share.task ?? '' }
  return runTransaction(firestore, async transaction => {
    const [record, student] = await Promise.all([transaction.get(relation), transaction.get(target)])
    if (!student.exists()) throw new Error('No student has that username.')
    const current = record.data() as Friendship | undefined
    if (current?.state === 'accepted') {
      if (!content) throw new Error('You’re already friends.')
      transaction.set(attachment, messageFields(own, content))
      return { name, pending: false }
    }
    if (content && content.kind !== 'code') throw new Error('Add this student as a friend before sharing this item.')
    if (current?.state === 'pending') {
      if (current.requester !== own) throw new Error('Accept their friend request before sharing.')
      if (!content || current.inviteId) throw new Error('A request is already waiting for this student.')
      transaction.update(relation, { inviteId: attachment.id, updatedAt: serverTimestamp() })
    } else {
      transaction.set(relation, { members: [own, name].sort(), requester: own, state: 'pending',
        inviteId: content ? attachment.id : '', updatedAt: serverTimestamp() })
    }
    if (content) transaction.set(attachment, messageFields(own, content))
    return { name, pending: true }
  })
}

export async function changeFriendship(id: string, username: string, state: 'accepted' | 'closed') {
  const firestore = db()
  const relation = doc(firestore, 'friendships', id)
  await runTransaction(firestore, async transaction => {
    const current = (await transaction.get(relation)).data() as Friendship | undefined
    if (!current || !current.members.includes(username) || current.state === 'closed') throw new Error('This request has changed.')
    if (state === 'accepted' && (current.state !== 'pending' || current.requester === username)) throw new Error('This request has changed.')
    transaction.update(relation, { state, updatedAt: serverTimestamp() })
  })
}

export async function sendFriendMessage(link: Friendship, own: string, text: string) {
  await addDoc(collection(db(), 'friendships', link.id, 'messages'), messageFields(own, {
    kind: 'text', title: '', text: text.trim(), url: '', task: '',
  }))
}

export async function readSharedCode(pair: string, id: string) {
  const message = await getDocFromServer(doc(db(), 'friendships', pair, 'messages', id))
  if (!message.exists() || message.data().kind !== 'code') throw new Error('This shared file is unavailable.')
  return message.data() as FriendMessage
}
