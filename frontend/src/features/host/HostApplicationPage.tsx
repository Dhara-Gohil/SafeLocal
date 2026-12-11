import React, { useState } from 'react';
import { CheckCircle2, FileUp, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function HostApplicationPage() {
  const { user, submitHostApplication } = useAuth();
  const [city, setCity] = useState('Jaipur');
  const [languages, setLanguages] = useState('English, Hindi');
  const [bio, setBio] = useState(
    'Local heritage educator and textile enthusiast offering safe, small-group walks for women travellers.'
  );
  const [syntheticDocName, setSyntheticDocName] = useState('synthetic_id_demo_sample.pdf');
  const [consent, setConsent] = useState(true);
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const status = user?.hostVerificationStatus ?? 'unapplied';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    submitHostApplication({
      city,
      languages: languages.split(',').map((l) => l.trim()).filter(Boolean),
      bio,
      syntheticDocName,
    });
    setSubmittedBanner(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-primary">Guardian-Host Application</h1>
        <p className="text-body-md text-on-surface-variant">
          Only admin-approved hosts can publish experiences or opt in to Guardian availability.
        </p>
      </div>

      {/* Verification Status Banner */}
      <div
        className={`rounded-xl p-4 border flex items-start gap-3 ${
          status === 'approved'
            ? 'bg-verified-container text-on-verified-container border-verified/30'
            : status === 'rejected'
            ? 'bg-sos-container text-on-sos-container border-sos/30'
            : 'bg-warning-container text-on-warning-container border-warning/30'
        }`}
      >
        {status === 'approved' ? (
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        )}
        <div>
          <p className="font-title text-title-md capitalize">
            Verification Status: {status.replace('_', ' ')}
          </p>
          {user?.hostDecisionReason && (
            <p className="text-body-md mt-1">Reviewer Note: {user.hostDecisionReason}</p>
          )}
          {status === 'approved' && (
            <p className="text-body-md mt-1">
              You are approved to publish experiences and toggle Guardian availability in your Host Dashboard.
            </p>
          )}
        </div>
      </div>

      {submittedBanner && (
        <div className="rounded-xl bg-verified-container text-on-verified-container p-4 flex items-center gap-2 text-body-md">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Application submitted! Switch to the Admin portal in the top bar to review and approve it.</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">City</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Languages (comma-separated)</span>
            <input
              type="text"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface">Host Bio &amp; Local Expertise</span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>

        <div className="rounded-xl border border-dashed border-primary/50 bg-primary-tint/40 p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary font-title text-title-md">
            <FileUp className="w-5 h-5" />
            <span>Synthetic Identity Evidence (Portfolio Demo Only)</span>
          </div>
          <p className="text-body-md text-on-surface-variant flex items-center gap-1.5">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              Do NOT upload real government IDs in this portfolio demo. Stored privately for admin review only.
            </span>
          </p>
          <input
            type="text"
            value={syntheticDocName}
            onChange={(e) => setSyntheticDocName(e.target.value)}
            aria-label="Synthetic document filename"
            className="mt-1 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-body-md"
          />
        </div>

        <label className="flex items-start gap-2.5 text-body-md text-on-surface">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 accent-primary"
            required
          />
          <span>
            I confirm this uses synthetic test data and understand Guardian availability is optional and never a guaranteed emergency service.
          </span>
        </label>

        <button
          type="submit"
          className="self-start px-6 py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          Submit Host Application
        </button>
      </form>
    </div>
  );
}
