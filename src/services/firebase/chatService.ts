import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  Unsubscribe 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './config';
import { Conversation, Message, MessageType, UserProfile } from '../../types';

// Deterministic conversation ID to strictly prevent duplicates
export const getConversationId = (uid1: string, uid2: string): string => {
  const sorted = [uid1, uid2].sort();
  return `conv_${sorted[0]}_${sorted[1]}`;
};

export const findOrCreateConversation = async (
  currentUser: UserProfile, 
  partnerUser: UserProfile
): Promise<Conversation> => {
  const convId = getConversationId(currentUser.uid, partnerUser.uid);
  const convRef = doc(db, 'conversations', convId);
  
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', currentUser.uid)
  );
  const snapshot = await getDocs(q);
  const existingDoc = snapshot.docs.find(d => d.id === convId);

  const participantDetails = {
    [currentUser.uid]: {
      uid: currentUser.uid,
      name: currentUser.name,
      photoURL: currentUser.photoURL || '',
      email: currentUser.email,
    },
    [partnerUser.uid]: {
      uid: partnerUser.uid,
      name: partnerUser.name,
      photoURL: partnerUser.photoURL || '',
      email: partnerUser.email,
    }
  };

  const now = new Date().toISOString();

  if (existingDoc) {
    // Update participant details in case names/photos updated
    await updateDoc(convRef, {
      [`participantDetails.${currentUser.uid}`]: participantDetails[currentUser.uid],
      [`participantDetails.${partnerUser.uid}`]: participantDetails[partnerUser.uid],
      updatedAt: now,
    });
    return { id: convId, ...existingDoc.data() } as Conversation;
  }

  const newConv: Conversation = {
    id: convId,
    participants: [currentUser.uid, partnerUser.uid],
    participantDetails,
    createdAt: now,
    updatedAt: now,
    lastMessage: 'Connected on Private Chat',
    lastMessageAt: now,
    lastSenderId: currentUser.uid,
    lastMessageType: 'text',
  };

  await setDoc(convRef, {
    ...newConv,
    serverCreatedAt: serverTimestamp(),
    serverUpdatedAt: serverTimestamp(),
  });

  return newConv;
};

export const subscribeToConversations = (
  currentUid: string,
  callback: (conversations: Conversation[]) => void
): Unsubscribe => {
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', currentUid)
  );

  return onSnapshot(q, (snapshot) => {
    const convs: Conversation[] = [];
    snapshot.forEach((docSnap) => {
      convs.push({ id: docSnap.id, ...docSnap.data() } as Conversation);
    });

    // Sort by latest message/update
    convs.sort((a, b) => {
      const timeA = new Date(a.lastMessageAt || a.updatedAt || a.createdAt).getTime();
      const timeB = new Date(b.lastMessageAt || b.updatedAt || b.createdAt).getTime();
      return timeB - timeA;
    });

    callback(convs);
  }, (error) => {
    console.error('Conversations subscription error:', error);
  });
};

export const subscribeToMessages = (
  conversationId: string,
  callback: (messages: Message[]) => void
): Unsubscribe => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  return onSnapshot(q, (snapshot) => {
    const msgs: Message[] = [];
    snapshot.forEach((docSnap) => {
      msgs.push({ id: docSnap.id, ...docSnap.data() } as Message);
    });
    callback(msgs);
  }, (error) => {
    console.error('Messages subscription error:', error);
  });
};

export const sendMessage = async (
  conversationId: string,
  sender: UserProfile,
  payload: {
    text?: string;
    type: MessageType;
    mediaUrl?: string;
    fileName?: string;
    mediaDuration?: number;
  }
): Promise<void> => {
  try {
    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    const now = new Date().toISOString();

    const messageData = {
      conversationId,
      senderId: sender.uid,
      text: payload.text || '',
      type: payload.type,
      mediaUrl: payload.mediaUrl || null,
      fileName: payload.fileName || null,
      mediaDuration: payload.mediaDuration || null,
      status: 'sent',
      createdAt: now,
      serverCreatedAt: serverTimestamp(),
    };

    await addDoc(messagesRef, messageData);

    // Update conversation metadata
    let lastMsgPreview = payload.text || '';
    if (payload.type === 'image') lastMsgPreview = '📷 Photo';
    else if (payload.type === 'video') lastMsgPreview = '🎥 Video';
    else if (payload.type === 'audio') lastMsgPreview = '🎤 Voice Message';

    const convRef = doc(db, 'conversations', conversationId);
    await updateDoc(convRef, {
      lastMessage: lastMsgPreview,
      lastMessageAt: now,
      lastSenderId: sender.uid,
      lastMessageType: payload.type,
      updatedAt: now,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Error sending message:', error);
    throw new Error('Your message could not be sent. Please try again.');
  }
};

export const deleteMessage = async (
  conversationId: string,
  messageId: string
): Promise<void> => {
  try {
    const msgRef = doc(db, 'conversations', conversationId, 'messages', messageId);
    await deleteDoc(msgRef);
  } catch (error: any) {
    console.error('Error deleting message:', error);
    throw new Error('Could not delete message. Please try again.');
  }
};

export const uploadMediaFile = async (
  fileOrBlob: File | Blob,
  path: string
): Promise<string> => {
  try {
    // Attempt standard Firebase Storage upload
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, fileOrBlob);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (storageError) {
    console.warn('Firebase Storage upload warning, using inline data buffer:', storageError);
    // Fallback: convert Blob/File to Data URL so media sending works reliably in sandboxes
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to process media file.'));
        }
      };
      reader.onerror = () => reject(new Error('File reading failed.'));
      reader.readAsDataURL(fileOrBlob);
    });
  }
};
