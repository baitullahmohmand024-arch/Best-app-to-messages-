import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase/config';
import { 
  signInWithGoogle, 
  signOutUser, 
  getUserProfile, 
  createUserProfile,
  updateUserProfile,
  checkRedirectResult
} from '../services/firebase/authService';
import { UserProfile } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  profileLoading: boolean;
  pendingInviteToken: string | null;
  setPendingInviteToken: (token: string | null) => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (name: string, photoURL: string) => Promise<UserProfile>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [pendingInviteToken, setPendingInviteTokenState] = useState<string | null>(() => {
    // Check URL parameters for invitation token
    const params = new URLSearchParams(window.location.search);
    const inviteParam = params.get('invite');
    if (inviteParam) {
      sessionStorage.setItem('pending_invite_token', inviteParam);
      return inviteParam;
    }
    return sessionStorage.getItem('pending_invite_token');
  });

  const setPendingInviteToken = (token: string | null) => {
    if (token) {
      sessionStorage.setItem('pending_invite_token', token);
    } else {
      sessionStorage.removeItem('pending_invite_token');
    }
    setPendingInviteTokenState(token);
  };

  useEffect(() => {
    let isMounted = true;

    // Check redirect login results if any
    checkRedirectResult().catch(console.error);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;
      setCurrentUser(user);

      if (user) {
        setProfileLoading(true);
        try {
          const profile = await getUserProfile(user.uid);
          if (isMounted) {
            setUserProfile(profile);
          }
        } catch (err) {
          console.error('Failed to fetch user profile:', err);
        } finally {
          if (isMounted) setProfileLoading(false);
        }
      } else {
        setUserProfile(null);
        setProfileLoading(false);
      }

      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const loginWithGoogle = async (): Promise<void> => {
    const user = await signInWithGoogle();
    if (user) {
      const profile = await getUserProfile(user.uid);
      setUserProfile(profile);
    }
  };

  const logout = async (): Promise<void> => {
    await signOutUser();
    setUserProfile(null);
    setCurrentUser(null);
  };

  const saveProfile = async (name: string, photoURL: string): Promise<UserProfile> => {
    if (!currentUser) throw new Error('No authenticated user found.');
    setProfileLoading(true);
    try {
      const newProfile = await createUserProfile({
        uid: currentUser.uid,
        name,
        photoURL,
        email: currentUser.email || '',
      });
      setUserProfile(newProfile);
      return newProfile;
    } finally {
      setProfileLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>): Promise<void> => {
    if (!currentUser || !userProfile) throw new Error('No profile to update.');
    await updateUserProfile(currentUser.uid, updates);
    setUserProfile((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const refreshProfile = async (): Promise<void> => {
    if (!currentUser) return;
    const profile = await getUserProfile(currentUser.uid);
    setUserProfile(profile);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        profileLoading,
        pendingInviteToken,
        setPendingInviteToken,
        loginWithGoogle,
        logout,
        saveProfile,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
