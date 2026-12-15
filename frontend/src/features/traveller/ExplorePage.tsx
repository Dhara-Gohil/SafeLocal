import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { ExperienceCard } from '../../components/ExperienceCard';

export function ExplorePage() {
  const { user, experiences } = useAuth();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [category, setCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [maxDuration, setMaxDuration] = useState<number>(6);

  const filtered = useMemo(() => {
    const blocked = user?.blockedIds ?? [];
    return experiences.filter((exp) => {
      if (exp.status !== 'published' || exp.host.verificationStatus !== 'approved') return false;
      if (blocked.includes(exp.hostId)) return false;
      if (city !== 'All' && exp.city !== city) return false;
      if (category !== 'All' && exp.category !== category) return false;
      if (exp.priceInr > maxPrice) return false;
      if (exp.durationHours > maxDuration) return false;
      if (
        query.trim() &&
        !`${exp.title} ${exp.description} ${exp.host.name}`.toLowerCase().includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [experiences, user?.blockedIds, query, city, category, maxPrice, maxDuration]);

  const resetFilters = () => {
    setQuery('');
    setCity('All');
    setCategory('All');
    setMaxPrice(3000);
    setMaxDuration(6);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg text-primary">Explore Verified Experiences</h1>
        <p className="text-body-md text-on-surface-variant">
          Only admin-approved Guardian-hosts can publish experiences on SafeLocal.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search heritage walks, block printing, host name..."
              className="w-full rounded-lg border border-outline-variant bg-surface px-9 py-2 text-body-md focus:outline-none focus:border-primary"
            />
          </div>

          <select
            aria-label="Filter by city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="md:col-span-2 rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
          >
            <option value="All">All Cities</option>
            <option value="Jaipur">Jaipur</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-3 rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
          >
            <option value="All">All Categories</option>
            <option value="Heritage Walks">Heritage Walks</option>
            <option value="Craft & Textile">Craft &amp; Textile</option>
            <option value="Food & Chai">Food &amp; Chai</option>
          </select>

          <select
            aria-label="Filter by max duration"
            value={maxDuration}
            onChange={(e) => setMaxDuration(Number(e.target.value))}
            className="md:col-span-2 rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
          >
            <option value={6}>Any Duration</option>
            <option value={2}>Up to 2 hrs</option>
            <option value={3}>Up to 3 hrs</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-outline-variant">
          <label className="flex items-center gap-3 text-label-md text-on-surface">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>Max Price: ₹{maxPrice.toLocaleString('en-IN')}</span>
            <input
              type="range"
              min={500}
              max={3000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-primary"
            />
          </label>

          <span className="text-body-md text-on-surface-variant">
            Showing <strong className="text-on-surface">{filtered.length}</strong> experiences
          </span>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((exp) => (
            <ExperienceCard key={exp.id} experience={exp} />
          ))}
        </div>
      ) : (
        <div className="bg-surface-lowest border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <p className="font-title text-title-lg text-primary">No matching experiences found</p>
          <p className="text-body-md text-on-surface-variant max-w-md">
            Try widening your price range or clearing your search filters to see all verified Jaipur experiences.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
