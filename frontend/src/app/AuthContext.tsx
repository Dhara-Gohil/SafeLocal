import React, { createContext, useContext, useState } from 'react';
import type {
  AuditEvent,
  BookingRequest,
  EmergencyContact,
  Experience,
  HostApplication,
  HostVerificationStatus,
  ModerationReport,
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
} from '../services/mockData';

interface AuthContextValue {
  user: UserProfile | null;
  experiences: Experience[];
  bookings: BookingRequest[];
  contacts: EmergencyContact[];
  applications: HostApplication[];
  reports: ModerationReport[];
  auditEvents: AuditEvent[];
  activeSos: SosAlert | null;
  signInDemo: (params: { email: string; name: string; role: UserRole }) => void;
  signOut: () => void;
  switchPortal: (portal: UserRole) => void;
  toggleGuardianAvailability: () => void;
  submitBookingRequest: (booking: Omit<BookingRequest, 'id' | 'status' | 'createdAt'>) => BookingRequest;
  updateBookingStatus: (bookingId: string, status: BookingRequest['status']) => void;
  addExperience: (input: {
    title: string;
    category: Experience['category'];
    description: string;
    priceInr: number;
    durationHours: number;
    capacity: number;
    meetingPoint: string;
    scheduleSlot: string;
  }) => Experience;
  submitHostApplication: (input: {
    city: string;
    languages: string[];
    bio: string;
    syntheticDocName: string;
  }) => void;
  reviewHostApplication: (
    appId: string,
    decision: 'approved' | 'needs_changes' | 'rejected',
    reason: string
  ) => void;
  addContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  removeContact: (id: string) => void;
  toggleContactConsent: (id: string) => void;
  startSosDemo: (syntheticLocationLabel: string) => SosAlert;
  respondSosDemo: (hostId: string, decision: 'accepted' | 'declined') => void;
  escalateSosDemo: () => void;
  resolveSosDemo: (status: 'resolved' | 'cancelled') => void;
  resolveReport: (
    reportId: string,
    status: ModerationReport['status'],
    reason: string
  ) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const nowLabel = () =>
  new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>({
    id: 'user-demo-traveller',
    name: 'Priya Nair',
    email: 'priya.traveller@safelocal.demo',
    emailVerified: true,
    roles: ['traveller', 'host', 'admin'],
    activePortal: 'traveller',
    city: 'Jaipur',
    hostVerificationStatus: 'approved',
    guardianAvailable: true,
  });

