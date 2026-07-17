import { Flight, SearchFilters } from './types';

export function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateFull(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function calculateDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

export function calculateFlightDuration(departure: Date, arrival: Date): string {
  const diff = new Date(arrival).getTime() - new Date(departure).getTime();
  const minutes = Math.floor(diff / 1000 / 60);
  return calculateDuration(minutes);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export function filterFlights(flights: Flight[], filters: Partial<SearchFilters>): Flight[] {
  return flights.filter((flight) => {
    // Check origin and destination
    if (filters.origin && flight.departure.code !== filters.origin) return false;
    if (filters.destination && flight.arrival.code !== filters.destination) return false;

    // Check cabin class
    if (filters.cabin && flight.cabin !== filters.cabin) return false;

    // Check availability
    if (flight.availableSeats === 0) return false;

    return true;
  });
}

export function sortFlights(
  flights: Flight[],
  sortBy: 'price' | 'duration' | 'departure' | 'arrival' = 'price'
): Flight[] {
  const sorted = [...flights];

  switch (sortBy) {
    case 'price':
      return sorted.sort((a, b) => a.price - b.price);
    case 'duration':
      return sorted.sort((a, b) => a.duration - b.duration);
    case 'departure':
      return sorted.sort((a, b) => new Date(a.departure.time).getTime() - new Date(b.departure.time).getTime());
    case 'arrival':
      return sorted.sort((a, b) => new Date(a.arrival.time).getTime() - new Date(b.arrival.time).getTime());
    default:
      return sorted;
  }
}

export function generateSeatGrid(totalSeats: number): string[][] {
  const seatsPerRow = 6;
  const rows = Math.ceil(totalSeats / seatsPerRow);
  const grid: string[][] = [];

  for (let i = 0; i < rows; i++) {
    const row: string[] = [];
    for (let j = 0; j < seatsPerRow; j++) {
      const seatNumber = i * seatsPerRow + j + 1;
      if (seatNumber <= totalSeats) {
        const letter = String.fromCharCode(65 + j); // A, B, C, D, E, F
        row.push(`${i + 1}${letter}`);
      }
    }
    grid.push(row);
  }

  return grid;
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\d{10,}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}

export function calculateTotalPrice(
  basePrice: number,
  passengerCount: number,
  addOns?: { baggage?: boolean; mealService?: boolean; seatUpgrade?: boolean }
): number {
  let total = basePrice * passengerCount;

  if (addOns?.baggage) {
    total += 50 * passengerCount;
  }
  if (addOns?.mealService) {
    total += 30 * passengerCount;
  }
  if (addOns?.seatUpgrade) {
    total += 100 * passengerCount;
  }

  return total;
}
