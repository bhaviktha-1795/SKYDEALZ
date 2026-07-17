'use client';

import { Flight, Booking } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { formatPrice, formatTime, calculateDuration } from '@/lib/utils-flight';
import { CheckCircle2 } from 'lucide-react';

interface ReviewBookingProps {
  flight: Flight;
  booking: Partial<Booking>;
  totalPrice: number;
}

export function ReviewBooking({ flight, booking, totalPrice }: ReviewBookingProps) {
  const departureTime = formatTime(flight.departure.time);
  const arrivalTime = formatTime(flight.arrival.time);
  const durationStr = calculateDuration(flight.duration);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Review Your Booking</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Please review all details before confirming your booking
        </p>
      </div>

      {/* Flight Details */}
      <Card className="p-6">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          Flight Details
        </h4>

        <div className="grid grid-cols-12 gap-4 items-center mb-6">
          <div className="col-span-4">
            <p className="text-sm text-muted-foreground">Departure</p>
            <p className="text-2xl font-bold text-foreground">{flight.departure.code}</p>
            <p className="text-sm text-foreground">{departureTime}</p>
          </div>

          <div className="col-span-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">{durationStr}</p>
            <div className="flex items-center gap-2 h-0.5 bg-border">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <div className="flex-1" />
              <div className="w-2 h-2 bg-primary rounded-full" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
            </p>
          </div>

          <div className="col-span-4 text-right">
            <p className="text-sm text-muted-foreground">Arrival</p>
            <p className="text-2xl font-bold text-foreground">{flight.arrival.code}</p>
            <p className="text-sm text-foreground">{arrivalTime}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Airline</p>
            <p className="text-sm font-semibold text-foreground">{flight.airline}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Flight Number</p>
            <p className="text-sm font-semibold text-foreground">{flight.flightNumber}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Aircraft</p>
            <p className="text-sm font-semibold text-foreground">{flight.aircraft}</p>
          </div>
        </div>
      </Card>

      {/* Passengers */}
      <Card className="p-6">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          Passengers
        </h4>

        <div className="space-y-3">
          {booking.passengers?.map((passenger, idx) => (
            <div key={idx} className="flex justify-between pb-3 border-b border-border last:border-0 last:pb-0">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {passenger.firstName} {passenger.lastName}
                </p>
                <p className="text-xs text-muted-foreground">{passenger.email}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Seat</p>
                <p className="text-sm font-semibold text-foreground">
                  {booking.selectedSeats?.[idx] || '-'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Price Breakdown */}
      <Card className="p-6">
        <h4 className="font-semibold text-foreground mb-4">Price Breakdown</h4>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">
              Base Fare × {booking.passengers?.length}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {formatPrice(flight.price * (booking.passengers?.length || 1))}
            </span>
          </div>

          {booking.addOns?.baggage && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Extra Baggage × {booking.passengers?.length}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {formatPrice(50 * (booking.passengers?.length || 1))}
              </span>
            </div>
          )}

          {booking.addOns?.mealService && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Meal Service × {booking.passengers?.length}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {formatPrice(30 * (booking.passengers?.length || 1))}
              </span>
            </div>
          )}

          {booking.addOns?.seatUpgrade && (
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Seat Upgrade × {booking.passengers?.length}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {formatPrice(100 * (booking.passengers?.length || 1))}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-border flex justify-between">
            <span className="font-semibold text-foreground">Total Amount</span>
            <span className="text-2xl font-bold text-primary">{formatPrice(totalPrice)}</span>
          </div>
        </div>
      </Card>

      <div className="flex gap-2 items-start p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          Click &quot;Confirm Booking&quot; to complete your purchase. A confirmation email will be sent
          to {booking.passengers?.[0]?.email}
        </p>
      </div>
    </div>
  );
}
