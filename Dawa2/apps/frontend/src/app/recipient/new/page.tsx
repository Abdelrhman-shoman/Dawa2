'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { createRequest } from '@/lib/api';

export default function RecipientNewPage() {
	const { token } = useAuth();
	const router = useRouter();
	const [items, setItems] = useState([{ medicineName: '', dosage: '', quantity: 1 }]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function updateItem(idx: number, key: string, value: any) {
		setItems(prev => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
	}
	function addItem() {
		setItems(prev => [...prev, { medicineName: '', dosage: '', quantity: 1 }]);
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!token) return;
		setLoading(true);
		setError(null);
		try {
			await createRequest(token, {
				items: items.map(i => ({
					medicineName: i.medicineName,
					dosage: i.dosage || undefined,
					quantity: Number(i.quantity)
				}))
			});
			router.replace('/recipient');
		} catch (err: any) {
			setError(err?.message || 'Failed to create request');
		} finally {
			setLoading(false);
		}
	}

	return (
		<RequireAuth>
			<section>
				<h2>New Request</h2>
				<form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
					<div>
						<h3>Items</h3>
						{items.map((it, idx) => (
							<div key={idx} style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr 1fr' }}>
								<input placeholder="Medicine name" value={it.medicineName} onChange={e => updateItem(idx, 'medicineName', e.target.value)} />
								<input placeholder="Dosage (e.g. 500mg)" value={it.dosage} onChange={e => updateItem(idx, 'dosage', e.target.value)} />
								<input type="number" min={1} placeholder="Quantity" value={it.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
							</div>
						))}
						<button type="button" onClick={addItem} style={{ marginTop: 8 }}>Add item</button>
					</div>
					<button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create Request'}</button>
					{error && <p style={{ color: 'crimson' }}>{error}</p>}
				</form>
			</section>
		</RequireAuth>
	);
}

