import { httpsCallable } from 'firebase/functions';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';
import { db, functions, storage } from '../lib/firebase';

export async function callCreateBookingRequest(payload: {
  experienceId: string;
  slot: string;
  guests: number;
}) {
  if (!functions) throw new Error('Firebase Functions not initialized');
  const fn = httpsCallable<typeof payload, { bookingId: string; status: string }>(
    functions,
    'createBookingRequest'
  );
  const res = await fn(payload);
  return res.data;
}

export async function callRespondBookingRequest(payload: {
  bookingId: string;
  decision: 'approved' | 'declined';
}) {
  if (!functions) throw new Error('Firebase Functions not initialized');
  const fn = httpsCallable<typeof payload, { bookingId: string; status: string }>(
    functions,
    'respondBookingRequest'
  );
  const res = await fn(payload);
  return res.data;
}

export async function callReviewHostApplication(payload: {
  applicationId: string;
  decision: 'approved' | 'needs_changes' | 'rejected';
  reason: string;
}) {
  if (!functions) throw new Error('Firebase Functions not initialized');
  const fn = httpsCallable<typeof payload, { applicationId: string; status: string }>(
    functions,
    'reviewHostApplication'
  );
  const res = await fn(payload);
  return res.data;
}

export async function callStartSosDemo(payload: {
  lat: number;
  lng: number;
  city: string;
}) {
  if (!functions) throw new Error('Firebase Functions not initialized');
  const fn = httpsCallable<typeof payload, { alertId: string; notifiedGuardianIds: string[] }>(
    functions,
    'startSosDemo'
  );
  const res = await fn(payload);
  return res.data;
}

export async function callGenerateTripPlan(payload: {
  city: string;
  days: number;
  budgetInr: number;
  interests: string[];
}) {
  if (!functions) throw new Error('Firebase Functions not initialized');
  const fn = httpsCallable<
    typeof payload,
    {
      days: Array<{ day: number; summary: string; recommendedExperienceIds: string[] }>;
      inventory: Array<{ id: string; title: string; category: string; priceInr: number }>;
    }
  >(functions, 'generateTripPlan');
  const res = await fn(payload);
  return res.data;
}

export async function fetchPublishedExperiences(city: string) {
  if (!db) return [];
  const q = query(
    collection(db, 'experiences'),
    where('city', '==', city),
    where('status', '==', 'published')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function uploadSyntheticHostDoc(userId: string, file: File) {
  if (!storage) throw new Error('Firebase Storage not initialized');
  const docRef = ref(storage, `host-applications/${userId}/${Date.now()}_${file.name}`);
  const result = await uploadBytes(docRef, file);
  return result.metadata.fullPath;
}
