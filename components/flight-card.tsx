'use client';

import { Flight } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatTime, formatDate, calculateDuration, formatPrice } from '@/lib/utils-flight';
import { ArrowRight, Plane } from 'lucide-react';
import Link from 'next/link';

interface FlightCardProps {
  flight: Flight;
}

export function FlightCard({ flight }: FlightCardProps) {
  const departureTime = formatTime(flight.departure.time);
  const arrivalTime = formatTime(flight.arrival.time);
  const durationStr = calculateDuration(flight.duration);
  const priceStr = formatPrice(flight.price);

  return (
    <Card className="p-6 hover:border-primary/50 hover:shadow-lg transition-all">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Airline and Flight Number */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-2">
            <Plane className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">{flight.airline}</span>
          </div>
          <span className="text-xs text-muted-foreground">{flight.flightNumber}</span>
        </div>

        {/* Departure */}
        <div className="md:col-span-2">
          <p className="text-lg font-bold text-foreground">{flight.departure.code}</p>
          <p className="text-sm text-foreground">{departureTime}</p>
          <p className="text-xs text-muted-foreground">{formatDate(flight.departure.time)}</p>
        </div>

        {/* Duration and Stops */}
        <div className="md:col-span-2 flex flex-col items-center">
          <p className="text-sm font-medium text-foreground mb-2">{durationStr}</p>
          <div className="flex items-center gap-2 w-full">
            <div className="h-0.5 flex-1 bg-border" />
            {flight.stops > 0 && (
              <span className="text-xs text-muted-foreground font-medium">
                {flight.stops} {flight.stops === 1 ? 'stop' : 'stops'}
              </span>
            )}
            {flight.stops === 0 && (
              <span className="text-xs text-green-600 font-medium">Direct</span>
            )}
            <div className="h-0.5 flex-1 bg-border" />
          </div>
        </div>

        {/* Arrival */}
        <div className="md:col-span-2">
          <p className="text-lg font-bold text-foreground">{flight.arrival.code}</p>
          <p className="text-sm text-foreground">{arrivalTime}</p>
          <p className="text-xs text-muted-foreground">{formatDate(flight.arrival.time)}</p>
        </div>

        {/* Aircraft */}
        <div className="md:col-span-2 hidden lg:block">
          <p className="text-xs text-muted-foreground">{flight.aircraft}</p>
          <p className="text-xs text-muted-foreground capitalize">{flight.cabin.replace('-', ' ')}</p>
          <p className="text-xs text-muted-foreground mt-1">{flight.availableSeats} seats left</p>
        </div>

        {/* Price and Action */}
        <div className="md:col-span-2 flex flex-col items-end gap-2">
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">{priceStr}</p>
            <p className="text-xs text-muted-foreground">per person</p>
          </div>
          <Link href={`/flights/${flight.id}`} className="w-full sm:w-auto">
            <Button size="sm" className="gap-2 w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
              Select <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
