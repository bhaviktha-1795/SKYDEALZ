// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  createdAt: Date;
}

// Flight Types
export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departure: {
    airport: string;
    code: string;
    time: Date;
  };
  arrival: {
    airport: string;
    code: string;
    time: Date;
  };
  duration: number; // in minutes
  stops: number;
  price: number;
  totalSeats: number;
  availableSeats: number;
  aircraft: string;
  cabin: 'economy' | 'premium-economy' | 'business' | 'first';
}

// Passenger Types
export interface Passenger {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  passport?: string;
  nationality?: string;
  seatNumber?: string;
}

// Booking Types
export interface Booking {
  id: string;
  userId: string;
  flightId: string;
  passengers: Passenger[];
  selectedSeats: string[];
  addOns: {
    baggage?: boolean;
    mealService?: boolean;
    seatUpgrade?: boolean;
  };
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

// Search Filter Types
export interface SearchFilters {
  origin: string;
  destination: string;
  departureDate: Date;
  returnDate?: Date;
  passengers: number;
  cabin: 'economy' | 'premium-economy' | 'business' | 'first';
  tripType: 'oneway' | 'roundtrip';
}

// Auth Context Types
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => void;
}

// Booking Context Types
export interface BookingContextType {
  currentBooking: Partial<Booking> | null;
  isProcessing: boolean;
  updateBooking: (updates: Partial<Booking>) => void;
  resetBooking: () => void;
  submitBooking: () => Promise<string>;
}
