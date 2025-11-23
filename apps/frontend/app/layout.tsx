import './global.css';

export const metadata = {
  title: 'MCP Doc Writer',
  description: 'Automated documentation generator with Notion integration',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
