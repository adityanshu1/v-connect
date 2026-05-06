import { useEffect, useState } from 'react';
import { createDirectChat, createGroupChat, subscribeUsers } from '../services/chatService';

export default function CreateChatModal({ user, mode, onClose, onCreated }) {
  const [users, setUsers] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => subscribeUsers(user.uid, setUsers), [user.uid]);

  function toggle(uid) {
    setSelected(prev => prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]);
  }

  async function handleCreate() {
    setLoading(true);
    try {
      let chatId = null;
      if (mode === 'direct') {
        const other = users.find(u => u.uid === selected[0]);
        chatId = await createDirectChat(user, other);
      } else {
        const selectedUsers = users.filter(u => selected.includes(u.uid));
        chatId = await createGroupChat(user, groupName.trim(), selectedUsers);
      }
      onCreated(chatId);
      onClose();
    } finally {
      setLoading(false);
    }
  }

  const canCreate = mode === 'direct' ? selected.length === 1 : groupName.trim() && selected.length >= 1;

  return (
    <div className="modal-backdrop">
      <div className="card modal-card">
        <div className="row between"><h3>{mode === 'direct' ? 'Create direct chat' : 'Create group chat'}</h3><button onClick={onClose}>✕</button></div>
        {mode === 'group' && <input placeholder="Group name" value={groupName} onChange={(e) => setGroupName(e.target.value)} />}
        <div className="user-list">
          {users.map((u) => (
            <label key={u.uid} className="user-pick">
              <input
                type={mode === 'direct' ? 'radio' : 'checkbox'}
                checked={selected.includes(u.uid)}
                onChange={() => mode === 'direct' ? setSelected([u.uid]) : toggle(u.uid)}
              />
              <span>{u.name || u.email}</span>
            </label>
          ))}
        </div>
        <button className="btn primary" disabled={!canCreate || loading} onClick={handleCreate}>
          {loading ? 'Creating...' : 'Create'}
        </button>
      </div>
    </div>
  );
}
