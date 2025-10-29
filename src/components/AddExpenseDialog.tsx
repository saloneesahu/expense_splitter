import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { User, Expense } from '../App';
import { Checkbox } from './ui/checkbox';

interface AddExpenseDialogProps {
  groupId: string;
  members: User[];
  currentUser: User;
  onClose: () => void;
  onAddExpense: (expense: Expense) => void;
}

const expenseCategories = [
  'Food & Dining',
  'Transportation',
  'Accommodation',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Groceries',
  'Other'
];

export function AddExpenseDialog({ groupId, members, currentUser, onClose, onAddExpense }: AddExpenseDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(currentUser.id);
  const [category, setCategory] = useState('Food & Dining');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sharedBy, setSharedBy] = useState<string[]>(members.map(m => m.id));

  const handleToggleMember = (memberId: string) => {
    if (sharedBy.includes(memberId)) {
      setSharedBy(sharedBy.filter(id => id !== memberId));
    } else {
      setSharedBy([...sharedBy, memberId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (sharedBy.length === 0) {
      alert('Please select at least one person to share the expense');
      return;
    }
    
    const newExpense: Expense = {
      id: Date.now().toString(),
      groupId,
      description,
      amount: parseFloat(amount),
      paidBy,
      sharedBy,
      category,
      date,
      settled: false
    };
    
    onAddExpense(newExpense);
  };

  const getShareAmount = () => {
    if (sharedBy.length === 0) return 0;
    return (parseFloat(amount) || 0) / sharedBy.length;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>
            Record a new expense for this group
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g., Dinner at restaurant"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paid-by">Paid By</Label>
            <Select value={paidBy} onValueChange={setPaidBy}>
              <SelectTrigger id="paid-by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {members.map(member => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {expenseCategories.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Split Between</Label>
            <div className="border rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto">
              {members.map(member => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`member-${member.id}`}
                      checked={sharedBy.includes(member.id)}
                      onCheckedChange={() => handleToggleMember(member.id)}
                    />
                    <Label htmlFor={`member-${member.id}`} className="cursor-pointer">
                      {member.name}
                    </Label>
                  </div>
                  {sharedBy.includes(member.id) && (
                    <span className="text-sm text-gray-500">
                      ${getShareAmount().toFixed(2)}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              Each person pays ${getShareAmount().toFixed(2)}
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
