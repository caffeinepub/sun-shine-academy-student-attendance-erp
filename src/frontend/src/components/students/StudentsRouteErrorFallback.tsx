import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n';

export default function StudentsRouteErrorFallback() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleRetry = () => {
    window.location.reload();
  };

  const handleGoToDashboard = () => {
    navigate({ to: '/' });
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl">{t('studentsErrorTitle')}</CardTitle>
          <CardDescription className="text-base">
            {t('studentsErrorMessage')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button onClick={handleRetry} size="lg" className="w-full">
            {t('retry')}
          </Button>
          <Button onClick={handleGoToDashboard} variant="outline" size="lg" className="w-full">
            {t('goToDashboard')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
