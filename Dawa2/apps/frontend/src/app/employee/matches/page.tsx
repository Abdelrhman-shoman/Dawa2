'use client';
import { useEffect, useState } from 'react';
import { RequireRoles } from '@/components/RequireRoles';
import { useAuth } from '@/lib/auth';
import { suggestMatches, verifyMatch } from '@/lib/api';

export default function MatchesReviewPage() {
	const { token } = useAuth();
	const [requestId, setRequestId] = useState('');
	const [candidates, setCandidates] = useState<any[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	async function onSuggest(e: React.FormEvent) {
		e.preventDefault();
		if (!token || !requestId) return;
		setLoading(true);
		setError(null);
		try {
			const list = await suggestMatches(token, { requestId });
			setCandidates(list);
		} catch (err: any) {
			setError(err?.message || 'Failed to get suggestions');
		} finally {
			setLoading(false);
		}
	}

	async function onVerify(id: string, approve: boolean) {
		if (!token) return;
		setLoading(true);
		setError(null);
		try {
			const updated = await verifyMatch(token, id, approve);
			setCandidates(prev => prev.map(c => (c.id === updated.id ? updated : c)));
		} catch (err: any) {
			setError(err?.message || 'Failed to verify');
		} finally {
			setLoading(false);
		}
	}

	return (
		<RequireRoles roles={['inventory_employee', 'pharmacist', 'admin']}>
			<section>
				<h2>Matches Review</h2>
				<form onSubmit={onSuggest} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
					<input value={requestId} onChange={e => setRequestId(e.target.value)} placeholder="Request ID (e.g., r1)" />
					<button type="submit" disabled={loading || !requestId}>{loading ? 'Fetching…' : 'Suggest'}</button>
				</form>
				{error && <p style={{ color: 'crimson' }}>{error}</p>}
				<ul style={{ marginTop: 12 }}>
					{candidates.map(c => (
						<li key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
							#{c.id} • conf {c.matchConfidence}% • qty {c.matchedQuantity} • status {c.status}
							<button disabled={loading || c.status !== 'PENDING'} onClick={() => onVerify(c.id, true)}>Approve</button>
							<button disabled={loading || c.status !== 'PENDING'} onClick={() => onVerify(c.id, false)}>Reject</button>
						</li>
					))}
				</ul>
			</section>
		</RequireRoles>
	);
}

