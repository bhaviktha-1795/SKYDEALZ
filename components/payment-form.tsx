'use client';

import { useState } from 'react';
import { Booking } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface PaymentFormProps {
  booking: Partial<Booking>;
  onUpdate: (updates: Partial<Booking>) => void;
}

export function PaymentForm({ booking, onUpdate }: PaymentFormProps) {
  const [formData, setFormData] = useState({
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCVV: '',
    billingAddress: '',
    billingCity: '',
    billingZip: '',
    billingCountry: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field
    if (errors[name]) {
      delete errors[name];
      setErrors({ ...errors });
    }
  };

  const formatCardNumber = (value: string) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value: string) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
  };

  const validatePayment = () => {
    const newErrors: typeof errors = {};

    if (!formData.cardName.trim()) newErrors.cardName = 'Cardholder name is required';
    if (!formData.cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
    else if (formData.cardNumber.replace(/\s/g, '').length !== 16) {
      newErrors.cardNumber = 'Card number must be 16 digits';
    }
    if (!formData.cardExpiry.trim()) newErrors.cardExpiry = 'Expiry date is required';
    else if (!/^\d{2}\/\d{2}$/.test(formData.cardExpiry)) {
      newErrors.cardExpiry = 'Format: MM/YY';
    }
    if (!formData.cardCVV.trim()) newErrors.cardCVV = 'CVV is required';
    else if (!/^\d{3,4}$/.test(formData.cardCVV)) {
      newErrors.cardCVV = 'CVV must be 3-4 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validatePayment()) {
      // In a real app, this would process the payment
      onUpdate({});
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Payment Information</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Enter your payment details to complete the booking
        </p>
      </div>

      <Card className="p-6 bg-blue-50 border-blue-200 flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          This is a demo booking system. No real payment will be processed.
        </p>
      </Card>

      <Card className="p-6">
        <h4 className="font-semibold text-foreground mb-4">Card Details</h4>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Cardholder Name
            </label>
            <Input
              name="cardName"
              value={formData.cardName}
              onChange={handleChange}
              placeholder="John Doe"
              className={errors.cardName ? 'border-destructive' : ''}
            />
            {errors.cardName && <p className="text-xs text-destructive mt-1">{errors.cardName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Card Number
            </label>
            <Input
              name="cardNumber"
              value={formatCardNumber(formData.cardNumber)}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  cardNumber: e.target.value.replace(/\s/g, ''),
                }))
              }
              placeholder="1234 5678 9012 3456"
              maxLength="19"
              className={errors.cardNumber ? 'border-destructive' : ''}
            />
            {errors.cardNumber && <p className="text-xs text-destructive mt-1">{errors.cardNumber}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Expiry Date
              </label>
              <Input
                name="cardExpiry"
                value={formData.cardExpiry}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    cardExpiry: formatExpiry(e.target.value),
                  }))
                }
                placeholder="MM/YY"
                maxLength="5"
                className={errors.cardExpiry ? 'border-destructive' : ''}
              />
              {errors.cardExpiry && (
                <p className="text-xs text-destructive mt-1">{errors.cardExpiry}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">CVV</label>
              <Input
                name="cardCVV"
                value={formData.cardCVV}
                onChange={handleChange}
                placeholder="123"
                maxLength="4"
                className={errors.cardCVV ? 'border-destructive' : ''}
              />
              {errors.cardCVV && <p className="text-xs text-destructive mt-1">{errors.cardCVV}</p>}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h4 className="font-semibold text-foreground mb-4">Billing Address</h4>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Full Address
            </label>
            <Input
              name="billingAddress"
              value={formData.billingAddress}
              onChange={handleChange}
              placeholder="123 Main St"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">City</label>
              <Input
                name="billingCity"
                value={formData.billingCity}
                onChange={handleChange}
                placeholder="New York"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Postal Code
              </label>
              <Input
                name="billingZip"
                value={formData.billingZip}
                onChange={handleChange}
                placeholder="10001"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Country</label>
            <Input
              name="billingCountry"
              value={formData.billingCountry}
              onChange={handleChange}
              placeholder="United States"
            />
          </div>
        </div>
      </Card>

      <div className="pt-4 border-t border-border flex gap-4 justify-end">
        <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
          Continue to Review
        </Button>
      </div>
    </div>
  );
}
