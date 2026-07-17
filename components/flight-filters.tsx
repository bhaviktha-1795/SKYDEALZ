'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle } from 'lucide-react';

interface FlightFiltersProps {
  airlines: string[];
  selectedAirlines: string[];
  onAirlineChange: (airlines: string[]) => void;
  minPrice: number;
  maxPrice: number;
  selectedPriceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  stops: number | null;
  onStopsChange: (stops: number | null) => void;
}

export function FlightFilters({
  airlines,
  selectedAirlines,
  onAirlineChange,
  minPrice,
  maxPrice,
  selectedPriceRange,
  onPriceRangeChange,
  stops,
  onStopsChange,
}: FlightFiltersProps) {
  const toggleAirline = (airline: string) => {
    const updated = selectedAirlines.includes(airline)
      ? selectedAirlines.filter((a) => a !== airline)
      : [...selectedAirlines, airline];
    onAirlineChange(updated);
  };

  return (
    <div className="space-y-6">
      {/* Price Filter */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Price Range</h3>
        <div className="space-y-4">
          <Slider
            value={[selectedPriceRange[0], selectedPriceRange[1]]}
            onValueChange={(values) => onPriceRangeChange([values[0], values[1]])}
            min={minPrice}
            max={maxPrice}
            step={10}
            className="w-full"
          />
          <div className="flex justify-between gap-2">
            <div>
              <label className="text-xs text-muted-foreground">Min</label>
              <div className="text-sm font-semibold text-foreground">${selectedPriceRange[0]}</div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Max</label>
              <div className="text-sm font-semibold text-foreground">${selectedPriceRange[1]}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Stops Filter */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Number of Stops</h3>
        <div className="space-y-2">
          {[
            { label: 'Direct only', value: 0 },
            { label: 'Up to 1 stop', value: 1 },
            { label: 'Up to 2 stops', value: 2 },
            { label: 'All', value: null },
          ].map((option) => (
            <button
              key={option.label}
              onClick={() => onStopsChange(option.value)}
              className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {stops === option.value ? (
                <CheckCircle2 className="w-5 h-5 text-primary" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-sm text-foreground">{option.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Airline Filter */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Airlines</h3>
        <div className="space-y-2">
          {airlines.map((airline) => (
            <button
              key={airline}
              onClick={() => toggleAirline(airline)}
              className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {selectedAirlines.includes(airline) ? (
                <CheckCircle2 className="w-5 h-5 text-primary" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-sm text-foreground">{airline}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Clear Filters */}
      {(selectedAirlines.length > 0 || stops !== null) && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            onAirlineChange([]);
            onStopsChange(null);
            onPriceRangeChange([minPrice, maxPrice]);
          }}
        >
          Clear Filters
        </Button>
      )}
    </div>
  );
}
