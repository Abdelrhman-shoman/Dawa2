'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { createDonation } from '@/lib/api';

export default function DonorNewPage() {
	const { token } = useAuth();
	const router = useRouter();
	const [pickup, setPickup] = useState<'MINOR' | 'MAJOR' | 'HOME'>('MINOR');
	const [items, setItems] = useState([{ medicineName: '', dosage: '', quantity: 1, expiryDate: '' }]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function updateItem(idx: number, key: string, value: any) {
		setItems(prev => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
	}

	function addItem() {
		setItems(prev => [...prev, { medicineName: '', dosage: '', quantity: 1, expiryDate: '' }]);
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!token) return;
		setLoading(true);
		setError(null);
		try {
			await createDonation(token, {
				pickup,
				items: items.map(i => ({
					medicineName: i.medicineName,
					dosage: i.dosage || undefined,
					quantity: Number(i.quantity),
					expiryDate: i.expiryDate || undefined
				}))
			});
			router.replace('/donor');
		} catch (err: any) {
			setError(err?.message || 'Failed to create donation');
		} finally {
			setLoading(false);
		}
	}

	return (
		<RequireAuth>
			<section>
				<h2>New Donation</h2>
				<form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
					<label>
						Pickup
						<select value={pickup} onChange={e => setPickup(e.target.value as any)}>
							<option value="MINOR">Minor</option>
							<option value="MAJOR">Major</option>
							<option value="HOME">Home</option>
						</select>
					</label>
					<div>
						<h3>Items</h3>
						{items.map((it, idx) => (
							<div key={idx} style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
								<input placeholder="Medicine name" value={it.medicineName} onChange={e => updateItem(idx, 'medicineName', e.target.value)} />
								<input placeholder="Dosage (e.g. 500mg)" value={it.dosage} onChange={e => updateItem(idx, 'dosage', e.target.value)} />
								<input type="number" min={1} placeholder="Quantity" value={it.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
								<input type="date" placeholder="Expiry" value={it.expiryDate} onChange={e => updateItem(idx, 'expiryDate', e.target.value)} />
							</div>
						))}
						<button type="button" onClick={addItem} style={{ marginTop: 8 }}>Add item</button>
					</div>
					<button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create Donation'}</button>
					{error && <p style={{ color: 'crimson' }}>{error}</p>}
				</form>
			</section>
		</RequireAuth>
	);
}

