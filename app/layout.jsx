import './globals.css';

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'APLEX MOVIES';

export const metadata = {
  title: `${siteName} — Movies & Subtitles`,
  description: 'Discover movies and download subtitles and movie files.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com')
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
