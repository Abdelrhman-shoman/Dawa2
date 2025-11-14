const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080';

export type LoginResponse = {
	accessToken: string;
	user: {
		id: string;
		email: string;
		firstName?: string;
		lastName?: string;
		roles: string[];
	};
};

export async function apiLogin(email: string, password: string): Promise<LoginResponse> {
	const res = await fetch(`${API_BASE}/auth/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email, password })
	});
	if (!res.ok) {
		throw new Error('Invalid credentials');
	}
	return res.json();
}

export function authHeader(token?: string) {
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchDonations(token: string) {
	const res = await fetch(`${API_BASE}/donations`, { headers: { ...authHeader(token) } });
	if (!res.ok) throw new Error('Failed to fetch donations');
	return res.json();
}

export async function fetchRequests(token: string) {
	const res = await fetch(`${API_BASE}/requests`, { headers: { ...authHeader(token) } });
	if (!res.ok) throw new Error('Failed to fetch requests');
	return res.json();
}

export async function fetchJobs(token: string) {
	const res = await fetch(`${API_BASE}/logistics/jobs`, { headers: { ...authHeader(token) } });
	if (!res.ok) throw new Error('Failed to fetch jobs');
	return res.json();
}

export async function fetchAdminStats(token: string) {
	const res = await fetch(`${API_BASE}/admin/stats`, { headers: { ...authHeader(token) } });
	if (!res.ok) throw new Error('Failed to fetch stats');
	return res.json();
}

export async function createDonation(token: string, body: { pickup: 'MINOR' | 'MAJOR' | 'HOME'; items: Array<{ medicineName: string; dosage?: string; quantity: number; expiryDate?: string }> }) {
	const res = await fetch(`${API_BASE}/donations`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error('Failed to create donation');
	return res.json();
}

export async function createRequest(token: string, body: { prescriptionId?: string | null; items: Array<{ medicineName: string; dosage?: string; quantity: number }> }) {
	const res = await fetch(`${API_BASE}/requests`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error('Failed to create request');
	return res.json();
}

export async function uploadPrescriptionMock(token: string, filename: string) {
	const res = await fetch(`${API_BASE}/uploads`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify({ filename })
	});
	if (!res.ok) throw new Error('Failed to upload');
	return res.json() as Promise<{ fileUrl: string }>;
}

export async function createPrescription(token: string, body: { fileUrl: string; extractedData?: any }) {
	const res = await fetch(`${API_BASE}/prescriptions`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error('Failed to create prescription');
	return res.json();
}

export async function suggestMatches(token: string, body: { requestId: string }) {
	const res = await fetch(`${API_BASE}/matches/suggest`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error('Failed to suggest matches');
	return res.json();
}

export async function verifyMatch(token: string, matchId: string, approve: boolean) {
	const res = await fetch(`${API_BASE}/matches/${matchId}/verify`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...authHeader(token) },
		body: JSON.stringify({ approve })
	});
	if (!res.ok) throw new Error('Failed to verify match');
	return res.json();
}

