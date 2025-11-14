type Donation = { id: string; pickup: 'MINOR' | 'MAJOR' | 'HOME'; status: string; createdAt: string };
type Request = { id: string; status: string; createdAt: string };
type Job = { id: string; job: 'PICKUP' | 'DELIVERY'; status: string; address: string };

export async function getMockDonations(): Promise<Donation[]> {
	return [
		{ id: 'd1', pickup: 'MINOR', status: 'SCHEDULED', createdAt: new Date().toISOString() },
		{ id: 'd2', pickup: 'HOME', status: 'VERIFIED', createdAt: new Date().toISOString() }
	];
}

export async function getMockRequests(): Promise<Request[]> {
	return [
		{ id: 'r1', status: 'MATCHED', createdAt: new Date().toISOString() },
		{ id: 'r2', status: 'PENDING', createdAt: new Date().toISOString() }
	];
}

export async function getMockJobs(): Promise<Job[]> {
	return [
		{ id: 'j1', job: 'PICKUP', status: 'IN_PROGRESS', address: '123 Main St' },
		{ id: 'j2', job: 'DELIVERY', status: 'PENDING', address: '45 Nile Rd' }
	];
}

export async function getMockStats(): Promise<{ totalDonations: number; totalRequests: number; fulfillmentRate: number }> {
	return { totalDonations: 128, totalRequests: 94, fulfillmentRate: 73 };
}

