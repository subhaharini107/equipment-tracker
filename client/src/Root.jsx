import { useState } from 'react';
import App from './App.jsx';

export default function Root() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isSignup, setIsSignup] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const res = await fetch(isSignup ? '/api/signup' : '/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error);
    if (isSignup) {
      form.reset();
      setIsSignup(false);
      return setMessage('Account created. Now log in.');
    }
    localStorage.setItem('token', data.token);
    localStorage.setItem('name', data.name);
    setMessage('');
    setToken(data.token);
  }

  function logout() {
    localStorage.clear();
    setToken(null);
  }

  if (token) return <App onLogout={logout} />;

  return (
    <div className="auth">
      <h1>Equipment Tracker</h1>
      <h2>{isSignup ? 'Create account' : 'Welcome back'}</h2>
      <form onSubmit={submit}>
        {isSignup && <input name="name" placeholder="Your name" />}
        <input name="username" placeholder="Username" />
        <input name="password" type="password" placeholder="Password" />
        <button>{isSignup ? 'Sign up' : 'Login'}</button>
      </form>
      {message && <p>{message}</p>}
      <button type="button" className="link"
        onClick={() => { setIsSignup(!isSignup); setMessage(''); }}>
        {isSignup ? 'Have an account? Login' : 'New user? Sign up'}
      </button>
    </div>
  );
}