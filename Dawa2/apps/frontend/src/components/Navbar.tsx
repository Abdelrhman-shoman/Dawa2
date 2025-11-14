'use client';
import { useAuth } from '@/lib/auth';

export function Navbar() {
	const { user, logout } = useAuth();
	return (
		<nav style={{ borderBottom: '1px solid #e5e7eb', padding: '12px 16px', display: 'flex', alignItems: 'center' }}>
			<div style={{ flex: 1 }}>
				<a href="/" style={{ fontWeight: 700, marginRight: 16 }}>DIMS</a>
				<a href="/donor" style={{ marginRight: 12 }}>Donor</a>
				<a href="/recipient" style={{ marginRight: 12 }}>Recipient</a>
				<a href="/volunteer" style={{ marginRight: 12 }}>Volunteer</a>
				{user?.roles?.includes('admin') && <a href="/admin" style={{ marginRight: 12 }}>Admin</a>}
				{(user?.roles?.includes('inventory_employee') || user?.roles?.includes('pharmacist') || user?.roles?.includes('admin')) && (
					<a href="/employee/matches">Matches</a>
				)}
			</div>
			<div>
				{user ? (
					<>
						<span style={{ marginRight: 12 }}>{user.firstName ?? user.email}</span>
						<button onClick={logout}>Logout</button>
					</>
				) : (
					<a href="/login">Login</a>
				)}
			</div>
		</nav>
	);
}

