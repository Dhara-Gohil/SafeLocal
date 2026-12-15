import { Link } from 'react-router-dom';
import { Calendar, PlusCircle, ShieldAlert, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function HostDashboardPage() {
  const {
    user,
    experiences,
    bookings,
    activeSos,
    toggleGuardianAvailability,
    updateBookingStatus,
    toggleExperienceStatus,
    respondSosDemo,
  } = useAuth();

  const isApproved = user?.hostVerificationStatus === 'approved';
  const guardianOn = Boolean(user?.guardianAvailable);
  const targetGuardianId = activeSos?.notifiedGuardians[0]?.hostId ?? 'host-meera';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Header & Guardian Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-headline-lg text-primary">Host Dashboard</h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-label-sm capitalize ${
                isApproved
                  ? 'bg-verified-container text-on-verified-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {user?.hostVerificationStatus ?? 'unapplied'}
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant">
            Manage experiences, reservation requests, and optional Guardian availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!isApproved}
            onClick={() => void toggleGuardianAvailability()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-label-md transition-colors disabled:opacity-50 ${
              guardianOn
                ? 'bg-verified-container text-on-verified-container border-verified/30'
                : 'bg-surface-lowest text-on-surface border-outline-variant'
            }`}
          >
            {guardianOn ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            <span>Guardian Availability: {guardianOn ? 'Opted In' : 'Off'}</span>
          </button>

          <Link
            to="/host/experiences/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-label-md hover:opacity-90"
          >
            <PlusCircle className="w-4 h-4" /> Create Experience
          </Link>
        </div>
      </div>

      {/* Test SOS Inbox */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-sos" /> Test SOS Inbox
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-sos-container text-on-sos-container text-label-sm">
            DEMO / SIMULATION MODE
          </span>
        </div>

        {activeSos && activeSos.status !== 'resolved' && activeSos.status !== 'cancelled' ? (
          <div className="rounded-xl border border-sos/40 bg-sos-container/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-label-md font-semibold text-sos">{activeSos.id}</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-lowest text-on-surface text-label-sm capitalize">
                  {activeSos.status}
                </span>
              </div>
              <p className="font-title text-title-md text-on-surface">
                Traveller: {activeSos.travellerName} • {activeSos.syntheticLocationLabel}
              </p>
              <p className="text-body-md text-on-surface-variant">
                Simulated alert started {activeSos.startedAt}. Only assigned test guardians can respond.
              </p>
            </div>

            {activeSos.status === 'notifying' ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void respondSosDemo(targetGuardianId, 'declined')}
                  className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-label-md"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => void respondSosDemo(targetGuardianId, 'accepted')}
                  className="px-4 py-2 rounded-lg bg-verified text-on-primary text-label-md"
                >
                  Accept Demo Alert
                </button>
              </div>
            ) : (
              <span className="text-label-md text-verified font-semibold">
                {activeSos.acceptedByHostName
                  ? `Accepted by ${activeSos.acceptedByHostName}`
                  : `Status: ${activeSos.status}`}
              </span>
            )}
          </div>
        ) : (
          <p className="text-body-md text-on-surface-variant">
            No active test SOS alerts. Trigger one from the <Link to="/sos-demo" className="text-primary underline">SOS Demo</Link> page to test guardian response.
          </p>
        )}
      </section>

      {/* Booking Requests */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
          <Calendar className="w-5 h-5" /> Reservation Requests
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Ref</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Traveller</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Experience &amp; Slot</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Total</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Status</th>
                <th className="px-4 py-3 text-label-md text-on-surface-variant">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-label-md">{b.id}</td>
                  <td className="px-4 py-3 text-body-md font-semibold">{b.travellerName}</td>
                  <td className="px-4 py-3 text-body-md">
                    <div>{b.experienceTitle}</div>
                    <div className="text-label-sm text-on-surface-variant">{b.slot}</div>
                  </td>
                  <td className="px-4 py-3 text-body-md tabular-nums">₹{b.totalInr.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full bg-primary-tint text-primary text-label-sm capitalize">
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {b.status === 'requested' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b.id, 'approved')}
                            className="px-3 py-1 rounded bg-verified text-on-primary text-label-sm"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b.id, 'declined')}
                            className="px-3 py-1 rounded border border-outline-variant text-label-sm"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {b.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => void updateBookingStatus(b.id, 'completed')}
                          className="px-3 py-1 rounded bg-primary text-on-primary text-label-sm"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* My Experiences */}
      <section className="flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-verified" /> Managed Experiences ({experiences.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {experiences.map((exp) => (
            <div key={exp.id} className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-2 justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-primary">{exp.category}</span>
                  <span className="text-label-sm capitalize px-2 py-0.5 rounded-full bg-surface-low">{exp.status}</span>
                </div>
                <h3 className="font-title text-title-md text-on-surface mt-1">{exp.title}</h3>
                <p className="text-body-md text-on-surface-variant">
                  ₹{exp.priceInr.toLocaleString('en-IN')} • {exp.durationHours}h • Cap {exp.capacity}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Link
                  to={`/host/experiences/${exp.id}/edit`}
                  className="px-3 py-1 rounded-lg border border-outline-variant text-label-sm hover:bg-surface-low"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    void toggleExperienceStatus(
                      exp.id,
                      exp.status === 'published' ? 'unpublished' : 'published'
                    )
                  }
                  className="px-3 py-1 rounded-lg border border-outline-variant text-label-sm hover:bg-surface-low"
                >
                  {exp.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
