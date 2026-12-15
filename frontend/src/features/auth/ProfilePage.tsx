import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldOff, User } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function ProfilePage() {
  const { user, hosts, updateProfileFields, unblockUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [city, setCity] = useState(user?.city ?? 'Jaipur');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center flex flex-col gap-3">
        <p className="font-title text-title-lg text-primary">Sign in to view your profile</p>
        <Link to="/login" className="text-label-lg text-primary underline">
          Go to Sign In
        </Link>
      </div>
    );
  }

  const blockedIds = user.blockedIds ?? [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }
    try {
      await updateProfileFields({ name: name.trim(), city: city.trim() || 'Jaipur' });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-headline-lg text-primary inline-flex items-center gap-2">
          <User className="w-6 h-6" /> My Profile
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Update your display name and default city. Role flags and verification status are managed by admins.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSave(e)}
        className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setSaved(false); }}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Default City</span>
            <input
              type="text"
              value={city}
              onChange={(e) => { setCity(e.target.value); setSaved(false); }}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>
        </div>

        <div className="text-body-md text-on-surface-variant flex flex-wrap gap-4 pt-1">
          <span><strong>Email:</strong> {user.email}</span>
          <span><strong>Roles:</strong> {user.roles.join(', ')}</span>
          <span><strong>Host Status:</strong> {user.hostVerificationStatus}</span>
        </div>

        {error && <p className="text-body-md text-sos">{error}</p>}
        {saved && (
          <p className="text-body-md text-verified inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Profile changes saved.
          </p>
        )}

        <button
          type="submit"
          className="self-start px-5 py-2.5 rounded-lg bg-primary text-on-primary text-label-md hover:opacity-90"
        >
          Save Profile
        </button>
      </form>

      {/* Blocked Users */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
          <ShieldOff className="w-5 h-5" /> Blocked Hosts ({blockedIds.length})
        </h2>
        {blockedIds.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">
            You have not blocked any hosts. Blocked hosts&apos; experiences are hidden from your Explore and Home feeds.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {blockedIds.map((id) => {
              const host = hosts.find((h) => h.id === id);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-outline-variant p-3"
                >
                  <span className="text-body-md font-semibold">{host?.name ?? id}</span>
                  <button
                    type="button"
                    onClick={() => void unblockUser(id)}
                    className="px-3 py-1 rounded-lg border border-outline-variant text-label-sm hover:bg-surface-low"
                  >
                    Unblock
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
