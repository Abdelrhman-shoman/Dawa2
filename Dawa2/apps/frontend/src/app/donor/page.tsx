 'use client';
import { useEffect, useState } from 'react';
import { getMockDonations } from '@/lib/mock';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { fetchDonations } from '@/lib/api';

export default function DonorPage() {
	const { token } = useAuth();
	const [items, setItems] = useState<any[]>([]);
	useEffect(() => {
		let cancelled = false;
		async function load() {
			try {
				if (token) {
					const data = await fetchDonations(token);
					if (!cancelled) setItems(data);
					return;
				}
			} catch {}
			const fallback = await getMockDonations();
			if (!cancelled) setItems(fallback);
		}
		load();
		return () => { cancelled = true; };
	}, [token]);
	return (
		<RequireAuth>
			<section>
				<h2>Donor Dashboard</h2>
				<p>Track your donations and pickup status.</p>
				<a href="/donor/new">Create Donation</a>
				<ul>
					{items.map(d => (
						<li key={d.id}>
							<strong>{d.pickup}</strong> — {d.status} — {new Date(d.createdAt).toLocaleString()}
						</li>
					))}
				</ul>
			</section>
		</RequireAuth>
	);
}

