import type { Request, Response, NextFunction } from 'express';

export function requireRole(allowed: string[]) {
	return function (req: Request, res: Response, next: NextFunction) {
		const roles: string[] = (req as any).auth?.roles || [];
		const ok = roles.some(r => allowed.includes(r));
		if (!ok) return res.status(403).json({ error: 'forbidden' });
		return next();
	};
}

