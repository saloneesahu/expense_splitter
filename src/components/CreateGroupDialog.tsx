import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { User, Group } from '../App';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';

interface CreateGroupDialogProps {
  currentUser: User;
  onClose: () => void;
  onCreateGroup: (group: Group) => void;
}

export function CreateGroupDialog({ currentUser, onClose, onCreateGroup }: CreateGroupDialogProps) {
  const [groupName, setGroupName] = useState('');
  const [category, setCategory] = useState<'trip' | 'roommates' | 'family' | 'other'>('other');
  const [memberEmails, setMemberEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');

  const handleAddMember = () => {
    if (emailInput && !memberEmails.includes(emailInput)) {
      setMemberEmails([...memberEmails, emailInput]);
      setEmailInput('');
    }
  };

  const handleRemoveMember = (email: string) => {
    setMemberEmails(memberEmails.filter(e => e !== email));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get users from localStorage to find member IDs
    const usersData = localStorage.getItem('users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    
    const memberIds = [currentUser.id];
    
    // Add existing users
    memberEmails.forEach(email => {
      const user = users.find(u => u.email === email);
      if (user) {
        memberIds.push(user.id);
      } else {
        // Create a placeholder user for emails not registered
        const newUser: User = {
          id: `temp-${Date.now()}-${Math.random()}`,
          name: email.split('@')[0],
          email: email
        };
        users.push(newUser);
        memberIds.push(newUser.id);
      }
    });
    
    localStorage.setItem('users', JSON.stringify(users));
    
    const newGroup: Group = {
      id: Date.now().toString(),
      name: groupName,
      category,
      members: memberIds,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.id
    };
    
    onCreateGroup(newGroup);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Group</DialogTitle>
          <DialogDescription>
            Create a group to start tracking shared expenses
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">Group Name</Label>
            <Input
              id="group-name"
              placeholder="e.g., Summer Trip 2025"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(value: any) => setCategory(value)}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="trip">✈️ Trip</SelectItem>
                <SelectItem value="roommates">🏠 Roommates</SelectItem>
                <SelectItem value="family">👨‍👩‍👧‍👦 Family</SelectItem>
                <SelectItem value="other">📊 Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Add Members (Optional)</Label>
            <div className="flex gap-2">
              <Input
                placeholder="member@example.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMember();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={handleAddMember}>
                Add
              </Button>
            </div>
            
            {memberEmails.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {memberEmails.map(email => (
                  <Badge key={email} variant="secondary" className="pl-3 pr-1">
                    {email}
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(email)}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Create Group
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
