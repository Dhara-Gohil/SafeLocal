import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';

export function AiTripPlannerPage() {
  const { experiences } = useAuth();
  const [city, setCity] = useState('Jaipur');
  const [days, setDays] = useState(2);
  const [budgetInr, setBudgetInr] = useState(3500);
  const [interests, setInterests] = useState<string[]>(['Heritage Walks', 'Craft & Textile']);
  const [preferences, setPreferences] = useState(
    'Daylight walks, well-lit evening bazaars, women-hosted craft studios.'
  );
  const [planSeed, setPlanSeed] = useState(1);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((i) => i !== tag) : [...prev, tag]
    );
  };

  // Ground recommendations strictly in eligible published experiences
  const groundedExperiences = experiences.filter(
    (e) =>
      e.city === city &&
      e.status === 'published' &&
      e.host.verificationStatus === 'approved' &&
      e.priceInr <= budgetInr
  );

  const day1Exp = groundedExperiences[0];
  const day2Exp = groundedExperiences[1] ?? groundedExperiences[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-primary inline-flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-secondary" /> AI Trip Planner
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Generate a structured itinerary grounded in real SafeLocal verified experiences.
        </p>
      </div>

      <div className="rounded-xl bg-warning-container text-on-warning-container p-4 text-body-md flex items-start gap-2">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <span>
          <strong>AI Disclaimer:</strong> AI-generated travel and safety suggestions are advisory only and may be incomplete or inaccurate. SafeLocal never invents bookable hosts—linked experiences come strictly from verified database inventory.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Inputs */}
        <aside className="lg:col-span-4 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Destination City</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            >
              <option value="Jaipur">Jaipur, Rajasthan</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Days</span>
              <input
                type="number"
                min={1}
                max={5}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Max Budget (₹)</span>
              <input
                type="number"
                min={500}
                step={250}
                value={budgetInr}
                onChange={(e) => setBudgetInr(Number(e.target.value))}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-label-md">Interests</span>
            <div className="flex flex-wrap gap-2">
              {['Heritage Walks', 'Craft & Textile', 'Food & Chai'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleInterest(tag)}
                  className={`px-3 py-1 rounded-full text-label-sm border ${
                    interests.includes(tag)
                      ? 'bg-primary-tint text-primary border-primary'
                      : 'bg-surface-low text-on-surface border-outline-variant'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-md">Pace &amp; Preferences</span>
            <textarea
              rows={3}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            />
          </label>

          <button
            type="button"
            onClick={() => setPlanSeed((s) => s + 1)}
            className="w-full py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 inline-flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Regenerate Itinerary
          </button>
        </aside>

        {/* Right Itinerary */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-md text-primary">
                Your {days}-Day {city} Plan (v{planSeed})
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Assumptions: Daylight-first pacing • Budget ≤ ₹{budgetInr.toLocaleString('en-IN')}/exp • {interests.join(', ') || 'General'}
              </p>
            </div>
          </div>

          {Array.from({ length: days }).map((_, idx) => {
            const matched = idx === 0 ? day1Exp : day2Exp;
            return (
              <article
                key={idx}
                className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                  <h3 className="font-title text-title-lg text-primary">
                    Day {idx + 1} — {idx === 0 ? 'Amer & Heritage Courtyards' : 'Artisan Studios & Bazaars'}
                  </h3>
                  <span className="font-mono text-label-md text-on-surface-variant">06:30 – 17:30</span>
                </div>

                {matched ? (
                  <div className="rounded-xl border border-outline-variant bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={matched.coverUrl}
                        alt={matched.title}
                        className="w-20 h-16 rounded-lg object-cover shrink-0"
                      />
                      <div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-verified-container text-on-verified-container text-label-sm">
                          <ShieldCheck className="w-3 h-3" /> Verified SafeLocal • {matched.host.name}
                        </span>
                        <h4 className="font-title text-title-md text-on-surface mt-1">{matched.title}</h4>
                        <p className="text-body-md text-on-surface-variant tabular-nums">
                          {matched.durationHours}h • ₹{matched.priceInr.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/experiences/${matched.id}`}
                      className="px-4 py-2 rounded-lg bg-secondary text-on-secondary text-label-md shrink-0 text-center"
                    >
                      Request Slot
                    </Link>
                  </div>
                ) : (
                  <p className="text-body-md text-on-surface-variant">
                    No published experiences match your ₹{budgetInr} budget filter. Try increasing your budget.
                  </p>
                )}

                <div className="pl-4 border-l-2 border-outline-variant text-body-md text-on-surface-variant">
                  <strong className="text-on-surface">Afternoon Suggestion:</strong> Relaxed cafe &amp; museum visit in well-trafficked C-Scheme / Johari Bazaar before dusk.
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
