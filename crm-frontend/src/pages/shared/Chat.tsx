import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus, Phone, Video, Info, Image as ImageIcon,
  Smile, Paperclip, Mic, Search, X, Send,
  File, Play, StopCircle, CheckCheck
} from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useChatRooms } from '../../api/hooks/shared/useShared';
import { useAuthStore } from '../../store/authStore';

const chats: any[] = [];
const contacts: any[] = [];

const stickers = [
  '👍', '❤️', '😊', '🙏', '✅', '🎉',
  '😂', '😢', '😮', '🔥', '💪', '👏',
  '🌟', '💊', '🏥', '🩺', '💉', '🩻',
];

export default function ChatPage() {
  const { activeChatRecipient, setActiveChatRecipient } = useApp();
  const auth = useAuthStore();
  const user = auth.user;
  const { data: roomsData, refetch: refetchRooms } = useChatRooms();

  // Adapt API rooms to UI format
  const formattedChats = roomsData?.results?.map((room: any) => ({
    id: room.id,
    name: room.name || room.participants?.find((p: any) => p.id !== user?.id)?.first_name || 'Chat',
    status: 'Active',
    avatar: (room.name || room.participants?.[0]?.first_name || 'C').charAt(0),
    preview: room.last_message?.text || 'No messages yet',
    time: room.last_message?.created_at ? new Date(room.last_message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    unread: 0,
    messages: room.messages || []
  })) || chats;

  const [chatList, setChatList] = useState<any[]>(formattedChats);

  useEffect(() => {
    if (roomsData?.results) {
      setChatList(formattedChats);
    }
  }, [roomsData]);
  const [activeChat, setActiveChat] = useState(0);
  const [msg, setMsg] = useState('');
  const [searchChat, setSearchChat] = useState('');
  const [msgs, setMsgs] = useState<any[]>(formattedChats.map(c => [...(c.messages || [])]));

  // Modallar
  const [showNewChat, setShowNewChat] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  // Fayl yuborish
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Ovozli xabar
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Scroll
  const msgsEndRef = useRef<HTMLDivElement>(null);

  // Mavjud useEffect (activeChatRecipient) qolsin
  useEffect(() => {
    if (activeChatRecipient) {
      const recipient = activeChatRecipient;
      setActiveChatRecipient(null);

      setChatList(prev => {
        const existingIndex = prev.findIndex(c => c.name.toLowerCase() === recipient.toLowerCase());
        if (existingIndex !== -1) {
          return prev;
        } else {
          const newChatId = prev.length;
          const newChat = {
            id: newChatId,
            name: recipient,
            status: 'Active now',
            avatar: recipient.charAt(0),
            preview: 'Sms xabaringizni yozing...',
            time: 'Hozir',
            unread: 0,
            messages: [
              { id: 1, text: `Assalomu alaykum, ${recipient}. Sog'liqlaringiz yaxshimi? Kecha tayinlagan dori qabuli bo'yicha savollaringiz bormi?`, isMe: false, time: '10:30 AM', type: 'text' }
            ]
          };

          setMsgs(mPrev => {
            if (mPrev.length <= newChatId) {
              return [...mPrev, [...newChat.messages]];
            }
            return mPrev;
          });

          return [...prev, newChat];
        }
      });

      setChatList(currentList => {
        const idx = currentList.findIndex(c => c.name.toLowerCase() === recipient.toLowerCase());
        if (idx !== -1) {
          setActiveChat(currentList[idx].id);
        }
        return currentList;
      });
    }
  }, [activeChatRecipient, setActiveChatRecipient]);

  // Scroll to bottom
  useEffect(() => {
    msgsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, activeChat]);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      recordingInterval.current = setInterval(() => {
        setRecordingTime(t => t + 1);
      }, 1000);
    } else {
      if (recordingInterval.current) clearInterval(recordingInterval.current);
      setRecordingTime(0);
    }
    return () => {
      if (recordingInterval.current) clearInterval(recordingInterval.current);
    };
  }, [isRecording]);

  const sendMessage = () => {
    if (!msg.trim()) return;
    const newMsg = { id: Date.now(), text: msg, isMe: true, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), type: 'text' };
    setMsgs(prev => prev.map((m, i) => i === activeChat ? [...m, newMsg] : m));
    setMsg('');
  };

  // Kontakt tanlash
  const selectContact = (contact: typeof contacts[0]) => {
    const existing = chatList.findIndex(
      c => c.name.toLowerCase() === contact.name.toLowerCase()
    );
    if (existing !== -1) {
      setActiveChat(existing);
    } else {
      const newId = chatList.length;
      const newChat = {
        id: newId,
        name: contact.name,
        status: 'Active now',
        avatar: contact.avatar,
        preview: '',
        time: 'Hozir',
        unread: 0,
        messages: [],
      };
      setChatList(prev => [...prev, newChat]);
      setMsgs(prev => [...prev, []]);
      setActiveChat(newId);
    }
    setShowNewChat(false);
    setContactSearch('');
  };

  // Stiker yuborish
  const sendSticker = (sticker: string) => {
    const newMsg = {
      id: Date.now(),
      text: sticker,
      isMe: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'sticker',
    };
    setMsgs(prev => prev.map((m, i) => i === activeChat ? [...m, newMsg] : m));
    setShowStickers(false);
  };

  // Fayl yuborish
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'file' | 'image') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const newMsg = {
      id: Date.now(),
      text: type === 'image' ? url : file.name,
      isMe: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: type === 'image' ? 'image' : 'file',
      fileName: file.name,
      fileSize: (file.size / 1024).toFixed(1) + ' KB',
    };
    setMsgs(prev => prev.map((m, i) => i === activeChat ? [...m, newMsg] : m));
    setShowAttachMenu(false);
    e.target.value = '';
  };

  // Ovozli xabar boshlash
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const newMsg = {
          id: Date.now(),
          text: audioUrl,
          isMe: true,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'audio',
          duration: recordingTime,
        };
        setMsgs(prev => prev.map((m, i) => i === activeChat ? [...m, newMsg] : m));
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch {
      alert("Mikrofonga ruxsat berilmagan");
    }
  };

  // Ovozli xabar to'xtatish
  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  // Vaqtni formatlash (ovozli xabar uchun)
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ height: 'calc(100vh - 56px)', display: 'flex', position: 'relative' }}>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={e => handleFileSelect(e, 'file')}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*,video/*"
        style={{ display: 'none' }}
        onChange={e => handleFileSelect(e, 'image')}
      />

      <div className="chat-shell" style={{ flex: 1, border: 'none', borderRadius: 0 }}>

        {/* ── CHAT LIST ── */}
        <div className="chat-list">
          <div className="chat-list-header">
            <span>Messages</span>
            <button className="btn-icon" onClick={() => setShowNewChat(true)}>
              <Plus size={18} />
            </button>
          </div>
          <div style={{ padding: '12px 16px' }}>
            <div className="input-with-icon">
              <Search size={14} className="icon" />
              <input
                className="input"
                placeholder="Search conversations..."
                value={searchChat}
                onChange={e => setSearchChat(e.target.value)}
                style={{ paddingLeft: '32px' }}
              />
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {chatList
              .filter(c => c.name.toLowerCase().includes(searchChat.toLowerCase()))
              .map(chat => (
                <div
                  key={chat.id}
                  className={`chat-list-item ${activeChat === chat.id ? 'active' : ''}`}
                  onClick={() => setActiveChat(chat.id)}
                >
                  <div className="avatar avatar-md" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
                    {chat.avatar}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex-between">
                      <span style={{ fontWeight: activeChat === chat.id ? 600 : 500, fontSize: '14px' }}>
                        {chat.name}
                      </span>
                      <span className="chat-time">{chat.time}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="chat-preview">{chat.preview}</span>
                      {chat.unread > 0 && <span className="unread-dot" />}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* ── CHAT AREA ── */}
        <div className="chat-area">

          {/* Header */}
          <div className="chat-top">
            <div className="avatar avatar-md" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
              {chatList[activeChat]?.avatar}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{chatList[activeChat]?.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{chatList[activeChat]?.status}</div>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button className="btn-icon" title="Telefon qo'ng'iroq">
                <Phone size={20} />
              </button>
              <button className="btn-icon" title="Video qo'ng'iroq">
                <Video size={20} />
              </button>
              <button className="btn-icon" title="Ma'lumot">
                <Info size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-msgs" onClick={() => { setShowStickers(false); setShowAttachMenu(false); }}>
            <div style={{ textAlign: 'center', margin: '16px 0', color: 'var(--text-4)', fontSize: '12px' }}>
              Messages are end-to-end encrypted
            </div>
            {msgs[activeChat]?.map((m: any) => (
              <div key={m.id}>
                <div className={`msg ${m.isMe ? 'out' : 'in'}`}>
                  {/* Oddiy matn */}
                  {(!m.type || m.type === 'text') && m.text}

                  {/* Stiker */}
                  {m.type === 'sticker' && (
                    <span style={{ fontSize: '40px', lineHeight: 1 }}>{m.text}</span>
                  )}

                  {/* Rasm / Video */}
                  {m.type === 'image' && (
                    <div>
                      {m.text.match(/\.(mp4|webm|ogg)$/i) ? (
                        <video
                          src={m.text}
                          controls
                          style={{ maxWidth: '240px', borderRadius: '8px' }}
                        />
                      ) : (
                        <img
                          src={m.text}
                          alt="img"
                          style={{ maxWidth: '240px', borderRadius: '8px', display: 'block' }}
                        />
                      )}
                    </div>
                  )}

                  {/* Fayl */}
                  {m.type === 'file' && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 12px', background: 'var(--bg-3)',
                      borderRadius: '8px', minWidth: '180px'
                    }}>
                      <File size={24} color="var(--blue)" />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-1)' }}>
                          {m.fileName || m.text}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                          {m.fileSize}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Ovozli xabar */}
                  {m.type === 'audio' && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 12px', background: 'var(--bg-3)',
                      borderRadius: '8px', minWidth: '200px'
                    }}>
                      <Play size={20} color="var(--blue)" />
                      <audio src={m.text} controls style={{ height: '32px', width: '160px' }} />
                      <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                        {formatTime(m.duration || 0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="msg-time" style={{ textAlign: m.isMe ? 'right' : 'left' }}>
                  {m.time}
                  {m.isMe && (
                    <span style={{ marginLeft: '4px', color: 'var(--blue)' }}>
                      <CheckCheck size={12} />
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={msgsEndRef} />
          </div>

          {/* Stiker panel */}
          <AnimatePresence>
            {showStickers && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                style={{
                  position: 'absolute', bottom: '70px', left: '16px',
                  background: 'var(--bg-2)', border: '1px solid var(--border)',
                  borderRadius: '12px', padding: '12px',
                  display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)',
                  gap: '8px', zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                }}
              >
                {stickers.map(s => (
                  <button
                    key={s}
                    onClick={() => sendSticker(s)}
                    style={{
                      fontSize: '24px', background: 'none', border: 'none',
                      cursor: 'pointer', padding: '4px', borderRadius: '8px',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-3)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    {s}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Attach menu */}
          <AnimatePresence>
            {showAttachMenu && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                style={{
                  position: 'absolute', bottom: '70px', left: '60px',
                  background: 'var(--bg-2)', border: '1px solid var(--border)',
                  borderRadius: '12px', padding: '8px',
                  display: 'flex', flexDirection: 'column', gap: '4px',
                  zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                }}
              >
                <button
                  className="btn-icon"
                  style={{ justifyContent: 'flex-start', gap: '10px', padding: '8px 16px', width: '100%', color: 'var(--text-1)' }}
                  onClick={() => { imageInputRef.current?.click(); setShowAttachMenu(false); }}
                >
                  <ImageIcon size={18} color="var(--blue)" />
                  <span style={{ fontSize: '13px' }}>Rasm / Video</span>
                </button>
                <button
                  className="btn-icon"
                  style={{ justifyContent: 'flex-start', gap: '10px', padding: '8px 16px', width: '100%', color: 'var(--text-1)' }}
                  onClick={() => { fileInputRef.current?.click(); setShowAttachMenu(false); }}
                >
                  <File size={18} color="var(--blue)" />
                  <span style={{ fontSize: '13px' }}>Fayl</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="chat-bottom">
            {/* Ovoz yozish holati */}
            {isRecording ? (
              <div className="chat-input-row" style={{ background: 'var(--bg-2)' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  flex: 1, color: 'var(--text-1)'
                }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: '#ef4444', animation: 'pulse 1s infinite'
                  }} />
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>
                    Yozilmoqda... {formatTime(recordingTime)}
                  </span>
                </div>
                <button
                  className="btn-icon"
                  onClick={stopRecording}
                  style={{ color: '#ef4444' }}
                >
                  <StopCircle size={24} />
                </button>
              </div>
            ) : (
              <div className="chat-input-row">
                <button
                  className="btn-icon"
                  onClick={() => { setShowStickers(!showStickers); setShowAttachMenu(false); }}
                  style={{ color: showStickers ? 'var(--blue)' : undefined }}
                >
                  <Smile size={20} />
                </button>
                <button
                  className="btn-icon"
                  onClick={() => { setShowAttachMenu(!showAttachMenu); setShowStickers(false); }}
                  style={{ color: showAttachMenu ? 'var(--blue)' : undefined }}
                >
                  <Paperclip size={20} />
                </button>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
                  style={{ flex: 1 }}
                />
                {msg ? (
                  <button className="btn btn-primary btn-sm" onClick={sendMessage}>
                    <Send size={16} />
                  </button>
                ) : (
                  <button
                    className="btn-icon"
                    onMouseDown={startRecording}
                    title="Ovozli xabar (bosib turing)"
                    style={{ color: 'var(--text-2)' }}
                  >
                    <Mic size={20} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── YANGI CHAT MODAL ── */}
      <AnimatePresence>
        {showNewChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 1000
            }}
            onClick={() => setShowNewChat(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'var(--bg-1)',
                borderRadius: '16px',
                padding: '24px',
                width: '380px',
                maxHeight: '520px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
              }}
            >
              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text-1)' }}>
                  Yangi xabar
                </span>
                <button className="btn-icon" onClick={() => setShowNewChat(false)}>
                  <X size={18} />
                </button>
              </div>

              {/* Qidiruv */}
              <div className="input-with-icon">
                <Search size={14} className="icon" />
                <input
                  className="input"
                  placeholder="Kontakt qidirish..."
                  value={contactSearch}
                  onChange={e => setContactSearch(e.target.value)}
                  style={{ paddingLeft: '32px' }}
                  autoFocus
                />
              </div>

              {/* Kontaktlar */}
              <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {contacts
                  .filter(c =>
                    c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
                    c.role.toLowerCase().includes(contactSearch.toLowerCase())
                  )
                  .map(contact => (
                    <button
                      key={contact.id}
                      onClick={() => selectContact(contact)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '10px 12px', borderRadius: '10px',
                        background: 'none', border: 'none', cursor: 'pointer',
                        width: '100%', textAlign: 'left',
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-2)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                    >
                      <div
                        className="avatar avatar-md"
                        style={{ background: 'var(--blue-soft)', color: 'var(--blue)', flexShrink: 0 }}
                      >
                        {contact.avatar}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-1)' }}>
                          {contact.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>
                          {contact.role}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
