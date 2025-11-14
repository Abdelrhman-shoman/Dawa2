 'use client';
import { useEffect, useState } from 'react';
import { getMockRequests } from '@/lib/mock';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { fetchRequests } from '@/lib/api';

export default function RecipientPage() {
	const { token } = useAuth();
	const [items, setItems] = useState<any[]>([]);
	useEffect(() => {
		let cancelled = false;
		async function load() {
			try {
				if (token) {
					const data = await fetchRequests(token);
					if (!cancelled) setItems(data);
					return;
				}
			} catch {}
			const fallback = await getMockRequests();
			if (!cancelled) setItems(fallback);
		}
		load();
		return () => { cancelled = true; };
	}, [token]);
	return (
		<RequireAuth>
			<section>
				<h2>Recipient Dashboard</h2>
				<p>Upload prescription and track matches.</p>
				<div style={{ display: 'flex', gap: 12 }}>
					<a href="/recipient/new">New Request</a>
					<a href="/recipient/upload">Upload Prescription</a>
				</div>
				<ul>
					{items.map(r => (
						<li key={r.id}>
							<strong>{r.status}</strong> — {new Date(r.createdAt).toLocaleString()}
						</li>
					))}
				</ul>
			</section>
		</RequireAuth>
	);
}

