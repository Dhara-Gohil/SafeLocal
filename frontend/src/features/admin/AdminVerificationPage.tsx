import { useState } from 'react';
import { Lock, ShieldCheck, ClipboardList, Database } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function AdminVerificationPage() {
  const {
    isFirebaseMode,
    applications,
    experiences,
    bookings,
    reports,
    activeSos,
    auditEvents,
    reviewHostApplication,
    seedDatabase,
  } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(applications[0]?.id ?? '');
  const [reason, setReason] = useState('');
  const [seedStatus, setSeedStatus] = useState('');

  const filteredApps = applications.filter((a) =>
    filterStatus === 'all' ? true : a.status === filterStatus
  );
  const selectedApp = applications.find((a) => a.id === selectedId) ?? filteredApps[0];

  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const handleDecision = async (decision: 'approved' | 'needs_changes' | 'rejected') => {
    if (!selectedApp) return;
    const finalReason =
      reason.trim() ||
      (decision === 'approved'
        ? 'Synthetic verification checks passed.'
        : 'Additional details required.');
    await reviewHostApplication(selectedApp.id, decision, finalReason);
    setReason('');
  };

  const handleSeed = async () => {
    try {
      setSeedStatus('Seeding Firestore...');
      await seedDatabase();
      setSeedStatus('Initial Jaipur data seeded to Firestore!');
    } catch (err) {
      setSeedStatus(err instanceof Error ? err.message : 'Failed to seed database.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-primary">Admin Host Verification Queue</h1>
          <p className="text-body-md text-on-surface-variant">
            Privileged admin workspace. Sensitive document access and every decision are recorded in the audit log.
          </p>
        </div>

        {isFirebaseMode && (
          <div className="flex items-center gap-3">
            {seedStatus && <span className="text-label-sm text-primary">{seedStatus}</span>}
            <button
              type="button"
              onClick={() => void handleSeed()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md hover:opacity-90"
            >
              <Database className="w-4 h-4" /> Seed Initial Demo Data
            </button>
          </div>
        )}
      </div>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Applications', value: String(applications.length), color: 'text-primary' },
          { label: 'Pending Apps', value: String(pendingCount), color: 'text-warning' },
          { label: 'Experiences', value: String(experiences.length), color: 'text-primary' },
          { label: 'Bookings', value: String(bookings.length), color: 'text-primary' },
          { label: 'Open Reports', value: String(openReportsCount), color: 'text-sos' },
          { label: 'Demo SOS', value: activeSos && activeSos.status !== 'resolved' ? '1' : '0', color: 'text-sos' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-surface-lowest border border-outline-variant rounded-xl p-4">
            <span className="text-label-sm text-on-surface-variant block">{kpi.label}</span>
            <span className={`font-headline text-headline-md tabular-nums ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      {/* Split Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-outline-variant flex flex-wrap gap-2">
            {['all', 'pending', 'needs_changes', 'approved', 'rejected'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-full text-label-sm capitalize ${
                  filterStatus === st ? 'bg-primary text-on-primary' : 'bg-surface-low text-on-surface'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 text-label-md text-on-surface-variant">Applicant</th>
                  <th className="px-4 py-3 text-label-md text-on-surface-variant">City</th>
                  <th className="px-4 py-3 text-label-md text-on-surface-variant">Status</th>
                  <th className="px-4 py-3 text-label-md text-on-surface-variant">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredApps.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => setSelectedId(app.id)}
                    className={`cursor-pointer hover:bg-surface-low ${
                      selectedApp?.id === app.id ? 'bg-primary-tint/60' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-body-md">{app.applicantName}</td>
                    <td className="px-4 py-3 text-body-md text-on-surface-variant">{app.city}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-high text-label-sm capitalize">
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm text-on-surface-variant">{app.submittedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detail Drawer */}
        <aside className="xl:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          {selectedApp ? (
            <>
              <div className="flex items-start justify-between border-b border-outline-variant pb-3">
                <div>
                  <h2 className="font-title text-title-lg text-primary">{selectedApp.applicantName}</h2>
                  <p className="text-body-md text-on-surface-variant">
                    {selectedApp.city} • {selectedApp.languages.join(', ')}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container text-label-sm capitalize">
                  {selectedApp.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-body-md text-on-surface-variant">{selectedApp.bio}</p>

              <div className="rounded-xl border border-primary bg-primary-tint/50 p-4 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-primary">
                  <Lock className="w-4 h-4" /> Private Admin Access — Logged
                </span>
                <span className="font-mono text-body-md text-on-surface">{selectedApp.syntheticDocName}</span>
                <span className="text-label-sm text-on-surface-variant">
                  Synthetic demo document — never public.
                </span>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-label-md text-on-surface">Mandatory Decision Reason</span>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter approval/rejection/resubmission reason..."
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleDecision('approved')}
                  className="flex-1 py-2 px-3 rounded-lg bg-verified text-on-primary text-label-md inline-flex items-center justify-center gap-1"
                >
                  <ShieldCheck className="w-4 h-4" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => void handleDecision('needs_changes')}
                  className="flex-1 py-2 px-3 rounded-lg bg-warning text-on-warning text-label-md"
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  onClick={() => void handleDecision('rejected')}
                  className="flex-1 py-2 px-3 rounded-lg bg-sos text-on-sos text-label-md"
                >
                  Reject
                </button>
              </div>
            </>
          ) : (
            <p className="text-body-md text-on-surface-variant">No application selected.</p>
          )}
        </aside>
      </div>

      {/* Audit Log */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
        <h2 className="font-title text-title-md text-primary inline-flex items-center gap-2">
          <ClipboardList className="w-4 h-4" /> Privileged Action Audit Log
        </h2>
        <div className="flex flex-col gap-2">
          {auditEvents.slice(0, 6).map((ev) => (
            <div key={ev.id} className="text-body-md border-b border-outline-variant/60 pb-2 flex flex-wrap justify-between gap-2">
              <span>
                <strong>{ev.action}</strong> on <span className="font-mono text-label-md">{ev.target}</span>
                {ev.reason ? ` — "${ev.reason}"` : ''}
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant">{ev.timestamp}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
