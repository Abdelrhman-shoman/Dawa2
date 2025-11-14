import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const sample = Router();

// In-memory demo data
const donations = [
	{ id: 'd1', userId: 'u-demo', pickup: 'MINOR', status: 'SCHEDULED', createdAt: new Date().toISOString() },
	{ id: 'd2', userId: 'u-demo', pickup: 'HOME', status: 'VERIFIED', createdAt: new Date().toISOString() }
];

const requests = [
	{ id: 'r1', userId: 'u-demo', status: 'MATCHED', createdAt: new Date().toISOString() },
	{ id: 'r2', userId: 'u-demo', status: 'PENDING', createdAt: new Date().toISOString() }
];

const jobs = [
	{ id: 'j1', userId: 'u-demo', job: 'PICKUP', status: 'IN_PROGRESS', address: '123 Main St' },
	{ id: 'j2', userId: 'u-demo', job: 'DELIVERY', status: 'PENDING', address: '45 Nile Rd' }
];

const prescriptions: any[] = [];
const matches: any[] = [];

sample.get('/donations', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const list = donations.filter(d => d.userId === userId);
	res.json(list);
});

sample.post('/donations', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const { pickup = 'MINOR', items = [] } = req.body || {};
	const id = 'd' + (donations.length + 1);
	const created = { id, userId, pickup, status: 'PENDING', createdAt: new Date().toISOString(), items };
	donations.unshift(created as any);
	res.status(201).json(created);
});

sample.get('/requests', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const list = requests.filter(r => r.userId === userId);
	res.json(list);
});

sample.post('/requests', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const { items = [], prescriptionId = null } = req.body || {};
	const id = 'r' + (requests.length + 1);
	const created = { id, userId, status: 'PENDING', createdAt: new Date().toISOString(), items, prescriptionId };
	requests.unshift(created as any);
	res.status(201).json(created);
});

// Uploads & Prescriptions
sample.post('/uploads', requireAuth, async (req, res) => {
	const { filename = 'prescription.png', contentType = 'application/octet-stream' } = req.body || {};
	const useS3 = !!process.env.AWS_S3_BUCKET;
	if (!useS3) {
		// Fallback mock URL if S3 not configured
		const fileId = 'f' + (prescriptions.length + 1);
		const fileUrl = `/uploads/${fileId}/${filename}`;
		return res.status(201).json({ fileUrl });
	}
	try {
		const region = process.env.AWS_REGION || 'us-east-1';
		const bucket = process.env.AWS_S3_BUCKET as string;
		const client = new S3Client({ region });
		const key = `prescriptions/${Date.now()}-${filename}`;
		const command = new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType });
		const signedUrl = await getSignedUrl(client, command, { expiresIn: 60 });
		const fileUrl = `s3://${bucket}/${key}`;
		return res.status(201).json({ uploadUrl: signedUrl, fileUrl });
	} catch (e: any) {
		return res.status(500).json({ error: 'presign_failed', detail: e?.message });
	}
});

sample.post('/prescriptions', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const id = 'p' + (prescriptions.length + 1);
	const { fileUrl, extractedData = null } = req.body || {};
	if (!fileUrl) return res.status(400).json({ error: 'fileUrl required' });
	const created = { id, userId, fileUrl, extractedData, verified: false, autoFilled: !!extractedData, createdAt: new Date().toISOString() };
	prescriptions.unshift(created);
	res.status(201).json(created);
});

sample.get('/prescriptions', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	res.json(prescriptions.filter(p => p.userId === userId));
});

// Matches (mock suggest & verify)
sample.post('/matches/suggest', requireAuth, requireRole(['inventory_employee', 'pharmacist', 'admin']), (req, res) => {
	const { requestId } = req.body || {};
	if (!requestId) return res.status(400).json({ error: 'requestId required' });
	// Create a mock candidate match
	const id = 'm' + (matches.length + 1);
	const candidate = {
		id,
		requestId,
		inventoryItemId: 'inv1',
		matchedQuantity: 10,
		matchConfidence: 92.5,
		status: 'PENDING',
		createdAt: new Date().toISOString()
	};
	matches.push(candidate);
	res.json([candidate]);
});

sample.post('/matches/:matchId/verify', requireAuth, requireRole(['inventory_employee', 'pharmacist', 'admin']), (req, res) => {
	const { matchId } = req.params;
	const { approve = true } = req.body || {};
	const found = matches.find(m => m.id === matchId);
	if (!found) return res.status(404).json({ error: 'not found' });
	found.status = approve ? 'VERIFIED' : 'REJECTED';
	res.json(found);
});

sample.get('/logistics/jobs', requireAuth, (req, res) => {
	const userId = (req as any).auth?.sub as string;
	const list = jobs.filter(j => j.userId === userId);
	res.json(list);
});

sample.get('/admin/stats', requireAuth, requireRole(['admin']), (req, res) => {
	res.json({ totalDonations: 128, totalRequests: 94, fulfillmentRate: 73 });
});


