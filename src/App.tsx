import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { GroupView } from './components/GroupView';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Group {
  id: string;
  name: string;
  category: 'trip' | 'roommates' | 'family' | 'other';
  members: string[]; // user IDs
  createdAt: string;
  createdBy: string;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidBy: string; // user ID
  sharedBy: string[]; // user IDs
  category: string;
  date: string;
  settled: boolean;
}

export interface Settlement {
  id: string;
  groupId: string;
  from: string; // user ID
  to: string; // user ID
  amount: number;
  date: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    
    const guestMode = localStorage.getItem('guestMode');
    if (guestMode === 'true') {
      setIsGuest(true);
      // Create a guest user
      const guestUser: User = {
        id: 'guest',
        name: 'Guest User',
        email: 'guest@example.com'
      };
      setCurrentUser(guestUser);
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setIsGuest(false);
    localStorage.removeItem('guestMode');
  };

  const handleGuestAccess = () => {
    const guestUser: User = {
      id: 'guest',
      name: 'Guest User',
      email: 'guest@example.com'
    };
    setCurrentUser(guestUser);
    setIsGuest(true);
    localStorage.setItem('guestMode', 'true');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsGuest(false);
    setSelectedGroupId(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('guestMode');
  };

  const handleSelectGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
  };

  const handleBackToDashboard = () => {
    setSelectedGroupId(null);
  };

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} onGuestAccess={handleGuestAccess} />;
  }

  if (selectedGroupId) {
    return (
      <GroupView
        groupId={selectedGroupId}
        currentUser={currentUser}
        onBack={handleBackToDashboard}
      />
    );
  }

  return (
    <Dashboard
      currentUser={currentUser}
      isGuest={isGuest}
      onSelectGroup={handleSelectGroup}
      onLogout={handleLogout}
    />
  );
}
