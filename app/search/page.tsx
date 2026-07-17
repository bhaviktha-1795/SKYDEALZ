'use client';

import { Suspense, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { FlightCard } from '@/components/flight-card';
import { FlightFilters } from '@/components/flight-filters';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { mockFlights, mockAirlines } from '@/lib/mock-data';
import { filterFlights, sortFlights } from '@/lib/utils-flight';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const departureDate = searchParams.get('departureDate');
  const passengers = searchParams.get('passengers') || '1';
  const cabin = (searchParams.get('cabin') || 'economy') as any;

  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [stops, setStops] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'departure'>('price');

  // Filter and sort flights
  const filteredFlights = useMemo(() => {
    let results = filterFlights(mockFlights, {
      origin,
      destination,
      cabin,
      passengers: parseInt(passengers),
      departureDate: departureDate ? new Date(departureDate) : undefined,
    });

    // Apply airline filter
    if (selectedAirlines.length > 0) {
      results = results.filter((f) => selectedAirlines.includes(f.airline));
    }

    // Apply price range filter
    results = results.filter((f) => f.price >= priceRange[0] && f.price <= priceRange[1]);

    // Apply stops filter
    if (stops !== null) {
      results = results.filter((f) => f.stops <= stops);
    }

    return sortFlights(results, sortBy);
  }, [origin, destination, cabin, passengers, departureDate, selectedAirlines, priceRange, stops, sortBy]);

  const minPrice = Math.min(...mockFlights.map((f) => f.price));
  const maxPrice = Math.max(...mockFlights.map((f) => f.price));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>

          {/* Search Summary */}
          <Card className="p-6 mb-8 bg-primary/5 border-primary/20">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">From</p>
                <p className="text-lg font-bold text-foreground">{origin}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">To</p>
                <p className="text-lg font-bold text-foreground">{destination}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-lg font-bold text-foreground">
                  {departureDate ? new Date(departureDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Passengers</p>
                <p className="text-lg font-bold text-foreground">{passengers}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Class</p>
                <p className="text-lg font-bold text-foreground capitalize">{cabin.replace('-', ' ')}</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-bold text-foreground mb-4">Filter Results</h2>
              <FlightFilters
                airlines={mockAirlines}
                selectedAirlines={selectedAirlines}
                onAirlineChange={setSelectedAirlines}
                minPrice={minPrice}
                maxPrice={maxPrice}
                selectedPriceRange={priceRange}
                onPriceRangeChange={setPriceRange}
                stops={stops}
                onStopsChange={setStops}
              />
            </div>

            {/* Results */}
            <div className="lg:col-span-3 space-y-6">
              {/* Sort Options */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                {(['price', 'duration', 'departure'] as const).map((option) => (
                  <Button
                    key={option}
                    variant={sortBy === option ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy(option)}
                    className="capitalize"
                  >
                    {option}
                  </Button>
                ))}
              </div>

              {/* Results Count */}
              <p className="text-sm text-muted-foreground">
                {filteredFlights.length} flight{filteredFlights.length !== 1 ? 's' : ''} found
              </p>

              {/* Flight List */}
              {filteredFlights.length > 0 ? (
                <div className="space-y-4">
                  {filteredFlights.map((flight) => (
                    <FlightCard key={flight.id} flight={flight} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-lg font-semibold text-foreground mb-2">No flights found</p>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your search criteria or filters
                  </p>
                  <Link href="/">
                    <Button>Start New Search</Button>
                  </Link>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />
          <main className="min-h-screen bg-background flex items-center justify-center py-24">
            <p className="text-muted-foreground">Loading search…</p>
          </main>
          <Footer />
        </>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
