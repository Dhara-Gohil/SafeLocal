import { Link } from 'react-router-dom';
import { Calendar, PlusCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../app/AuthContext';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Switch } from '../../components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

export function HostDashboardPage() {
  const {
    user,
    experiences,
    bookings,
    activeSos,
    toggleGuardianAvailability,
    updateBookingStatus,
    toggleExperienceStatus,
    respondSosDemo,
  } = useAuth();

  const isApproved = user?.hostVerificationStatus === 'approved';
  const guardianOn = Boolean(user?.guardianAvailable);
  const targetGuardianId = activeSos?.notifiedGuardians[0]?.hostId ?? 'host-meera';

  const handleToggleGuardian = async () => {
    await toggleGuardianAvailability();
    toast.success(`Guardian availability ${!guardianOn ? 'opted in' : 'turned off'}.`);
  };

  const handleBookingDecision = async (bookingId: string, status: 'approved' | 'declined' | 'completed') => {
    await updateBookingStatus(bookingId, status);
    toast.success(`Booking ${bookingId} marked as ${status}.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Header & Guardian Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-primary">Host Dashboard</h1>
            <Badge variant={isApproved ? 'success' : 'warning'} className="capitalize">
              {user?.hostVerificationStatus ?? 'unapplied'}
            </Badge>
          </div>
          <p className="text-body-md text-on-surface-variant">
            Manage experiences, reservation requests, and optional Guardian availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl border border-outline-variant bg-surface-lowest shadow-2xs">
            <span className="text-label-md text-on-surface">
              Guardian Mode: <strong>{guardianOn ? 'Opted In' : 'Off'}</strong>
            </span>
            <Switch
              checked={guardianOn}
              disabled={!isApproved}
              onCheckedChange={() => void handleToggleGuardian()}
              aria-label="Toggle guardian availability"
            />
          </div>

          <Button asChild variant="secondary">
            <Link to="/host/experiences/new">
              <PlusCircle className="w-4 h-4" /> Create Experience
            </Link>
          </Button>
        </div>
      </div>

      {/* Test SOS Inbox */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="inline-flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-sos" /> Test SOS Inbox
          </CardTitle>
          <Badge variant="destructive">DEMO / SIMULATION MODE</Badge>
        </CardHeader>
        <CardContent>
          {activeSos && activeSos.status !== 'resolved' && activeSos.status !== 'cancelled' ? (
            <div className="rounded-xl border border-sos/40 bg-sos-container/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-label-md font-semibold text-sos">{activeSos.id}</span>
                  <Badge variant="outline" className="capitalize">
                    {activeSos.status}
                  </Badge>
                </div>
                <p className="font-title text-title-md text-on-surface">
                  Traveller: {activeSos.travellerName} • {activeSos.syntheticLocationLabel}
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Simulated alert started {activeSos.startedAt}. Only assigned test guardians can respond.
                </p>
              </div>

              {activeSos.status === 'notifying' ? (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    onClick={() => void respondSosDemo(targetGuardianId, 'declined')}
                  >
                    Decline
                  </Button>
                  <Button
                    variant="success"
                    onClick={() => void respondSosDemo(targetGuardianId, 'accepted')}
                  >
                    Accept Demo Alert
                  </Button>
                </div>
              ) : (
                <span className="text-label-md text-verified font-semibold">
                  {activeSos.acceptedByHostName
                    ? `Accepted by ${activeSos.acceptedByHostName}`
                    : `Status: ${activeSos.status}`}
                </span>
              )}
            </div>
          ) : (
            <p className="text-body-md text-on-surface-variant">
              No active test SOS alerts. Trigger one from the{' '}
              <Link to="/sos-demo" className="text-primary underline">
                SOS Demo
              </Link>{' '}
              page to test guardian response.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Booking Requests */}
      <Card className="overflow-hidden gap-0">
        <CardHeader className="pb-4">
          <CardTitle className="inline-flex items-center gap-2">
            <Calendar className="w-5 h-5" /> Reservation Requests
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ref</TableHead>
              <TableHead>Traveller</TableHead>
              <TableHead>Experience &amp; Slot</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-label-md">{b.id}</TableCell>
                <TableCell className="font-semibold">{b.travellerName}</TableCell>
                <TableCell>
                  <div>{b.experienceTitle}</div>
                  <div className="text-label-sm text-on-surface-variant">{b.slot}</div>
                </TableCell>
                <TableCell className="tabular-nums">₹{b.totalInr.toLocaleString('en-IN')}</TableCell>
                <TableCell>
                  <Badge className="capitalize">{b.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {b.status === 'requested' && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => void handleBookingDecision(b.id, 'approved')}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleBookingDecision(b.id, 'declined')}
                        >
                          Decline
                        </Button>
                      </>
                    )}
                    {b.status === 'approved' && (
                      <Button
                        size="sm"
                        onClick={() => void handleBookingDecision(b.id, 'completed')}
                      >
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* My Experiences */}
      <section className="flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-primary inline-flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-verified" /> Managed Experiences ({experiences.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {experiences.map((exp) => (
            <Card key={exp.id} className="p-5 justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-primary">{exp.category}</span>
                  <Badge variant={exp.status === 'published' ? 'success' : 'neutral'} className="capitalize">
                    {exp.status}
                  </Badge>
                </div>
                <h3 className="font-title text-title-md text-on-surface mt-1.5">{exp.title}</h3>
                <p className="text-body-md text-on-surface-variant mt-1">
                  ₹{exp.priceInr.toLocaleString('en-IN')} • {exp.durationHours}h • Cap {exp.capacity}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button asChild size="sm" variant="outline">
                  <Link to={`/host/experiences/${exp.id}/edit`}>Edit</Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void toggleExperienceStatus(
                      exp.id,
                      exp.status === 'published' ? 'unpublished' : 'published'
                    )
                  }
                >
                  {exp.status === 'published' ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
