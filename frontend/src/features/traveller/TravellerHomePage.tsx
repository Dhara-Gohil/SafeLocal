import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, ShieldAlert, ShieldCheck, Sparkles, Info } from 'lucide-react';
import { ExperienceCard } from '../../components/ExperienceCard';
import { Select } from '../../components/ui/select';
import { useAuth } from '../../app/AuthContext';

export function TravellerHomePage() {
  const { user, hosts, bookings, experiences, updateBookingStatus } = useAuth();
  const [city, setCity] = useState(user?.city ?? 'Jaipur');
  const [locationStatus, setLocationStatus] = useState<'off' | 'granted' | 'denied'>('off');
  const [coordsLabel, setCoordsLabel] = useState('');

  const blockedIds = user?.blockedIds ?? [];
  const availableGuardians = hosts.filter(
    (h) =>
      h.city === city &&
      h.verificationStatus === 'approved' &&
      h.guardianAvailable &&
      !blockedIds.includes(h.id)
  );

  const cityExperiences = experiences.filter(
    (e) => e.city === city && e.status === 'published' && !blockedIds.includes(e.hostId)
  );

  const handleRequestLocation = () => {
    if (locationStatus === 'granted') {
      setLocationStatus('off');
      setCoordsLabel('');
      return;
    }
    if (!('geolocation' in navigator)) {
      setLocationStatus('denied');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationStatus('granted');
        setCoordsLabel(`${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`);
      },
      () => {
        setLocationStatus('denied');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
      {/* Top context bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-lowest border border-outline-variant">
            <MapPin className="w-4 h-4 text-primary" />
            <Select
              aria-label="Select city"
              variant="ghost"
              value={city}
              onValueChange={setCity}
              options={[
                { value: 'Jaipur', label: 'Jaipur, Rajasthan' },
                { value: 'Udaipur', label: 'Udaipur (Coming Soon)' },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={handleRequestLocation}
            title="Optional: share approximate location for nearby guardian discovery"
            className={`px-3 py-1.5 rounded-full text-label-sm border transition-colors ${
              locationStatus === 'granted'
                ? 'bg-verified-container text-on-verified-container border-verified/30'
                : locationStatus === 'denied'
                ? 'bg-warning-container text-on-warning-container border-warning/30'
                : 'bg-surface-low text-on-surface-variant border-outline-variant'
            }`}
          >
            {locationStatus === 'granted'
              ? `Location: Ready (${coordsLabel})`
              : locationStatus === 'denied'
              ? 'Location: Denied (Non-location features active)'
              : 'Location: Off (Tap to allow)'}
          </button>
        </div>

        <Link
          to="/sos-demo"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sos-container text-on-sos-container border border-sos/30 text-label-md hover:opacity-90"
        >
          <ShieldAlert className="w-4 h-4 text-sos" />
          <span>Safety Tools / SOS Demo</span>
        </Link>
      </div>

      {/* Hero */}
      <section className="bg-primary text-on-primary rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-on-primary/10 text-label-sm self-start">
            <ShieldCheck className="w-4 h-4" /> Verified local women hosts
          </span>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-balance">
            Explore {city} like a local, with a local looking out for you.
          </h1>
          <p className="text-body-lg text-on-primary/85 max-w-2xl">
            Discover small-group heritage walks, craft workshops, and food trails hosted by vetted local women—plus AI trip planning and simulated safety tools.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Experiences</span>
            </Link>
            <Link
              to="/planner"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-on-primary text-primary font-label text-label-lg hover:opacity-90"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Trip Planner</span>
            </Link>
          </div>
        </div>

        {/* Nearby Guardian Availability Card */}
        <div className="lg:col-span-5 bg-surface-lowest text-on-surface rounded-xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-primary">Nearby Guardian Availability</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-verified-container text-on-verified-container text-label-sm">
              {availableGuardians.length} Opted-In (Demo)
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant">
            {availableGuardians.length > 0
              ? `${availableGuardians.length} verified Guardian-hosts are currently opted in near ${city} for simulated safety alerts.`
              : `No Guardian-hosts are currently opted in for ${city}.`}
          </p>
          <div className="rounded-lg bg-warning-container text-on-warning-container p-3 text-label-sm flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Guardian availability is opt-in and never guaranteed. SOS features are a portfolio demo—not a substitute for 112 or emergency services.
            </span>
          </div>
        </div>
      </section>

      {/* Active Bookings Snapshot */}
      {bookings.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-md text-primary">Your Reservation Requests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="font-mono text-label-sm text-on-surface-variant">{b.id}</span>
                  <h3 className="font-title text-title-md text-on-surface">{b.experienceTitle}</h3>
                  <p className="text-body-md text-on-surface-variant">
                    {b.slot} • Hosted by {b.hostName}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-primary-tint text-primary text-label-sm capitalize">
                    {b.status}
                  </span>
                  {(b.status === 'requested' || b.status === 'approved') && (
                    <button
                      type="button"
                      onClick={() => void updateBookingStatus(b.id, 'cancelled')}
                      className="px-2.5 py-1 rounded-lg border border-outline-variant text-label-sm text-sos hover:bg-sos-container/40"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Experiences */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-headline-md text-primary">Featured in {city}</h2>
            <p className="text-body-md text-on-surface-variant">Published by admin-approved local hosts</p>
          </div>
          <Link to="/explore" className="text-label-lg text-primary underline">
            View all
          </Link>
        </div>

        {cityExperiences.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cityExperiences.map((exp) => (
              <ExperienceCard key={exp.id} experience={exp} />
            ))}
          </div>
        ) : (
          <div className="bg-surface-lowest border border-outline-variant rounded-xl p-8 text-center">
            <p className="font-title text-title-md text-primary">No published experiences in {city} yet</p>
            <p className="text-body-md text-on-surface-variant mt-1">
              Sign in as an Admin and click &quot;Seed Initial Demo Data&quot; in Admin Verification, or switch back to Jaipur.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
