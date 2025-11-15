
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN'
}

export enum AdminRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  FLIGHT_MANAGER = 'FLIGHT_MANAGER'
}

export enum FlightStatus {
  ON_TIME = 'ON_TIME',
  DELAYED = 'DELAYED',
  CANCELLED = 'CANCELLED',
  BOARDING = 'BOARDING'
}

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  PENDING = 'PENDING'
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface Customer extends User {
  role: UserRole.CUSTOMER;
  phone: string;
  address: string;
  age: number;
  loyaltyPoints: number;
}

export interface Admin extends User {
  role: UserRole.ADMIN;
  adminRole: AdminRole;
}

export interface Flight {
  flightNumber: string;
  departure: string;
  arrival: string;
  departureTime: string; // ISO 8601 format
  arrivalTime: string; // ISO 8601 format
  availableSeats: number;
  basePrice: number;
  gate: string;
  status: FlightStatus;
}

export interface Booking {
  bookingId: string;
  customer: Customer;
  flight: Flight;
  ticketCount: number;
  totalPrice: number;
  status: BookingStatus;
  bookingDate: string; // ISO 8601 format
}
