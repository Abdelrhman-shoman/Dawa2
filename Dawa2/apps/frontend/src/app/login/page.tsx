'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
	const { login } = useAuth();
	const router = useRouter();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError(null);
		try {
			await login(email, password);
			router.push('/');
		} catch (err: any) {
			setError(err?.message || 'Login failed');
		} finally {
			setLoading(false);
		}
	}

	return (
		<section>
			<h2>Login</h2>
			<form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
				<label>
					Email
					<input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%' }} />
				</label>
				<label>
					Password
					<input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%' }} />
				</label>
				<button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
				{error && <p style={{ color: 'crimson' }}>{error}</p>}
			</form>
			<p style={{ marginTop: 12, color: '#6b7280' }}>
				Tip: Set NEXT_PUBLIC_ALLOW_AUTH_FALLBACK=1 to simulate login without backend.
			</p>
		</section>
	);
}

