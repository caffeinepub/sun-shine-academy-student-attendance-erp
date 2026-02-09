import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSaveCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import { UserType } from '../../backend';
import { useI18n } from '../../hooks/useI18n';
import { Loader2 } from 'lucide-react';

export default function ProfileSetupDialog() {
  const [displayName, setDisplayName] = useState('');
  const [userType, setUserType] = useState<UserType>(UserType.teacher);
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();
  const { t } = useI18n();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    saveProfile({
      displayName: displayName.trim(),
      userType,
    });
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl">{t('setupProfile')}</DialogTitle>
          <DialogDescription>
            Please provide your details to continue
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="displayName">{t('displayName')}</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              required
              className="h-12 text-base"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="userType">{t('userType')}</Label>
            <Select
              value={userType}
              onValueChange={(value) => setUserType(value as UserType)}
            >
              <SelectTrigger id="userType" className="h-12 text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={UserType.admin}>{t('admin')}</SelectItem>
                <SelectItem value={UserType.teacher}>{t('teacher')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={isPending || !displayName.trim()} className="w-full h-12 text-base">
            {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
            {t('save')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
