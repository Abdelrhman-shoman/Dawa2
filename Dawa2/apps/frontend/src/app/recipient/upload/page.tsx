'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/auth';
import { uploadPrescriptionMock, createPrescription } from '@/lib/api';

async function uploadViaPresigned(uploadUrl: string, file: File) {
	const res = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
	if (!res.ok) throw new Error('Failed to PUT to presigned URL');
}

export default function PrescriptionUploadPage() {
	const { token } = useAuth();
	const router = useRouter();
	const [fileName, setFileName] = useState('');
	const [fileObj, setFileObj] = useState<File | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!token || (!fileName && !fileObj)) return;
		setLoading(true);
		setError(null);
		try {
			// Request presign if configured; otherwise mock
			const ct = fileObj?.type || 'application/octet-stream';
			const resp = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080'}/uploads`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
				body: JSON.stringify({ filename: fileObj?.name || fileName, contentType: ct })
			});
			if (resp.ok) {
				const data = await resp.json();
				if (data.uploadUrl && fileObj) {
					await uploadViaPresigned(data.uploadUrl, fileObj);
				}
				await createPrescription(token, { fileUrl: data.fileUrl });
			} else {
				// fallback to mock
				const { fileUrl } = await uploadPrescriptionMock(token, fileName || (fileObj?.name as string));
				await createPrescription(token, { fileUrl });
			}
			router.replace('/recipient');
		} catch (err: any) {
			setError(err?.message || 'Upload failed');
		} finally {
			setLoading(false);
		}
	}

	return (
		<RequireAuth>
			<section>
				<h2>Upload Prescription</h2>
				<form onSubmit={onSubmit} style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
					<label>
						File
						<input type="file" accept="image/*,application/pdf" onChange={e => setFileObj(e.target.files?.[0] || null)} />
					</label>
					<label>
						File name (mock):
						<input value={fileName} onChange={e => setFileName(e.target.value)} placeholder="prescription.png" />
					</label>
					<button type="submit" disabled={loading || (!fileName && !fileObj)}>{loading ? 'Uploading…' : 'Upload'}</button>
					{error && <p style={{ color: 'crimson' }}>{error}</p>}
				</form>
				<p style={{ color: '#6b7280', marginTop: 8 }}>Uses presigned S3 upload when configured, otherwise mocks file storage.</p>
			</section>
		</RequireAuth>
	);
}

