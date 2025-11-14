 'use client';
import { useEffect, useState } from 'react';
import { getMockJobs } from '@/lib/mock';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { fetchJobs } from '@/lib/api';

export default function VolunteerPage() {
	const { token } = useAuth();
	const [items, setItems] = useState<any[]>([]);
	useEffect(() => {
		let cancelled = false;
		async function load() {
			try {
				if (token) {
					const data = await fetchJobs(token);
					if (!cancelled) setItems(data);
					return;
				}
			} catch {}
			const fallback = await getMockJobs();
			if (!cancelled) setItems(fallback);
		}
		load();
		return () => { cancelled = true; };
	}, [token]);
	return (
		<RequireAuth>
			<section>
				<h2>Volunteer Dashboard</h2>
				<p>Assigned pickups and deliveries.</p>
				<ul>
					{items.map(j => (
						<li key={j.id}>
							<strong>{j.job}</strong> — {j.status} — {j.address}
						</li>
					))}
				</ul>
			</section>
		</RequireAuth>
	);
}

