import {
  addDoc, collection, doc, getDocs, limit, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where
} from 'firebase/firestore';
import { db } from '../firebase';

export async function createUserProfile(user, name) {
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: user.email,
    name: name || user.email?.split('@')[0] || 'User',
    createdAt: serverTimestamp()
  }, { merge: true });
}

export function subscribeUsers(currentUid, callback) {
  const q = query(collection(db, 'users'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => d.data()).filter(u => u.uid !== currentUid));
  });
}

export function subscribeChats(uid, callback) {
  const q = query(collection(db, 'chats'), where('memberIds', 'array-contains', uid));
  return onSnapshot(q, (snap) => {
    const chats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    chats.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    callback(chats);
  });
}

export async function createDirectChat(currentUser, otherUser) {
  const memberIds = [currentUser.uid, otherUser.uid].sort();
  const q = query(
    collection(db, 'chats'),
    where('type', '==', 'direct'),
    where('memberKey', '==', memberIds.join('_')),
    limit(1)
  );
  const existing = await getDocs(q);
  if (!existing.empty) return existing.docs[0].id;

  const ref = await addDoc(collection(db, 'chats'), {
    type: 'direct',
    name: otherUser.name,
    memberIds,
    memberKey: memberIds.join('_'),
    memberNames: {
      [currentUser.uid]: currentUser.displayName || currentUser.email,
      [otherUser.uid]: otherUser.name || otherUser.email
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastMessage: ''
  });

  await setDoc(doc(db, 'chatNotes', ref.id), {
    chatId: ref.id,
    content: '',
    updatedAt: serverTimestamp(),
    updatedBy: currentUser.uid
  });

  return ref.id;
}

export async function createGroupChat(currentUser, groupName, selectedUsers) {
  const members = [{ uid: currentUser.uid, name: currentUser.displayName || currentUser.email }, ...selectedUsers];
  const memberIds = members.map(m => m.uid);
  const memberNames = Object.fromEntries(members.map(m => [m.uid, m.name || m.email]));

  const ref = await addDoc(collection(db, 'chats'), {
    type: 'group',
    name: groupName,
    memberIds,
    memberNames,
    createdBy: currentUser.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastMessage: ''
  });

  await setDoc(doc(db, 'chatNotes', ref.id), {
    chatId: ref.id,
    content: '',
    updatedAt: serverTimestamp(),
    updatedBy: currentUser.uid
  });

  return ref.id;
}

export function subscribeMessages(chatId, callback) {
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}

export async function sendMessage(chatId, currentUser, text) {
  const clean = text.trim();
  if (!clean) return;
  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    text: clean,
    senderId: currentUser.uid,
    senderName: currentUser.displayName || currentUser.email,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: clean,
    updatedAt: serverTimestamp()
  });
}

export function subscribeNotepad(chatId, callback) {
  return onSnapshot(doc(db, 'chatNotes', chatId), (snap) => callback(snap.exists() ? snap.data() : null));
}

export async function updateNotepad(chatId, currentUser, content) {
  await setDoc(doc(db, 'chatNotes', chatId), {
    chatId,
    content,
    updatedAt: serverTimestamp(),
    updatedBy: currentUser.uid
  }, { merge: true });
}
