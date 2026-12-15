import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type {
  AppNotification,
  AuditEvent,
  BookingRequest,
  BookingStatus,
  EmergencyContact,
  Experience,
  HostApplication,
  HostSummary,
  HostVerificationStatus,
  ModerationReport,
  Review,
  SosAlert,
  UserProfile,
} from '../types/domain';
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_BOOKINGS,
  INITIAL_CONTACTS,
  INITIAL_HOST_APPLICATIONS,
  INITIAL_REPORTS,
  MOCK_EXPERIENCES,
  MOCK_HOSTS,
  MOCK_REVIEWS,
} from './mockData';

const nowLabel = () =>
  new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function requireDb() {
  if (!db) throw new Error('Firestore is not initialized.');
  return db;
}

function requireAuthClient() {
  if (!auth) throw new Error('Firebase Auth is not initialized.');
  return auth;
}

export async function signInOrRegisterWithEmail(params: {
  email: string;
  password: string;
  name: string;
  isRegister: boolean;
}) {
  const authClient = requireAuthClient();
  if (params.isRegister) {
    const cred = await createUserWithEmailAndPassword(authClient, params.email, params.password);
    if (params.name.trim()) {
      await updateProfile(cred.user, { displayName: params.name.trim() });
    }
    return cred.user;
  }
  const cred = await signInWithEmailAndPassword(authClient, params.email, params.password);
  return cred.user;
}

export async function signOutFirebase() {
  if (auth) await fbSignOut(auth);
}

export async function loadOrCreateUserProfile(fbUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
}): Promise<UserProfile> {
  const firestore = requireDb();
  const userRef = doc(firestore, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data();
    return {
      id: fbUser.uid,
      name: (data.name as string) || fbUser.displayName || 'SafeLocal Traveller',
      email: (data.email as string) || fbUser.email || '',
      emailVerified: fbUser.emailVerified,
      roles: (data.roles as UserProfile['roles']) || ['traveller', 'host'],
      activePortal: 'traveller',
      city: (data.city as string) || 'Jaipur',
      hostVerificationStatus: (data.hostVerificationStatus as HostVerificationStatus) || 'unapplied',
      hostDecisionReason: data.hostDecisionReason as string | undefined,
      guardianAvailable: Boolean(data.guardianAvailable),
      blockedIds: (data.blockedIds as string[]) || [],
    };
  }

  const newProfile: UserProfile = {
    id: fbUser.uid,
    name: fbUser.displayName || 'SafeLocal Traveller',
    email: fbUser.email || '',
    emailVerified: fbUser.emailVerified,
    roles: ['traveller', 'host'],
    activePortal: 'traveller',
    city: 'Jaipur',
    hostVerificationStatus: 'unapplied',
    guardianAvailable: false,
    blockedIds: [],
  };

  await setDoc(userRef, {
    name: newProfile.name,
    email: newProfile.email,
    roles: newProfile.roles,
    city: newProfile.city,
    hostVerificationStatus: newProfile.hostVerificationStatus,
    guardianAvailable: false,
    createdAt: serverTimestamp(),
  });

  return newProfile;
}

export async function fetchPublicCatalog(): Promise<{
  hosts: Record<string, HostSummary>;
  experiences: Experience[];
  reviews: Review[];
}> {
  const firestore = requireDb();
  const [hostsSnap, expSnap, revSnap] = await Promise.all([
    getDocs(collection(firestore, 'hosts')),
    getDocs(query(collection(firestore, 'experiences'), where('status', '==', 'published'))),
    getDocs(collection(firestore, 'reviews')),
  ]);

  const hosts: Record<string, HostSummary> = {};
  hostsSnap.forEach((d) => {
    hosts[d.id] = { id: d.id, ...(d.data() as Omit<HostSummary, 'id'>) };
  });

  const experiences: Experience[] = expSnap.docs.map((d) => {
    const data = d.data() as Omit<Experience, 'id' | 'host'> & { host?: HostSummary };
    const host = hosts[data.hostId] ?? data.host ?? MOCK_HOSTS['host-meera'];
    return { id: d.id, ...data, host };
  });

  const reviews: Review[] = revSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Review, 'id'>),
  }));

  return { hosts, experiences, reviews };
}

