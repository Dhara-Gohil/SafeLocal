import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseEnabled } from '../lib/firebase';
import type {
  AppNotification,
  AuditEvent,
  BookingRequest,
  EmergencyContact,
  Experience,
  HostApplication,
  HostSummary,
  HostVerificationStatus,
  ModerationReport,
  Review,
  SosAlert,
  UserProfile,
  UserRole,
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
} from '../services/mockData';
import {
  addEmergencyContactInDb,
  createBookingRequestInDb,
  createExperienceInDb,
  fetchPublicCatalog,
  fetchUserWorkspaceData,
  loadOrCreateUserProfile,
  removeEmergencyContactInDb,
  resolveReportInDb,
  reviewHostApplicationInDb,
  seedInitialFirestoreData,
  signInOrRegisterWithEmail,
  signOutFirebase,
  startSosDemoInDb,
  submitHostApplicationInDb,
  submitReportInDb,
  submitReviewInDb,
  toggleContactConsentInDb,
  toggleExperienceStatusInDb,
  toggleGuardianAvailabilityInDb,
  updateBlockedIdsInDb,
  updateBookingStatusInDb,
  updateExperienceInDb,
  updateSosAlertInDb,
  updateUserProfileInDb,
  createNotificationInDb,
  markNotificationReadInDb,
} from '../services/firebaseService';

