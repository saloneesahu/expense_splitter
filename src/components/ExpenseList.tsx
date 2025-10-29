import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Expense } from '../App';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Receipt, Check, Filter } from 'lucide-react';
import { Label } from './ui/label';

interface ExpenseListProps {
  groupId: string;
  members: User[];
  currentUser: User;
}

export function ExpenseList({ groupId, members, currentUser }: ExpenseListProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [showSettled, setShowSettled] = useState(false);

  useEffect(() => {
    loadExpenses();
  }, [groupId]);

  useEffect(() => {
    applyFilters();
  }, [expenses, filterCategory, filterMonth, showSettled]);

  const loadExpenses = () => {
    const expensesData = localStorage.getItem('expenses');
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : [];
    const groupExpenses = allExpenses.filter(e => e.groupId === groupId);
    groupExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setExpenses(groupExpenses);
  };

  const applyFilters = () => {
    let filtered = [...expenses];

    if (!showSettled) {
      filtered = filtered.filter(e => !e.settled);
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(e => e.category === filterCategory);
    }

    if (filterMonth !== 'all') {
      filtered = filtered.filter(e => {
        const expenseMonth = new Date(e.date).toISOString().slice(0, 7);
        return expenseMonth === filterMonth;
      });
    }

    setFilteredExpenses(filtered);
  };

  const handleMarkSettled = (expenseId: string) => {
    const expensesData = localStorage.getItem('expenses');
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : [];
    const updatedExpenses = allExpenses.map(e => 
      e.id === expenseId ? { ...e, settled: true } : e
    );
    localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
    loadExpenses();
  };

  const getMemberName = (userId: string) => {
    const member = members.find(m => m.id === userId);
    return member?.name || 'Unknown';
  };

  const getUniqueCategories = () => {
    const categories = new Set(expenses.map(e => e.category));
    return Array.from(categories);
  };

  const getUniqueMonths = () => {
    const months = new Set(expenses.map(e => new Date(e.date).toISOString().slice(0, 7)));
    return Array.from(months).sort().reverse();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Filter expenses by category, date, or status</CardDescription>
            </div>
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {getUniqueCategories().map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Month</Label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {getUniqueMonths().map(month => (
                    <SelectItem key={month} value={month}>
                      {new Date(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={showSettled ? 'all' : 'active'} onValueChange={(v) => setShowSettled(v === 'all')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="all">All Expenses</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expenses</CardTitle>
          <CardDescription>
            Showing {filteredExpenses.length} of {expenses.length} expenses
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No expenses found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredExpenses.map(expense => (
                <div
                  key={expense.id}
                  className={`p-4 border rounded-lg ${expense.settled ? 'bg-gray-50 opacity-60' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p>{expense.description}</p>
                        {expense.settled && (
                          <Badge variant="secondary" className="text-xs">
                            <Check className="w-3 h-3 mr-1" />
                            Settled
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {getMemberName(expense.paidBy)} paid ${expense.amount.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600">${expense.amount.toFixed(2)}</p>
                      <Badge variant="outline" className="mt-1">{expense.category}</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <p className="text-gray-500">
                        Split between {expense.sharedBy.length} {expense.sharedBy.length === 1 ? 'person' : 'people'}
                        {' • '}
                        ${(expense.amount / expense.sharedBy.length).toFixed(2)} each
                      </p>
                      <p className="text-gray-400 text-xs mt-1">{formatDate(expense.date)}</p>
                    </div>
                    {!expense.settled && expense.paidBy === currentUser.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkSettled(expense.id)}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Mark Settled
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
