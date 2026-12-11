import React, { useState } from 'react';
import { Lock, Plus, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function EmergencyContactsPage() {
  const { contacts, addContact, removeContact, toggleContactConsent } = useAuth();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Friend');
  const [rawDigits, setRawDigits] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || rawDigits.trim().length < 4) return;
    const last4 = rawDigits.trim().slice(-4);
    addContact({
      name: name.trim(),
      relationship,
      maskedContact: `+91 ••••• •${last4}`,
      consentGranted: true,
    });
    setName('');
    setRawDigits('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-primary inline-flex items-center gap-2">
          <Users className="w-6 h-6" /> Emergency Contacts
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Manage trusted contacts for controlled portfolio demo notifications.
        </p>
      </div>

      <div className="rounded-xl bg-primary-tint text-primary p-4 text-body-md flex items-center gap-2">
        <Lock className="w-4 h-4 shrink-0" />
        <span>
          Contact details are masked in the UI, never exposed publicly, and used only in controlled test workflows with explicit consent.
        </span>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <label className="sm:col-span-4 flex flex-col gap-1">
          <span className="text-label-md">Contact Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Meera's Sister"
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>
        <label className="sm:col-span-3 flex flex-col gap-1">
          <span className="text-label-md">Relationship</span>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>
        <label className="sm:col-span-3 flex flex-col gap-1">
          <span className="text-label-md">Test Phone (last 4 shown)</span>
          <input
            type="text"
            value={rawDigits}
            onChange={(e) => setRawDigits(e.target.value)}
            placeholder="9876543210"
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md font-mono"
            required
          />
        </label>
        <button
          type="submit"
          className="sm:col-span-2 py-2.5 px-3 rounded-lg bg-primary text-on-primary text-label-md inline-flex items-center justify-center gap-1"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="grid gap-3">
        {contacts.map((c) => (
          <div
            key={c.id}
            className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">{c.name}</p>
              <p className="text-body-md text-on-surface-variant">
                {c.relationship} • <span className="font-mono">{c.maskedContact}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleContactConsent(c.id)}
                className={`px-3 py-1 rounded-full text-label-sm ${
                  c.consentGranted
                    ? 'bg-verified-container text-on-verified-container'
                    : 'bg-surface-high text-on-surface-variant'
                }`}
              >
                {c.consentGranted ? 'Consent Granted' : 'Consent Paused'}
              </button>
              <button
                type="button"
                onClick={() => removeContact(c.id)}
                aria-label={`Remove ${c.name}`}
                className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:text-sos"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