interface AuthContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  isFirebaseMode: boolean;
  hosts: HostSummary[];
  experiences: Experience[];
  reviews: Review[];
  bookings: BookingRequest[];
  contacts: EmergencyContact[];
  applications: HostApplication[];
  reports: ModerationReport[];
  auditEvents: AuditEvent[];
  notifications: AppNotification[];
  activeSos: SosAlert | null;
  signInDemo: (params: { email: string; name: string; role: UserRole }) => void;
  signInFirebase: (params: {
    email: string;
    password: string;
    name: string;
    isRegister: boolean;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  switchPortal: (portal: UserRole) => void;
  toggleGuardianAvailability: () => Promise<void>;
  submitBookingRequest: (
    booking: Omit<BookingRequest, 'id' | 'status' | 'createdAt'>
  ) => Promise<BookingRequest>;
  updateBookingStatus: (bookingId: string, status: BookingRequest['status']) => Promise<void>;
  addExperience: (input: {
    title: string;
    category: Experience['category'];
    description: string;
    priceInr: number;
    durationHours: number;
    capacity: number;
    meetingPoint: string;
    scheduleSlot: string;
  }) => Promise<Experience>;
  toggleExperienceStatus: (experienceId: string, status: Experience['status']) => Promise<void>;
  submitHostApplication: (input: {
    city: string;
    languages: string[];
    bio: string;
    syntheticDocName: string;
  }) => Promise<void>;
  reviewHostApplication: (
    appId: string,
    decision: 'approved' | 'needs_changes' | 'rejected',
    reason: string
  ) => Promise<void>;
  addContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  removeContact: (id: string) => Promise<void>;
  toggleContactConsent: (id: string) => Promise<void>;
  startSosDemo: (syntheticLocationLabel: string) => Promise<SosAlert>;
  respondSosDemo: (hostId: string, decision: 'accepted' | 'declined') => Promise<void>;
  escalateSosDemo: () => Promise<void>;
  resolveSosDemo: (status: 'resolved' | 'cancelled') => Promise<void>;
  submitReport: (input: {
    category: ModerationReport['category'];
    targetLabel: string;
    description: string;
  }) => Promise<void>;
  resolveReport: (
    reportId: string,
    status: ModerationReport['status'],
    reason: string
  ) => Promise<void>;
  submitReview: (input: {
    experienceId: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  updateProfileFields: (input: { name: string; city: string }) => Promise<void>;
  updateExperience: (
    experienceId: string,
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
  ) => Promise<void>;
  blockUser: (targetId: string) => Promise<void>;
  unblockUser: (targetId: string) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  seedDatabase: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const nowLabel = () =>
  new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(
    isFirebaseEnabled
      ? null
      : {
          id: 'user-demo-traveller',
          name: 'Priya Nair',
          email: 'priya.traveller@safelocal.demo',
          emailVerified: true,
          roles: ['traveller', 'host', 'admin'],
          activePortal: 'traveller',
          city: 'Jaipur',
          hostVerificationStatus: 'approved',
          guardianAvailable: true,
        }
  );
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseEnabled);

  const [hosts, setHosts] = useState<HostSummary[]>(
    isFirebaseEnabled ? [] : Object.values(MOCK_HOSTS)
  );
  const [experiences, setExperiences] = useState<Experience[]>(
    isFirebaseEnabled ? [] : MOCK_EXPERIENCES
  );
  const [reviews, setReviews] = useState<Review[]>(isFirebaseEnabled ? [] : MOCK_REVIEWS);
  const [bookings, setBookings] = useState<BookingRequest[]>(
    isFirebaseEnabled ? [] : INITIAL_BOOKINGS
  );
  const [contacts, setContacts] = useState<EmergencyContact[]>(
    isFirebaseEnabled ? [] : INITIAL_CONTACTS
  );
  const [applications, setApplications] = useState<HostApplication[]>(
    isFirebaseEnabled ? [] : INITIAL_HOST_APPLICATIONS
  );
  const [reports, setReports] = useState<ModerationReport[]>(
    isFirebaseEnabled ? [] : INITIAL_REPORTS
  );
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(
    isFirebaseEnabled ? [] : INITIAL_AUDIT_EVENTS
  );
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeSos, setActiveSos] = useState<SosAlert | null>(null);

  const refreshData = async () => {
    if (!isFirebaseEnabled) return;
    const catalog = await fetchPublicCatalog();
    setHosts(Object.values(catalog.hosts));
    setExperiences(catalog.experiences);
    setReviews(catalog.reviews);

    if (user) {
      const workspace = await fetchUserWorkspaceData(
        user.id,
        user.roles.includes('admin')
      );
      setBookings(workspace.bookings);
      setContacts(workspace.contacts);
      setNotifications(workspace.notifications);
      setApplications(workspace.applications);
      setReports(workspace.reports);
      setAuditEvents(workspace.auditEvents);
    }
  };

  useEffect(() => {
    if (!isFirebaseEnabled) return;
    fetchPublicCatalog()
      .then((catalog) => {
        setHosts(Object.values(catalog.hosts));
        setExperiences(catalog.experiences);
        setReviews(catalog.reviews);
      })
      .catch((err) => console.error('Failed to load Firestore catalog:', err));
  }, []);

  useEffect(() => {
    if (!isFirebaseEnabled || !auth) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setBookings([]);
        setContacts([]);
        setNotifications([]);
        setApplications([]);
        setReports([]);
        setAuditEvents([]);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await loadOrCreateUserProfile({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          emailVerified: fbUser.emailVerified,
        });
        setUser(profile);

        const workspace = await fetchUserWorkspaceData(
          profile.id,
          profile.roles.includes('admin')
        );
        setBookings(workspace.bookings);
        setContacts(workspace.contacts);
        setNotifications(workspace.notifications);
        setApplications(workspace.applications);
        setReports(workspace.reports);
        setAuditEvents(workspace.auditEvents);
      } catch (err) {
        console.error('Failed to load user workspace:', err);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const appendAudit = (action: string, target: string, reason?: string) => {
    setAuditEvents((prev) => [
      {
        id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
        actor: user?.email ?? 'admin-demo',
        action,
        target,
        reason,
        timestamp: nowLabel(),
      },
      ...prev,
    ]);
  };

  const signInDemo = ({ email, name, role }: { email: string; name: string; role: UserRole }) => {
    setUser({
      id: `user-${role}-demo`,
      name: name.trim() || 'Priya Nair',
      email: email.trim() || 'demo@safelocal.demo',
      emailVerified: true,
      roles: role === 'admin' ? ['traveller', 'host', 'admin'] : ['traveller', 'host'],
      activePortal: role,
      city: 'Jaipur',
      hostVerificationStatus: role === 'host' ? 'approved' : 'unapplied',
      guardianAvailable: role === 'host',
    });
  };

  const signInFirebase: AuthContextValue['signInFirebase'] = async (params) => {
    await signInOrRegisterWithEmail(params);
  };

  const signOut = async () => {
    if (isFirebaseEnabled) {
      await signOutFirebase();
    }
    setUser(null);
  };

  const switchPortal = (portal: UserRole) => {
    setUser((prev) => (prev ? { ...prev, activePortal: portal } : null));
  };

  const toggleGuardianAvailability = async () => {
    if (!user) return;
    const nextVal = !user.guardianAvailable;
    setUser((prev) => (prev ? { ...prev, guardianAvailable: nextVal } : null));
    if (isFirebaseEnabled) {
      await toggleGuardianAvailabilityInDb(user.id, nextVal);
    }
  };

  const submitBookingRequest: AuthContextValue['submitBookingRequest'] = async (input) => {
    if (isFirebaseEnabled) {
      const created = await createBookingRequestInDb(input);
      setBookings((prev) => [created, ...prev]);
      await pushNotification(
        'Booking Request Sent',
        `${input.experienceTitle} (${input.slot}) is awaiting ${input.hostName}'s approval.`,
        'booking'
      );
      return created;
    }

    const newBooking: BookingRequest = {
      ...input,
      id: `BK-${Math.floor(2100 + Math.random() * 800)}`,
      status: 'requested',
      createdAt: nowLabel(),
    };
    setBookings((prev) => [newBooking, ...prev]);
    await pushNotification(
      'Booking Request Sent',
      `${input.experienceTitle} (${input.slot}) is awaiting ${input.hostName}'s approval.`,
      'booking'
    );
    return newBooking;
  };

  const updateBookingStatus = async (bookingId: string, status: BookingRequest['status']) => {
    if (isFirebaseEnabled) {
      await updateBookingStatusInDb(bookingId, status);
    }
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
    await pushNotification(
      `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `Reservation ${bookingId} status updated to ${status}.`,
      'booking'
    );
  };

  const addExperience: AuthContextValue['addExperience'] = async (input) => {
    if (isFirebaseEnabled && user) {
      const created = await createExperienceInDb(user, input);
      setExperiences((prev) => [created, ...prev]);
      return created;
    }

    const host = MOCK_HOSTS['host-meera'];
    const created: Experience = {
      id: `exp-${Date.now()}`,
      hostId: host.id,
      host,
      title: input.title,
      description: input.description,
      category: input.category,
      city: user?.city ?? 'Jaipur',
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
      status: 'published',
    };
    setExperiences((prev) => [created, ...prev]);
    return created;
  };

  const toggleExperienceStatus = async (
    experienceId: string,
    status: Experience['status']
  ) => {
    if (isFirebaseEnabled) {
      await toggleExperienceStatusInDb(experienceId, status);
    }
    setExperiences((prev) =>
      prev.map((e) => (e.id === experienceId ? { ...e, status } : e))
    );
  };

  const submitHostApplication: AuthContextValue['submitHostApplication'] = async (input) => {
    if (isFirebaseEnabled && user) {
      const app = await submitHostApplicationInDb(user, input);
      setApplications((prev) => [app, ...prev]);
      setUser((prev) =>
        prev ? { ...prev, hostVerificationStatus: 'pending', hostDecisionReason: undefined } : null
      );
      return;
    }

    const app: HostApplication = {
      id: `APP-${Math.floor(110 + Math.random() * 800)}`,
      userId: user?.id ?? 'user-demo',
      applicantName: user?.name ?? 'Applicant',
      city: input.city,
      languages: input.languages,
      bio: input.bio,
      syntheticDocName: input.syntheticDocName || 'synthetic_id_sample_demo.pdf',
      submittedAt: nowLabel(),
      status: 'pending',
    };
    setApplications((prev) => [app, ...prev]);
    setUser((prev) =>
      prev ? { ...prev, hostVerificationStatus: 'pending', hostDecisionReason: undefined } : null
    );
  };

  const reviewHostApplication: AuthContextValue['reviewHostApplication'] = async (
    appId,
    decision,
    reason
  ) => {
    const target = applications.find((a) => a.id === appId);
    if (isFirebaseEnabled && target) {
      const auditEv = await reviewHostApplicationInDb({
        app: target,
        decision,
        reason,
        reviewerEmail: user?.email ?? 'admin',
      });
      setAuditEvents((prev) => [auditEv, ...prev]);
    } else {
      appendAudit(
        `Host Application -> ${decision}`,
        `${appId} (${target?.applicantName ?? 'Host'})`,
        reason
      );
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, status: decision, decisionReason: reason, reviewerId: user?.email ?? 'admin-demo' }
          : a
      )
    );
    if (target && target.userId === user?.id) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              hostVerificationStatus: decision as HostVerificationStatus,
              hostDecisionReason: reason,
            }
          : null
      );
    }
  };

  const addContact: AuthContextValue['addContact'] = async (contact) => {
    if (isFirebaseEnabled && user) {
      const created = await addEmergencyContactInDb(user.id, contact);
      setContacts((prev) => [...prev, created]);
      return;
    }
    setContacts((prev) => [...prev, { ...contact, id: `ec-${Date.now()}` }]);
  };

  const removeContact = async (id: string) => {
    if (isFirebaseEnabled && user) {
      await removeEmergencyContactInDb(user.id, id);
    }
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const toggleContactConsent = async (id: string) => {
    const target = contacts.find((c) => c.id === id);
    if (isFirebaseEnabled && user && target) {
      await toggleContactConsentInDb(user.id, id, !target.consentGranted);
    }
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, consentGranted: !c.consentGranted } : c))
    );
  };

  const startSosDemo = async (syntheticLocationLabel: string): Promise<SosAlert> => {
    if (isFirebaseEnabled && user) {
      const alert = await startSosDemoInDb(user, syntheticLocationLabel, hosts);
      setActiveSos(alert);
      return alert;
    }

    const t = nowLabel();
    const eligibleGuardians = Object.values(MOCK_HOSTS)
      .filter((h) => h.verificationStatus === 'approved' && h.guardianAvailable)
      .slice(0, 3)
      .map((h, idx) => ({
        hostId: h.id,
        hostName: h.name,
        distanceKm: Number((1.2 + idx * 1.4).toFixed(1)),
        responseStatus: 'notified' as const,
      }));

    const alert: SosAlert = {
      id: `SOS-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      travellerId: user?.id ?? 'user-demo-traveller',
      travellerName: user?.name ?? 'Priya Nair',
      city: user?.city ?? 'Jaipur',
      syntheticLocationLabel,
      status: 'notifying',
      startedAt: t,
      notifiedGuardians: eligibleGuardians,
      events: [
        { timestamp: t, message: 'SOS Demo created (synthetic coordinates only).' },
        {
          timestamp: t,
          message: `Notifying ${eligibleGuardians.length} eligible opted-in test guardian(s) within 5 km.`,
        },
      ],
    };
    setActiveSos(alert);
    return alert;
  };

  const respondSosDemo = async (hostId: string, decision: 'accepted' | 'declined') => {
    if (!activeSos || activeSos.status === 'resolved' || activeSos.status === 'cancelled') return;
    if (decision === 'accepted' && activeSos.status === 'accepted') return;

    const t = nowLabel();
    const targetGuardian = activeSos.notifiedGuardians.find((g) => g.hostId === hostId);
    const updatedGuardians = activeSos.notifiedGuardians.map((g) => {
      if (g.hostId === hostId) return { ...g, responseStatus: decision };
      if (decision === 'accepted' && g.responseStatus === 'notified') {
        return { ...g, responseStatus: 'closed' as const };
      }
      return g;
    });
    const nextAlert: SosAlert = {
      ...activeSos,
      status: decision === 'accepted' ? 'accepted' : activeSos.status,
      acceptedByHostId: decision === 'accepted' ? hostId : activeSos.acceptedByHostId,
      acceptedByHostName:
        decision === 'accepted' ? targetGuardian?.hostName : activeSos.acceptedByHostName,
      notifiedGuardians: updatedGuardians,
      events: [
        ...activeSos.events,
        {
          timestamp: t,
          message:
            decision === 'accepted'
              ? `${targetGuardian?.hostName ?? 'Guardian'} accepted the simulated alert atomically.`
              : `${targetGuardian?.hostName ?? 'Guardian'} declined the simulated alert.`,
        },
      ],
    };
    setActiveSos(nextAlert);
    if (isFirebaseEnabled) {
      await updateSosAlertInDb(activeSos.id, nextAlert);
    }
  };

  const escalateSosDemo = async () => {
    if (!activeSos || activeSos.status !== 'notifying') return;
    const nextAlert: SosAlert = {
      ...activeSos,
      status: 'escalated',
      events: [
        ...activeSos.events,
        {
          timestamp: nowLabel(),
          message:
            'Simulated escalation timer expired. Displaying official emergency guidance (no real dispatch).',
        },
      ],
    };
    setActiveSos(nextAlert);
    if (isFirebaseEnabled) {
      await updateSosAlertInDb(activeSos.id, nextAlert);
    }
  };

  const resolveSosDemo = async (status: 'resolved' | 'cancelled') => {
    if (!activeSos) return;
    const t = nowLabel();
    const nextAlert: SosAlert = {
      ...activeSos,
      status,
      resolvedAt: t,
      events: [
        ...activeSos.events,
        {
          timestamp: t,
          message:
            status === 'resolved'
              ? 'Traveller marked "I\'m Safe". Location collection stopped and future reads denied.'
              : 'Traveller cancelled simulated SOS alert.',
        },
      ],
    };
    setActiveSos(nextAlert);
    if (isFirebaseEnabled) {
      await updateSosAlertInDb(activeSos.id, nextAlert);
    }
  };

  const submitReport: AuthContextValue['submitReport'] = async (input) => {
    if (isFirebaseEnabled && user) {
      const created = await submitReportInDb({
        reporterId: user.id,
        reporterName: user.name,
        ...input,
      });
      setReports((prev) => [created, ...prev]);
      return;
    }

    const rep: ModerationReport = {
      id: `REP-${Math.floor(400 + Math.random() * 500)}`,
      category: input.category,
      reporterName: user?.name ?? 'Traveller',
      targetLabel: input.targetLabel,
      description: input.description,
      createdAt: nowLabel(),
      status: 'open',
    };
    setReports((prev) => [rep, ...prev]);
  };

  const resolveReport: AuthContextValue['resolveReport'] = async (reportId, status, reason) => {
    if (isFirebaseEnabled && user) {
      const auditEv = await resolveReportInDb({
        reportId,
        status,
        reason,
        actorEmail: user.email,
      });
      setAuditEvents((prev) => [auditEv, ...prev]);
    } else {
      appendAudit(`Moderation -> ${status}`, reportId, reason);
    }
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status, resolutionReason: reason } : r))
    );
  };

  const submitReview: AuthContextValue['submitReview'] = async (input) => {
    if (isFirebaseEnabled && user) {
      const created = await submitReviewInDb({
        experienceId: input.experienceId,
        reviewerId: user.id,
        authorName: user.name,
        rating: input.rating,
        comment: input.comment,
      });
      setReviews((prev) => [created, ...prev]);
      return;
    }
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        experienceId: input.experienceId,
        authorName: user?.name ?? 'Traveller',
        dateLabel: 'Dec 2026',
        rating: input.rating,
        comment: input.comment,
      },
      ...prev,
    ]);
  };

  const pushNotification = async (
    title: string,
    message: string,
    type: AppNotification['type']
  ) => {
    const notif: Omit<AppNotification, 'id'> = {
      title,
      message,
      type,
      read: false,
      createdAt: nowLabel(),
    };
    if (isFirebaseEnabled && user) {
      try {
        const created = await createNotificationInDb(user.id, notif);
        setNotifications((prev) => [created, ...prev]);
        return;
      } catch {
        // Fallback to local state if offline
      }
    }
    setNotifications((prev) => [{ id: `notif-${Date.now()}`, ...notif }, ...prev]);
  };

  const updateProfileFields: AuthContextValue['updateProfileFields'] = async (input) => {
    if (!user) return;
    if (isFirebaseEnabled) {
      await updateUserProfileInDb(user.id, input);
    }
    setUser((prev) => (prev ? { ...prev, name: input.name, city: input.city } : null));
  };

  const updateExperience: AuthContextValue['updateExperience'] = async (experienceId, input) => {
    const updates = {
      title: input.title,
      category: input.category,
      description: input.description,
      priceInr: input.priceInr,
      durationHours: input.durationHours,
      capacity: input.capacity,
      meetingPoint: input.meetingPoint,
      scheduleSlots: [input.scheduleSlot],
    };
    if (isFirebaseEnabled) {
      await updateExperienceInDb(experienceId, updates);
    }
    setExperiences((prev) =>
      prev.map((e) => (e.id === experienceId ? { ...e, ...updates } : e))
    );
  };

  const blockUser = async (targetId: string) => {
    if (!user) return;
    const current = user.blockedIds ?? [];
    if (current.includes(targetId)) return;
    const next = [...current, targetId];
    if (isFirebaseEnabled) {
      await updateBlockedIdsInDb(user.id, next);
    }
    setUser((prev) => (prev ? { ...prev, blockedIds: next } : null));
  };

  const unblockUser = async (targetId: string) => {
    if (!user) return;
    const next = (user.blockedIds ?? []).filter((id) => id !== targetId);
    if (isFirebaseEnabled) {
      await updateBlockedIdsInDb(user.id, next);
    }
    setUser((prev) => (prev ? { ...prev, blockedIds: next } : null));
  };

  const markNotificationRead = async (notifId: string) => {
    if (isFirebaseEnabled && user) {
      await markNotificationReadInDb(user.id, notifId);
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const seedDatabase = async () => {
    if (!isFirebaseEnabled) return;
    await seedInitialFirestoreData(
      user ? { id: user.id, name: user.name } : undefined
    );
    await refreshData();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isFirebaseMode: isFirebaseEnabled,
        hosts,
        experiences,
        reviews,
        bookings,
        contacts,
        applications,
        reports,
        auditEvents,
        notifications,
        activeSos,
        signInDemo,
        signInFirebase,
        signOut,
        switchPortal,
        toggleGuardianAvailability,
        submitBookingRequest,
        updateBookingStatus,
        addExperience,
        toggleExperienceStatus,
        submitHostApplication,
        reviewHostApplication,
        addContact,
        removeContact,
        toggleContactConsent,
        startSosDemo,
        respondSosDemo,
        escalateSosDemo,
        resolveSosDemo,
        submitReport,
        resolveReport,
        submitReview,
        updateProfileFields,
        updateExperience,
        blockUser,
        unblockUser,
        markNotificationRead,
        seedDatabase,
        refreshData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
