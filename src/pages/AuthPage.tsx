import React, { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { LoginForm } from '../components/auth/LoginForm';
import { SignUpForm } from '../components/auth/SignUpForm';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className={`relative min-h-screen flex items-center justify-center p-4 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      {/* Theme Toggle Button */}
      <button
        onClick={toggleDarkMode}
        className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/50 dark:hover:bg-gray-700/50 transition-colors"
        title={darkMode ? 'Modo claro' : 'Modo escuro'}
      >
        {darkMode ? (
          <Sun className="w-5 h-5 text-[#FACC15]" />
        ) : (
          <Moon className="w-5 h-5 text-[#FACC15]" />
        )}
      </button>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-600 to-pink-600 rounded-2xl mb-4">
            <span className="text-4xl">🎭</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent mb-2">
            MemeVibe
          </h1>
          <p className="text-[#020617] dark:text-gray-400">
            A rede social mais divertida da internet
          </p>
        </div>

        {/* Auth Card */}
        <Card className="bg-[#020617] text-white">
          <div className="p-6">
            {mode === 'login' ? (
              <LoginForm onToggleMode={() => setMode('signup')} />
            ) : (
              <SignUpForm onToggleMode={() => setMode('login')} />
            )}
          </div>
        </Card>

      </div>
    </div>
  );
};
