import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { messageAPI, imageUrl } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import {
  MessageCircle,
  Send,
  CheckCheck,
  Paperclip,
  Mic,
  Square,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  Download,
  Search,
} from 'lucide-react';

const LPU_MSG_BG = 'https://images.shiksha.com/mediadata/images/1797942836php7NllR6.jpeg';
const QUICK_REPLIES = ['Is this still available?', 'Where can we meet?', 'Can we meet today?', 'Thanks! 😊'];
const QUICK_EMOJIS = ['👍', '😊', '🔥', '🙌', '📦', '✨', '❤️', '🙏'];

export default function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [convs, setConvs] = useState<any[]>([]);
  const [convSearch, setConvSearch] = useState('');
  const [sel, setSel] = useState<any>(null);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteMsgId, setDeleteMsgId] = useState<number | null>(null);
  const [deletingMsg, setDeletingMsg] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    const convId = searchParams.get('conv');
    if (convId && convs.length > 0) {
      const found = convs.find((c) => String(c.id) === convId);
      if (found) selectConv(found);
    }
  }, [convs, searchParams]);

  useEffect(() => {
    if (!sel) return;
    const id = setInterval(() => loadMsgs(sel.id, false), 4000);
    return () => clearInterval(id);
  }, [sel]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const res = await messageAPI.listConversations();
      setConvs(res.data);
    } catch {}
    setLoading(false);
  };

  const selectConv = (c: any) => {
    setSel(c);
    setEditingId(null);
    setError('');
    loadMsgs(c.id, true);
  };

  const loadMsgs = async (id: number, shouldScroll = true) => {
    try {
      const res = await messageAPI.getMessages(id);
      setMsgs(res.data);
      if (shouldScroll) {
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    } catch {}
  };

  const send = async () => {
    if (!content.trim() || !sel || sending) return;
    setSending(true);
    setError('');
    try {
      await messageAPI.sendMessage(sel.id, { content: content.trim() });
      setContent('');
      await loadMsgs(sel.id, true);
      loadConversations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send message.');
    }
    setSending(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sel) return;
    setUploading(true);
    setError('');
    try {
      await messageAPI.uploadAttachment(sel.id, file, content.trim());
      setContent('');
      await loadMsgs(sel.id, true);
      loadConversations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleRecording = async () => {
    if (!sel) return;
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      setRecordSeconds(0);
      return;
    }

    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size < 200) return;
        const voiceFile = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        setUploading(true);
        try {
          await messageAPI.uploadAttachment(sel.id, voiceFile, '');
          await loadMsgs(sel.id, true);
          loadConversations();
        } catch (err: any) {
          setError(err.response?.data?.detail || 'Failed to send voice note.');
        } finally {
          setUploading(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      setError('Microphone permission denied or unavailable.');
    }
  };

  const startEdit = (m: any) => {
    setEditingId(m.id);
    setEditText(m.content || '');
  };

  const saveEdit = async (msgId: number) => {
    if (!sel || !editText.trim()) return;
    try {
      await messageAPI.editMessage(sel.id, msgId, editText.trim());
      setEditingId(null);
      setEditText('');
      await loadMsgs(sel.id, false);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to edit message.');
    }
  };

  const handleDeleteMsg = (msgId: number) => setDeleteMsgId(msgId);

  const confirmDeleteMsg = async () => {
    if (!sel || deleteMsgId === null) return;
    setDeletingMsg(true);
    try {
      await messageAPI.deleteMessage(sel.id, deleteMsgId);
      setMsgs((prev) => prev.filter((m) => m.id !== deleteMsgId));
      setDeleteMsgId(null);
      loadConversations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete message.');
    } finally {
      setDeletingMsg(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const getOtherParticipant = (c: any) => {
    if (!user) return null;
    return c.participant1_id === user.id ? c.participant2 : c.participant1;
  };

  const filteredConvs = convs.filter((c) => {
    if (!convSearch.trim()) return true;
    const other = getOtherParticipant(c);
    const q = convSearch.toLowerCase();
    return (
      other?.full_name?.toLowerCase().includes(q) ||
      c.listing_title?.toLowerCase().includes(q) ||
      c.last_message?.toLowerCase().includes(q)
    );
  });

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div
      className="min-h-[calc(100vh-4rem)] relative p-3 sm:p-6 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${LPU_MSG_BG})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/78 via-slate-900/65 to-primary-950/75 backdrop-blur-[2px]" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white p-5 sm:p-6 mb-5 shadow-2xl">
          <div className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-amber-400/20 blur-3xl animate-glow-pulse" />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-white/15 backdrop-blur">
                  <MessageCircle size={22} className="text-yellow-300" />
                </span>
                Messages
              </h1>
              <p className="text-white/75 text-sm mt-1">
                Chat live with photos, files, voice notes, editing & instant notifications
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Chat
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-5" style={{ height: '68vh', minHeight: '500px' }}>

          {/* ── Conversation list ──────────────────────────── */}
          <div className="lg:w-[34%] glass-panel rounded-3xl shadow-xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200/70 bg-white/60">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={convSearch}
                  onChange={(e) => setConvSearch(e.target.value)}
                  placeholder="Search chats..."
                  className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading && (
                <p className="text-center text-slate-400 py-8 text-sm">Loading conversations…</p>
              )}
              {!loading && filteredConvs.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
                  <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-3 animate-float">
                    <MessageCircle size={30} className="text-primary-500" />
                  </div>
                  <p className="text-slate-700 font-semibold text-sm">No conversations yet</p>
                  <p className="text-slate-400 text-xs mt-1">
                    Open a listing or request and click Message to start chatting.
                  </p>
                </div>
              )}
              {!loading && filteredConvs.map((c: any) => {
                const other = getOtherParticipant(c);
                const isActive = sel?.id === c.id;
                const initial = other?.full_name?.charAt(0)?.toUpperCase() || 'S';
                return (
                  <div
                    key={c.id}
                    onClick={() => selectConv(c)}
                    className={`p-3.5 cursor-pointer border-b border-slate-100/80 transition flex items-center gap-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-50 to-amber-50/60 border-l-4 border-l-primary-600'
                        : 'hover:bg-white/70'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-amber-500 text-white font-black flex items-center justify-center flex-shrink-0 shadow-md">
                      {initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {other?.full_name || `Student #${c.participant1_id === user.id ? c.participant2_id : c.participant1_id}`}
                        </p>
                        {other?.average_rating > 0 && (
                          <span className="text-[11px] text-amber-600 font-bold flex-shrink-0">
                            ★ {other.average_rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      {c.listing_title && (
                        <p className="text-[11px] font-semibold text-primary-600 truncate">📦 {c.listing_title}</p>
                      )}
                      {c.last_message && (
                        <p className="text-xs text-slate-500 truncate mt-0.5">{c.last_message}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Chat window ───────────────────────────────── */}
          <div className="lg:flex-1 glass-panel rounded-3xl shadow-xl flex flex-col overflow-hidden">
            {!sel ? (
              <div className="flex-1 flex flex-col items-center justify-center chat-canvas text-slate-500 gap-4 p-8 text-center">
                <div className="w-20 h-20 rounded-3xl bg-white shadow-xl flex items-center justify-center animate-float">
                  <MessageCircle size={38} className="text-primary-500" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-800">Select a conversation</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Send text, photos, files, or voice notes — just like WhatsApp!
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="p-4 border-b border-slate-200/70 bg-white/80 backdrop-blur flex items-center gap-3">
                  {(() => {
                    const other = getOtherParticipant(sel);
                    return (
                      <>
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-amber-500 text-white font-black flex items-center justify-center shadow">
                          {other?.full_name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                            <span className="truncate">{other?.full_name || 'Student'}</span>
                            {other?.is_verified && (
                              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                ✓ Verified
                              </span>
                            )}
                          </h3>
                          {sel.listing_title && (
                            <p className="text-xs text-primary-600 font-medium truncate">re: {sel.listing_title}</p>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Messages Canvas */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 chat-canvas">
                  {msgs.length === 0 && (
                    <div className="text-center py-12">
                      <span className="inline-block bg-white/80 backdrop-blur px-4 py-2 rounded-full text-xs font-semibold text-slate-500 shadow-sm">
                        No messages yet — say hello! 👋
                      </span>
                    </div>
                  )}
                  {msgs.map((m: any) => {
                    const isMe = m.sender_id === user.id;
                    const isEditing = editingId === m.id;
                    const attSrc = m.attachment_url ? imageUrl(m.attachment_url) : '';
                    return (
                      <div
                        key={m.id}
                        className={`flex group ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-end gap-1.5 max-w-[82%] sm:max-w-[72%] ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                          {/* Hover actions for sender */}
                          {isMe && !isEditing && (
                            <div className="opacity-0 group-hover:opacity-100 transition flex items-center gap-1 mb-1">
                              {!m.attachment_url && (
                                <button
                                  type="button"
                                  onClick={() => startEdit(m)}
                                  className="p-1.5 rounded-lg bg-white/90 text-slate-500 hover:text-primary-600 shadow-sm transition"
                                  title="Edit"
                                >
                                  <Edit2 size={12} />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteMsg(m.id)}
                                className="p-1.5 rounded-lg bg-white/90 text-slate-500 hover:text-red-600 shadow-sm transition"
                                title="Delete"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          )}

                          <div
                            className={`px-3.5 py-2.5 rounded-2xl shadow-sm transition ${
                              isMe
                                ? 'bg-gradient-to-br from-primary-600 to-orange-600 text-white rounded-br-sm'
                                : 'bg-white text-slate-900 rounded-bl-sm border border-slate-100'
                            }`}
                          >
                            {/* Attachment rendering */}
                            {m.attachment_url && m.attachment_type === 'image' && (
                              <a href={attSrc} target="_blank" rel="noreferrer" className="block mb-2 overflow-hidden rounded-xl">
                                <img src={attSrc} alt={m.attachment_name || 'Photo'} className="max-h-60 w-auto rounded-xl object-cover hover:scale-[1.02] transition" />
                              </a>
                            )}
                            {m.attachment_url && m.attachment_type === 'audio' && (
                              <div className="mb-1.5">
                                <audio controls src={attSrc} className="max-w-[230px] h-9" />
                              </div>
                            )}
                            {m.attachment_url && m.attachment_type === 'file' && (
                              <a
                                href={attSrc}
                                target="_blank"
                                rel="noreferrer"
                                className={`flex items-center gap-2.5 p-2.5 rounded-xl mb-1.5 text-xs font-semibold ${
                                  isMe ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                                } transition`}
                              >
                                <FileText size={18} />
                                <span className="truncate max-w-[160px]">{m.attachment_name || 'Attachment'}</span>
                                <Download size={14} className="ml-auto flex-shrink-0" />
                              </a>
                            )}

                            {/* Edit box or message text */}
                            {isEditing ? (
                              <div className="flex items-center gap-1.5 min-w-[200px]">
                                <input
                                  type="text"
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') saveEdit(m.id);
                                    if (e.key === 'Escape') setEditingId(null);
                                  }}
                                  className="flex-1 px-2.5 py-1 text-sm text-slate-900 bg-white rounded-lg outline-none"
                                  autoFocus
                                />
                                <button type="button" onClick={() => saveEdit(m.id)} className="p-1 rounded bg-emerald-500 text-white"><Check size={14} /></button>
                                <button type="button" onClick={() => setEditingId(null)} className="p-1 rounded bg-white/20 text-white"><X size={14} /></button>
                              </div>
                            ) : (
                              m.content && <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{m.content}</p>
                            )}

                            <div className={`text-[10px] mt-1 flex items-center gap-1 ${isMe ? 'text-white/75 justify-end' : 'text-slate-400'}`}>
                              {m.is_edited && <span className="italic">edited •</span>}
                              {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {isMe && <CheckCheck size={11} />}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                {/* Composer */}
                <div className="p-3 sm:p-4 border-t border-slate-200/70 bg-white/90 backdrop-blur space-y-2.5">
                  {/* Quick replies & emoji bar */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {QUICK_REPLIES.map((qr) => (
                        <button
                          key={qr}
                          type="button"
                          onClick={() => setContent(qr)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-primary-50 hover:text-primary-700 text-slate-600 border border-slate-200 transition whitespace-nowrap"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                    <div className="hidden sm:flex items-center gap-0.5">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setContent((c) => c + em)}
                          className="w-7 h-7 rounded-lg hover:bg-slate-100 text-sm transition hover:scale-125"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                  {error && (
                    <p className="text-xs font-semibold text-red-600 mb-2 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
                      {error}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,audio/*,.pdf,.doc,.docx,.txt,.zip"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading || recording}
                      className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition disabled:opacity-50"
                      title="Attach photo or file"
                    >
                      <Paperclip size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={toggleRecording}
                      disabled={uploading}
                      className={`p-3 rounded-xl transition flex items-center gap-1.5 ${
                        recording
                          ? 'bg-red-500 text-white animate-pulse shadow-lg'
                          : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-600'
                      }`}
                      title={recording ? 'Stop & send voice note' : 'Record voice note'}
                    >
                      {recording ? <Square size={16} /> : <Mic size={18} />}
                      {recording && <span className="text-xs font-bold">{recordSeconds}s</span>}
                    </button>

                    <input
                      type="text"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKey}
                      placeholder={uploading ? 'Uploading…' : recording ? 'Recording voice note…' : 'Type a message… (Enter to send)'}
                      disabled={uploading || recording}
                      className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm shadow-inner"
                    />

                    <button
                      onClick={send}
                      disabled={!content.trim() || sending || uploading || recording}
                      className="bg-gradient-to-r from-primary-600 to-orange-600 text-white px-5 py-3 rounded-xl hover:shadow-lg hover:scale-[1.03] transition flex items-center gap-2 disabled:opacity-50 font-bold"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <ConfirmModal
        open={deleteMsgId !== null}
        title="Delete message?"
        description="This message will be permanently removed from the conversation."
        confirmLabel="Delete"
        loading={deletingMsg}
        onConfirm={confirmDeleteMsg}
        onCancel={() => setDeleteMsgId(null)}
      />
    </div>
  );
}
