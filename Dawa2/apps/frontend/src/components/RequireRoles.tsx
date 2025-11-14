'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export function RequireRoles({ roles, children }: { roles: string[]; children: React.ReactNode }) {
	const { user } = useAuth();
	const router = useRouter();
	useEffect(() => {
		if (!user) {
			router.replace('/login');
			return;
		}
		const ok = user.roles?.some(r => roles.includes(r));
		if (!ok) router.replace('/');
	}, [user, roles, router]);
	if (!user) return null;
	const ok = user.roles?.some(r => roles.includes(r));
	if (!ok) return null;
	return <>{children}</>;
}

