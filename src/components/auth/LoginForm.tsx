import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface LoginFormProps {
  onToggleMode: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onToggleMode }) => {
  const { signIn, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setEmail('');
      setPassword('');
    }, 50);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (err) {
      setError('Email ou senha inválidos');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await resetPassword(email);
      setSuccess('Verifique seu e-mail para redefinir sua senha.');
    } catch (err) {
      setError('Erro ao enviar o link de redefinição. Verifique seu email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={forgotMode ? handleForgotPassword : handleSubmit} autoComplete="off" className="space-y-4 text-[#020617] dark:text-white">
      <input type="text" name="prevent-autofill-username" autoComplete="off" className="hidden" />
      <input type="password" name="prevent-autofill-password" autoComplete="off" className="hidden" />
      <div>
        <h2 className="text-2xl font-bold text-[#020617] dark:text-white mb-2">
          Bem-vindo de volta!
        </h2>
        <p className="text-[#020617] dark:text-gray-400">
          Entre para compartilhar seus memes favoritos
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300 text-sm">
          {success}
        </div>
      )}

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

      {!forgotMode && (
        <>
          <Input
            type="password"
            name="password"
            autoComplete="new-password"
            label="Senha"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setForgotMode(true);
                setError('');
                setSuccess('');
              }}
              className="text-sm text-violet-600 hover:text-violet-700 font-medium"
            >
              Esqueceu sua senha?
            </button>
          </div>
        </>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (forgotMode ? 'Enviando...' : 'Entrando...') : forgotMode ? 'Enviar link' : 'Entrar'}
      </Button>

      <p className="text-center text-sm text-[#020617] dark:text-gray-400">
        {forgotMode ? (
          <button
            type="button"
            onClick={() => {
              setForgotMode(false);
              setError('');
              setSuccess('');
            }}
            className="text-violet-600 hover:text-violet-700 font-medium"
          >
            Voltar ao login
          </button>
        ) : (
          <>
            Não tem uma conta?{' '}
            <button
              type="button"
              onClick={onToggleMode}
              className="text-violet-600 hover:text-violet-700 font-medium"
            >
              Cadastre-se
            </button>
          </>
        )}
      </p>
    </form>
  );
};
