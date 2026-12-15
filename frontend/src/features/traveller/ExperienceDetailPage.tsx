import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Flag, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import type { ModerationReport } from '../../types/domain';

export function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, experiences, reviews, submitBookingRequest, submitReport, submitReview, blockUser } = useAuth();
  const experience = experiences.find((e) => e.id === id) ?? experiences[0];
  const expReviews = experience
    ? reviews.filter((r) => r.experienceId === experience.id)
    : [];
  const isHostBlocked = experience ? (user?.blockedIds ?? []).includes(experience.hostId) : false;

  const [selectedSlot, setSelectedSlot] = useState(experience?.scheduleSlots[0] ?? '');
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState('');
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState<ModerationReport['category']>('Safety Concern');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  if (!experience) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center flex flex-col gap-3">
        <p className="font-title text-title-lg text-primary">Experience not found</p>
        <Link to="/explore" className="text-label-lg text-primary underline">
          Back to Explore
        </Link>
      </div>
    );
  }

  const activeSlot = selectedSlot || experience.scheduleSlots[0] || '';

  const handleBook = async () => {
    setBookingError('');
    if (!user) {
      setBookingError('Please sign in first to submit a booking request.');
      return;
    }
    if (isHostBlocked) {
      setBookingError('You have blocked this host. Unblock them in Profile to book.');
      return;
    }
    try {
      setBookingBusy(true);
      const booking = await submitBookingRequest({
        experienceId: experience.id,
        experienceTitle: experience.title,
        travellerId: user.id,
        travellerName: user.name,
        hostId: experience.hostId,
        hostName: experience.host.name,
        slot: activeSlot,
        guests,
        totalInr: experience.priceInr * guests,
        notes,
      });
      setConfirmedBookingId(booking.id);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Could not submit booking.');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleReportSubmit = async () => {
    if (!reportDesc.trim()) return;
    await submitReport({
      category: reportCategory,
      targetLabel: `Experience: ${experience.title} (${experience.host.name})`,
      description: reportDesc.trim(),
    });
    setReportSubmitted(true);
    setReportDesc('');
  };

  const handleBlockHost = async () => {
    if (!user) return;
    await blockUser(experience.hostId);
    setReportSubmitted(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reviewComment.trim()) return;
    await submitReview({
      experienceId: experience.id,
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
    setReviewSuccess(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link to="/explore" className="inline-flex items-center gap-2 text-label-lg text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Explore
        </Link>

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant text-label-md text-on-surface-variant hover:text-sos"
        >
          <Flag className="w-4 h-4" /> Report / Block
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="rounded-2xl overflow-hidden bg-surface-low aspect-[16/9] border border-outline-variant">
            <img src={experience.coverUrl} alt={experience.title} className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 text-label-md text-on-surface-variant">
              <span>{experience.category} • {experience.city}</span>
              <span className="inline-flex items-center gap-1 text-on-surface tabular-nums">
                <Star className="w-4 h-4 fill-warning text-warning" />
                {experience.host.rating} ({experience.host.reviewCount} reviews)
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-primary">{experience.title}</h1>
            <p className="text-body-lg text-on-surface-variant">{experience.description}</p>
          </div>

          {/* Host Profile Card */}
          <section className="bg-surface-lowest border border-outline-variant rounded-xl p-6 flex flex-col sm:flex-row gap-4 items-start">
            <img
              src={experience.host.avatarUrl}
              alt={experience.host.name}
              className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
            />
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-title text-title-lg text-on-surface">Hosted by {experience.host.name}</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-verified-container text-on-verified-container text-label-sm">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Guardian-Host
                </span>
              </div>
              <p className="text-body-md text-on-surface-variant">{experience.host.bio}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {experience.host.badges.map((badge) => (
                  <span key={badge} className="px-2.5 py-1 rounded-full bg-surface-low text-label-sm text-on-surface">
                    {badge}
                  </span>
                ))}
                <span className="px-2.5 py-1 rounded-full bg-surface-low text-label-sm text-on-surface">
                  Contact masked until confirmed
                </span>
              </div>
            </div>
          </section>

          {/* Meeting Point & Inclusions */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-2">
              <h3 className="font-title text-title-md text-primary inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> Meeting Point
              </h3>
              <p className="text-body-md font-semibold text-on-surface">{experience.meetingPoint}</p>
              <p className="text-body-md text-on-surface-variant">{experience.meetingPointNotes}</p>
            </div>

            <div className="bg-surface-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-2">
              <h3 className="font-title text-title-md text-primary inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> What&apos;s Included
              </h3>
              <ul className="flex flex-col gap-1.5 text-body-md text-on-surface-variant">
                {experience.inclusions.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Reviews */}
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-primary">Traveller Reviews</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {expReviews.map((rev) => (
                <article key={rev.id} className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">{rev.authorName}</span>
                    <span className="text-label-sm text-on-surface-variant">{rev.dateLabel}</span>
                  </div>
                  <p className="text-body-md text-on-surface-variant">“{rev.comment}”</p>
                </article>
              ))}
            </div>

            {user && (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-surface-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-primary">Leave a Review</span>
                  <select
                    aria-label="Rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-body-md"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>{r} ★</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => { setReviewComment(e.target.value); setReviewSuccess(false); }}
                  placeholder="Share your experience..."
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
                  required
                />
                <div className="flex items-center justify-between">
                  {reviewSuccess ? (
                    <span className="text-label-md text-verified">Review saved!</span>
                  ) : <span />}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md"
                  >
                    Post Review
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* Sticky Booking Request Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-baseline justify-between border-b border-outline-variant pb-3">
              <div>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  ₹{experience.priceInr.toLocaleString('en-IN')}
                </span>
                <span className="text-body-md text-on-surface-variant"> / traveller</span>
              </div>
              <span className="text-label-sm text-verified">{experience.remainingSlots} slots left</span>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-on-surface">Select Schedule Slot</span>
              <select
                value={activeSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              >
                {experience.scheduleSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-on-surface">Travellers</span>
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              >
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'traveller' : 'travellers'}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-on-surface">Note for Host (optional)</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Dietary preferences or arrival note..."
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              />
            </label>

            <div className="rounded-lg bg-surface-low p-3 text-label-sm text-on-surface-variant">
              <strong className="text-on-surface">Reservation Request Only:</strong> No online payment is collected in this MVP. Host approval is required.
            </div>

            {bookingError && (
              <p className="text-body-md text-sos">{bookingError}</p>
            )}

            {confirmedBookingId ? (
              <div className="rounded-xl bg-verified-container text-on-verified-container p-4 flex flex-col gap-1">
                <span className="font-title text-title-md">Request Submitted!</span>
                <span className="font-mono text-label-md">Ref: {confirmedBookingId}</span>
                <span className="text-body-md">Status: Requested (awaiting {experience.host.name}&apos;s approval).</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={bookingBusy}
                onClick={() => void handleBook()}
                className="w-full py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
              >
                {bookingBusy
                  ? 'Submitting...'
                  : `Request Booking • ₹${(experience.priceInr * guests).toLocaleString('en-IN')}`}
              </button>
            )}

            <p className="text-label-sm text-on-surface-variant">{experience.cancellationTerms}</p>
          </div>
        </aside>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-surface-lowest rounded-2xl max-w-md w-full p-6 flex flex-col gap-4">
            <h3 className="font-title text-title-lg text-primary">Report or Block</h3>
            {reportSubmitted ? (
              <p className="text-body-md text-verified">Report logged for Admin moderation review.</p>
            ) : (
              <>
                <p className="text-body-md text-on-surface-variant">
                  Flag unsafe behaviour or inaccurate listing details. Reports are reviewed by SafeLocal admins.
                </p>
                <select
                  aria-label="Report category"
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as ModerationReport['category'])}
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
                >
                  <option value="Safety Concern">Safety Concern</option>
                  <option value="Misleading Listing">Misleading Listing</option>
                  <option value="Harassment">Harassment</option>
                  <option value="Spam">Spam</option>
                </select>
                <textarea
                  rows={3}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe the concern..."
                  className="rounded-lg border border-outline-variant p-3 text-body-md"
                />
              </>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setReportOpen(false); setReportSubmitted(false); }}
                className="px-4 py-2 rounded-lg border border-outline-variant text-label-md"
              >
                Close
              </button>
              {!reportSubmitted && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleBlockHost()}
                    className="px-4 py-2 rounded-lg border border-sos text-sos text-label-md"
                  >
                    Block Host
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReportSubmit()}
                    className="px-4 py-2 rounded-lg bg-sos text-on-sos text-label-md"
                  >
                    Submit Report
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
