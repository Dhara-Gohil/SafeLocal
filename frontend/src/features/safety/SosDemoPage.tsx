import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Info, MapPin, Phone, ShieldAlert, XCircle } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

const OFFICIAL_HELP_DIRECTORY = [
  {
    name: 'National Emergency Number',
    number: '112',
    jurisdiction: 'All India',
    source: 'Ministry of Home Affairs (ERSS)',
    lastReviewed: 'Dec 2026',
  },
  {
    name: 'Women Helpline (All India)',
    number: '1091 / 181',
    jurisdiction: 'All India (State Police / WCD)',
    source: 'National Commission for Women / State WCD',
    lastReviewed: 'Dec 2026',
  },
  {
    name: 'Rajasthan Police Tourist Helpline',
    number: '1363 / 0141-2607075',
    jurisdiction: 'Jaipur & Rajasthan',
    source: 'Rajasthan Tourism & Police Department',
    lastReviewed: 'Dec 2026',
  },
];

export function SosDemoPage() {
  const { activeSos, startSosDemo, escalateSosDemo, resolveSosDemo } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [syntheticLocation, setSyntheticLocation] = useState('Hawa Mahal Rd, Jaipur (Synthetic Demo Pin)');
  const [geoNote, setGeoNote] = useState('');

  // Check-in timer (FR-049)
  const [checkInDurationSec, setCheckInDurationSec] = useState(1800);
  const [checkInActive, setCheckInActive] = useState(false);
  const [checkInRemaining, setCheckInRemaining] = useState(1800);
  const [checkInMissed, setCheckInMissed] = useState(false);

  useEffect(() => {
    if (!activeSos || activeSos.status !== 'notifying') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void escalateSosDemo();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSos, escalateSosDemo]);

  useEffect(() => {
    if (!checkInActive) return;
    const timer = setInterval(() => {
      setCheckInRemaining((prev) => {
        if (prev <= 1) {
          setCheckInActive(false);
          setCheckInMissed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [checkInActive]);

  const handleUseBrowserLocation = () => {
    setGeoNote('');
    if (!('geolocation' in navigator)) {
      setGeoNote('Geolocation unavailable in this browser. Using manual label.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSyntheticLocation(
          `Browser Pin (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`
        );
        setGeoNote('Captured current browser coordinates for this session.');
      },
      () => {
        setGeoNote('Location permission denied. You can still enter a manual location label.');
      },
      { timeout: 6000 }
    );
  };

  const handleStart = async () => {
    setSecondsLeft(120);
    await startSosDemo(syntheticLocation);
    setConfirmOpen(false);
  };

  const startCheckIn = () => {
    setCheckInMissed(false);
    setCheckInRemaining(checkInDurationSec);
    setCheckInActive(true);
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
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 flex-1 min-w-[260px]">
              <span className="text-label-md">Demo Location Label</span>
              <input
                type="text"
                value={syntheticLocation}
                onChange={(e) => setSyntheticLocation(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              />
            </label>
            <button
              type="button"
              onClick={handleUseBrowserLocation}
              className="px-4 py-2 rounded-lg border border-outline-variant text-label-md hover:bg-surface-low inline-flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4 text-primary" /> Use Browser Location
            </button>
          </div>
          {geoNote && <p className="text-label-sm text-on-surface-variant">{geoNote}</p>}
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
                onClick={() => void resolveSosDemo('resolved')}
                className="px-5 py-2.5 rounded-xl bg-verified text-on-primary text-label-md inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> I&apos;m Safe / Resolve
              </button>
              <button
                type="button"
                onClick={() => void resolveSosDemo('cancelled')}
                className="px-5 py-2.5 rounded-xl border border-outline-variant text-label-md inline-flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Cancel False Alarm
              </button>
              {activeSos.status === 'notifying' && (
                <button
                  type="button"
                  onClick={() => void escalateSosDemo()}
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

      {/* Safety Check-In Timer (FR-049) */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
            <Clock className="w-5 h-5" /> Safety Check-In Timer
          </h2>
          {checkInActive && (
            <span className="font-mono text-mono-md px-3 py-1 rounded-full bg-primary-tint text-primary tabular-nums">
              Next check-in: {formatTimer(checkInRemaining)}
            </span>
          )}
        </div>
        <p className="text-body-md text-on-surface-variant">
          Set a timed check-in reminder during a solo walk. If missed, SafeLocal prompts escalation to your emergency contacts or SOS demo.
        </p>

        {checkInMissed && (
          <div className="rounded-xl bg-sos-container text-on-sos-container p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-body-md font-semibold">
              Check-in missed! Confirm you are safe or trigger the SOS demo workflow.
            </span>
            <button
              type="button"
              onClick={() => setCheckInMissed(false)}
              className="px-3 py-1.5 rounded-lg bg-verified text-on-primary text-label-sm"
            >
              I&apos;m Safe
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Check-in interval"
            value={checkInDurationSec}
            onChange={(e) => setCheckInDurationSec(Number(e.target.value))}
            disabled={checkInActive}
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
          >
            <option value={10}>10 sec (Quick Test)</option>
            <option value={900}>15 minutes</option>
            <option value={1800}>30 minutes</option>
            <option value={3600}>60 minutes</option>
          </select>

          {checkInActive ? (
            <>
              <button
                type="button"
                onClick={startCheckIn}
                className="px-4 py-2 rounded-lg bg-verified text-on-primary text-label-md"
              >
                I&apos;m Checked In (Reset)
              </button>
              <button
                type="button"
                onClick={() => setCheckInActive(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant text-label-md"
              >
                Stop Timer
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startCheckIn}
              className="px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md"
            >
              Start Check-In Timer
            </button>
          )}
        </div>
      </section>

      {/* Verified Official Help Directory (FR-050) */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
          <Phone className="w-5 h-5" /> Official Emergency &amp; Help Directory
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Informational reference only (dial directly from your phone). Verified source, jurisdiction, and review date are shown below.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OFFICIAL_HELP_DIRECTORY.map((item) => (
            <div key={item.name} className="rounded-xl border border-outline-variant p-4 flex flex-col gap-1">
              <span className="font-mono text-title-lg font-bold text-sos">{item.number}</span>
              <h3 className="font-title text-title-md text-on-surface">{item.name}</h3>
              <p className="text-label-sm text-on-surface-variant">Jurisdiction: {item.jurisdiction}</p>
              <p className="text-label-sm text-on-surface-variant">Source: {item.source}</p>
              <p className="text-label-sm text-on-surface-variant">Last reviewed: {item.lastReviewed}</p>
            </div>
          ))}
        </div>
      </section>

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
                onClick={() => void handleStart()}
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
