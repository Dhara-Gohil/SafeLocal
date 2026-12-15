import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, PlusCircle, Save } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { Select } from '../../components/ui/select';
import type { Experience } from '../../types/domain';

export function CreateExperiencePage() {
  const { id } = useParams<{ id: string }>();
  const { user, experiences, addExperience, updateExperience } = useAuth();
  const navigate = useNavigate();

  const existing = id ? experiences.find((e) => e.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<Experience['category']>(
    existing?.category ?? 'Heritage Walks'
  );
  const [description, setDescription] = useState(existing?.description ?? '');
  const [priceInr, setPriceInr] = useState(existing?.priceInr ?? 1500);
  const [durationHours, setDurationHours] = useState(existing?.durationHours ?? 2.5);
  const [capacity, setCapacity] = useState(existing?.capacity ?? 4);
  const [meetingPoint, setMeetingPoint] = useState(existing?.meetingPoint ?? '');
  const [scheduleSlot, setScheduleSlot] = useState(
    existing?.scheduleSlots[0] ?? 'Sun, Dec 20 • 07:00 AM'
  );

  const isApproved = user?.hostVerificationStatus === 'approved';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApproved) return;
    const payload = {
      title,
      category,
      description,
      priceInr,
      durationHours,
      capacity,
      meetingPoint,
      scheduleSlot,
    };
    if (existing) {
      await updateExperience(existing.id, payload);
    } else {
      await addExperience(payload);
    }
    navigate('/host');
  };

  if (!isApproved) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-warning-container text-on-warning-container rounded-2xl p-6 flex items-start gap-3">
          <Lock className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h1 className="font-title text-title-lg">Host Approval Required</h1>
            <p className="text-body-md mt-1">
              Only admin-approved hosts can publish experiences (`BR-001`). Submit your application and approve it in the Admin portal first.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <h1 className="font-headline text-headline-lg text-primary">
        {existing ? 'Edit Experience' : 'Create New Experience'}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1">
          <span className="text-label-md">Experience Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Bapu Bazaar Textile & Chai Walk"
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-label-md">Category</span>
            <Select
              aria-label="Category"
              value={category}
              onValueChange={(val) => setCategory(val as Experience['category'])}
              options={[
                { value: 'Heritage Walks', label: 'Heritage Walks' },
                { value: 'Craft & Textile', label: 'Craft & Textile' },
                { value: 'Food & Chai', label: 'Food & Chai' },
                { value: 'Markets & Art', label: 'Markets & Art' },
              ]}
              className="w-full"
            />
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-md">Price per Traveller (INR ₹)</span>
            <input
              type="number"
              min={0}
              value={priceInr}
              onChange={(e) => setPriceInr(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md tabular-nums"
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Duration (hours)</span>
            <input
              type="number"
              step={0.5}
              min={1}
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-label-md">Max Group Capacity</span>
            <input
              type="number"
              min={1}
              max={10}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
              required
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-label-md">Public Landmark Meeting Point</span>
          <input
            type="text"
            value={meetingPoint}
            onChange={(e) => setMeetingPoint(e.target.value)}
            placeholder="e.g., Albert Hall Museum Main Gate"
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md">Initial Schedule Slot</span>
          <input
            type="text"
            value={scheduleSlot}
            onChange={(e) => setScheduleSlot(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md">Description</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md"
            required
          />
        </label>

        <button
          type="submit"
          className="self-start inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          {existing ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
          <span>{existing ? 'Save Changes' : 'Save & Publish Experience'}</span>
        </button>
      </form>
    </div>
  );
}
