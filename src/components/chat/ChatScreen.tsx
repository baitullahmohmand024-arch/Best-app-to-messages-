import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Send, 
  Paperclip, 
  Mic, 
  Image as ImageIcon, 
  Video, 
  Copy, 
  Trash2, 
  Check, 
  CheckCheck, 
  MoreVertical, 
  Play, 
  Pause,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  subscribeToMessages, 
  sendMessage, 
  deleteMessage, 
  uploadMediaFile 
} from '../../services/firebase/chatService';
import { Conversation, Message, MessageType, ConversationParticipant } from '../../types';
import { Avatar } from '../common/Avatar';
import { VoiceRecorder } from './VoiceRecorder';
import { MediaViewerModal } from './MediaViewerModal';

interface ChatScreenProps {
  conversation: Conversation;
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ conversation, onBack }) => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [mediaUploading, setMediaUploading] = useState<boolean>(false);
  const [uploadProgressText, setUploadProgressText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState<boolean>(false);

  // Active audio player state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Media preview modal
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    url: string | null;
    type: 'image' | 'video' | null;
  }>({
    isOpen: false,
    url: null,
    type: null,
  });

  // Selected message context menu
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Determine the partner participant
  const partnerUid = conversation.participants.find(uid => uid !== userProfile?.uid) || '';
  const partner: ConversationParticipant = conversation.participantDetails?.[partnerUid] || {
    uid: partnerUid,
    name: 'Friend',
    photoURL: '',
    email: '',
  };

  // Real-time Firestore message subscription
  useEffect(() => {
    if (!conversation.id) return;
    
    const unsubscribe = subscribeToMessages(conversation.id, (msgs) => {
      setMessages(msgs);
    });

    return () => {
      unsubscribe();
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, [conversation.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, mediaUploading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !userProfile) return;

    const textToSend = inputText.trim();
    setInputText('');
    setError(null);

    try {
      await sendMessage(conversation.id, userProfile, {
        text: textToSend,
        type: 'text',
      });
    } catch (err: any) {
      console.error('Failed to send text message:', err);
      setError('Could not send message. Please check your connection.');
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file || !userProfile) return;

    // Reset input
    e.target.value = '';
    setShowAttachMenu(false);

    // Limit check (20MB)
    if (file.size > 20 * 1024 * 1024) {
      setError('Please choose a media file under 20MB.');
      return;
    }

    setMediaUploading(true);
    setUploadProgressText(`Uploading ${type}...`);
    setError(null);

    try {
      const path = `conversations/${conversation.id}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
      const downloadUrl = await uploadMediaFile(file, path);

      await sendMessage(conversation.id, userProfile, {
        type,
        mediaUrl: downloadUrl,
        fileName: file.name,
      });
    } catch (err: any) {
      console.error('Media upload error:', err);
      setError(`Failed to send ${type}. Please try again.`);
    } finally {
      setMediaUploading(false);
      setUploadProgressText('');
    }
  };

  const handleSendVoiceAudio = async (audioBlob: Blob, durationSec: number) => {
    if (!userProfile) return;
    setIsRecordingVoice(false);
    setMediaUploading(true);
    setUploadProgressText('Sending voice message...');
    setError(null);

    try {
      const path = `conversations/${conversation.id}/voice_${Date.now()}.webm`;
      const downloadUrl = await uploadMediaFile(audioBlob, path);

      await sendMessage(conversation.id, userProfile, {
        type: 'audio',
        mediaUrl: downloadUrl,
        mediaDuration: durationSec,
      });
    } catch (err: any) {
      console.error('Voice send error:', err);
      setError('Failed to send voice message.');
    } finally {
      setMediaUploading(false);
      setUploadProgressText('');
    }
  };

  const handleCopyMessage = async (msg: Message) => {
    if (msg.text) {
      try {
        await navigator.clipboard.writeText(msg.text);
        setCopiedId(msg.id);
        setTimeout(() => setCopiedId(null), 2000);
      } catch (err) {
        console.error('Copy failed:', err);
      }
    }
    setSelectedMessageId(null);
  };

  const handleDeleteMessage = async (msg: Message) => {
    if (!confirm('Delete this message for everyone?')) return;
    try {
      await deleteMessage(conversation.id, msg.id);
    } catch (err) {
      console.error('Failed to delete message:', err);
      setError('Could not delete message.');
    }
    setSelectedMessageId(null);
  };

  const toggleAudioPlay = (msg: Message) => {
    if (!msg.mediaUrl) return;

    if (playingAudioId === msg.id) {
      audioPlayerRef.current?.pause();
      setPlayingAudioId(null);
    } else {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(msg.mediaUrl);
      audioPlayerRef.current = audio;
      audio.onended = () => setPlayingAudioId(null);
      audio.onerror = () => setPlayingAudioId(null);
      audio.play().catch(console.error);
      setPlayingAudioId(msg.id);
    }
  };

  const formatMessageTime = (dateStr: any) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div 
      id="chat-screen" 
      className="flex flex-col h-screen w-full bg-zinc-950 text-zinc-100 font-sans select-none overflow-hidden"
    >
      {/* Hidden file pickers */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleMediaUpload(e, 'image')}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => handleMediaUpload(e, 'video')}
      />

      {/* Top Header */}
      <header className="flex-shrink-0 h-16 px-4 border-b border-zinc-800/80 bg-zinc-900/90 backdrop-blur-md flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <button
            id="chat-back-btn"
            type="button"
            onClick={onBack}
            className="p-2 -ml-1 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Back to messages"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <Avatar
              src={partner.photoURL}
              name={partner.name}
              size="md"
              online={true}
              className="border border-zinc-700"
            />
            <div className="text-left leading-tight">
              <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">
                {partner.name}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-medium">Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="bg-red-950/80 border-b border-red-800/80 px-4 py-2 text-red-200 text-xs flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-300 hover:text-white text-xs font-semibold ml-3"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Message Feed */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 select-text">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-3">
            <Avatar
              src={partner.photoURL}
              name={partner.name}
              size="xl"
              className="border border-zinc-800 opacity-80"
            />
            <div className="max-w-xs">
              <p className="text-sm font-medium text-zinc-300">
                Private conversation with {partner.name}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Messages sent here are private between both of you. Say hello!
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === userProfile?.uid;
            const isSelected = selectedMessageId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`relative flex flex-col ${isMine ? 'items-end' : 'items-start'} group`}
              >
                <div
                  id={`message-bubble-${msg.id}`}
                  onClick={() => setSelectedMessageId(isSelected ? null : msg.id)}
                  className={`max-w-[82%] sm:max-w-[70%] rounded-2xl p-3.5 shadow-sm transition-all relative ${
                    isMine
                      ? 'bg-zinc-100 text-zinc-950 rounded-br-xs'
                      : 'bg-zinc-900 border border-zinc-800/90 text-zinc-100 rounded-bl-xs'
                  }`}
                >
                  {/* TEXT MESSAGE */}
                  {msg.type === 'text' && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words font-normal">
                      {msg.text}
                    </p>
                  )}

                  {/* IMAGE MESSAGE */}
                  {msg.type === 'image' && msg.mediaUrl && (
                    <div className="space-y-1.5">
                      <div 
                        className="relative rounded-xl overflow-hidden cursor-pointer group/img"
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewerState({ isOpen: true, url: msg.mediaUrl!, type: 'image' });
                        }}
                      >
                        <img
                          src={msg.mediaUrl}
                          alt="Shared photo"
                          referrerPolicy="no-referrer"
                          className="max-h-72 w-full object-cover rounded-xl transition-transform duration-200 group-hover/img:scale-[1.02]"
                        />
                      </div>
                      {msg.text && (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words pt-1">
                          {msg.text}
                        </p>
                      )}
                    </div>
                  )}

                  {/* VIDEO MESSAGE */}
                  {msg.type === 'video' && msg.mediaUrl && (
                    <div className="space-y-1.5">
                      <video
                        src={msg.mediaUrl}
                        controls
                        className="max-h-72 w-full rounded-xl object-contain bg-black"
                      />
                      {msg.text && (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words pt-1">
                          {msg.text}
                        </p>
                      )}
                    </div>
                  )}

                  {/* AUDIO / VOICE MESSAGE */}
                  {msg.type === 'audio' && msg.mediaUrl && (
                    <div className="flex items-center gap-3 min-w-[200px] py-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAudioPlay(msg);
                        }}
                        className={`p-2.5 rounded-full transition-transform active:scale-95 cursor-pointer ${
                          isMine
                            ? 'bg-zinc-950 text-zinc-100 hover:bg-zinc-800'
                            : 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                        }`}
                      >
                        {playingAudioId === msg.id ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 ml-0.5" />
                        )}
                      </button>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-0.5 h-4">
                          {[30, 60, 45, 90, 75, 40, 60, 80, 50, 70, 35].map((h, i) => (
                            <div
                              key={i}
                              style={{ height: `${h}%` }}
                              className={`w-1 rounded-full ${
                                playingAudioId === msg.id
                                  ? isMine ? 'bg-zinc-900' : 'bg-amber-400'
                                  : isMine ? 'bg-zinc-400' : 'bg-zinc-600'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between items-center text-[10px] opacity-75 font-mono">
                          <span>Voice note</span>
                          <span>{msg.mediaDuration ? `${msg.mediaDuration}s` : 'audio'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Timestamp and Delivery ticks */}
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] font-mono select-none ${
                      isMine ? 'text-zinc-600' : 'text-zinc-400'
                    }`}
                  >
                    <span>{formatMessageTime(msg.createdAt)}</span>
                    {isMine && (
                      <span title={msg.status}>
                        {msg.status === 'sending' ? (
                          <Clock className="w-3 h-3 text-zinc-500" />
                        ) : msg.status === 'read' ? (
                          <CheckCheck className="w-3 h-3 text-blue-600" />
                        ) : (
                          <CheckCheck className="w-3 h-3 text-zinc-600" />
                        )}
                      </span>
                    )}
                  </div>
                </div>

                {/* Popover Action Menu */}
                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`absolute z-30 -bottom-8 ${
                      isMine ? 'right-0' : 'left-0'
                    } flex items-center gap-1 p-1 rounded-lg bg-zinc-800 border border-zinc-700 shadow-xl text-zinc-200 text-xs`}
                  >
                    {msg.text && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyMessage(msg);
                        }}
                        className="p-1.5 rounded hover:bg-zinc-700 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span className="text-[11px]">{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}

                    {isMine && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMessage(msg);
                        }}
                        className="p-1.5 rounded hover:bg-red-950/60 text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[11px]">Delete</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })
        )}

        {/* Media uploading indicator */}
        {mediaUploading && (
          <div className="flex justify-end">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
              <div className="w-3.5 h-3.5 border-2 border-zinc-500 border-t-amber-400 rounded-full animate-spin" />
              <span>{uploadProgressText || 'Uploading media...'}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Bottom Input Area */}
      <footer className="flex-shrink-0 p-3 sm:p-4 border-t border-zinc-800/80 bg-zinc-900/90 backdrop-blur-md relative z-20">
        {/* Voice Recorder Overlay Mode */}
        {isRecordingVoice ? (
          <VoiceRecorder
            onSendAudio={handleSendVoiceAudio}
            onCancel={() => setIsRecordingVoice(false)}
          />
        ) : (
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            {/* Attachments Menu Popover */}
            <div className="relative">
              <button
                id="chat-attach-btn"
                type="button"
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  showAttachMenu
                    ? 'bg-zinc-800 text-zinc-100 border-zinc-600'
                    : 'bg-zinc-950/80 text-zinc-400 hover:text-zinc-200 border-zinc-800 hover:border-zinc-700'
                }`}
                title="Send Photo or Video"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <AnimatePresence>
                {showAttachMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-14 left-0 w-44 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1.5 space-y-1 z-30"
                  >
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-zinc-200 hover:bg-zinc-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>Send Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-zinc-200 hover:bg-zinc-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4 text-indigo-400" />
                      <span>Send Video</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Text Input */}
            <div className="flex-1 relative">
              <input
                id="chat-message-input"
                type="text"
                placeholder="Type a message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 text-zinc-100 placeholder-zinc-500 outline-none text-sm transition-colors"
              />
            </div>

            {/* Microphone or Send button */}
            {inputText.trim() ? (
              <button
                id="chat-send-btn"
                type="submit"
                className="h-11 w-11 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 flex items-center justify-center transition-all active:scale-95 shadow-md cursor-pointer"
                title="Send message"
              >
                <Send className="w-4 h-4 text-zinc-950" />
              </button>
            ) : (
              <button
                id="chat-record-mic-btn"
                type="button"
                onClick={() => setIsRecordingVoice(true)}
                className="h-11 w-11 rounded-xl bg-zinc-950/80 hover:bg-zinc-800 text-zinc-400 hover:text-amber-400 border border-zinc-800 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                title="Record voice message"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </footer>

      {/* Lightbox / Media Viewer */}
      <MediaViewerModal
        isOpen={viewerState.isOpen}
        mediaUrl={viewerState.url}
        mediaType={viewerState.type}
        onClose={() => setViewerState({ isOpen: false, url: null, type: null })}
      />
    </div>
  );
};
