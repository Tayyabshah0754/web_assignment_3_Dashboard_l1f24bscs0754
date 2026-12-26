import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Store } from './store.js';

export default function Login() {
  const navigate = useNavigate();
  const [setup] = useState(() => !Store.hasAdmin()); // no admin yet: this page creates the first one
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (Store.currentUser()) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      if (setup) await Store.createFirstAdmin(values);
      else await Store.login(values.email, values.password);
      navigate('/dashboard');
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <div className="page-dashboard">
      <div className="login-page">
        <main className="login-box">
          <div className="brand">
            <span className="logo-mark">AI</span> UCP AI &amp; Code Society
          </div>
          <h1>{setup ? 'Create the admin account' : 'Log in'}</h1>
          <p className="muted">
            {setup
              ? 'This site has no admin yet. The account you create here will manage it.'
              : 'Use your society email and password.'}
          </p>

          <form onSubmit={handleSubmit}>
            {setup && (
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  minLength="3"
                  maxLength="40"
                  autoComplete="name"
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                required
                minLength="8"
                autoComplete={setup ? 'new-password' : 'current-password'}
              />
            </div>
            <p className="form-error" id="loginError" role="alert">
              {error}
            </p>
            <button type="submit" className="btn" disabled={busy}>
              {setup ? 'Create admin' : 'Log in'}
            </button>
          </form>
          {!setup && <p className="muted">No account? Ask an admin to add you.</p>}
        </main>
      </div>
    </div>
  );
}
