import { useEffect, useState } from 'react';
import { sendMessage, subscribeMessages, subscribeNotepad, updateNotepad } from '../services/chatService';

export default function ChatWindow({ chat, user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!chat?.id) return;
    const unsubMessages = subscribeMessages(chat.id, setMessages);
    const unsubNote = subscribeNotepad(chat.id, (data) => setNote(data?.content || ''));
    return () => {
      unsubMessages && unsubMessages();
      unsubNote && unsubNote();
    };
  }, [chat?.id]);

  async function handleSend(e) {
    e.preventDefault();
    await sendMessage(chat.id, user, text);
    setText('');
  }

  let noteTimer;
  function handleNoteChange(value) {
    setNote(value);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => updateNotepad(chat.id, user, value), 500);
  }

  return (
    <div className="chat-layout">
      <div className="card messages-card">
        <div className="chat-header">
          <h2>{chat.name || 'Untitled chat'}</h2>
          <p>{chat.type === 'group' ? 'Group chat' : 'Direct chat'}</p>
        </div>
        <div className="messages-list">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-bubble ${msg.senderId === user.uid ? 'mine' : ''}`}>
              <strong>{msg.senderName}</strong>
              <p>{msg.text}</p>
            </div>
          ))}
        </div>
        <form className="message-form" onSubmit={handleSend}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" />
          <button className="btn primary">Send</button>
        </form>
      </div>
      <div className="card note-card">
        <h3>Shared notepad</h3>
        <textarea value={note} onChange={(e) => handleNoteChange(e.target.value)} placeholder="Everyone in this chat can edit this note" />
      </div>
    </div>
  );
}
