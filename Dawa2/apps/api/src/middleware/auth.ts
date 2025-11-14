import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export type AuthPayload = { sub: string; roles: string[] };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
	const header = req.header('authorization') || req.header('Authorization');
	if (!header || !header.toLowerCase().startsWith('bearer ')) {
		return res.status(401).json({ error: 'missing bearer token' });
	}
	const token = header.slice(7);
	try {
		const payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
		(req as any).auth = payload;
		return next();
	} catch {
		return res.status(401).json({ error: 'invalid token' });
	}
}

