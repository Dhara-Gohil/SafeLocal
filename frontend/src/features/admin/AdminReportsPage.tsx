import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import type { ModerationReport } from '../../types/domain';

export function AdminReportsPage() {
  const { reports, resolveReport } = useAuth();
  const [selectedId, setSelectedId] = useState(reports[0]?.id ?? '');
  const [reason, setReason] = useState('');

  const selected = reports.find((r) => r.id === selectedId) ?? reports[0];

  const handleAction = (status: ModerationReport['status']) => {
    if (!selected) return;
    resolveReport(selected.id, status, reason.trim() || `Moderation action: ${status}`);
    setReason('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-primary">Reports &amp; Moderation Console</h1>
        <p className="text-body-md text-on-surface-variant">
          Every moderation action is logged with actor, reason, and timestamp.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">ID</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Category</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Target</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {reports.map((rep) => (
                <tr
                  key={rep.id}
                  onClick={() => setSelectedId(rep.id)}
                  className={`cursor-pointer hover:bg-surface-low ${
                    selected?.id === rep.id ? 'bg-primary-tint/60' : ''
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-label-md">{rep.id}</td>
                  <td className="px-4 py-3 text-body-md font-semibold">{rep.category}</td>
                  <td className="px-4 py-3 text-body-md text-on-surface-variant">{rep.targetLabel}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-high text-label-sm capitalize">
                      {rep.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <aside className="xl:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          {selected && (
            <>
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-sos" /> {selected.id}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-label-sm capitalize">
                  {selected.status}
                </span>
              </div>
              <p className="text-body-md"><strong>Target:</strong> {selected.targetLabel}</p>
              <p className="text-body-md text-on-surface-variant">{selected.description}</p>
              {selected.resolutionReason && (
                <p className="text-body-md text-primary bg-primary-tint/40 p-3 rounded-lg">
                  Last Outcome: {selected.resolutionReason}
                </p>
              )}

              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Moderation reason (logged in audit trail)..."
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              />

              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => handleAction('warned')} className="py-2 rounded-lg bg-warning text-on-warning text-label-md">
                  Warn User
                </button>
                <button type="button" onClick={() => handleAction('hidden')} className="py-2 rounded-lg bg-primary text-on-primary text-label-md">
                  Hide Content
                </button>
                <button type="button" onClick={() => handleAction('suspended')} className="py-2 rounded-lg bg-sos text-on-sos text-label-md">
                  Suspend User
                </button>
                <button type="button" onClick={() => handleAction('closed')} className="py-2 rounded-lg border border-outline-variant text-label-md">
                  Close Report
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
