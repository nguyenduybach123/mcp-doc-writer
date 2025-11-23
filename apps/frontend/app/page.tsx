import Link from 'next/link';
import { Button } from '../components/ui/button';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">MCP Doc Writer</h1>
          <div className="space-x-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button>Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">
            Automate Your Documentation with AI
          </h2>
          <p className="text-xl text-gray-600">
            Generate and manage documentation automatically using Notion, powered by MCP and AI
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline">
                View Dashboard
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="p-6 border rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Notion Integration</h3>
              <p className="text-gray-600">
                Seamlessly connect with your Notion workspace and manage pages
              </p>
            </div>
            <div className="p-6 border rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Template Engine</h3>
              <p className="text-gray-600">
                Create reusable templates for consistent documentation
              </p>
            </div>
            <div className="p-6 border rounded-lg">
              <h3 className="text-xl font-semibold mb-2">MCP Actions</h3>
              <p className="text-gray-600">
                Execute powerful actions via Model Context Protocol
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 MCP Doc Writer. Built with Next.js, NestJS, and Notion API.</p>
        </div>
      </footer>
    </div>
  );
}