export async function fetchUserWorkspaceData(userId: string, isAdmin: boolean) {
  const firestore = requireDb();

  const [travellerBookingsSnap, hostBookingsSnap, contactsSnap, myAppsSnap, notifSnap] = await Promise.all([
    getDocs(query(collection(firestore, 'bookings'), where('travellerId', '==', userId))),
    getDocs(query(collection(firestore, 'bookings'), where('hostId', '==', userId))),
    getDocs(collection(firestore, 'users', userId, 'emergencyContacts')),
    getDocs(query(collection(firestore, 'hostApplications'), where('userId', '==', userId))),
    getDocs(collection(firestore, 'users', userId, 'notifications')),
  ]);

  const bookingMap = new Map<string, BookingRequest>();
  [...travellerBookingsSnap.docs, ...hostBookingsSnap.docs].forEach((d) => {
    bookingMap.set(d.id, { id: d.id, ...(d.data() as Omit<BookingRequest, 'id'>) });
  });

  const contacts: EmergencyContact[] = contactsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<EmergencyContact, 'id'>),
  }));

  const notifications: AppNotification[] = notifSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<AppNotification, 'id'>),
  }));

  let applications: HostApplication[] = myAppsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<HostApplication, 'id'>),
  }));
  let reports: ModerationReport[] = [];
  let auditEvents: AuditEvent[] = [];

  if (isAdmin) {
    const [allAppsSnap, reportsSnap, auditSnap] = await Promise.all([
      getDocs(collection(firestore, 'hostApplications')),
      getDocs(collection(firestore, 'safetyReports')),
      getDocs(query(collection(firestore, 'auditEvents'), orderBy('timestampMs', 'desc'), limit(30))),
    ]);
    applications = allAppsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HostApplication, 'id'>),
    }));
    reports = reportsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ModerationReport, 'id'>),
    }));
    auditEvents = auditSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AuditEvent, 'id'>),
    }));
  }

  return {
    bookings: Array.from(bookingMap.values()),
    contacts,
    notifications,
    applications,
    reports,
    auditEvents,
  };
}

export async function createBookingRequestInDb(
  input: Omit<BookingRequest, 'id' | 'status' | 'createdAt'>
): Promise<BookingRequest> {
  const firestore = requireDb();
  const createdAt = nowLabel();

  const bookingId = await runTransaction(firestore, async (tx) => {
    const expRef = doc(firestore, 'experiences', input.experienceId);
    const expSnap = await tx.get(expRef);
    if (!expSnap.exists()) throw new Error('Experience not found.');
    const expData = expSnap.data();
    if (expData.status !== 'published') throw new Error('Experience is not published.');
    if ((expData.remainingSlots ?? 0) < input.guests) {
      throw new Error('Insufficient remaining slots for this experience.');
    }

    const bookingRef = doc(collection(firestore, 'bookings'));
    tx.set(bookingRef, {
      ...input,
      status: 'requested',
      createdAt,
    });
    return bookingRef.id;
  });

  return { ...input, id: bookingId, status: 'requested', createdAt };
}

export async function updateBookingStatusInDb(bookingId: string, nextStatus: BookingStatus) {
  const firestore = requireDb();
  await runTransaction(firestore, async (tx) => {
    const bookingRef = doc(firestore, 'bookings', bookingId);
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists()) throw new Error('Booking not found.');
    const booking = bookingSnap.data() as BookingRequest;

    if (nextStatus === 'approved' && booking.status === 'requested') {
      const expRef = doc(firestore, 'experiences', booking.experienceId);
      const expSnap = await tx.get(expRef);
      if (expSnap.exists()) {
        const remaining = (expSnap.data().remainingSlots as number) ?? 0;
        if (remaining < booking.guests) throw new Error('Insufficient remaining capacity.');
        tx.update(expRef, { remainingSlots: remaining - booking.guests });
      }
    }

    tx.update(bookingRef, { status: nextStatus });
  });
}

