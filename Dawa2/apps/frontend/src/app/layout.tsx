import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { AuthProvider } from '@/lib/auth';

export const metadata: Metadata = {
	title: 'DIMS',
	description: 'Donation Inventory Management System'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" dir="ltr">
			<body>
				<AuthProvider>
					<Navbar />
					<main style={{ maxWidth: 960, margin: '0 auto', padding: '16px' }}>{children}</main>
				</AuthProvider>
			</body>
		</html>
	);
}

