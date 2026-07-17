'use client';

import Link from 'next/link';
import { Flight } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, Download, Home } from 'lucide-react';

interface BookingConfirmationProps {
  bookingId: string;
  flight: Flight;
}

export function BookingConfirmation({ bookingId, flight }: BookingConfirmationProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">Booking Confirmed!</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Your flight booking has been successfully completed.
        </p>
      </div>

      {/* Booking Reference */}
      <Card className="p-8 mb-8 bg-primary/5 border-primary/20">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Your Booking Reference</p>
          <p className="text-3xl font-bold font-mono text-primary">{bookingId}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Save this reference number for your records
          </p>
        </div>
      </Card>

      {/* Details */}
      <Card className="p-8 mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-6">Flight Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">From</p>
            <p className="text-2xl font-bold text-foreground">{flight.departure.code}</p>
            <p className="text-xs text-muted-foreground mt-2">{flight.departure.airport}</p>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">Duration</p>
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="h-0.5 w-8 bg-border" />
              <div className="w-2 h-2 bg-primary rounded-full" />
              <div className="h-0.5 w-8 bg-border" />
            </div>
            <p className="text-xs text-muted-foreground">
              {flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">To</p>
            <p className="text-2xl font-bold text-foreground">{flight.arrival.code}</p>
            <p className="text-xs text-muted-foreground mt-2">{flight.arrival.airport}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Flight</p>
            <p className="text-sm font-semibold text-foreground">{flight.flightNumber}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Airline</p>
            <p className="text-sm font-semibold text-foreground">{flight.airline}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Aircraft</p>
            <p className="text-sm font-semibold text-foreground">{flight.aircraft}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Cabin</p>
            <p className="text-sm font-semibold text-foreground capitalize">
              {flight.cabin.replace('-', ' ')}
            </p>
          </div>
        </div>
      </Card>

      {/* Next Steps */}
      <Card className="p-8 mb-8 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-foreground mb-4">What&apos;s Next?</h3>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
              1
            </span>
            <span className="text-sm text-muted-foreground">
              Check your email for a confirmation and boarding pass
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
              2
            </span>
            <span className="text-sm text-muted-foreground">
              Arrive at the airport at least 2 hours before your flight
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
              3
            </span>
            <span className="text-sm text-muted-foreground">
              Check in with your booking reference {bookingId}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
              4
            </span>
            <span className="text-sm text-muted-foreground">
              Have a great flight!
            </span>
          </li>
        </ol>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button size="lg" variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Download Itinerary
        </Button>

        <Link href="/my-bookings">
          <Button size="lg" className="bg-primary hover:bg-primary/90 w-full">
            View My Bookings
          </Button>
        </Link>

        <Link href="/">
          <Button size="lg" variant="outline" className="gap-2">
            <Home className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
