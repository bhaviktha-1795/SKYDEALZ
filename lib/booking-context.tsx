'use client';

import React, { createContext, useContext, useState } from 'react';
import { Booking } from './types';
import { useAuth } from './auth-context';

interface BookingContextType {
  currentBooking: Partial<Booking> | null;
  isProcessing: boolean;
  updateBooking: (updates: Partial<Booking>) => void;
  resetBooking: () => void;
  submitBooking: () => Promise<string>;
  getBookings: () => Booking[];
  getBookingById: (id: string) => Booking | undefined;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [currentBooking, setCurrentBooking] = useState<Partial<Booking> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useAuth();

  const updateBooking = (updates: Partial<Booking>) => {
    setCurrentBooking((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const resetBooking = () => {
    setCurrentBooking(null);
  };

  const submitBooking = async (): Promise<string> => {
    if (!user || !currentBooking.flightId) {
      throw new Error('Missing required booking information');
    }

    setIsProcessing(true);
    try {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      
      const newBooking: Booking = {
        id: 'BK' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        userId: user.id,
        flightId: currentBooking.flightId,
        passengers: currentBooking.passengers || [],
        selectedSeats: currentBooking.selectedSeats || [],
        addOns: currentBooking.addOns || {},
        totalPrice: currentBooking.totalPrice || 0,
        status: 'confirmed',
        paymentStatus: 'completed',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      bookings.push(newBooking);
      localStorage.setItem('bookings', JSON.stringify(bookings));
      
      // Clear current booking
      setCurrentBooking(null);
      
      return newBooking.id;
    } finally {
      setIsProcessing(false);
    }
  };

  const getBookings = (): Booking[] => {
    if (!user) return [];
    try {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      return bookings.filter((b: Booking) => b.userId === user.id);
    } catch {
      return [];
    }
  };

  const getBookingById = (id: string): Booking | undefined => {
    try {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      return bookings.find((b: Booking) => b.id === id);
    } catch {
      return undefined;
    }
  };

  return (
    <BookingContext.Provider
      value={{
        currentBooking,
        isProcessing,
        updateBooking,
        resetBooking,
        submitBooking,
        getBookings,
        getBookingById,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
