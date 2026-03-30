import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
    title: 'Series Analyzer',
    description: 'Series Analyzer frontend',
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="uk">
        <body>
        <header
            style={{
                borderBottom: '1px solid #2b354f',
                background: 'rgba(11,16,32,0.85)',
                backdropFilter: 'blur(8px)',
            }}
        >
            <div
                className="page-container"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 14,
                    paddingBottom: 14,
                }}
            >
                <Link
                    href="/"
                    style={{
                        textDecoration: 'none',
                        fontSize: 24,
                        fontWeight: 700,
                        color: '#e5e7eb',
                    }}
                >
                    Series Analyzer
                </Link>

                <nav style={{ display: 'flex', gap: 16 }}>
                    <Link
                        href="/series"
                        style={{ color: '#cbd5e1', textDecoration: 'none' }}
                    >
                        Series
                    </Link>
                </nav>
            </div>
        </header>

        <main>{children}</main>
        </body>
        </html>
    );
}