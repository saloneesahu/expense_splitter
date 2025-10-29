import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Expense, Settlement } from '../App';
import { Button } from './ui/button';
import { ArrowRight, Check } from 'lucide-react';
import { SettleUpDialog } from './SettleUpDialog';

interface BalanceViewProps {
  groupId: string;
  members: User[];
  currentUser: User;
}

interface Balance {
  from: User;
  to: User;
  amount: number;
}

export function BalanceView({ groupId, members, currentUser }: BalanceViewProps) {
  const [balances, setBalances] = useState<Balance[]>([]);
  const [showSettleUp, setShowSettleUp] = useState(false);
  const [settleUpData, setSettleUpData] = useState<{ to: User; amount: number } | null>(null);

  useEffect(() => {
    calculateBalances();
  }, [groupId]);

  const calculateBalances = () => {
    const expensesData = localStorage.getItem('expenses');
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : [];
    const groupExpenses = allExpenses.filter(e => e.groupId === groupId && !e.settled);

    const settlementsData = localStorage.getItem('settlements');
    const allSettlements: Settlement[] = settlementsData ? JSON.parse(settlementsData) : [];
    const groupSettlements = allSettlements.filter(s => s.groupId === groupId);

    // Create a balance map for each person
    const balanceMap = new Map<string, number>();
    members.forEach(member => balanceMap.set(member.id, 0));

    // Calculate from expenses
    groupExpenses.forEach(expense => {
      const shareAmount = expense.amount / expense.sharedBy.length;
      
      // Person who paid gets credit
      const currentBalance = balanceMap.get(expense.paidBy) || 0;
      balanceMap.set(expense.paidBy, currentBalance + expense.amount);

      // People sharing the expense get debited
      expense.sharedBy.forEach(userId => {
        const current = balanceMap.get(userId) || 0;
        balanceMap.set(userId, current - shareAmount);
      });
    });

    // Subtract settlements
    groupSettlements.forEach(settlement => {
      const fromBalance = balanceMap.get(settlement.from) || 0;
      balanceMap.set(settlement.from, fromBalance - settlement.amount);
      
      const toBalance = balanceMap.get(settlement.to) || 0;
      balanceMap.set(settlement.to, toBalance + settlement.amount);
    });

    // Simplify debts using greedy algorithm
    const simplified = simplifyDebts(balanceMap);
    setBalances(simplified);
  };

  const simplifyDebts = (balanceMap: Map<string, number>): Balance[] => {
    // Separate creditors and debtors
    const creditors: { userId: string; amount: number }[] = [];
    const debtors: { userId: string; amount: number }[] = [];

    balanceMap.forEach((balance, userId) => {
      if (balance > 0.01) {
        creditors.push({ userId, amount: balance });
      } else if (balance < -0.01) {
        debtors.push({ userId, amount: Math.abs(balance) });
      }
    });

    const result: Balance[] = [];

    // Greedy matching
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];
      
      const amount = Math.min(debtor.amount, creditor.amount);
      
      const fromUser = members.find(m => m.id === debtor.userId)!;
      const toUser = members.find(m => m.id === creditor.userId)!;
      
      result.push({
        from: fromUser,
        to: toUser,
        amount
      });

      debtor.amount -= amount;
      creditor.amount -= amount;

      if (debtor.amount < 0.01) i++;
      if (creditor.amount < 0.01) j++;
    }

    return result;
  };

  const handleSettleUp = (to: User, amount: number) => {
    setSettleUpData({ to, amount });
    setShowSettleUp(true);
  };

  const handleConfirmSettlement = (settlement: Settlement) => {
    const settlementsData = localStorage.getItem('settlements');
    const settlements = settlementsData ? JSON.parse(settlementsData) : [];
    settlements.push(settlement);
    localStorage.setItem('settlements', JSON.stringify(settlements));
    
    setShowSettleUp(false);
    setSettleUpData(null);
    calculateBalances();
  };

  const getCurrentUserBalances = () => {
    return balances.filter(b => b.from.id === currentUser.id || b.to.id === currentUser.id);
  };

  const getOtherBalances = () => {
    return balances.filter(b => b.from.id !== currentUser.id && b.to.id !== currentUser.id);
  };

  const getTotalOwed = () => {
    return balances
      .filter(b => b.from.id === currentUser.id)
      .reduce((sum, b) => sum + b.amount, 0);
  };

  const getTotalToReceive = () => {
    return balances
      .filter(b => b.to.id === currentUser.id)
      .reduce((sum, b) => sum + b.amount, 0);
  };

  const currentUserBalances = getCurrentUserBalances();
  const otherBalances = getOtherBalances();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>You Owe</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">${getTotalOwed().toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>You're Owed</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-green-600">${getTotalToReceive().toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {currentUserBalances.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Balances</CardTitle>
            <CardDescription>Payments involving you</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentUserBalances.map((balance, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                      {balance.from.name.charAt(0).toUpperCase()}
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center">
                      {balance.to.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p>
                        <span>{balance.from.name}</span>
                        {' '}pays{' '}
                        <span>{balance.to.name}</span>
                      </p>
                      <p className="text-green-600">${balance.amount.toFixed(2)}</p>
                    </div>
                  </div>
                  {balance.from.id === currentUser.id && (
                    <Button
                      size="sm"
                      onClick={() => handleSettleUp(balance.to, balance.amount)}
                    >
                      Settle Up
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {otherBalances.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Other Balances</CardTitle>
            <CardDescription>Payments between other members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {otherBalances.map((balance, index) => (
                <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-gray-400 text-white flex items-center justify-center">
                    {balance.from.name.charAt(0).toUpperCase()}
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <div className="w-10 h-10 rounded-full bg-gray-400 text-white flex items-center justify-center">
                    {balance.to.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-gray-600">
                      <span>{balance.from.name}</span>
                      {' '}pays{' '}
                      <span>{balance.to.name}</span>
                    </p>
                    <p className="text-gray-500">${balance.amount.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {balances.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <p className="text-gray-500">All settled up! No outstanding balances.</p>
          </CardContent>
        </Card>
      )}

      {showSettleUp && settleUpData && (
        <SettleUpDialog
          groupId={groupId}
          currentUser={currentUser}
          to={settleUpData.to}
          amount={settleUpData.amount}
          onClose={() => {
            setShowSettleUp(false);
            setSettleUpData(null);
          }}
          onConfirm={handleConfirmSettlement}
        />
      )}
    </div>
  );
}