  const [experiences, setExperiences] = useState<Experience[]>(MOCK_EXPERIENCES);
  const [bookings, setBookings] = useState<BookingRequest[]>(INITIAL_BOOKINGS);
  const [contacts, setContacts] = useState<EmergencyContact[]>(INITIAL_CONTACTS);
  const [applications, setApplications] = useState<HostApplication[]>(INITIAL_HOST_APPLICATIONS);
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_REPORTS);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT_EVENTS);
  const [activeSos, setActiveSos] = useState<SosAlert | null>(null);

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

  const signOut = () => setUser(null);

  const switchPortal = (portal: UserRole) => {
    setUser((prev) => (prev ? { ...prev, activePortal: portal } : null));
  };

  const toggleGuardianAvailability = () => {
    setUser((prev) => (prev ? { ...prev, guardianAvailable: !prev.guardianAvailable } : null));
  };

  const submitBookingRequest: AuthContextValue['submitBookingRequest'] = (input) => {
    const newBooking: BookingRequest = {
      ...input,
      id: `BK-${Math.floor(2100 + Math.random() * 800)}`,
      status: 'requested',
      createdAt: nowLabel(),
    };
    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const updateBookingStatus = (bookingId: string, status: BookingRequest['status']) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
  };

  const addExperience: AuthContextValue['addExperience'] = (input) => {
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
      coverUrl: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
      galleryUrls: [
        'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
      ],
      status: 'published',
    };
    setExperiences((prev) => [created, ...prev]);
    return created;
  };

  const submitHostApplication: AuthContextValue['submitHostApplication'] = (input) => {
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

  const reviewHostApplication: AuthContextValue['reviewHostApplication'] = (appId, decision, reason) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, status: decision, decisionReason: reason, reviewerId: user?.email ?? 'admin-demo' }
          : a
      )
    );
    const target = applications.find((a) => a.id === appId);
    if (target && target.userId === user?.id) {
      setUser((prev) =>
        prev ? { ...prev, hostVerificationStatus: decision as HostVerificationStatus, hostDecisionReason: reason } : null
      );
    }
    appendAudit(`Host Application -> ${decision}`, `${appId} (${target?.applicantName ?? 'Host'})`, reason);
  };

  const addContact: AuthContextValue['addContact'] = (contact) => {
    setContacts((prev) => [...prev, { ...contact, id: `ec-${Date.now()}` }]);
  };

  const removeContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const toggleContactConsent = (id: string) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, consentGranted: !c.consentGranted } : c))
    );
  };

  const startSosDemo = (syntheticLocationLabel: string): SosAlert => {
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

  const respondSosDemo = (hostId: string, decision: 'accepted' | 'declined') => {
    setActiveSos((prev) => {
      if (!prev || prev.status === 'resolved' || prev.status === 'cancelled') return prev;
      if (decision === 'accepted' && prev.status === 'accepted') return prev;
      const t = nowLabel();
      const targetGuardian = prev.notifiedGuardians.find((g) => g.hostId === hostId);
      const updatedGuardians = prev.notifiedGuardians.map((g) => {
        if (g.hostId === hostId) return { ...g, responseStatus: decision };
        if (decision === 'accepted' && g.responseStatus === 'notified') {
          return { ...g, responseStatus: 'closed' as const };
        }
        return g;
      });
      return {
        ...prev,
        status: decision === 'accepted' ? 'accepted' : prev.status,
        acceptedByHostId: decision === 'accepted' ? hostId : prev.acceptedByHostId,
        acceptedByHostName: decision === 'accepted' ? targetGuardian?.hostName : prev.acceptedByHostName,
        notifiedGuardians: updatedGuardians,
        events: [
          ...prev.events,
          {
            timestamp: t,
            message:
              decision === 'accepted'
                ? `${targetGuardian?.hostName ?? 'Guardian'} accepted the simulated alert atomically.`
                : `${targetGuardian?.hostName ?? 'Guardian'} declined the simulated alert.`,
          },
        ],
      };
    });
  };

  const escalateSosDemo = () => {
    setActiveSos((prev) => {
      if (!prev || prev.status !== 'notifying') return prev;
      return {
        ...prev,
        status: 'escalated',
        events: [
          ...prev.events,
          {
            timestamp: nowLabel(),
            message: 'Simulated escalation timer expired. Displaying official emergency guidance (no real dispatch).',
          },
        ],
      };
    });
  };

  const resolveSosDemo = (status: 'resolved' | 'cancelled') => {
    setActiveSos((prev) => {
      if (!prev) return null;
      const t = nowLabel();
      return {
        ...prev,
        status,
        resolvedAt: t,
        events: [
          ...prev.events,
          {
            timestamp: t,
            message:
              status === 'resolved'
                ? 'Traveller marked "I\'m Safe". Location collection stopped and future reads denied.'
                : 'Traveller cancelled simulated SOS alert.',
          },
        ],
      };
    });
  };

  const resolveReport: AuthContextValue['resolveReport'] = (reportId, status, reason) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status, resolutionReason: reason } : r))
    );
    appendAudit(`Moderation -> ${status}`, reportId, reason);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        experiences,
        bookings,
        contacts,
        applications,
        reports,
        auditEvents,
        activeSos,
        signInDemo,
        signOut,
        switchPortal,
        toggleGuardianAvailability,
        submitBookingRequest,
        updateBookingStatus,
        addExperience,
        submitHostApplication,
        reviewHostApplication,
        addContact,
        removeContact,
        toggleContactConsent,
        startSosDemo,
        respondSosDemo,
        escalateSosDemo,
        resolveSosDemo,
        resolveReport,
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
