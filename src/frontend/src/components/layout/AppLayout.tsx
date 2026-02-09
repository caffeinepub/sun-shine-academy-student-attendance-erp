import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useI18n } from '../../hooks/useI18n';
import { useGetCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import LoginButton from '../auth/LoginButton';
import { Home, Users, ClipboardList, BarChart3, BookOpen, Languages, Heart } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useI18n();
  const { data: userProfile } = useGetCallerUserProfile();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [sheetOpen, setSheetOpen] = useState(false);

  const navItems = [
    { path: '/', label: t('dashboard'), icon: Home },
    { path: '/classes', label: t('classes'), icon: BookOpen },
    { path: '/students', label: t('students'), icon: Users },
    { path: '/attendance', label: t('attendance'), icon: ClipboardList },
    { path: '/reports', label: t('reports'), icon: BarChart3 },
  ];

  const handleNavigation = (path: string) => {
    navigate({ to: path });
    setSheetOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-amber-200 bg-white/80 backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64">
                <div className="flex flex-col gap-4 pt-8">
                  <div className="flex items-center gap-3 px-2">
                    <img 
                      src="/assets/generated/sun-shine-academy-logo.dim_512x512.png" 
                      alt="Sun Shine Academy" 
                      className="h-10 w-10 rounded-lg"
                    />
                    <div>
                      <h2 className="font-bold text-gray-900 dark:text-white">Sun Shine Academy</h2>
                      {userProfile && (
                        <p className="text-xs text-muted-foreground">{userProfile.displayName}</p>
                      )}
                    </div>
                  </div>
                  <nav className="flex flex-col gap-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPath === item.path;
                      return (
                        <Button
                          key={item.path}
                          variant={isActive ? 'secondary' : 'ghost'}
                          className="justify-start h-12"
                          onClick={() => handleNavigation(item.path)}
                        >
                          <Icon className="mr-3 h-5 w-5" />
                          {item.label}
                        </Button>
                      );
                    })}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
            <img 
              src="/assets/generated/sun-shine-academy-logo.dim_512x512.png" 
              alt="Sun Shine Academy" 
              className="h-10 w-10 rounded-lg"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Sun Shine Academy</h1>
              {userProfile && (
                <p className="text-xs text-muted-foreground">{userProfile.displayName}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              title="Toggle Language"
            >
              <Languages className="h-5 w-5" />
            </Button>
            <div className="hidden sm:block">
              <LoginButton />
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Navigation */}
      <nav className="hidden border-b border-amber-200 bg-white dark:border-gray-700 dark:bg-gray-900 md:block">
        <div className="container mx-auto flex gap-1 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <Button
                key={item.path}
                variant={isActive ? 'secondary' : 'ghost'}
                className="rounded-none border-b-2 border-transparent data-[active=true]:border-primary"
                data-active={isActive}
                onClick={() => handleNavigation(item.path)}
              >
                <Icon className="mr-2 h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto flex-1 px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-amber-200 bg-white/50 py-4 dark:border-gray-700 dark:bg-gray-900/50">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2026. {t('builtWith')} <Heart className="inline h-4 w-4 text-red-500" fill="currentColor" /> {t('using')}{' '}
          <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
            caffeine.ai
          </a>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-amber-200 bg-white dark:border-gray-700 dark:bg-gray-900 md:hidden">
        <div className="flex justify-around">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <Button
                key={item.path}
                variant="ghost"
                className="flex-1 flex-col gap-1 rounded-none h-16"
                onClick={() => handleNavigation(item.path)}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className={`text-xs ${isActive ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                  {item.label}
                </span>
              </Button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
