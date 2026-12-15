import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../app/AuthContext';
import type { ModerationReport } from '../../types/domain';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Textarea } from '../../components/ui/textarea';

export function AdminReportsPage() {
  const { reports, resolveReport } = useAuth();
  const [selectedId, setSelectedId] = useState(reports[0]?.id ?? '');
  const [reason, setReason] = useState('');

  const selected = reports.find((r) => r.id === selectedId) ?? reports[0];

  const reportBadgeVariant = (status: ModerationReport['status']) => {
    if (status === 'open') return 'destructive' as const;
    if (status === 'warned') return 'warning' as const;
    if (status === 'suspended') return 'destructive' as const;
    if (status === 'closed') return 'success' as const;
    return 'neutral' as const;
  };

  const handleAction = async (status: ModerationReport['status']) => {
    if (!selected) return;
    await resolveReport(selected.id, status, reason.trim() || `Moderation action: ${status}`);
    toast.success(`Report ${selected.id} updated to ${status}.`);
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
        <Card className="xl:col-span-7 overflow-hidden gap-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((rep) => (
                <TableRow
                  key={rep.id}
                  onClick={() => setSelectedId(rep.id)}
                  data-state={selected?.id === rep.id ? 'selected' : undefined}
                  className="cursor-pointer"
                >
                  <TableCell className="font-mono text-label-md">{rep.id}</TableCell>
                  <TableCell className="font-semibold">{rep.category}</TableCell>
                  <TableCell className="text-on-surface-variant">{rep.targetLabel}</TableCell>
                  <TableCell>
                    <Badge variant={reportBadgeVariant(rep.status)} className="capitalize">
                      {rep.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card className="xl:col-span-5 p-6">
          {selected && (
            <>
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-sos" /> {selected.id}
                </h2>
                <Badge variant={reportBadgeVariant(selected.status)} className="capitalize">
                  {selected.status}
                </Badge>
              </div>
              <p className="text-body-md">
                <strong>Target:</strong> {selected.targetLabel}
              </p>
              <p className="text-body-md text-on-surface-variant">{selected.description}</p>
              {selected.resolutionReason && (
                <p className="text-body-md text-primary bg-primary-tint/40 p-3 rounded-lg">
                  Last Outcome: {selected.resolutionReason}
                </p>
              )}

              <Textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Moderation reason (logged in audit trail)..."
              />

              <div className="grid grid-cols-2 gap-2">
                <Button variant="warning" onClick={() => void handleAction('warned')}>
                  Warn User
                </Button>
                <Button onClick={() => void handleAction('hidden')}>
                  Hide Content
                </Button>
                <Button variant="destructive" onClick={() => void handleAction('suspended')}>
                  Suspend User
                </Button>
                <Button variant="outline" onClick={() => void handleAction('closed')}>
                  Close Report
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
