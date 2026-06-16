import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface SignUpFormProps {
  onToggleMode: () => void;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ onToggleMode }) => {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setUsername('');
    setDisplayName('');
    setEmail('');
    setPassword('');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signUp(email, password, username, displayName);
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
      <input type="text" name="prevent-autofill-username" autoComplete="off" className="hidden" />
      <input type="password" name="prevent-autofill-password" autoComplete="off" className="hidden" />
      <div>
        <h2 className="text-2xl font-bold text-[#020617] dark:text-white mb-2">
          Crie sua conta
        </h2>
        <p className="text-[#020617] dark:text-gray-400">
          Junte-se à comunidade mais divertida da internet
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <Input
        type="text"
        label="Nome de usuário"
        placeholder="@seuusername"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />

      <Input
        type="text"
        label="Nome de exibição"
        placeholder="Seu Nome"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
      />

      <Input
        type="email"
        name="email"
        autoComplete="off"
        label="Email"
        placeholder="seu@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        type="password"
        name="new-password"
        autoComplete="new-password"
        label="Senha"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={6}
      />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Criando conta...' : 'Criar conta'}
      </Button>

      <p className="text-center text-sm text-[#020617] dark:text-gray-400">
        Já tem uma conta?{' '}
        <button
          type="button"
          onClick={onToggleMode}
          className="text-violet-600 hover:text-violet-700 font-medium"
        >
          Entrar
        </button>
      </p>
    </form>
  );
};
