'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type Survey = { id: number; title: string; description?: string };

export default function HomePage() {
  const [surveys, setSurveys] = useState<Survey[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api('/auth/me')
      .then(() => api('/surveys').then(setSurveys))
      .catch(() => {
        window.location.href = '/login';
      });
  }, []);

  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!surveys) return <div className="p-6">Loading…</div>;

  return (
    <main className="space-y-4">
      <h2 className="text-xl font-semibold mb-2">Available Surveys</h2>
      <div className="grid gap-4">
        {surveys.map(s => (
          <a key={s.id} href={`/survey/${s.id}`} className="bg-white rounded-2xl shadow p-4 hover:shadow-md transition">
            <div className="text-lg font-medium">{s.title}</div>
            {s.description && <div className="text-sm text-gray-600">{s.description}</div>}
          </a>
        ))}
      </div>
    </main>
  );
}
