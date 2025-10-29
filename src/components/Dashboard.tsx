import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Group, Expense, Settlement } from '../App';
import { CreateGroupDialog } from './CreateGroupDialog';
import { Plus, Users, LogOut, TrendingUp, TrendingDown, DollarSign, AlertCircle } from 'lucide-react';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';

interface DashboardProps {
  currentUser: User;
  isGuest: boolean;
  onSelectGroup: (groupId: string) => void;
  onLogout: () => void;
}

interface Balance {
  userId: string;
  userName: string;
  amount: number; // positive = they owe you, negative = you owe them
}

export function Dashboard({ currentUser, isGuest, onSelectGroup, onLogout }: DashboardProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [overallBalance, setOverallBalance] = useState<Balance[]>([]);

  useEffect(() => {
    loadGroups();
    calculateOverallBalance();
  }, [currentUser]);

  const loadGroups = () => {
    const groupsData = localStorage.getItem('groups');
    const allGroups: Group[] = groupsData ? JSON.parse(groupsData) : [];
    
    // Filter groups where current user is a member
    const userGroups = allGroups.filter(group => 
      group.members.includes(currentUser.id)
    );
    
    setGroups(userGroups);
  };

  const calculateOverallBalance = () => {
    const expensesData = localStorage.getItem('expenses');
    const expenses: Expense[] = expensesData ? JSON.parse(expensesData) : [];
    
    const settlementsData = localStorage.getItem('settlements');
    const settlements: Settlement[] = settlementsData ? JSON.parse(settlementsData) : [];
    
    const usersData = localStorage.getItem('users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    
    // Calculate balances
    const balanceMap = new Map<string, number>();
    
    // Add expenses
    expenses.forEach(expense => {
      if (expense.settled) return;
      
      const shareAmount = expense.amount / expense.sharedBy.length;
      
      // If current user paid
      if (expense.paidBy === currentUser.id) {
        expense.sharedBy.forEach(userId => {
          if (userId !== currentUser.id) {
            const current = balanceMap.get(userId) || 0;
            balanceMap.set(userId, current + shareAmount);
          }
        });
      }
      
      // If current user is sharing but didn't pay
      if (expense.sharedBy.includes(currentUser.id) && expense.paidBy !== currentUser.id) {
        const current = balanceMap.get(expense.paidBy) || 0;
        balanceMap.set(expense.paidBy, current - shareAmount);
      }
    });
    
    // Subtract settlements
    settlements.forEach(settlement => {
      if (settlement.from === currentUser.id) {
        const current = balanceMap.get(settlement.to) || 0;
        balanceMap.set(settlement.to, current - settlement.amount);
      }
      if (settlement.to === currentUser.id) {
        const current = balanceMap.get(settlement.from) || 0;
        balanceMap.set(settlement.from, current + settlement.amount);
      }
    });
    
    // Convert to array
    const balances: Balance[] = [];
    balanceMap.forEach((amount, userId) => {
      if (Math.abs(amount) > 0.01) {
        const user = users.find(u => u.id === userId);
        balances.push({
          userId,
          userName: user?.name || 'Unknown',
          amount
        });
      }
    });
    
    setOverallBalance(balances);
  };

  const handleCreateGroup = (group: Group) => {
    const groupsData = localStorage.getItem('groups');
    const groups = groupsData ? JSON.parse(groupsData) : [];
    groups.push(group);
    localStorage.setItem('groups', JSON.stringify(groups));
    loadGroups();
    setShowCreateGroup(false);
  };

  const getTotalOwed = () => {
    return overallBalance
      .filter(b => b.amount < 0)
      .reduce((sum, b) => sum + Math.abs(b.amount), 0);
  };

  const getTotalToReceive = () => {
    return overallBalance
      .filter(b => b.amount > 0)
      .reduce((sum, b) => sum + b.amount, 0);
  };

  const getNetBalance = () => {
    return getTotalToReceive() - getTotalOwed();
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      trip: '✈️',
      roommates: '🏠',
      family: '👨‍👩‍👧‍👦',
      other: '📊'
    };
    return icons[category] || '📊';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-indigo-600" />
            <h1 className="text-indigo-600">SplitSmart</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Welcome back,</p>
              <p>{currentUser.name}</p>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {isGuest && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You're in guest mode. Your data is stored locally and won't be synced across devices.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>You Owe</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" />
                <span className="text-red-600">${getTotalOwed().toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>You're Owed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span className="text-green-600">${getTotalToReceive().toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Net Balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-500" />
                <span className={getNetBalance() >= 0 ? 'text-green-600' : 'text-red-600'}>
                  ${Math.abs(getNetBalance()).toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {overallBalance.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Overall Balances</CardTitle>
              <CardDescription>Summary of all your balances across groups</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overallBalance.map(balance => (
                  <div key={balance.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span>{balance.userName}</span>
                    {balance.amount > 0 ? (
                      <span className="text-green-600">owes you ${balance.amount.toFixed(2)}</span>
                    ) : (
                      <span className="text-red-600">you owe ${Math.abs(balance.amount).toFixed(2)}</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h2>Your Groups</h2>
            <p className="text-gray-600">Manage and view your expense groups</p>
          </div>
          <Button onClick={() => setShowCreateGroup(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Group
          </Button>
        </div>

        {groups.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No groups yet</p>
              <Button onClick={() => setShowCreateGroup(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Group
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map(group => (
              <Card 
                key={group.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onSelectGroup(group.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getCategoryIcon(group.category)}</span>
                      <CardTitle>{group.name}</CardTitle>
                    </div>
                    <Badge variant="secondary">{group.category}</Badge>
                  </div>
                  <CardDescription>
                    {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>

      {showCreateGroup && (
        <CreateGroupDialog
          currentUser={currentUser}
          onClose={() => setShowCreateGroup(false)}
          onCreateGroup={handleCreateGroup}
        />
      )}
    </div>
  );
}
