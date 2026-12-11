import { Link } from 'react-router-dom';
import { ShieldAlert, Sparkles, Lock, Users } from 'lucide-react';
import { INITIAL_CONTACTS } from '../../services/mockData';

export function PlannerPlaceholderPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-headline text-headline-lg text-primary inline-flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-secondary" /> AI Trip Planner
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Phase 5 will connect this to Gemini API via Firebase Functions v2, grounded in real Jaipur inventory.
          </p>
        </div>
        <Link to="/explore" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md">
          Browse Experiences
        </Link>
      </div>
      <div className="rounded-xl bg-warning-container text-on-warning-container p-4 text-body-md">
        <strong>AI Disclaimer:</strong> AI-generated travel and safety suggestions are advisory only and may be incomplete. Bookable SafeLocal experiences are always grounded in verified database records.
      </div>
    </div>
  );
}

export function ContactsPlaceholderPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <h1 className="font-headline text-headline-lg text-primary inline-flex items-center gap-2">
        <Users className="w-6 h-6" /> Emergency Contacts
      </h1>
      <div className="rounded-xl bg-primary-tint text-primary p-4 text-body-md flex items-center gap-2">
        <Lock className="w-4 h-4 shrink-0" />
        <span>Contacts are masked in the UI and visible only to you and authorized safety demo workflows.</span>
      </div>
      <div className="grid gap-3">
        {INITIAL_CONTACTS.map((c) => (
          <div key={c.id} className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-title text-title-md text-on-surface">{c.name}</p>
              <p className="text-body-md text-on-surface-variant">{c.relationship} • <span className="font-mono">{c.maskedContact}</span></p>
            </div>
            <span className="px-3 py-1 rounded-full bg-verified-container text-on-verified-container text-label-sm">
              Consent Granted
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SosDemoPlaceholderPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="rounded-2xl bg-sos text-on-sos p-6 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6" />
          <span className="font-headline text-title-lg">SOS DEMO WORKFLOW</span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-lowest text-sos text-label-sm">DEMO / SIMULATION MODE</span>
        </div>
        <p className="text-body-md">
          Demo workflow only — not a substitute for 112 or emergency services. Full simulated lifecycle (Created → Notifying → Accepted/Escalated → Resolved) will be wired in Phase 6 using synthetic test accounts.
        </p>
      </div>
      <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 text-body-md text-on-surface-variant">
        <strong>Official Emergency Information:</strong> In a real emergency in India, dial <strong>112</strong> directly from your phone dialer. SafeLocal does not dispatch emergency services.
      </div>
    </div>
  );
}

export function ModuleComingSoonPage({ title, phase }: { title: string; phase: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-8 flex flex-col gap-3">
        <span className="px-3 py-1 rounded-full bg-primary-tint text-primary text-label-sm self-start">{phase}</span>
        <h1 className="font-headline text-headline-md text-primary">{title}</h1>
        <p className="text-body-md text-on-surface-variant">
          This module is scheduled in the approved implementation plan and will connect to Firebase Auth, Firestore, and Cloud Functions v2.
        </p>
        <Link to="/" className="text-label-lg text-primary underline self-start pt-2">
          Return to Traveller Home
        </Link>
      </div>
    </div>
  );
}
