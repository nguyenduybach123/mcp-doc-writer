'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '../../components/ui/button';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchUser(token);
  }, [router]);

  const fetchUser = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }

      const data = await response.json();
      setUser(data);
    } catch (error) {
      localStorage.removeItem('token');
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard">
            <h1 className="text-2xl font-bold">MCP Doc Writer</h1>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.email}</span>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-64 border-r bg-gray-50 p-4">
          <nav className="space-y-2">
            <Link href="/dashboard">
              <Button variant="ghost" className="w-full justify-start">
                Dashboard
              </Button>
            </Link>
            <Link href="/dashboard/workspaces">
              <Button variant="ghost" className="w-full justify-start">
                Notion Workspaces
              </Button>
            </Link>
            <Link href="/dashboard/templates">
              <Button variant="ghost" className="w-full justify-start">
                Templates
              </Button>
            </Link>
            <Link href="/dashboard/documents">
              <Button variant="ghost" className="w-full justify-start">
                Generated Documents
              </Button>
            </Link>
            <Link href="/dashboard/mcp">
              <Button variant="ghost" className="w-full justify-start">
                MCP Tools
              </Button>
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Dashboard</h2>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 border rounded-lg bg-white">
                <h3 className="text-lg font-semibold mb-2">Workspaces</h3>
                <p className="text-3xl font-bold">0</p>
                <p className="text-sm text-gray-600 mt-2">Connected Notion workspaces</p>
              </div>
              <div className="p-6 border rounded-lg bg-white">
                <h3 className="text-lg font-semibold mb-2">Templates</h3>
                <p className="text-3xl font-bold">0</p>
                <p className="text-sm text-gray-600 mt-2">Active document templates</p>
              </div>
              <div className="p-6 border rounded-lg bg-white">
                <h3 className="text-lg font-semibold mb-2">Documents</h3>
                <p className="text-3xl font-bold">0</p>
                <p className="text-sm text-gray-600 mt-2">Generated documents</p>
              </div>
            </div>

            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <Link href="/dashboard/workspaces">
                  <Button className="w-full">Connect Notion Workspace</Button>
                </Link>
                <Link href="/dashboard/templates">
                  <Button variant="outline" className="w-full">
                    Create Template
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
