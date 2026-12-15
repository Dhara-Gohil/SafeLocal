import { useState } from 'react';
import { Lock, ShieldCheck, ClipboardList, Database } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../app/AuthContext';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Textarea } from '../../components/ui/textarea';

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

  const filteredApps = applications.filter((a) =>
    filterStatus === 'all' ? true : a.status === filterStatus
  );
  const selectedApp = applications.find((a) => a.id === selectedId) ?? filteredApps[0];

  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const statusBadgeVariant = (status: string) => {
    if (status === 'approved') return 'success' as const;
    if (status === 'rejected') return 'destructive' as const;
    if (status === 'pending' || status === 'needs_changes') return 'warning' as const;
    return 'neutral' as const;
  };

  const handleDecision = async (decision: 'approved' | 'needs_changes' | 'rejected') => {
    if (!selectedApp) return;
    const finalReason =
      reason.trim() ||
      (decision === 'approved'
        ? 'Synthetic verification checks passed.'
        : 'Additional details required.');
    await reviewHostApplication(selectedApp.id, decision, finalReason);
    toast.success(`Application ${selectedApp.applicantName} marked as ${decision.replace('_', ' ')}.`);
    setReason('');
  };

  const handleSeed = async () => {
    try {
      toast.info('Seeding initial Jaipur data to Firestore...');
      await seedDatabase();
      toast.success('Initial Jaipur data seeded to Firestore!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to seed database.');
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
          <Button onClick={() => void handleSeed()}>
            <Database className="w-4 h-4" /> Seed Initial Demo Data
          </Button>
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
          <Card key={kpi.label} className="p-4 gap-1">
            <span className="text-label-sm text-on-surface-variant block">{kpi.label}</span>
            <span className={`font-headline text-headline-md tabular-nums ${kpi.color}`}>{kpi.value}</span>
          </Card>
        ))}
      </section>

      {/* Split Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <Card className="xl:col-span-7 overflow-hidden gap-0">
          <div className="p-4 border-b border-outline-variant">
            <Tabs value={filterStatus} onValueChange={setFilterStatus}>
              <TabsList className="flex-wrap h-auto">
                {['all', 'pending', 'needs_changes', 'approved', 'rejected'].map((st) => (
                  <TabsTrigger key={st} value={st} className="capitalize">
                    {st.replace('_', ' ')}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApps.map((app) => (
                <TableRow
                  key={app.id}
                  onClick={() => setSelectedId(app.id)}
                  data-state={selectedApp?.id === app.id ? 'selected' : undefined}
                  className="cursor-pointer"
                >
                  <TableCell className="font-semibold">{app.applicantName}</TableCell>
                  <TableCell className="text-on-surface-variant">{app.city}</TableCell>
                  <TableCell>
                    <Badge variant={statusBadgeVariant(app.status)} className="capitalize">
                      {app.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-label-sm text-on-surface-variant">
                    {app.submittedAt}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Detail Drawer */}
        <Card className="xl:col-span-5 p-6">
          {selectedApp ? (
            <>
              <div className="flex items-start justify-between border-b border-outline-variant pb-3">
                <div>
                  <h2 className="font-title text-title-lg text-primary">{selectedApp.applicantName}</h2>
                  <p className="text-body-md text-on-surface-variant">
                    {selectedApp.city} • {selectedApp.languages.join(', ')}
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(selectedApp.status)} className="capitalize">
                  {selectedApp.status.replace('_', ' ')}
                </Badge>
              </div>

              <p className="text-body-md text-on-surface-variant">{selectedApp.bio}</p>

              <div className="rounded-xl border border-primary/30 bg-primary-tint/50 p-4 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-primary">
                  <Lock className="w-4 h-4" /> Private Admin Access — Logged
                </span>
                <span className="font-mono text-body-md text-on-surface">{selectedApp.syntheticDocName}</span>
                <span className="text-label-sm text-on-surface-variant">
                  Synthetic demo document — never public.
                </span>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Mandatory Decision Reason</span>
                <Textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter approval/rejection/resubmission reason..."
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button variant="success" className="flex-1" onClick={() => void handleDecision('approved')}>
                  <ShieldCheck className="w-4 h-4" /> Approve
                </Button>
                <Button
                  variant="warning"
                  className="flex-1"
                  onClick={() => void handleDecision('needs_changes')}
                >
                  Request Changes
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => void handleDecision('rejected')}
                >
                  Reject
                </Button>
              </div>
            </>
          ) : (
            <p className="text-body-md text-on-surface-variant">No application selected.</p>
          )}
        </Card>
      </div>

      {/* Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle className="inline-flex items-center gap-2 text-title-md">
            <ClipboardList className="w-4 h-4" /> Privileged Action Audit Log
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {auditEvents.slice(0, 6).map((ev) => (
            <div
              key={ev.id}
              className="text-body-md border-b border-outline-variant/60 pb-2 flex flex-wrap justify-between gap-2"
            >
              <span>
                <strong>{ev.action}</strong> on <span className="font-mono text-label-md">{ev.target}</span>
                {ev.reason ? ` — "${ev.reason}"` : ''}
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant">{ev.timestamp}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