export async function createExperienceInDb(
  user: UserProfile,
  input: {
    title: string;
    category: Experience['category'];
    description: string;
    priceInr: number;
    durationHours: number;
    capacity: number;
    meetingPoint: string;
    scheduleSlot: string;
  }
): Promise<Experience> {
  const firestore = requireDb();
  const hostSummary: HostSummary = {
    id: user.id,
    name: user.name,
    city: user.city || 'Jaipur',
    bio: 'Verified SafeLocal Guardian-Host.',
    languages: ['English', 'Hindi'],
    verificationStatus: user.hostVerificationStatus,
    badges: ['Verified Guardian-Host'],
    rating: 5.0,
    reviewCount: 0,
    hostedCount: 0,
    guardianAvailable: Boolean(user.guardianAvailable),
    avatarUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80',
  };

  const docData = {
    hostId: user.id,
    host: hostSummary,
    title: input.title,
    description: input.description,
    category: input.category,
    city: user.city || 'Jaipur',
    priceInr: input.priceInr,
    durationHours: input.durationHours,
    capacity: input.capacity,
    remainingSlots: input.capacity,
    meetingPoint: input.meetingPoint,
    meetingPointNotes: 'Public landmark meeting point verified in host dashboard.',
    inclusions: [`${input.durationHours}-hour guided local experience`, 'Opt-in check-in status'],
    scheduleSlots: [input.scheduleSlot],
    cancellationTerms: 'Free cancellation up to 24 hours before start time.',
    coverUrl:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
    ],
    status: 'published' as const,
  };

  const ref = await addDoc(collection(firestore, 'experiences'), docData);
  return { id: ref.id, ...docData };
}

export async function toggleExperienceStatusInDb(
  experienceId: string,
  status: Experience['status']
) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'experiences', experienceId), { status });
}

export async function toggleGuardianAvailabilityInDb(userId: string, nextValue: boolean) {
  const firestore = requireDb();
  await Promise.all([
    updateDoc(doc(firestore, 'users', userId), { guardianAvailable: nextValue }),
    updateDoc(doc(firestore, 'hosts', userId), {
      guardianAvailable: nextValue,
      lastSeenMs: Date.now(),
    }).catch(() => undefined),
  ]);
}

export async function submitHostApplicationInDb(
  user: UserProfile,
  input: {
    city: string;
    languages: string[];
    bio: string;
    syntheticDocName: string;
  }
): Promise<HostApplication> {
  const firestore = requireDb();
  const submittedAt = nowLabel();
  const payload = {
    userId: user.id,
    applicantName: user.name,
    city: input.city,
    languages: input.languages,
    bio: input.bio,
    syntheticDocName: input.syntheticDocName || 'synthetic_id_sample_demo.pdf',
    submittedAt,
    status: 'pending' as const,
  };

  const ref = await addDoc(collection(firestore, 'hostApplications'), payload);
  return { id: ref.id, ...payload };
}

export async function reviewHostApplicationInDb(params: {
  app: HostApplication;
  decision: 'approved' | 'needs_changes' | 'rejected';
  reason: string;
  reviewerEmail: string;
}): Promise<AuditEvent> {
  const firestore = requireDb();
  const timestamp = nowLabel();

  await updateDoc(doc(firestore, 'hostApplications', params.app.id), {
    status: params.decision,
    decisionReason: params.reason,
    reviewerId: params.reviewerEmail,
  });

  await setDoc(
    doc(firestore, 'hosts', params.app.userId),
    {
      name: params.app.applicantName,
      city: params.app.city,
      bio: params.app.bio,
      languages: params.app.languages,
      verificationStatus: params.decision,
      badges: params.decision === 'approved' ? ['Verified Guardian-Host'] : [],
      rating: 5.0,
      reviewCount: 0,
      hostedCount: 0,
      guardianAvailable: false,
      avatarUrl:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80',
    },
    { merge: true }
  );

  await updateDoc(doc(firestore, 'users', params.app.userId), {
    hostVerificationStatus: params.decision,
    hostDecisionReason: params.reason,
  }).catch(() => undefined);

  const auditPayload = {
    actor: params.reviewerEmail,
    action: `Host Application -> ${params.decision}`,
    target: `${params.app.id} (${params.app.applicantName})`,
    reason: params.reason,
    timestamp,
    timestampMs: Date.now(),
  };
  const auditRef = await addDoc(collection(firestore, 'auditEvents'), auditPayload);
  return { id: auditRef.id, ...auditPayload };
}

