import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc, 
  serverTimestamp,
  limit
} from 'firebase/firestore';
import { db } from './config';
import { Invitation, UserProfile, Conversation } from '../../types';
import { findOrCreateConversation } from './chatService';

// Generates a cryptographically secure random invitation token
function generateSecureToken(): string {
  const array = new Uint8Array(16);
  window.crypto.getRandomValues(array);
  const randomHex = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  return `inv_${randomHex}`;
}

export const createInvitation = async (user: UserProfile): Promise<{ invitation: Invitation; inviteUrl: string }> => {
  try {
    const token = generateSecureToken();
    const invitationsCollection = collection(db, 'invitations');
    const newDocRef = doc(invitationsCollection);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours

    const invitationData: Invitation = {
      id: newDocRef.id,
      createdBy: user.uid,
      creatorName: user.name,
      creatorPhotoURL: user.photoURL || '',
      creatorEmail: user.email,
      token,
      status: 'active',
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      usedBy: null,
      usedAt: null,
    };

    await setDoc(newDocRef, {
      ...invitationData,
      serverCreatedAt: serverTimestamp(),
    });

    const origin = window.location.origin;
    const inviteUrl = `${origin}/?invite=${token}`;

    return { invitation: invitationData, inviteUrl };
  } catch (error: any) {
    console.error('Error generating invitation:', error);
    throw new Error('Unable to create invitation right now. Please try again.');
  }
};

export const validateInvitationToken = async (
  rawTokenOrUrl: string, 
  currentUserId: string
): Promise<{ invitation: Invitation; creatorProfile: UserProfile }> => {
  try {
    // Extract token if user pasted full URL
    let token = rawTokenOrUrl.trim();
    if (token.includes('invite=')) {
      const urlParams = new URLSearchParams(token.split('?')[1] || token);
      token = urlParams.get('invite') || token;
    } else if (token.includes('/invite/')) {
      token = token.split('/invite/')[1] || token;
    }

    if (!token) {
      throw new Error('Please enter a valid invitation link or token.');
    }

    const q = query(
      collection(db, 'invitations'), 
      where('token', '==', token),
      limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('This invitation is no longer valid or does not exist. Please ask your friend to create a new invitation.');
    }

    const inviteDoc = querySnapshot.docs[0];
    const invitation = { id: inviteDoc.id, ...inviteDoc.data() } as Invitation;

    if (invitation.createdBy === currentUserId) {
      throw new Error('You cannot connect with your own invitation. Share this link with your friend so they can connect with you.');
    }

    if (invitation.status === 'used') {
      throw new Error('This invitation has already been used. Please ask your friend for a fresh invitation link.');
    }

    if (invitation.status === 'cancelled') {
      throw new Error('This invitation was cancelled. Please request a new invitation.');
    }

    const expiresAt = new Date(invitation.expiresAt).getTime();
    if (Date.now() > expiresAt || invitation.status === 'expired') {
      throw new Error('This invitation has expired. Ask your friend to create a new one.');
    }

    // Retrieve creator's latest profile
    const creatorDoc = await getDoc(doc(db, 'users', invitation.createdBy));
    let creatorProfile: UserProfile;

    if (creatorDoc.exists()) {
      creatorProfile = creatorDoc.data() as UserProfile;
    } else {
      creatorProfile = {
        uid: invitation.createdBy,
        name: invitation.creatorName,
        photoURL: invitation.creatorPhotoURL,
        email: invitation.creatorEmail || '',
        createdAt: invitation.createdAt,
        updatedAt: invitation.createdAt,
      };
    }

    return { invitation, creatorProfile };
  } catch (error: any) {
    if (error.message) {
      throw error;
    }
    console.error('Error validating invitation:', error);
    throw new Error('Could not validate invitation. Please check your connection.');
  }
};

export const acceptInvitation = async (
  invitation: Invitation, 
  currentUser: UserProfile, 
  partnerProfile: UserProfile
): Promise<Conversation> => {
  try {
    // 1. Find or create private conversation (prevents duplicates)
    const conversation = await findOrCreateConversation(currentUser, partnerProfile);

    // 2. Mark invitation as used
    if (invitation.id) {
      const inviteRef = doc(db, 'invitations', invitation.id);
      await updateDoc(inviteRef, {
        status: 'used',
        usedBy: currentUser.uid,
        usedByName: currentUser.name,
        usedAt: new Date().toISOString(),
        serverUsedAt: serverTimestamp(),
      });
    }

    return conversation;
  } catch (error: any) {
    console.error('Error accepting invitation:', error);
    throw new Error(error.message || 'Unable to connect right now. Please try again.');
  }
};
