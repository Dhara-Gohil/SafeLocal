export type UserRole = 'traveller' | 'host' | 'admin';

export type HostVerificationStatus = 'unapplied' | 'pending' | 'needs_changes' | 'approved' | 'rejected';

export type BookingStatus = 'requested' | 'approved' | 'declined' | 'cancelled' | 'completed';

export type SosStatus = 'created' | 'notifying' | 'accepted' | 'escalated' | 'resolved' | 'cancelled';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  roles: UserRole[];
  activePortal: UserRole;
  city: string;
  hostVerificationStatus: HostVerificationStatus;
  hostDecisionReason?: string;
  guardianAvailable?: boolean;
  blockedIds?: string[];
}

export interface HostSummary {
  id: string;
  name: string;
  city: string;
  bio: string;
  languages: string[];
  verificationStatus: HostVerificationStatus;
  badges: string[];
  rating: number;
  reviewCount: number;
  hostedCount: number;
  guardianAvailable: boolean;
  avatarUrl: string;
}

export interface Experience {
  id: string;
  hostId: string;
  host: HostSummary;
  title: string;
  description: string;
  category: 'Heritage Walks' | 'Craft & Textile' | 'Food & Chai' | 'Markets & Art';
  city: string;
  priceInr: number;
  durationHours: number;
  capacity: number;
  remainingSlots: number;
  meetingPoint: string;
  meetingPointNotes: string;
  inclusions: string[];
  scheduleSlots: string[];
  cancellationTerms: string;
  coverUrl: string;
  galleryUrls: string[];
  status: 'published' | 'draft' | 'unpublished';
}

export interface Review {
  id: string;
  experienceId: string;
  authorName: string;
  dateLabel: string;
  rating: number;
  comment: string;
}

export interface BookingRequest {
  id: string;
  experienceId: string;
  experienceTitle: string;
  travellerId: string;
  travellerName: string;
  hostId: string;
  hostName: string;
  slot: string;
  guests: number;
  totalInr: number;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  maskedContact: string;
  consentGranted: boolean;
}

export interface HostApplication {
  id: string;
  userId: string;
  applicantName: string;
  city: string;
  languages: string[];
  bio: string;
  syntheticDocName: string;
  submittedAt: string;
  status: HostVerificationStatus;
  decisionReason?: string;
  reviewerId?: string;
}

export interface SosGuardianMatch {
  hostId: string;
  hostName: string;
  distanceKm: number;
  responseStatus: 'notified' | 'accepted' | 'declined' | 'closed';
}

export interface SosAlert {
  id: string;
  travellerId: string;
  travellerName: string;
  city: string;
  syntheticLocationLabel: string;
  status: SosStatus;
  startedAt: string;
  resolvedAt?: string;
  acceptedByHostId?: string;
  acceptedByHostName?: string;
  notifiedGuardians: SosGuardianMatch[];
  events: Array<{ timestamp: string; message: string }>;
}

export interface ModerationReport {
  id: string;
  category: 'Safety Concern' | 'Misleading Listing' | 'Harassment' | 'Spam';
  reporterName: string;
  targetLabel: string;
  description: string;
  createdAt: string;
  status: 'open' | 'warned' | 'hidden' | 'suspended' | 'closed';
  resolutionReason?: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  reason?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'booking' | 'sos' | 'system';
  read: boolean;
  createdAt: string;
}