export async function addEmergencyContactInDb(
  userId: string,
  contact: Omit<EmergencyContact, 'id'>
): Promise<EmergencyContact> {
  const firestore = requireDb();
  const ref = await addDoc(collection(firestore, 'users', userId, 'emergencyContacts'), contact);
  return { id: ref.id, ...contact };
}

export async function removeEmergencyContactInDb(userId: string, contactId: string) {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'users', userId, 'emergencyContacts', contactId));
}

export async function toggleContactConsentInDb(
  userId: string,
  contactId: string,
  nextValue: boolean
) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId, 'emergencyContacts', contactId), {
    consentGranted: nextValue,
  });
}

export async function startSosDemoInDb(
  user: UserProfile,
  syntheticLocationLabel: string,
  hosts: HostSummary[]
): Promise<SosAlert> {
  const firestore = requireDb();
  const t = nowLabel();
  const eligible = hosts
    .filter((h) => h.verificationStatus === 'approved' && h.guardianAvailable)
    .slice(0, 3);

  const notifiedGuardians = eligible.map((h, idx) => ({
    hostId: h.id,
    hostName: h.name,
    distanceKm: Number((1.2 + idx * 1.4).toFixed(1)),
    responseStatus: 'notified' as const,
  }));

  const payload = {
    travellerId: user.id,
    travellerName: user.name,
    city: user.city || 'Jaipur',
    syntheticLocationLabel,
    status: 'notifying' as const,
    startedAt: t,
    notifiedGuardianIds: eligible.map((h) => h.id),
    notifiedGuardians,
    events: [
      { timestamp: t, message: 'SOS Demo created (synthetic coordinates only).' },
      {
        timestamp: t,
        message: `Notifying ${notifiedGuardians.length} eligible opted-in test guardian(s) within 5 km.`,
      },
    ],
  };

  const ref = await addDoc(collection(firestore, 'sosAlerts'), payload);
  return { id: ref.id, ...payload };
}

export async function updateSosAlertInDb(alertId: string, alert: SosAlert) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'sosAlerts', alertId), {
    status: alert.status,
    resolvedAt: alert.resolvedAt ?? null,
    acceptedByHostId: alert.acceptedByHostId ?? null,
    acceptedByHostName: alert.acceptedByHostName ?? null,
    notifiedGuardians: alert.notifiedGuardians,
    events: alert.events,
  });
}

export async function submitReportInDb(params: {
  reporterId: string;
  reporterName: string;
  category: ModerationReport['category'];
  targetLabel: string;
  description: string;
}): Promise<ModerationReport> {
  const firestore = requireDb();
  const createdAt = nowLabel();
  const payload = {
    reporterId: params.reporterId,
    reporterName: params.reporterName,
    category: params.category,
    targetLabel: params.targetLabel,
    description: params.description,
    createdAt,
    status: 'open' as const,
  };
  const ref = await addDoc(collection(firestore, 'safetyReports'), payload);
  return { id: ref.id, ...payload };
}

export async function resolveReportInDb(params: {
  reportId: string;
  status: ModerationReport['status'];
  reason: string;
  actorEmail: string;
}): Promise<AuditEvent> {
  const firestore = requireDb();
  const timestamp = nowLabel();
  await updateDoc(doc(firestore, 'safetyReports', params.reportId), {
    status: params.status,
    resolutionReason: params.reason,
  });

  const auditPayload = {
    actor: params.actorEmail,
    action: `Moderation -> ${params.status}`,
    target: params.reportId,
    reason: params.reason,
    timestamp,
    timestampMs: Date.now(),
  };
  const auditRef = await addDoc(collection(firestore, 'auditEvents'), auditPayload);
  return { id: auditRef.id, ...auditPayload };
}

