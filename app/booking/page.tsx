'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AuthGuard } from '@/components/auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/lib/booking-context';
import { useAuth } from '@/lib/auth-context';
import { mockFlights } from '@/lib/mock-data';
import { formatPrice, calculateTotalPrice } from '@/lib/utils-flight';
import { PassengerForm } from '@/components/passenger-form';
import { SeatSelection } from '@/components/seat-selection';
import { AddOnsForm } from '@/components/addons-form';
import { PaymentForm } from '@/components/payment-form';
import { ReviewBooking } from '@/components/review-booking';
import { BookingConfirmation } from '@/components/booking-confirmation';
import { Check, ArrowLeft, ArrowRight } from 'lucide-react';

type BookingStep = 'passengers' | 'seats' | 'addons' | 'payment' | 'review' | 'confirmation';

const steps: { id: BookingStep; label: string }[] = [
  { id: 'passengers', label: 'Passengers' },
  { id: 'seats', label: 'Seats' },
  { id: 'addons', label: 'Add-ons' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

export default function BookingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { currentBooking, updateBooking, submitBooking, resetBooking } = useBooking();
  const [currentStep, setCurrentStep] = useState<BookingStep>('passengers');
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  if (!currentBooking?.flightId) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg font-semibold text-foreground mb-4">
              Please select a flight first
            </p>
            <Button onClick={() => router.push('/search')}>Search Flights</Button>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  const flight = mockFlights.find((f) => f.id === currentBooking.flightId);
  if (!flight) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg font-semibold text-foreground mb-4">Flight not found</p>
            <Button onClick={() => router.push('/search')}>Search Flights</Button>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  const passengerCount = (currentBooking.passengers?.length || 1);
  const totalPrice = calculateTotalPrice(flight.price, passengerCount, currentBooking.addOns);

  const handleNext = async () => {
    const stepIndex = steps.findIndex((s) => s.id === currentStep);
    if (currentStep === 'review') {
      try {
        const bookingId = await submitBooking();
        setConfirmationId(bookingId);
        setCurrentStep('confirmation');
      } catch (error) {
        console.error('[v0] Booking failed:', error);
      }
    } else if (stepIndex < steps.length - 1) {
      setCurrentStep(steps[stepIndex + 1].id);
    }
  };

  const handlePrev = () => {
    const stepIndex = steps.findIndex((s) => s.id === currentStep);
    if (stepIndex > 0) {
      setCurrentStep(steps[stepIndex - 1].id);
    }
  };

  const handleStartNew = () => {
    resetBooking();
    router.push('/');
  };

  if (confirmationId) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-background">
          <BookingConfirmation bookingId={confirmationId} flight={flight} />
        </main>
        <Footer />
      </>
    );
  }

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <AuthGuard>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-8">Complete Your Booking</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Progress Indicator */}
              <Card className="p-6">
                <div className="space-y-4">
                  {steps.map((step, idx) => (
                    <div key={step.id} className="flex items-center gap-4">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                          idx < currentStepIndex
                            ? 'bg-primary text-primary-foreground'
                            : idx === currentStepIndex
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {idx < currentStepIndex ? <Check className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          idx <= currentStepIndex ? 'text-foreground' : 'text-muted-foreground'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Step Content */}
              <Card className="p-8">
                {currentStep === 'passengers' && (
                  <PassengerForm
                    booking={currentBooking}
                    onUpdate={updateBooking}
                  />
                )}

                {currentStep === 'seats' && (
                  <SeatSelection
                    flight={flight}
                    booking={currentBooking}
                    onUpdate={updateBooking}
                  />
                )}

                {currentStep === 'addons' && (
                  <AddOnsForm
                    booking={currentBooking}
                    onUpdate={updateBooking}
                    flight={flight}
                  />
                )}

                {currentStep === 'payment' && (
                  <PaymentForm
                    booking={currentBooking}
                    onUpdate={updateBooking}
                  />
                )}

                {currentStep === 'review' && (
                  <ReviewBooking
                    booking={currentBooking}
                    flight={flight}
                    totalPrice={totalPrice}
                  />
                )}
              </Card>

              {/* Navigation Buttons */}
              <div className="flex gap-4 justify-between">
                <Button
                  variant="outline"
                  onClick={currentStep === 'passengers' ? () => router.back() : handlePrev}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {currentStep === 'passengers' ? 'Back to Search' : 'Previous'}
                </Button>

                <Button
                  onClick={handleNext}
                  className="gap-2 bg-primary hover:bg-primary/90"
                  disabled={
                    (currentStep === 'passengers' && !currentBooking.passengers?.length) ||
                    (currentStep === 'seats' && !currentBooking.selectedSeats?.length)
                  }
                >
                  {currentStep === 'review' ? 'Confirm Booking' : 'Next'}
                  {currentStep !== 'review' && <ArrowRight className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Sidebar - Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Flight</p>
                  <p className="text-lg font-bold text-foreground">
                    {flight.departure.code} → {flight.arrival.code}
                  </p>
                  <p className="text-sm text-muted-foreground">{flight.flightNumber}</p>
                </div>

                <div className="pt-6 border-t border-border space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Base Fare:</span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatPrice(flight.price)} × {passengerCount}
                    </span>
                  </div>

                  {currentBooking.addOns?.baggage && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Baggage:</span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(50 * passengerCount)}
                      </span>
                    </div>
                  )}

                  {currentBooking.addOns?.mealService && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Meals:</span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(30 * passengerCount)}
                      </span>
                    </div>
                  )}

                  {currentBooking.addOns?.seatUpgrade && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Seat Upgrade:</span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(100 * passengerCount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between pt-4 border-t border-border font-bold">
                    <span className="text-foreground">Total:</span>
                    <span className="text-primary text-xl">{formatPrice(totalPrice)}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </AuthGuard>
  );
}
