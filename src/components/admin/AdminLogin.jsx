import { useState } from 'react';
import { Lock, LogIn } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) setError(authError.message);
    } catch (authError) {
      setError(authError.message || 'Unable to sign in. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login-wrap">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--primary-soft)',
            color: 'var(--primary)',
            display: 'grid',
            placeItems: 'center',
            marginBottom: 14,
          }}
        >
          <Lock size={22} />
        </div>
        <h1 style={{ margin: '0 0 6px', fontSize: '1.45rem' }}>Admin Sign In</h1>
        <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Protected portal for Namma Davangere organizers. Sign in with your Supabase admin
          account.
        </p>

        {error && <div className="alert-banner error">{error}</div>}

        <div className="form-group" style={{ marginBottom: 14 }}>
          <label className="form-label" htmlFor="admin-email">
            Admin Email
          </label>
          <input
            id="admin-email"
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="admin-password">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={submitting}
          style={{ width: '100%', padding: '12px 16px' }}
        >
          <LogIn size={17} />
          <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
        </button>
      </form>
    </main>
  );
}
