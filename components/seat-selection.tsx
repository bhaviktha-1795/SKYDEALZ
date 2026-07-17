'use client';

import { Flight, Booking } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { generateSeatGrid } from '@/lib/utils-flight';

interface SeatSelectionProps {
  flight: Flight;
  booking: Partial<Booking>;
  onUpdate: (updates: Partial<Booking>) => void;
}

export function SeatSelection({ flight, booking, onUpdate }: SeatSelectionProps) {
  const seatGrid = generateSeatGrid(flight.totalSeats);
  const selectedSeats = booking.selectedSeats || [];
  const requiredSeats = booking.passengers?.length || 1;

  const handleSeatToggle = (seatNumber: string) => {
    let updated = [...selectedSeats];

    if (updated.includes(seatNumber)) {
      updated = updated.filter((s) => s !== seatNumber);
    } else {
      if (updated.length < requiredSeats) {
        updated.push(seatNumber);
      }
    }

    onUpdate({ selectedSeats: updated });
  };

  const handleSave = () => {
    if (selectedSeats.length === requiredSeats) {
      // Booking state already updated, just validate
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Select Your Seats</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Choose {requiredSeats} seat{requiredSeats > 1 ? 's' : ''} for your booking
        </p>
      </div>

      <Card className="p-8 bg-muted/30">
        <div className="mb-8">
          <p className="text-sm font-semibold text-center text-foreground mb-4">FRONT OF AIRCRAFT</p>
          <div className="inline-block">
            {seatGrid.map((row, rowIdx) => (
              <div key={rowIdx} className="flex gap-2 mb-3 justify-center">
                {row.map((seat) => (
                  <button
                    key={seat}
                    onClick={() => handleSeatToggle(seat)}
                    className={`w-10 h-10 rounded-lg font-semibold text-xs transition-all ${
                      selectedSeats.includes(seat)
                        ? 'bg-primary text-primary-foreground ring-2 ring-primary/50'
                        : 'bg-background border-2 border-border hover:border-primary text-foreground'
                    }`}
                  >
                    {seat}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-6 justify-center pt-6 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-background border-2 border-border" />
            <span className="text-xs text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary" />
            <span className="text-xs text-muted-foreground">Selected</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-700">
          <span className="font-semibold">Selected Seats:</span>{' '}
          {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
        </p>
        <p className="text-xs text-blue-600 mt-1">
          {requiredSeats - selectedSeats.length} more seat{requiredSeats - selectedSeats.length !== 1 ? 's' : ''} to select
        </p>
      </Card>

      <div className="pt-4 border-t border-border flex gap-4 justify-end">
        <Button
          onClick={handleSave}
          disabled={selectedSeats.length !== requiredSeats}
          className="bg-primary hover:bg-primary/90"
        >
          Save Seats ({selectedSeats.length}/{requiredSeats})
        </Button>
      </div>
    </div>
  );
}
