import { Link } from 'react-router-dom';
import { Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import type { Experience } from '../types/domain';

export function ExperienceCard({ experience }: { experience: Experience }) {
  return (
    <Link
      to={`/experiences/${experience.id}`}
      className="group bg-surface-lowest border border-outline-variant rounded-xl overflow-hidden hover:border-primary transition-colors flex flex-col"
    >
      <div className="relative aspect-[16/10] bg-surface-low overflow-hidden">
        <img
          src={experience.coverUrl}
          alt={experience.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface-lowest/95 text-primary text-label-sm border border-outline-variant">
          {experience.category}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-verified-container text-on-verified-container text-label-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Host
          </span>
          <span className="inline-flex items-center gap-1 text-label-md text-on-surface tabular-nums">
            <Star className="w-3.5 h-3.5 fill-warning text-warning" />
            {experience.host.rating} ({experience.host.reviewCount})
          </span>
        </div>

        <div>
          <h3 className="font-title text-title-md text-on-surface group-hover:text-primary line-clamp-2">
            {experience.title}
          </h3>
          <p className="text-body-md text-on-surface-variant mt-1">
            Hosted by <span className="font-semibold text-on-surface">{experience.host.name}</span>
          </p>
        </div>

        <div className="mt-auto pt-3 border-t border-outline-variant flex items-center justify-between text-body-md">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {experience.city}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {experience.durationHours}h
            </span>
          </div>
          <span className="font-title text-title-md text-primary tabular-nums">
            ₹{experience.priceInr.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </Link>
  );
}
