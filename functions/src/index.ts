import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { distanceBetween, geohashQueryBounds } from 'geofire-common';

admin.initializeApp();
const db = admin.firestore();
const geminiApiKey = defineSecret('GEMINI_API_KEY');

function requireAuth(auth: { uid: string; token: admin.auth.DecodedIdToken } | undefined) {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  return auth;
}

function requireAdmin(auth: { uid: string; token: admin.auth.DecodedIdToken } | undefined) {
  const verified = requireAuth(auth);
  if (verified.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Admin privileges required.');
  }
  return verified;
}

/**
 * Transactional reservation-only booking request (BR-008).
 */
export const createBookingRequest = onCall(async (request) => {
  const auth = requireAuth(request.auth);
  const { experienceId, slot, guests } = request.data as {
    experienceId: string;
    slot: string;
    guests: number;
  };

  if (!experienceId || !slot || !Number.isInteger(guests) || guests < 1) {
    throw new HttpsError('invalid-argument', 'Valid experienceId, slot, and guests count are required.');
  }

  return db.runTransaction(async (tx) => {
    const expRef = db.collection('experiences').doc(experienceId);
    const expSnap = await tx.get(expRef);
    if (!expSnap.exists) {
      throw new HttpsError('not-found', 'Experience not found.');
    }

    const exp = expSnap.data()!;
    if (exp.status !== 'published') {
      throw new HttpsError('failed-precondition', 'Experience is not published.');
    }

    const hostSnap = await tx.get(db.collection('hosts').doc(exp.hostId));
    if (!hostSnap.exists || hostSnap.data()?.verificationStatus !== 'approved') {
      throw new HttpsError('failed-precondition', 'Host is not approved.');
    }

    if ((exp.remainingSlots ?? 0) < guests) {
      throw new HttpsError('resource-exhausted', 'Insufficient remaining capacity.');
    }

    const bookingRef = db.collection('bookings').doc();
    tx.set(bookingRef, {
      experienceId,
      experienceTitle: exp.title,
      travellerId: auth.uid,
      hostId: exp.hostId,
      slot,
      guests,
      totalInr: (exp.priceInr ?? 0) * guests,
      status: 'requested',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { bookingId: bookingRef.id, status: 'requested' };
  });
});

/**
 * Host approves or declines a requested booking atomically.
 */
export const respondBookingRequest = onCall(async (request) => {
  const auth = requireAuth(request.auth);
  const { bookingId, decision } = request.data as {
    bookingId: string;
    decision: 'approved' | 'declined';
  };

  if (!bookingId || !['approved', 'declined'].includes(decision)) {
    throw new HttpsError('invalid-argument', 'Valid bookingId and decision are required.');
  }

  return db.runTransaction(async (tx) => {
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists) throw new HttpsError('not-found', 'Booking not found.');

    const booking = bookingSnap.data()!;
    if (booking.hostId !== auth.uid) {
      throw new HttpsError('permission-denied', 'Only the assigned host can respond.');
    }
    if (booking.status !== 'requested') {
      throw new HttpsError('failed-precondition', `Cannot transition from ${booking.status}.`);
    }

    if (decision === 'approved') {
      const expRef = db.collection('experiences').doc(booking.experienceId);
      const expSnap = await tx.get(expRef);
      const remaining = expSnap.data()?.remainingSlots ?? 0;
      if (remaining < booking.guests) {
        throw new HttpsError('resource-exhausted', 'Insufficient capacity to approve.');
      }
      tx.update(expRef, { remainingSlots: remaining - booking.guests });
    }

    tx.update(bookingRef, {
      status: decision,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { bookingId, status: decision };
  });
});

/**
 * Admin review of host application + mandatory audit log.
 */
export const reviewHostApplication = onCall(async (request) => {
  const auth = requireAdmin(request.auth);
  const { applicationId, decision, reason } = request.data as {
    applicationId: string;
    decision: 'approved' | 'needs_changes' | 'rejected';
    reason: string;
  };

  if (!applicationId || !['approved', 'needs_changes', 'rejected'].includes(decision) || !reason?.trim()) {
    throw new HttpsError('invalid-argument', 'applicationId, valid decision, and reason are required.');
  }

  await db.runTransaction(async (tx) => {
    const appRef = db.collection('hostApplications').doc(applicationId);
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) throw new HttpsError('not-found', 'Application not found.');

    const userId = appSnap.data()!.userId as string;
    tx.update(appRef, {
      status: decision,
      decisionReason: reason.trim(),
      reviewerId: auth.uid,
      reviewedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(
      db.collection('hosts').doc(userId),
      { verificationStatus: decision, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );

    const auditRef = db.collection('auditEvents').doc();
    tx.set(auditRef, {
      actorId: auth.uid,
      action: `host_application_${decision}`,
      targetType: 'hostApplication',
      targetId: applicationId,
      reason: reason.trim(),
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { applicationId, status: decision };
});

/**
 * Geohash-based guardian matching for SOS Demo (5 km -> 10 km, max 3 guardians).
 */
export const startSosDemo = onCall(async (request) => {
  const auth = requireAuth(request.auth);
  const { lat, lng, city } = request.data as { lat: number; lng: number; city: string };

  if (typeof lat !== 'number' || typeof lng !== 'number') {
    throw new HttpsError('invalid-argument', 'Synthetic lat/lng coordinates are required.');
  }

  const center: [number, number] = [lat, lng];
  const maxRadiusKm = 10;
  const bounds = geohashQueryBounds(center, maxRadiusKm * 1000);
  const freshnessCutoffMs = Date.now() - 30 * 60 * 1000;

  const candidateSnaps = await Promise.all(
    bounds.map(([start, end]) =>
      db
        .collection('hosts')
        .where('verificationStatus', '==', 'approved')
        .where('guardianAvailable', '==', true)
        .orderBy('geohash')
        .startAt(start)
        .endAt(end)
        .get()
    )
  );

  const matched: Array<{ hostId: string; distanceKm: number }> = [];
  const seen = new Set<string>();

  for (const snap of candidateSnaps) {
    for (const doc of snap.docs) {
      if (seen.has(doc.id)) continue;
      seen.add(doc.id);
      const data = doc.data();
      const lastSeenMs = data.lastSeen?.toMillis?.() ?? 0;
      if (lastSeenMs < freshnessCutoffMs) continue;
      if (typeof data.lat !== 'number' || typeof data.lng !== 'number') continue;

      const distKm = distanceBetween([data.lat, data.lng], center);
      if (distKm <= maxRadiusKm) {
        matched.push({ hostId: doc.id, distanceKm: Number(distKm.toFixed(2)) });
      }
    }
  }

  matched.sort((a, b) => a.distanceKm - b.distanceKm);
  const top3 = matched.slice(0, 3);

  const alertRef = db.collection('sosAlerts').doc();
  await alertRef.set({
    travellerId: auth.uid,
    city: city || 'Jaipur',
    status: 'notifying',
    isDemo: true,
    latestLocation: { lat, lng },
    notifiedGuardianIds: top3.map((m) => m.hostId),
    startedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { alertId: alertRef.id, notifiedGuardianIds: top3.map((m) => m.hostId) };
});

/**
 * AI Trip Planner proxy using Gemini API, grounded strictly in Firestore inventory.
 */
export const generateTripPlan = onCall({ secrets: [geminiApiKey] }, async (request) => {
  requireAuth(request.auth);
  const { city, days, budgetInr, interests } = request.data as {
    city: string;
    days: number;
    budgetInr: number;
    interests: string[];
  };

  const expSnap = await db
    .collection('experiences')
    .where('city', '==', city || 'Jaipur')
    .where('status', '==', 'published')
    .where('priceInr', '<=', budgetInr || 5000)
    .limit(10)
    .get();

  const validInventory = expSnap.docs.map((d) => ({
    id: d.id,
    title: d.data().title,
    category: d.data().category,
    priceInr: d.data().priceInr,
  }));
  const validIds = new Set(validInventory.map((i) => i.id));

  const key = geminiApiKey.value();
  if (!key) {
    throw new HttpsError('failed-precondition', 'GEMINI_API_KEY secret is not configured.');
  }

  const prompt = `Create a ${days || 2}-day solo women-friendly itinerary for ${city || 'Jaipur'} with interests: ${(interests || []).join(', ')}. Only reference bookable SafeLocal experiences from this exact JSON list (use exact id values): ${JSON.stringify(validInventory)}. Return strict JSON: {"days":[{"day":1,"summary":"...","recommendedExperienceIds":["..."]}]}`;

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }
  );

  if (!resp.ok) {
    throw new HttpsError('unavailable', 'AI provider temporarily unavailable.');
  }

  const payload = (await resp.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '{"days":[]}';
  const parsed = JSON.parse(rawText) as {
    days?: Array<{ day: number; summary: string; recommendedExperienceIds?: string[] }>;
  };

  // Reject any invented experience IDs not in Firestore inventory
  const sanitizedDays = (parsed.days ?? []).map((d) => ({
    day: d.day,
    summary: d.summary,
    recommendedExperienceIds: (d.recommendedExperienceIds ?? []).filter((id) => validIds.has(id)),
  }));

  return { days: sanitizedDays, inventory: validInventory };
});
