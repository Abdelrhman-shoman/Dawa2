import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { sample } from './routes/sample.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'] }));

const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

app.get('/health', (_, res) => res.json({ ok: true }));

app.post('/auth/login', (req, res) => {
	const { email, password } = req.body || {};
	if (!email || !password) {
		return res.status(400).json({ error: 'email and password required' });
	}
	// MVP: accept any credentials and issue a mock JWT
	const user = {
		id: 'u-' + Buffer.from(email).toString('hex').slice(0, 8),
		email,
		firstName: 'Demo',
		lastName: 'User',
		roles: ['donor']
	};
	const token = jwt.sign({ sub: user.id, roles: user.roles }, JWT_SECRET, { expiresIn: '2h' });
	return res.json({ accessToken: token, user });
});

app.use('/', sample);

app.listen(PORT, () => {
	console.log(`DIMS API listening on http://localhost:${PORT}`);
});

