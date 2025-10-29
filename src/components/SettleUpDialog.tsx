import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { User, Settlement } from '../App';
import { Check } from 'lucide-react';

interface SettleUpDialogProps {
  groupId: string;
  currentUser: User;
  to: User;
  amount: number;
  onClose: () => void;
  onConfirm: (settlement: Settlement) => void;
}

export function SettleUpDialog({ groupId, currentUser, to, amount, onClose, onConfirm }: SettleUpDialogProps) {
  const [settleAmount, setSettleAmount] = useState(amount.toFixed(2));
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const settlement: Settlement = {
      id: Date.now().toString(),
      groupId,
      from: currentUser.id,
      to: to.id,
      amount: parseFloat(settleAmount),
      date
    };
    
    onConfirm(settlement);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settle Up</DialogTitle>
          <DialogDescription>
            Record a payment to settle your balance
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-green-600" />
              <p className="text-green-900">Payment Details</p>
            </div>
            <p className="text-sm text-green-800">
              You're settling up with <span>{to.name}</span>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              max={amount}
              value={settleAmount}
              onChange={(e) => setSettleAmount(e.target.value)}
              required
            />
            <p className="text-sm text-gray-500">
              Maximum: ${amount.toFixed(2)}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Payment Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              <Check className="w-4 h-4 mr-2" />
              Confirm Payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
