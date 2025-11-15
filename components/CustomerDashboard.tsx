import React, { useState, useCallback } from 'react';
import type { Customer, Flight, Booking } from '../types';
import { FlightStatus, BookingStatus } from '../types';
import { generateFlights } from '../services/geminiService';
import { SearchIcon } from './icons';

interface CustomerDashboardProps {
  customer: Customer;
  bookings: Booking[];
  flights: Flight[];
  addBooking: (booking: Booking) => void;
  updateBooking: (bookingId: string, newStatus: BookingStatus) => void;
}

const getStatusColor = (status: FlightStatus) => {
    switch (status) {
        case FlightStatus.ON_TIME: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case FlightStatus.DELAYED: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case FlightStatus.CANCELLED: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        case FlightStatus.BOARDING: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

const handleBookFlight = (flight: Flight, customer: Customer, addBooking: (booking: Booking) => void) => {
    if (flight.availableSeats <= 0) {
        alert("Sorry, this flight is full.");
        return;
    }
    const newBooking: Booking = {
        bookingId: `B-${Date.now()}`,
        customer: customer,
        flight: flight,
        ticketCount: 1, // Simplified for demo
        totalPrice: flight.basePrice,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date().toISOString()
    };
    addBooking(newBooking);
    alert(`Flight ${flight.flightNumber} booked successfully!`);
};


const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ customer, bookings, flights, addBooking, updateBooking }) => {
  const [activeTab, setActiveTab] = useState('book');

  const renderContent = () => {
    switch (activeTab) {
      case 'book':
        return <BookFlightTab customer={customer} addBooking={addBooking} />;
      case 'bookings':
        return <MyBookingsTab bookings={bookings} updateBooking={updateBooking} />;
      case 'schedule':
        return <FlightScheduleTab flights={flights} customer={customer} addBooking={addBooking} />;
      case 'profile':
        return <ProfileTab customer={customer} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Welcome, {customer.fullName.split(' ')[0]}!</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">You have {customer.loyaltyPoints} loyalty points.</p>
        
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button onClick={() => setActiveTab('book')} className={`${activeTab === 'book' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              Book a Flight
            </button>
            <button onClick={() => setActiveTab('bookings')} className={`${activeTab === 'bookings' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              My Bookings
            </button>
             <button onClick={() => setActiveTab('schedule')} className={`${activeTab === 'schedule' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              Flight Schedule
            </button>
            <button onClick={() => setActiveTab('profile')} className={`${activeTab === 'profile' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              My Profile
            </button>
          </nav>
        </div>
        <div className="mt-8">{renderContent()}</div>
      </div>
    </div>
  );
};


const BookFlightTab: React.FC<{customer: Customer, addBooking: (b: Booking) => void}> = ({ customer, addBooking }) => {
    const [from, setFrom] = useState('JFK');
    const [to, setTo] = useState('LAX');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [flights, setFlights] = useState<Flight[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            const results = await generateFlights(from, to, date);
            setFlights(results);
        } catch (err) {
            setError('Failed to fetch flights. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">From</label>
                    <input type="text" value={from} onChange={e => setFrom(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" placeholder="e.g., JFK" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">To</label>
                    <input type="text" value={to} onChange={e => setTo(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" placeholder="e.g., LAX" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
                </div>
                <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-300 disabled:cursor-not-allowed">
                    {isLoading ? 'Searching...' : <><SearchIcon className="w-5 h-5"/> Search Flights</>}
                </button>
            </form>
            {error && <p className="text-red-500">{error}</p>}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Flight</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Departs</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Arrives</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Price</th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Seats Left</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {flights.map(flight => (
                            <tr key={flight.flightNumber} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{flight.flightNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(flight.departureTime).toLocaleString()} ({flight.departure})</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(flight.arrivalTime).toLocaleString()} ({flight.arrival})</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(flight.status)}`}>
                                        {flight.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">${flight.basePrice.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{flight.availableSeats}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button 
                                        onClick={() => handleBookFlight(flight, customer, addBooking)} 
                                        disabled={flight.availableSeats <= 0 || flight.status === FlightStatus.CANCELLED}
                                        className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200 font-medium disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:text-gray-400">
                                            {flight.status === FlightStatus.CANCELLED ? 'Cancelled' : flight.availableSeats <= 0 ? 'Full' : 'Book'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const MyBookingsTab: React.FC<{bookings: Booking[], updateBooking: (id: string, status: BookingStatus) => void}> = ({ bookings, updateBooking }) => {
    
    const handleCancel = (bookingId: string) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            updateBooking(bookingId, BookingStatus.CANCELLED);
        }
    }

    const getBookingStatusColor = (status: BookingStatus) => {
        switch (status) {
            case BookingStatus.CONFIRMED: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case BookingStatus.CANCELLED: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    if (bookings.length === 0) {
        return <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <h3 className="text-xl font-medium text-gray-900 dark:text-white">No Bookings Yet</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Your booked flights will appear here.</p>
        </div>
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map(booking => (
                <div key={booking.bookingId} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start">
                             <h3 className="text-lg font-bold text-gray-900 dark:text-white">{booking.flight.departure} to {booking.flight.arrival}</h3>
                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getBookingStatusColor(booking.status)}`}>
                                {booking.status}
                             </span>
                        </div>
                        <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{booking.flight.flightNumber}</p>
                        <div className="mt-4 text-sm text-gray-600 dark:text-gray-300 space-y-2">
                           <p><strong>Date:</strong> {new Date(booking.flight.departureTime).toLocaleDateString()}</p>
                           <p><strong>Departure:</strong> {new Date(booking.flight.departureTime).toLocaleTimeString()}</p>
                           <p><strong>Total Price:</strong> ${booking.totalPrice.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="mt-6">
                        {booking.status === BookingStatus.CONFIRMED && (
                             <button onClick={() => handleCancel(booking.bookingId)} className="w-full text-center px-4 py-2 border border-red-500 text-red-500 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium transition">
                                Cancel Booking
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

const FlightScheduleTab: React.FC<{flights: Flight[], customer: Customer, addBooking: (b: Booking) => void}> = ({ flights, customer, addBooking }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">All Available Flights</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Flight</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Departs</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Arrives</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Seats Left</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {flights.map(flight => (
                            <tr key={flight.flightNumber} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{flight.flightNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(flight.departureTime).toLocaleString()} ({flight.departure})</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(flight.arrivalTime).toLocaleString()} ({flight.arrival})</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(flight.status)}`}>
                                        {flight.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">${flight.basePrice.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{flight.availableSeats}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button 
                                        onClick={() => handleBookFlight(flight, customer, addBooking)}
                                        disabled={flight.availableSeats <= 0 || flight.status === FlightStatus.CANCELLED}
                                        className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200 font-medium disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:text-gray-400">
                                            {flight.status === FlightStatus.CANCELLED ? 'Cancelled' : flight.availableSeats <= 0 ? 'Full' : 'Book'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const ProfileTab: React.FC<{customer: Customer}> = ({ customer }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-lg mx-auto">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Profile Information</h3>
            <form className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                    <input type="text" defaultValue={customer.fullName} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm bg-gray-100 dark:bg-gray-700" readOnly />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input type="email" defaultValue={customer.email} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm bg-gray-100 dark:bg-gray-700" readOnly />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                    <input type="tel" defaultValue={customer.phone} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address</label>
                    <input type="text" defaultValue={customer.address} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm" />
                </div>
                <div className="pt-4">
                    <button type="submit" className="w-full py-2 px-4 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700">Save Changes</button>
                </div>
            </form>
        </div>
    );
};

export default CustomerDashboard;