'use client';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';

type Option = { id: number; label: string; value: string };
type Question = {
  id: number;
  title: string;
  description?: string;
  type: 'SHORT_TEXT' | 'LONG_TEXT' | 'NUMBER' | 'SELECT' | 'MULTISELECT' | 'DATE';
  required: boolean;
  options: Option[];
};
type Survey = { id: number; title: string; description?: string; questions: Question[] };

export default function SurveyPage({ params }: { params: { id: string } }) {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { 
    api(`/surveys/${params.id}`).then(setSurvey).catch(() => {
      window.location.href = '/login';
    });
  }, [params.id]);

  const total = survey?.questions.length ?? 0;
  const q = survey?.questions[step];

  function setAnswer(qid: number, value: any) {
    setAnswers(prev => ({ ...prev, [qid]: value }));
  }

  function canProceed(): boolean {
    if (!q) return false;
    if (!q.required) return true;
    const v = answers[q.id];
    if (q.type === 'MULTISELECT') return Array.isArray(v) && v.length > 0;
    return v !== undefined && v !== null && String(v).trim() !== '';
  }

  function next() {
    if (!canProceed()) { setError('Please answer the question before continuing.'); return; }
    setError(null);
    if (step < total - 1) setStep(step + 1);
  }
  function prev() { setError(null); if (step > 0) setStep(step - 1); }

  async function submit() {
    if (!survey) return;
    if (!canProceed()) { setError('Please finish the current question.'); return; }
    try {
      const payload = {
        surveyId: survey.id,
        answers: Object.entries(answers).map(([questionId, value]) => ({
          questionId: Number(questionId),
          value
        }))
      };
      await api('/responses', { method: 'POST', body: JSON.stringify(payload) });
      window.location.href = `/review/${survey.id}`;
    } catch (e: any) {
      setError(e.message || 'Submission failed');
    }
  }

  function renderInput(qu: Question) {
    const v = answers[qu.id];
    switch (qu.type) {
      case 'SHORT_TEXT':
        return <input className="w-full border p-2 rounded" value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)} />;
      case 'LONG_TEXT':
        return <textarea className="w-full border p-2 rounded" rows={4} value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)} />;
      case 'NUMBER':
        return <input className="w-full border p-2 rounded" type="number" value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)} />;
      case 'DATE':
        return <input className="w-full border p-2 rounded" type="date" value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)} />;
      case 'SELECT':
        return (
          <select className="w-full border p-2 rounded" value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)}>
            <option value="" disabled>Select…</option>
            {qu.options.map(o => <option key={o.id} value={o.value}>{o.label}</option>)}
          </select>
        );
      case 'MULTISELECT':
        return (
          <div className="space-y-2">
            {qu.options.map(o => {
              const arr = Array.isArray(v) ? v : [];
              const checked = arr.includes(o.value);
              return (
                <label key={o.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const cur = Array.isArray(answers[qu.id]) ? answers[qu.id] : [];
                      if (e.target.checked) setAnswer(qu.id, [...cur, o.value]);
                      else setAnswer(qu.id, cur.filter((x: string) => x !== o.value));
                    }}
                  />
                  <span>{o.label}</span>
                </label>
              );
            })}
          </div>
        );
      default:
        return <input className="w-full border p-2 rounded" value={v || ''} onChange={e => setAnswer(qu.id, e.target.value)} />;
    }
  }

  if (!survey || !q) return <div className="p-6">Loading…</div>;

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="mb-2 text-sm text-gray-600">Progress: {step + 1} / {total}</div>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${((step + 1) / total) * 100}%` }}></div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow">
        <div className="text-sm text-gray-500 mb-1">{survey.title}</div>
        <h1 className="text-xl font-semibold">{q.title}</h1>
        {q.description && <p className="text-sm text-gray-600">{q.description}</p>}
        <div className="mt-4">{renderInput(q)}</div>
        {error && <div className="text-sm text-red-600 mt-3">{error}</div>}
        <div className="flex gap-2 mt-6 justify-between">
          <button onClick={prev} className="px-3 py-2 rounded bg-gray-100">Prev</button>
          {step < total - 1 ? (
            <button onClick={next} className="px-3 py-2 rounded bg-blue-600 text-white">Next</button>
          ) : (
            <button onClick={submit} className="px-3 py-2 rounded bg-green-600 text-white">Submit</button>
          )}
        </div>
      </div>
    </div>
  );
}
