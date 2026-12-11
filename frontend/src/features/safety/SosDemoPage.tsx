import { useEffect, useState } from 'react';
import { CheckCircle2, Info, MapPin, ShieldAlert, XCircle } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function SosDemoPage() {
  const { activeSos, startSosDemo, escalateSosDemo, resolveSosDemo } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [syntheticLocation, setSyntheticLocation] = useState('Hawa Mahal Rd, Jaipur (Synthetic Demo Pin)');

  useEffect(() => {
    if (!activeSos || activeSos.status !== 'notifying') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          escalateSosDemo();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSos, escalateSosDemo]);

  const handleStart = () => {
    setSecondsLeft(120);
    startSosDemo(syntheticLocation);
    setConfirmOpen(false);
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Mandatory SOS Demo Banner */}
      <header className="rounded-2xl bg-sos text-on-sos p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-headline text-title-lg">
              {activeSos ? `SOS DEMO: ${activeSos.status.toUpperCase()}` : 'SOS SAFETY WORKFLOW'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-lowest text-sos text-label-sm">
              DEMO / SIMULATION MODE
            </span>
          </div>
          <p className="text-body-md">
            Demo workflow only — not a substitute for 112 or emergency services. Uses synthetic coordinates &amp; controlled test accounts.
          </p>
        </div>

        {activeSos?.status === 'notifying' && (
          <div className="font-mono text-mono-md tabular-nums bg-on-sos-container/30 px-4 py-2 rounded-full self-start sm:self-auto">
            Simulated Countdown: {formatTimer(secondsLeft)}
          </div>
        )}
      </header>

      {/* Non-clickable 112 Informational Boundary */}
      <div className="rounded-xl bg-warning-container text-on-warning-container p-4 text-body-md flex items-start gap-2">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <span>
          <strong>Official Emergency Information:</strong> In a real emergency in India, dial <strong>112</strong> directly from your phone dialer. SafeLocal does not dispatch police or emergency services.
        </span>
      </div>

      {!activeSos || activeSos.status === 'resolved' || activeSos.status === 'cancelled' ? (
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-primary">Trigger Controlled SOS Simulation</h2>
          <p className="text-body-md text-on-surface-variant">
            Test the full lifecycle: alert creation → matching up to 3 opted-in Jaipur test guardians → atomic acceptance in Host Dashboard → resolution.
          </p>
          <label className="flex flex-col gap-1 max-w-md">
            <span className="text-label-md">Synthetic Demo Location Label</span>
            <input
              type="text"
              value={syntheticLocation}
              onChange={(e) => setSyntheticLocation(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            />
          </label>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="self-start px-6 py-3 rounded-xl bg-sos text-on-sos font-label text-label-lg hover:opacity-90"
          >
            Start SOS Demo Workflow
          </button>

          {activeSos && (
            <div className="mt-2 rounded-xl bg-verified-container text-on-verified-container p-4 text-body-md">
              Last session <strong>{activeSos.id}</strong> ended as <strong className="capitalize">{activeSos.status}</strong> at {activeSos.resolvedAt}. Location collection stopped.
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-md text-on-surface-variant">{activeSos.id}</span>
              <span className="inline-flex items-center gap-1.5 text-label-sm text-sos">
                <MapPin className="w-4 h-4" /> Sharing Synthetic Pin: {activeSos.syntheticLocationLabel}
              </span>
            </div>

            {activeSos.acceptedByHostName && (
              <div className="rounded-xl bg-verified-container text-on-verified-container p-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  <strong>{activeSos.acceptedByHostName}</strong> accepted your simulated alert!
                </span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-primary">Notified Test Guardians (Max 3)</h3>
              {activeSos.notifiedGuardians.map((g) => (
                <div key={g.hostId} className="rounded-xl border border-outline-variant p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-body-md">{g.hostName}</p>
                    <p className="text-label-sm text-on-surface-variant">~{g.distanceKm} km away (synthetic)</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-low text-label-sm capitalize">
                    {g.responseStatus}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => resolveSosDemo('resolved')}
                className="px-5 py-2.5 rounded-xl bg-verified text-on-primary text-label-md inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> I&apos;m Safe / Resolve
              </button>
              <button
                type="button"
                onClick={() => resolveSosDemo('cancelled')}
                className="px-5 py-2.5 rounded-xl border border-outline-variant text-label-md inline-flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Cancel False Alarm
              </button>
              {activeSos.status === 'notifying' && (
                <button
                  type="button"
                  onClick={escalateSosDemo}
                  className="px-4 py-2.5 rounded-xl bg-warning-container text-on-warning-container text-label-md"
                >
                  Simulate Timeout Escalation
                </button>
              )}
            </div>
          </section>

          <aside className="lg:col-span-5 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3">
            <h3 className="font-title text-title-md text-primary">Alert Event Audit History</h3>
            <div className="flex flex-col gap-2">
              {activeSos.events.map((ev, i) => (
                <div key={i} className="text-body-md border-l-2 border-primary pl-3">
                  <span className="font-mono text-label-sm text-on-surface-variant block">{ev.timestamp}</span>
                  <span>{ev.message}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Deliberate Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface-lowest rounded-2xl max-w-md w-full p-6 flex flex-col gap-4">
            <h3 className="font-title text-title-lg text-sos">Confirm SOS Demo Trigger</h3>
            <p className="text-body-md text-on-surface-variant">
              This starts a <strong>simulated</strong> safety alert using synthetic coordinates. No real emergency services will be contacted.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="px-4 py-2 rounded-lg bg-sos text-on-sos text-label-md"
              >
                Confirm &amp; Start Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
