export interface UserProfile {
  uid: string;
  name: string;
  photoURL: string;
  email: string;
  createdAt: string | any;
  updatedAt: string | any;
  statusMessage?: string;
}

export type InvitationStatus = 'active' | 'used' | 'expired' | 'cancelled';

export interface Invitation {
  id?: string;
  createdBy: string;
  creatorName: string;
  creatorPhotoURL: string;
  creatorEmail?: string;
  token: string;
  status: InvitationStatus;
  createdAt: any;
  expiresAt: any;
  usedBy?: string | null;
  usedByName?: string | null;
  usedAt?: any;
}

export interface ConversationParticipant {
  uid: string;
  name: string;
  photoURL: string;
  email: string;
}

export interface Conversation {
  id: string;
  participants: string[]; // [uid1, uid2]
  participantDetails: Record<string, ConversationParticipant>;
  createdAt: any;
  updatedAt: any;
  lastMessage?: string;
  lastMessageAt?: any;
  lastSenderId?: string;
  lastMessageType?: MessageType;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  type: MessageType;
  mediaUrl?: string;
  mediaDuration?: number; // for audio/video in seconds
  fileName?: string;
  fileSize?: number;
  status: MessageStatus;
  createdAt: any;
}
