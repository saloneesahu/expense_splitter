import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Group, Expense } from '../App';
import { AddExpenseDialog } from './AddExpenseDialog';
import { ExpenseList } from './ExpenseList';
import { BalanceView } from './BalanceView';
import { ArrowLeft, Plus, Receipt, Users as UsersIcon, DollarSign } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface GroupViewProps {
  groupId: string;
  currentUser: User;
  onBack: () => void;
}

export function GroupView({ groupId, currentUser, onBack }: GroupViewProps) {
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [showAddExpense, setShowAddExpense] = useState(false);

  useEffect(() => {
    loadGroup();
  }, [groupId]);

  const loadGroup = () => {
    const groupsData = localStorage.getItem('groups');
    const groups: Group[] = groupsData ? JSON.parse(groupsData) : [];
    const foundGroup = groups.find(g => g.id === groupId);
    
    if (foundGroup) {
      setGroup(foundGroup);
      
      // Load members
      const usersData = localStorage.getItem('users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const groupMembers = users.filter(u => foundGroup.members.includes(u.id));
      setMembers(groupMembers);
    }
  };

  const handleAddExpense = (expense: Expense) => {
    const expensesData = localStorage.getItem('expenses');
    const expenses = expensesData ? JSON.parse(expensesData) : [];
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    setShowAddExpense(false);
  };

  if (!group) {
    return <div>Loading...</div>;
  }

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
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{getCategoryIcon(group.category)}</span>
              <div>
                <h1>{group.name}</h1>
                <p className="text-gray-600">{members.length} members</p>
              </div>
            </div>
            <Button onClick={() => setShowAddExpense(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="expenses" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="expenses">
              <Receipt className="w-4 h-4 mr-2" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="balances">
              <DollarSign className="w-4 h-4 mr-2" />
              Balances
            </TabsTrigger>
            <TabsTrigger value="members">
              <UsersIcon className="w-4 h-4 mr-2" />
              Members
            </TabsTrigger>
          </TabsList>

          <TabsContent value="expenses">
            <ExpenseList groupId={groupId} members={members} currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="balances">
            <BalanceView groupId={groupId} members={members} currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="members">
            <Card>
              <CardHeader>
                <CardTitle>Group Members</CardTitle>
                <CardDescription>People in this group</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {members.map(member => (
                    <div key={member.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p>{member.name}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {showAddExpense && (
        <AddExpenseDialog
          groupId={groupId}
          members={members}
          currentUser={currentUser}
          onClose={() => setShowAddExpense(false)}
          onAddExpense={handleAddExpense}
        />
      )}
    </div>
  );
}
