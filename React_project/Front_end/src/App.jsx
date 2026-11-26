import { useState } from 'react';
import './App.css';
import PtmEntries from './components/PtmEntries.jsx';

function App() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loggedInUser, setLoggedInUser] = useState(null);

    const handleChange = (e) => {
        setForm((currentForm) => ({ ...currentForm, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsSubmitting(true);

        try {
            const response = await fetch('http://localhost:3000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: form.name, password: form.password }),
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to login.');
            }

            setLoggedInUser(result.data);
            setForm({ name: '', email: '', password: '' });
        } catch (error) {
            setMessage(error.message || 'Could not connect to the server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loggedInUser) {
        return (
            <div className="dashboard-container">
                <header className="dashboard-header">
                    <h1>PTM Entry Dashboard</h1>
                    <div className="dashboard-user">
                        <span>Welcome, {loggedInUser.name}</span>
                        <button
                            type="button"
                            className="signoff-button"
                            onClick={() => setLoggedInUser(null)}
                        >
                            Sign Off
                        </button>
                    </div>
                </header>
                <PtmEntries />
            </div>
        );
    }

    return (
    <div className="main-container">
        <form className="login-card" onSubmit={handleSubmit}>
            <h1 className="login-title">LOGIN</h1>
            <p className="login-subtitle">Enter your AS400 details to login</p>
            <div className="form-field">
                <label htmlFor="name">User Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Enter your name"
                    value={form.name}
                    maxLength={100}
                    required
                    onChange={handleChange}
                />
            </div>
            <div className="form-field">
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    minLength={8}
                    maxLength={128}
                    required
                    onChange={handleChange}
                />
            </div>

            <button type="submit" className="login-button" disabled={isSubmitting}>
                {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
            {message && (
                <p className="form-message" role="status" aria-live="polite">
                    {message}
                </p>
            )}
        </form>
    </div>
    );
}

export default App
