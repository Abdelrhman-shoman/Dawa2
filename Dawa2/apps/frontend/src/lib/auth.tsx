'use client';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { LoginResponse } from './api';
import { apiLogin } from './api';

type AuthState = {
	user: LoginResponse['user'] | null;
	token: string | null;
	login: (email: string, password: string) => Promise<void>;
	logout: () => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<LoginResponse['user'] | null>(null);
	const [token, setToken] = useState<string | null>(null);

	useEffect(() => {
		const stored = typeof window !== 'undefined' ? window.localStorage.getItem('dims_auth') : null;
		if (stored) {
			try {
				const parsed = JSON.parse(stored) as { user: LoginResponse['user']; token: string };
				setUser(parsed.user);
				setToken(parsed.token);
			} catch {}
		}
	}, []);

	function persist(nextUser: LoginResponse['user'], nextToken: string) {
		setUser(nextUser);
		setToken(nextToken);
		if (typeof window !== 'undefined') {
			window.localStorage.setItem('dims_auth', JSON.stringify({ user: nextUser, token: nextToken }));
		}
	}

	async function login(email: string, password: string) {
		try {
			const resp = await apiLogin(email, password);
			persist(resp.user, resp.accessToken);
		} catch (e) {
			// Allow a fallback mock for quick demo if backend is not running
			if (process.env.NEXT_PUBLIC_ALLOW_AUTH_FALLBACK === '1') {
				const mockUser = { id: 'u1', email, roles: ['donor'], firstName: 'Demo', lastName: 'User' };
				persist(mockUser as any, 'mock-token');
				return;
			}
			throw e;
		}
	}

	function logout() {
		setUser(null);
		setToken(null);
		if (typeof window !== 'undefined') {
			window.localStorage.removeItem('dims_auth');
		}
	}

	const value = useMemo(() => ({ user, token, login, logout }), [user, token]);
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within AuthProvider');
	return ctx;
}

