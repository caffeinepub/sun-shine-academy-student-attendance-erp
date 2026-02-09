import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '../hooks/useI18n';
import { ClipboardList, Users, BarChart3, BookOpen } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const quickActions = [
    {
      title: t('takeAttendance'),
      description: 'Mark student attendance for today',
      icon: ClipboardList,
      path: '/attendance',
      color: 'bg-gradient-to-br from-amber-500 to-orange-500',
    },
    {
      title: t('manageStudents'),
      description: 'Add or edit student information',
      icon: Users,
      path: '/students',
      color: 'bg-gradient-to-br from-orange-500 to-red-500',
    },
    {
      title: t('viewReports'),
      description: 'View attendance reports and analytics',
      icon: BarChart3,
      path: '/reports',
      color: 'bg-gradient-to-br from-yellow-500 to-amber-500',
    },
    {
      title: t('manageClasses'),
      description: 'Manage classes and sections',
      icon: BookOpen,
      path: '/classes',
      color: 'bg-gradient-to-br from-amber-600 to-orange-600',
    },
  ];

  return (
    <div className="space-y-8 pb-20 md:pb-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
          {t('welcomeTo')}
        </h1>
        <h2 className="text-3xl font-bold text-primary md:text-4xl">
          {t('sunShineAcademy')}
        </h2>
        <div className="mx-auto max-w-2xl pt-4">
          <img 
            src="/assets/generated/attendance-hero.dim_1200x600.png" 
            alt="Attendance Management" 
            className="w-full rounded-2xl shadow-lg"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">
          {t('quickActions')}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card
                key={action.path}
                className="group cursor-pointer transition-all hover:shadow-lg"
                onClick={() => navigate({ to: action.path })}
              >
                <CardHeader>
                  <div className={`mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl ${action.color} text-white shadow-lg`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-xl">{action.title}</CardTitle>
                  <CardDescription className="text-base">{action.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full group-hover:bg-secondary">
                    Get Started →
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
