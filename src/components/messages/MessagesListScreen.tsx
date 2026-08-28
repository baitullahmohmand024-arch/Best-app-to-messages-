import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Settings as SettingsIcon, MessageSquare } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { subscribeToConversations } from '../../services/firebase/chatService';
import { Conversation } from '../../types';
import { Avatar } from '../common/Avatar';
import { StartChatModal } from '../invitations/StartChatModal';
import { GenerateInviteModal } from '../invitations/GenerateInviteModal';
import { PasteInviteModal } from '../invitations/PasteInviteModal';
import { ProfileModal } from '../profile/ProfileModal';
import { SettingsModal } from '../settings/SettingsModal';

interface MessagesListScreenProps {
  onSelectConversation: (conversation: Conversation) => void;
}

export const MessagesListScreen: React.FC<MessagesListScreenProps> = ({
  onSelectConversation,
}) => {
  const { userProfile, pendingInviteToken } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals state
  const [isStartChatOpen, setIsStartChatOpen] = useState<boolean>(false);
  const [isGenerateInviteOpen, setIsGenerateInviteOpen] = useState<boolean>(false);
  const [isPasteInviteOpen, setIsPasteInviteOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // If there's a pending invite token when user lands on Messages, auto open paste invite modal!
  useEffect(() => {
    if (pendingInviteToken && userProfile) {
      setIsPasteInviteOpen(true);
    }
  }, [pendingInviteToken, userProfile]);

  // Real-time subscription to conversations list
  useEffect(() => {
    if (!userProfile) return;

    setLoading(true);
    const unsubscribe = subscribeToConversations(userProfile.uid, (convs) => {
      setConversations(convs);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [userProfile]);

  const formatTimestamp = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();

      if (isToday) {
        return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }

      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      }

      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const getPartnerDetails = (conv: Conversation) => {
    const partnerUid = conv.participants.find((uid) => uid !== userProfile?.uid) || '';
    return (
      conv.participantDetails?.[partnerUid] || {
        uid: partnerUid,
        name: 'Friend',
        photoURL: '',
        email: '',
      }
    );
  };

  return (
    <div 
      id="messages-screen" 
      className="min-h-screen w-full flex flex-col bg-zinc-950 text-zinc-100 font-sans select-none"
    >
      {/* Top Header */}
      <header className="sticky top-0 z-20 h-16 px-5 sm:px-8 border-b border-zinc-900/90 bg-zinc-950/80 backdrop-blur-lg flex items-center justify-between">
        {/* User avatar & name */}
        <div className="flex items-center gap-3">
          <Avatar
            src={userProfile?.photoURL}
            name={userProfile?.name}
            size="sm"
            onClick={() => setIsProfileOpen(true)}
            className="cursor-pointer ring-1 ring-zinc-800 hover:ring-zinc-600 transition-all"
          />
          <span className="text-base font-bold tracking-tight text-zinc-100 font-serif">
            Messages
          </span>
        </div>

        {/* Action icons: Settings + Primary Plus button */}
        <div className="flex items-center gap-2.5">
          <button
            id="open-settings-btn"
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
            title="Settings"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>

          <button
            id="start-chat-plus-btn"
            type="button"
            onClick={() => setIsStartChatOpen(true)}
            className="w-10 h-10 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 flex items-center justify-center transition-all duration-150 shadow-md active:scale-95 cursor-pointer font-bold"
            title="Start a new chat"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </header>

      {/* Main Conversation List / Empty State */}
      <main className="flex-1 w-full max-w-2xl mx-auto p-4 sm:p-6 flex flex-col">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-500">
            <div className="w-7 h-7 border-2 border-zinc-800 border-t-zinc-400 rounded-full animate-spin" />
            <span className="text-xs tracking-wider uppercase">Loading conversations...</span>
          </div>
        ) : conversations.length === 0 ? (
          /* EMPTY STATE */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="my-auto flex flex-col items-center justify-center text-center p-8 rounded-2xl bg-zinc-900/40 border border-zinc-900"
          >
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-5 shadow-inner">
              <MessageSquare className="w-8 h-8 text-zinc-400" />
            </div>

            <h2 className="text-xl font-bold text-zinc-100 font-serif mb-1.5">
              No conversations yet
            </h2>

            <p className="text-sm text-zinc-400 max-w-xs leading-relaxed mb-6">
              Connect with someone to start messaging privately.
            </p>

            <button
              id="empty-state-plus-btn"
              type="button"
              onClick={() => setIsStartChatOpen(true)}
              className="h-12 px-6 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Start a Chat</span>
            </button>
          </motion.div>
        ) : (
          /* CONVERSATION LIST */
          <div className="space-y-2">
            {conversations.map((conv) => {
              const partner = getPartnerDetails(conv);
              const isLastSenderMe = conv.lastSenderId === userProfile?.uid;

              return (
                <motion.div
                  key={conv.id}
                  id={`conversation-item-${conv.id}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => onSelectConversation(conv)}
                  className="w-full p-3.5 sm:p-4 rounded-2xl bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/60 hover:border-zinc-700/80 transition-all duration-150 flex items-center gap-3.5 cursor-pointer active:scale-[0.99] group shadow-sm"
                >
                  <Avatar
                    src={partner.photoURL}
                    name={partner.name}
                    size="md"
                    online={true}
                    className="border border-zinc-700"
                  />

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <h3 className="text-sm font-bold text-zinc-100 truncate group-hover:text-amber-200 transition-colors">
                        {partner.name}
                      </h3>
                      <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                        {formatTimestamp(conv.lastMessageAt || conv.updatedAt)}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 truncate leading-relaxed">
                      {isLastSenderMe && <span className="text-zinc-500">You: </span>}
                      {conv.lastMessage || 'Start conversation...'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODALS */}
      {/* 1. Start Chat Modal (Prompt step 7) */}
      <StartChatModal
        isOpen={isStartChatOpen}
        onClose={() => setIsStartChatOpen(false)}
        onGenerateInvite={() => {
          setIsStartChatOpen(false);
          setIsGenerateInviteOpen(true);
        }}
        onPasteInvite={() => {
          setIsStartChatOpen(false);
          setIsPasteInviteOpen(true);
        }}
      />

      {/* 2. Generate Invite Modal (Prompt step 8) */}
      <GenerateInviteModal
        isOpen={isGenerateInviteOpen}
        onClose={() => setIsGenerateInviteOpen(false)}
      />

      {/* 3. Paste Invite Modal (Prompt step 9 & 10) */}
      <PasteInviteModal
        isOpen={isPasteInviteOpen}
        initialToken={pendingInviteToken}
        onClose={() => setIsPasteInviteOpen(false)}
        onConnected={(newConv) => {
          onSelectConversation(newConv);
        }}
      />

      {/* 4. Profile Modal (Prompt step 18) */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      {/* 5. Settings Modal (Prompt step 19) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
