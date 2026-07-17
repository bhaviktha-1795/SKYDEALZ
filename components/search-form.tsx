'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MapPin, Calendar, Users } from 'lucide-react';

export function SearchForm() {
  const router = useRouter();
  const [tripType, setTripType] = useState<'oneway' | 'roundtrip'>('roundtrip');
  const [origin, setOrigin] = useState('JFK');
  const [destination, setDestination] = useState('LHR');
  const [departureDate, setDepartureDate] = useState('2024-04-15');
  const [returnDate, setReturnDate] = useState('2024-04-22');
  const [passengers, setPassengers] = useState('1');
  const [cabin, setCabin] = useState<'economy' | 'premium-economy' | 'business' | 'first'>('economy');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      origin,
      destination,
      departureDate,
      passengers,
      cabin,
      ...(tripType === 'roundtrip' && { returnDate }),
    });
    router.push(`/search?${params.toString()}`);
  };

  return (
    <Card className="p-8 bg-card/95 backdrop-blur-sm border border-border shadow-lg">
      <div className="grid grid-cols-2 gap-4 mb-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            value="roundtrip"
            checked={tripType === 'roundtrip'}
            onChange={(e) => setTripType(e.target.value as 'roundtrip')}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-foreground">Round Trip</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            value="oneway"
            checked={tripType === 'oneway'}
            onChange={(e) => setTripType(e.target.value as 'oneway')}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-foreground">One Way</span>
        </label>
      </div>

      <form onSubmit={handleSearch} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Origin */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">From</label>
            <div className="flex items-center gap-2 bg-background border border-input rounded-lg px-3 py-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Departure"
                value={origin}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Destination */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">To</label>
            <div className="flex items-center gap-2 bg-background border border-input rounded-lg px-3 py-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Arrival"
                value={destination}
                onChange={(e) => setDestination(e.target.value.toUpperCase())}
                className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Departure Date */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Depart</label>
            <div className="flex items-center gap-2 bg-background border border-input rounded-lg px-3 py-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Return Date */}
          {tripType === 'roundtrip' && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Return</label>
              <div className="flex items-center gap-2 bg-background border border-input rounded-lg px-3 py-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0"
                />
              </div>
            </div>
          )}

          {/* Passengers */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Passengers</label>
            <div className="flex items-center gap-2 bg-background border border-input rounded-lg px-3 py-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <Input
                type="number"
                min="1"
                max="9"
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0"
              />
            </div>
          </div>
        </div>

        {/* Cabin Class */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {(['economy', 'premium-economy', 'business', 'first'] as const).map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={c}
                checked={cabin === c}
                onChange={(e) => setCabin(e.target.value as typeof c)}
                className="w-4 h-4"
              />
              <span className="text-sm text-foreground capitalize">{c.replace('-', ' ')}</span>
            </label>
          ))}
        </div>

        <Button type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90">
          Search Flights
        </Button>
      </form>
    </Card>
  );
}
