'use client';

import { Flight, Booking } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils-flight';
import { CheckCircle2, Circle } from 'lucide-react';

interface AddOnsFormProps {
  flight: Flight;
  booking: Partial<Booking>;
  onUpdate: (updates: Partial<Booking>) => void;
}

export function AddOnsForm({ flight, booking, onUpdate }: AddOnsFormProps) {
  const addOns = booking.addOns || {};
  const passengerCount = booking.passengers?.length || 1;

  const addOnOptions = [
    {
      id: 'baggage',
      name: 'Extra Baggage',
      description: 'Add 1 checked baggage per person',
      price: 50,
      icon: '🎒',
    },
    {
      id: 'mealService',
      name: 'Meal Service',
      description: 'Complimentary meal and beverages',
      price: 30,
      icon: '🍽️',
    },
    {
      id: 'seatUpgrade',
      name: 'Seat Upgrade',
      description: 'Upgrade to a premium seat',
      price: 100,
      icon: '💺',
    },
  ];

  const handleAddOnToggle = (addonId: string) => {
    const updated = { ...addOns };
    updated[addonId as keyof typeof updated] = !updated[addonId as keyof typeof updated];
    onUpdate({ addOns: updated });
  };

  const handleSave = () => {
    onUpdate({ addOns });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Add Optional Services</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Enhance your flight experience with these optional add-ons
        </p>
      </div>

      <div className="space-y-4">
        {addOnOptions.map((addon) => {
          const isSelected = addOns[addon.id as keyof typeof addOns];
          const totalPrice = addon.price * passengerCount;

          return (
            <Card
              key={addon.id}
              className={`p-6 cursor-pointer transition-all border-2 ${
                isSelected
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => handleAddOnToggle(addon.id)}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  {isSelected ? (
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  ) : (
                    <Circle className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-lg font-semibold text-foreground">
                      {addon.name}
                    </span>
                    <span className="text-2xl">{addon.icon}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{addon.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(addon.price)} × {passengerCount} passenger{passengerCount > 1 ? 's' : ''}
                  </p>
                </div>

                <div className="flex-shrink-0 text-right">
                  <p className="text-lg font-bold text-primary">{formatPrice(totalPrice)}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Summary */}
      <Card className="p-6 bg-muted/50">
        <h4 className="font-semibold text-foreground mb-3">Selected Add-ons Summary</h4>
        <div className="space-y-2">
          {addOnOptions.map((addon) => {
            if (addOns[addon.id as keyof typeof addOns]) {
              return (
                <div key={addon.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{addon.name}</span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(addon.price * passengerCount)}
                  </span>
                </div>
              );
            }
            return null;
          })}
          {Object.values(addOns).every((v) => !v) && (
            <p className="text-sm text-muted-foreground">No add-ons selected</p>
          )}
        </div>
      </Card>

      <div className="pt-4 border-t border-border flex gap-4 justify-end">
        <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
          Continue
        </Button>
      </div>
    </div>
  );
}
