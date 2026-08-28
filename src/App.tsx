import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoadingScreen } from './components/common/LoadingScreen';
import { LoginScreen } from './components/auth/LoginScreen';
import { CreateProfileScreen } from './components/auth/CreateProfileScreen';
import { MessagesListScreen } from './components/messages/MessagesListScreen';
import { ChatScreen } from './components/chat/ChatScreen';
import { Conversation } from './types';

const MainApp: React.FC = () => {
  const { currentUser, userProfile, loading, profileLoading } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  // 1. Initial auth loading state
  if (loading) {
    return <LoadingScreen message="Securing connection..." />;
  }

  // 2. Not logged in -> Google Sign In
  if (!currentUser) {
    return <LoginScreen />;
  }

  // 3. User logged in but profile loading
  if (profileLoading && !userProfile) {
    return <LoadingScreen message="Loading profile..." />;
  }

  // 4. User logged in but no profile exists -> Create Profile (prompt step 5)
  if (!userProfile) {
    return <CreateProfileScreen />;
  }

  // 5. Active Chat Screen (prompt step 13)
  if (selectedConversation) {
    return (
      <ChatScreen
        conversation={selectedConversation}
        onBack={() => setSelectedConversation(null)}
      />
    );
  }

  // 6. Main Messages Screen (prompt step 6)
  return (
    <MessagesListScreen
      onSelectConversation={(conversation) => setSelectedConversation(conversation)}
    />
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
