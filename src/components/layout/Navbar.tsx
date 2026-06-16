import React from 'react';
import { Home, PlusSquare, MessageCircle, User, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  darkMode,
  onToggleDarkMode,
}) => {
  const { profile, signOut } = useAuth();

  const navItems = [
    { id: 'feed', icon: Home, label: 'Feed' },
    { id: 'create', icon: PlusSquare, label: 'Criar' },
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'profile', icon: User, label: 'Perfil' },
  ];

  return (
    <nav className="bg-white dark:bg-[#020617] border-b border-[#7C3AED] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full ring-2 ring-[#7C3AED] flex items-center justify-center bg-[#7C3AED]">
              <span className="text-white dark:text-white font-bold text-xl">🎭</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#EC4899]">
                MemeVibe
              </h1>
              <p className="text-xs text-[#FACC15]">
                Rede de Humor
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              const lightActive = 'bg-[#EC4899] text-white';
              const lightInactive = 'bg-[#FACC15] text-[#020617] hover:bg-[#FACC15]/90';
              const darkActive = 'bg-violet-100 dark:bg-violet-900/30 text-[#EC4899]';
              const darkInactive = 'text-[#FACC15] hover:bg-gray-100 dark:hover:bg-gray-700';

              const stateClass = isActive
                ? (darkMode ? darkActive : lightActive)
                : (darkMode ? darkInactive : lightInactive);

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${stateClass}`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title={darkMode ? 'Modo claro' : 'Modo escuro'}
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-[#FACC15]" />
              ) : (
                <Moon className="w-5 h-5 text-[#FACC15]" />
              )}
            </button>

            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => onNavigate('profile')}
                className="w-8 h-8 rounded-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                title="Meu perfil"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white text-sm font-bold">
                    {profile?.display_name?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </button>
              <button
                onClick={signOut}
                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title="Sair"
              >
                <LogOut className="w-5 h-5 text-[#EC4899]" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#020617] border-t border-gray-700 z-50">
          <div className="grid grid-cols-4 gap-1 p-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              const lightActive = 'bg-[#EC4899] text-white';
              const lightInactive = 'bg-[#FACC15] text-[#020617]';
              const darkActive = 'text-[#EC4899]';
              const darkInactive = 'text-[#FACC15]';

              const stateClass = isActive
                ? (darkMode ? darkActive : lightActive)
                : (darkMode ? darkInactive : lightInactive);

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${stateClass}`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
