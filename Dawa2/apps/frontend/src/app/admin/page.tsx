 'use client';
import { useEffect, useState } from 'react';
import { getMockStats } from '@/lib/mock';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { fetchAdminStats } from '@/lib/api';

export default function AdminPage() {
	const { token } = useAuth();
	const [stats, setStats] = useState<{ totalDonations: number; totalRequests: number; fulfillmentRate: number } | null>(null);
	useEffect(() => {
		let cancelled = false;
		async function load() {
			try {
				if (token) {
					const data = await fetchAdminStats(token);
					if (!cancelled) setStats(data);
					return;
				}
			} catch {}
			const fallback = await getMockStats();
			if (!cancelled) setStats(fallback);
		}
		load();
		return () => { cancelled = true; };
	}, [token]);
	return (
		<RequireAuth>
			<section>
				<h2>Admin Dashboard</h2>
				{stats && (
					<ul>
						<li>Total donations: {stats.totalDonations}</li>
						<li>Total requests: {stats.totalRequests}</li>
						<li>Fulfillment rate: {stats.fulfillmentRate}%</li>
					</ul>
				)}
			</section>
		</RequireAuth>
	);
}

