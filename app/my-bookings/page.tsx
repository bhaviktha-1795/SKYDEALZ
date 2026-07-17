'use client';

import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AuthGuard } from '@/components/auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/lib/booking-context';
import { mockFlights } from '@/lib/mock-data';
import { formatPrice, formatDate, formatTime } from '@/lib/utils-flight';
import { Plane, ArrowRight, Calendar, MapPin } from 'lucide-react';

export default function MyBookingsPage() {
  const { getBookings } = useBooking();
  const bookings = getBookings();

  return (
    <AuthGuard>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-foreground mb-2">My Bookings</h1>
            <p className="text-muted-foreground">
              View and manage all your flight bookings
            </p>
          </div>

          {bookings.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="mb-6 flex justify-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Plane className="w-8 h-8 text-muted-foreground" />
                </div>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">No bookings yet</h2>
              <p className="text-muted-foreground mb-6">
                You haven&apos;t booked any flights yet. Start your journey today!
              </p>
              <Link href="/search">
                <Button>Search Flights</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => {
                const flight = mockFlights.find((f) => f.id === booking.flightId);
                if (!flight) return null;

                return (
                  <Card
                    key={booking.id}
                    className="p-6 hover:border-primary/50 hover:shadow-lg transition-all"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      {/* Status and Booking ID */}
                      <div className="md:col-span-2">
                        <p className="text-xs text-muted-foreground mb-1">Booking Reference</p>
                        <p className="text-sm font-mono font-bold text-foreground mb-3">
                          {booking.id}
                        </p>
                        <div
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            booking.status === 'confirmed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </div>
                      </div>

                      {/* Route */}
                      <div className="md:col-span-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Plane className="w-4 h-4 text-primary" />
                          <span className="text-xs text-muted-foreground">
                            {flight.airline}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lg font-bold text-foreground">
                              {flight.departure.code}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTime(flight.departure.time)}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <div className="text-right">
                            <p className="text-lg font-bold text-foreground">
                              {flight.arrival.code}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatTime(flight.arrival.time)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Date and Passengers */}
                      <div className="md:col-span-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-foreground">
                            {formatDate(flight.departure.time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-foreground">
                            {booking.passengers?.length || 0} passenger
                            {booking.passengers?.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>

                      {/* Price and Actions */}
                      <div className="md:col-span-3 flex flex-col items-end gap-3">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Total Price</p>
                          <p className="text-2xl font-bold text-primary">
                            {formatPrice(booking.totalPrice)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            Details
                          </Button>
                          <Button size="sm">Download</Button>
                        </div>
                      </div>
                    </div>

                    {/* Passengers List */}
                    {booking.passengers && booking.passengers.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-3">
                          PASSENGERS
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {booking.passengers.map((passenger, idx) => (
                            <div key={idx} className="text-sm">
                              <p className="font-medium text-foreground">
                                {passenger.firstName} {passenger.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Seat: {booking.selectedSeats?.[idx] || '-'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}

              <div className="pt-8 flex justify-center">
                <Link href="/search">
                  <Button variant="outline" className="gap-2">
                    <Plane className="w-4 h-4" />
                    Search More Flights
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </AuthGuard>
  );
}
