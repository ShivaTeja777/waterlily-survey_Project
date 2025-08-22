'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function ReviewPage({ params }: { params: { surveyId: string } }) {
  const [resp, setResp] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api(`/responses/mine?surveyId=${params.surveyId}`).then((r) => {
      setResp(r);
      setLoading(false);
    }).catch(() => {
      window.location.href = '/login';
    });
  }, [params.surveyId]);

  if (loading) return <div className="p-6">Loading…</div>;
  if (!resp) return <div className="p-6">No response found.</div>;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-4">Your Submission</h2>
      <ul className="space-y-3">
        {resp.answers.map((a: any) => {
          let val = a.value;
          try { const parsed = JSON.parse(a.value); if (Array.isArray(parsed)) val = parsed.join(', '); } catch {}
          return <li key={a.id} className="border-b pb-2"><span className="font-medium">Q{a.questionId}:</span> {String(val)}</li>
        })}
      </ul>
      <div className="mt-4">
        <a className="underline" href="/">Back to Surveys</a>
      </div>
    </div>
  );
}