export async function submitReviewInDb(params: {
  experienceId: string;
  reviewerId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const firestore = requireDb();
  const dateLabel = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const payload = {
    experienceId: params.experienceId,
    reviewerId: params.reviewerId,
    authorName: params.authorName,
    dateLabel,
    rating: params.rating,
    comment: params.comment,
  };
  const ref = await addDoc(collection(firestore, 'reviews'), payload);
  return { id: ref.id, ...payload };
}

/**
 * Seeds initial Jaipur hosts, experiences, reviews, applications, reports, audit events,
 * and sample bookings/contacts/notifications for the current user into Firestore.
 */
export async function seedInitialFirestoreData(currentUser?: { id: string; name: string }) {
  const firestore = requireDb();
  const batch = writeBatch(firestore);

  Object.values(MOCK_HOSTS).forEach((host) => {
    const { id, ...rest } = host;
    batch.set(doc(firestore, 'hosts', id), { ...rest, lastSeenMs: Date.now() }, { merge: true });
  });

  MOCK_EXPERIENCES.forEach((exp) => {
    const { id, ...rest } = exp;
    batch.set(doc(firestore, 'experiences', id), rest, { merge: true });
  });

  MOCK_REVIEWS.forEach((rev) => {
    const { id, ...rest } = rev;
    batch.set(doc(firestore, 'reviews', id), { ...rest, reviewerId: 'seed-reviewer' }, { merge: true });
  });

  INITIAL_HOST_APPLICATIONS.forEach((app) => {
    const { id, ...rest } = app;
    batch.set(doc(firestore, 'hostApplications', id), rest, { merge: true });
  });

  INITIAL_REPORTS.forEach((rep) => {
    const { id, ...rest } = rep;
    batch.set(doc(firestore, 'safetyReports', id), { ...rest, reporterId: 'seed-reporter' }, { merge: true });
  });

  INITIAL_AUDIT_EVENTS.forEach((ev, idx) => {
    const { id, ...rest } = ev;
    batch.set(
      doc(firestore, 'auditEvents', id),
      { ...rest, timestampMs: Date.now() - idx * 60000 },
      { merge: true }
    );
  });

  if (currentUser) {
    INITIAL_BOOKINGS.forEach((bk, idx) => {
      const { id, ...rest } = bk;
      batch.set(
        doc(firestore, 'bookings', id),
        {
          ...rest,
          travellerId: idx === 0 ? currentUser.id : rest.travellerId,
          travellerName: idx === 0 ? currentUser.name : rest.travellerName,
          hostId: idx === 1 ? currentUser.id : rest.hostId,
          hostName: idx === 1 ? currentUser.name : rest.hostName,
        },
        { merge: true }
      );
    });

    INITIAL_CONTACTS.forEach((c) => {
      const { id, ...rest } = c;
      batch.set(doc(firestore, 'users', currentUser.id, 'emergencyContacts', id), rest, {
        merge: true,
      });
    });

    batch.set(
      doc(firestore, 'users', currentUser.id, 'notifications', 'notif-seed-1'),
      {
        title: 'Welcome to SafeLocal',
        message: 'Initial Jaipur experiences, bookings, and safety contacts are ready to test.',
        type: 'system',
        read: false,
        createdAt: nowLabel(),
      },
      { merge: true }
    );
  }

  await batch.commit();
}

export async function updateUserProfileInDb(
  userId: string,
  updates: { name: string; city: string }
) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId), updates);
}

export async function updateBlockedIdsInDb(userId: string, blockedIds: string[]) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId), { blockedIds });
}

export async function updateExperienceInDb(
  experienceId: string,
  updates: Partial<
    Pick<
      Experience,
      'title' | 'category' | 'description' | 'priceInr' | 'durationHours' | 'capacity' | 'meetingPoint' | 'scheduleSlots'
    >
  >
) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'experiences', experienceId), updates);
}

export async function createNotificationInDb(
  userId: string,
  notif: Omit<AppNotification, 'id'>
): Promise<AppNotification> {
  const firestore = requireDb();
  const ref = await addDoc(collection(firestore, 'users', userId, 'notifications'), notif);
  return { id: ref.id, ...notif };
}

export async function markNotificationReadInDb(userId: string, notifId: string) {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId, 'notifications', notifId), { read: true });
}
