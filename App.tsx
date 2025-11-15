import React, { useState, useEffect } from 'react';
import LoginView from './components/LoginView';
import CustomerDashboard from './components/CustomerDashboard';
import AdminDashboard from './components/AdminDashboard';
import Header from './components/Header';
import type { User, Customer, Admin, Flight, Booking } from './types';
import { UserRole, AdminRole, FlightStatus, BookingStatus } from './types';

// Mock Data
const MOCK_CUSTOMER: Customer = {
  id: 'cust-123',
  email: 'demo@customer.com',
  fullName: 'Alex Doe',
  role: UserRole.CUSTOMER,
  phone: '555-123-4567',
  address: '123 React Lane, Component City',
  age: 28,
  loyaltyPoints: 1250,
};

const MOCK_ADMIN: Admin = {
  id: 'admin-456',
  email: 'admin@flyhigh.com',
  fullName: 'Chris Smith',
  role: UserRole.ADMIN,
  adminRole: AdminRole.SUPER_ADMIN,
};

const MOCK_FLIGHTS: Flight[] = [
    { flightNumber: 'FH101', departure: 'NYC', arrival: 'SFO', departureTime: new Date(Date.now() + 2 * 3600 * 1000).toISOString(), arrivalTime: new Date(Date.now() + 7 * 3600 * 1000).toISOString(), availableSeats: 150, basePrice: 350.50, gate: 'A5', status: FlightStatus.ON_TIME },
    { flightNumber: 'FH202', departure: 'LAX', arrival: 'ORD', departureTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(), arrivalTime: new Date(Date.now() + 8 * 3600 * 1000).toISOString(), availableSeats: 50, basePrice: 275.00, gate: 'B12', status: FlightStatus.ON_TIME },
];


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [flights, setFlights] = useState<Flight[]>(MOCK_FLIGHTS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([MOCK_CUSTOMER]);


  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  // Effect for random flight status updates to simulate a live system
  useEffect(() => {
    const flightUpdateInterval = setInterval(() => {
        setFlights(currentFlights => {
            if (currentFlights.length === 0) return currentFlights;
            
            const flightIndexToUpdate = Math.floor(Math.random() * currentFlights.length);
            const flightToUpdate = { ...currentFlights[flightIndexToUpdate] };

            // Don't update CANCELLED flights
            if(flightToUpdate.status === FlightStatus.CANCELLED) return currentFlights;

            const possibleStatuses = [FlightStatus.ON_TIME, FlightStatus.DELAYED, FlightStatus.BOARDING];
            const newStatus = possibleStatuses[Math.floor(Math.random() * possibleStatuses.length)];
            
            // Small chance to cancel a flight
            if (Math.random() < 0.05) {
                flightToUpdate.status = FlightStatus.CANCELLED;
            } else {
                flightToUpdate.status = newStatus;
            }

            return currentFlights.map((flight, index) => index === flightIndexToUpdate ? flightToUpdate : flight);
        });
    }, 20000); // Update every 20 seconds

    return () => clearInterval(flightUpdateInterval);
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleLogin = (userType: 'customer' | 'admin', email: string) => {
    if (userType === 'customer') {
      const customer = customers.find(c => c.email === email);
      if (customer) {
        setCurrentUser(customer);
      } else {
        alert('Invalid customer credentials');
      }
    } else if (userType === 'admin' && email === MOCK_ADMIN.email) {
      setCurrentUser(MOCK_ADMIN);
    } else {
      alert('Invalid admin credentials');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };
  
  const handleRegister = (newCustomerData: Omit<Customer, 'id' | 'role' | 'loyaltyPoints'>) => {
    if (customers.some(c => c.email === newCustomerData.email)) {
        alert("An account with this email already exists.");
        return;
    }
    const newCustomer: Customer = {
        id: `cust-${Date.now()}`,
        role: UserRole.CUSTOMER,
        loyaltyPoints: 0,
        ...newCustomerData,
    };
    setCustomers(prev => [...prev, newCustomer]);
    setCurrentUser(newCustomer);
  };

  const addBooking = (booking: Booking) => {
    const flight = booking.flight;
    if (flight && flight.availableSeats >= booking.ticketCount) {
        setBookings(prev => [...prev, booking]);
        // Decrease available seats
        updateFlight(flight.flightNumber, { ...flight, availableSeats: flight.availableSeats - booking.ticketCount });
        // Award loyalty points
        if (currentUser && currentUser.role === UserRole.CUSTOMER) {
            const updatedCustomer = { ...currentUser as Customer, loyaltyPoints: (currentUser as Customer).loyaltyPoints + 100 };
            setCurrentUser(updatedCustomer);
            setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
        }
    } else {
        alert("Failed to book: Not enough seats available.");
    }
  };
  
  const updateBooking = (bookingId: string, newStatus: BookingStatus) => {
    const booking = bookings.find(b => b.bookingId === bookingId);
    if (!booking) return;

    setBookings(prev => prev.map(b => b.bookingId === bookingId ? {...b, status: newStatus} : b));

    // If a confirmed booking is cancelled, add seats back to the flight
    if (booking.status === BookingStatus.CONFIRMED && newStatus === BookingStatus.CANCELLED) {
        const flight = flights.find(f => f.flightNumber === booking.flight.flightNumber);
        if (flight) {
            updateFlight(flight.flightNumber, { ...flight, availableSeats: flight.availableSeats + booking.ticketCount });
        }
    }
  };
  
  const addFlight = (flight: Flight) => {
    if (flights.some(f => f.flightNumber === flight.flightNumber)) {
        alert(`Flight with number ${flight.flightNumber} already exists.`);
        return;
    }
    setFlights(prev => [...prev, flight]);
  };

  const updateFlight = (flightNumber: string, updatedFlight: Flight) => {
      setFlights(prev => {
        const flightIndex = prev.findIndex(f => f.flightNumber === flightNumber);
        if (flightIndex > -1) {
            // Flight exists, update it
            return prev.map(f => f.flightNumber === flightNumber ? updatedFlight : f);
        }
        // If flight doesn't exist, it's a new one from a search result being booked. Add it.
        return [...prev, updatedFlight];
      });
  };

  const removeFlight = (flightNumber: string) => {
      setFlights(prev => prev.filter(f => f.flightNumber !== flightNumber));
      // Optional: Also cancel bookings associated with this flight
      bookings.forEach(b => {
        if (b.flight.flightNumber === flightNumber && b.status === BookingStatus.CONFIRMED) {
            updateBooking(b.bookingId, BookingStatus.CANCELLED);
        }
      });
  };

  const renderDashboard = () => {
    if (!currentUser) return null;

    if (currentUser.role === UserRole.CUSTOMER) {
      return <CustomerDashboard 
        customer={currentUser as Customer} 
        bookings={bookings.filter(b => b.customer.id === currentUser.id)} 
        flights={flights}
        addBooking={addBooking} 
        updateBooking={updateBooking} 
      />;
    }
    
    if (currentUser.role === UserRole.ADMIN) {
      return <AdminDashboard admin={currentUser as Admin} flights={flights} bookings={bookings} customers={customers} addFlight={addFlight} updateFlight={updateFlight} removeFlight={removeFlight} />;
    }

    return <div>Error: Unknown user role</div>;
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      {!currentUser ? (
        <LoginView onLogin={handleLogin} onRegister={handleRegister} />
      ) : (
        <>
          <Header user={currentUser} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />
          <main>
            {renderDashboard()}
          </main>
        </>
      )}
    </div>
  );
};

export default App;