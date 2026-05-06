import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { subscribeChats } from '../services/chatService';
import CreateChatModal from '../components/CreateChatModal';
import ChatWindow from '../components/ChatWindow';

export default function HomePage() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [modalMode, setModalMode] = useState('');

  useEffect(() => {
    if (!user) return;
    return subscribeChats(user.uid, (items) => {
      setChats(items);
      if (!activeChat && items.length) setActiveChat(items[0]);
      if (activeChat) {
        const refreshed = items.find(c => c.id === activeChat.id);
        if (refreshed) setActiveChat(refreshed);
      }
    });
  }, [user, activeChat]);

  return (
    <div className="app-shell">
      <aside className="sidebar card">
        <div className="row between">
          <div>
            <h1>V-Connect</h1>
            <p>{user.displayName || user.email}</p>
          </div>
          <button className="btn" onClick={() => signOut(auth)}>Logout</button>
        </div>
        <div className="stack">
          <button className="btn primary" onClick={() => setModalMode('direct')}>New direct chat</button>
          <button className="btn secondary" onClick={() => setModalMode('group')}>New group</button>
        </div>
        <div className="chat-list">
          {chats.map((chat) => (
            <button key={chat.id} className={`chat-item ${activeChat?.id === chat.id ? 'active' : ''}`} onClick={() => setActiveChat(chat)}>
              <strong>{chat.name || 'Chat'}</strong>
              <span>{chat.lastMessage || 'No messages yet'}</span>
            </button>
          ))}
          {!chats.length && <p className="empty-text">No chats yet. Create one.</p>}
        </div>
      </aside>
      <main className="main-panel">
        {activeChat ? <ChatWindow chat={activeChat} user={user} /> : <div className="card empty-panel">Select or create a chat.</div>}
      </main>
      {modalMode && <CreateChatModal user={user} mode={modalMode} onClose={() => setModalMode('')} onCreated={(id) => {
        const found = chats.find(c => c.id === id);
        if (found) setActiveChat(found);
      }} />}
    </div>
  );
}
