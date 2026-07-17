'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AuthGuard } from '@/components/auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/lib/booking-context';
import { mockFlights } from '@/lib/mock-data';
import { formatTime, formatDate, calculateDuration, formatPrice } from '@/lib/utils-flight';
import { ArrowLeft, Plane, MapPin, Clock, Users } from 'lucide-react';
import Link from 'next/link';

interface FlightDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function FlightDetailsPage({ params }: FlightDetailsPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { updateBooking } = useBooking();

  const flight = mockFlights.find((f) => f.id === id);

  if (!flight) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg font-semibold text-foreground mb-4">Flight not found</p>
            <Link href="/search">
              <Button>Back to Search</Button>
            </Link>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  const handleSelectFlight = () => {
    updateBooking({ flightId: flight.id });
    router.push('/booking');
  };

  const departureTime = formatTime(flight.departure.time);
  const arrivalTime = formatTime(flight.arrival.time);
  const durationStr = calculateDuration(flight.duration);
  const priceStr = formatPrice(flight.price);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="gap-2 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>

          {/* Flight Header */}
          <Card className="p-8 mb-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Flight Details</p>
                <h1 className="text-3xl font-bold text-foreground">
                  {flight.flightNumber}
                </h1>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-primary mb-1">{priceStr}</p>
                <p className="text-sm text-muted-foreground">per person</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Plane className="w-4 h-4" />
              <span>{flight.airline}</span>
              <span>•</span>
              <span>{flight.aircraft}</span>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Route */}
              <Card className="p-8">
                <h2 className="text-lg font-semibold text-foreground mb-6">Journey</h2>

                <div className="space-y-8">
                  {/* Leg */}
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Departure */}
                    <div className="col-span-12 sm:col-span-4">
                      <p className="text-sm text-muted-foreground mb-1">Departure</p>
                      <p className="text-2xl font-bold text-foreground">
                        {flight.departure.code}
                      </p>
                      <p className="text-lg text-foreground">{departureTime}</p>
                      <p className="text-sm text-muted-foreground">
                        {flight.departure.airport}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDate(flight.departure.time)}
                      </p>
                    </div>

                    {/* Arrow */}
                    <div className="col-span-12 sm:col-span-4 flex flex-col items-center">
                      <div className="hidden sm:flex h-0.5 w-full bg-border mb-4" />
                      <p className="text-xs text-muted-foreground text-center font-semibold mb-4">
                        {durationStr}
                      </p>
                      <div className="hidden sm:flex h-0.5 w-full bg-border" />
                      {flight.stops > 0 && (
                        <p className="text-xs text-muted-foreground mt-4">
                          {flight.stops} {flight.stops === 1 ? 'stop' : 'stops'}
                        </p>
                      )}
                      {flight.stops === 0 && (
                        <p className="text-xs text-green-600 font-semibold mt-4">Direct</p>
                      )}
                    </div>

                    {/* Arrival */}
                    <div className="col-span-12 sm:col-span-4">
                      <p className="text-sm text-muted-foreground mb-1">Arrival</p>
                      <p className="text-2xl font-bold text-foreground">
                        {flight.arrival.code}
                      </p>
                      <p className="text-lg text-foreground">{arrivalTime}</p>
                      <p className="text-sm text-muted-foreground">
                        {flight.arrival.airport}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDate(flight.arrival.time)}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Aircraft Details */}
              <Card className="p-8">
                <h2 className="text-lg font-semibold text-foreground mb-6">Aircraft</h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Aircraft Type</p>
                    <p className="text-foreground font-semibold">{flight.aircraft}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Cabin Class</p>
                    <p className="text-foreground font-semibold capitalize">
                      {flight.cabin.replace('-', ' ')}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Available Seats</p>
                    <p className="text-foreground font-semibold">{flight.availableSeats}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Seats</p>
                    <p className="text-foreground font-semibold">{flight.totalSeats}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Flight Number</p>
                    <p className="text-foreground font-semibold">{flight.flightNumber}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Duration</p>
                    <p className="text-foreground font-semibold">{durationStr}</p>
                  </div>
                </div>
              </Card>

              {/* Amenities */}
              <Card className="p-8">
                <h2 className="text-lg font-semibold text-foreground mb-6">Included Amenities</h2>

                <ul className="space-y-3">
                  {[
                    'Carry-on baggage (Personal item)',
                    'Checked baggage (varies by cabin)',
                    'Seat selection',
                    'Boarding priority',
                    'Meal service',
                    '24/7 customer support',
                  ].map((amenity, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="text-foreground">{amenity}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Price Summary</p>
                  <p className="text-3xl font-bold text-primary">{priceStr}</p>
                  <p className="text-xs text-muted-foreground">per person</p>
                </div>

                <div className="pt-6 border-t border-border space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Availability</p>
                    <p className="text-sm font-semibold text-foreground">
                      {flight.availableSeats} seats remaining
                    </p>
                  </div>

                  {flight.availableSeats < 5 && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                      <p className="text-xs font-semibold text-orange-600">
                        Only {flight.availableSeats} seats left at this price!
                      </p>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleSelectFlight}
                  size="lg"
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={flight.availableSeats === 0}
                >
                  {flight.availableSeats === 0 ? 'Sold Out' : 'Continue to Booking'}
                </Button>

                <Button variant="outline" className="w-full" asChild>
                  <Link href="/search">Back to Search</Link>
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
