'use client';

import { useState } from 'react';
import { Booking, Passenger } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle, Plus, X } from 'lucide-react';

interface PassengerFormProps {
  booking: Partial<Booking>;
  onUpdate: (updates: Partial<Booking>) => void;
}

export function PassengerForm({ booking, onUpdate }: PassengerFormProps) {
  const [passengers, setPassengers] = useState<Passenger[]>(booking.passengers || []);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({});

  const handleAddPassenger = () => {
    setPassengers([
      ...passengers,
      {
        firstName: '',
        lastName: '',
        email: '',
        dateOfBirth: '',
        gender: 'male',
      },
    ]);
  };

  const handleRemovePassenger = (index: number) => {
    setPassengers(passengers.filter((_, i) => i !== index));
    setEditingIndex(null);
  };

  const handlePassengerChange = (index: number, updates: Partial<Passenger>) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], ...updates };
    setPassengers(updated);

    // Clear errors for this passenger
    if (errors[index]) {
      delete errors[index];
      setErrors({ ...errors });
    }
  };

  const validatePassengers = () => {
    const newErrors: typeof errors = {};

    passengers.forEach((p, idx) => {
      const passErrors: Record<string, string> = {};

      if (!p.firstName?.trim()) passErrors.firstName = 'First name is required';
      if (!p.lastName?.trim()) passErrors.lastName = 'Last name is required';
      if (!p.email?.trim()) passErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) {
        passErrors.email = 'Invalid email';
      }
      if (!p.dateOfBirth) passErrors.dateOfBirth = 'Date of birth is required';

      if (Object.keys(passErrors).length > 0) {
        newErrors[idx] = passErrors;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (passengers.length === 0) {
      setErrors({ 0: { general: 'At least one passenger is required' } });
      return;
    }

    if (validatePassengers()) {
      onUpdate({ passengers });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Passenger Information</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Enter details for all passengers. At least one adult passenger is required.
        </p>
      </div>

      {passengers.length === 0 && (
        <Card className="p-6 border border-orange-200 bg-orange-50">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-700">Add at least one passenger to continue</p>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {passengers.map((passenger, idx) => (
          <Card key={idx} className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold text-foreground">Passenger {idx + 1}</h4>
              {passengers.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemovePassenger(idx)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  First Name
                </label>
                <Input
                  value={passenger.firstName}
                  onChange={(e) => handlePassengerChange(idx, { firstName: e.target.value })}
                  placeholder="John"
                  className={errors[idx]?.firstName ? 'border-destructive' : ''}
                />
                {errors[idx]?.firstName && (
                  <p className="text-xs text-destructive mt-1">{errors[idx].firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Last Name
                </label>
                <Input
                  value={passenger.lastName}
                  onChange={(e) => handlePassengerChange(idx, { lastName: e.target.value })}
                  placeholder="Doe"
                  className={errors[idx]?.lastName ? 'border-destructive' : ''}
                />
                {errors[idx]?.lastName && (
                  <p className="text-xs text-destructive mt-1">{errors[idx].lastName}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1">Email</label>
                <Input
                  type="email"
                  value={passenger.email}
                  onChange={(e) => handlePassengerChange(idx, { email: e.target.value })}
                  placeholder="john@example.com"
                  className={errors[idx]?.email ? 'border-destructive' : ''}
                />
                {errors[idx]?.email && (
                  <p className="text-xs text-destructive mt-1">{errors[idx].email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={passenger.dateOfBirth}
                  onChange={(e) => handlePassengerChange(idx, { dateOfBirth: e.target.value })}
                  className={errors[idx]?.dateOfBirth ? 'border-destructive' : ''}
                />
                {errors[idx]?.dateOfBirth && (
                  <p className="text-xs text-destructive mt-1">{errors[idx].dateOfBirth}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Gender</label>
                <select
                  value={passenger.gender || 'male'}
                  onChange={(e) => handlePassengerChange(idx, { gender: e.target.value as any })}
                  className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={handleAddPassenger}
          className="gap-2"
          disabled={passengers.length >= 6}
        >
          <Plus className="w-4 h-4" />
          Add Another Passenger
        </Button>
      </div>

      <div className="pt-4 border-t border-border flex gap-4 justify-end">
        <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
          Save Passengers
        </Button>
      </div>
    </div>
  );
}
