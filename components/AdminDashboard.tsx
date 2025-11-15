
import React, { useState, useEffect } from 'react';
import type { Admin, Flight, Booking, Customer } from '../types';
import { FlightStatus } from '../types';
import { generateAdminStatsSummary } from '../services/geminiService';

interface AdminDashboardProps {
  admin: Admin;
  flights: Flight[];
  bookings: Booking[];
  customers: Customer[];
  addFlight: (flight: Flight) => void;
  updateFlight: (flightNumber: string, updatedFlight: Flight) => void;
  removeFlight: (flightNumber: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
  const [activeTab, setActiveTab] = useState('stats');

  const renderContent = () => {
    switch (activeTab) {
      case 'stats':
        return <StatsTab bookings={props.bookings} flights={props.flights} />;
      case 'flights':
        return <FlightManagementTab flights={props.flights} bookings={props.bookings} customers={props.customers} addFlight={props.addFlight} updateFlight={props.updateFlight} removeFlight={props.removeFlight} />;
      case 'passengers':
        return <PassengerManagementTab customers={props.customers} bookings={props.bookings} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Admin Dashboard</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">Role: {props.admin.adminRole.replace('_', ' ')}</p>

        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button onClick={() => setActiveTab('stats')} className={`${activeTab === 'stats' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              Statistics
            </button>
            <button onClick={() => setActiveTab('flights')} className={`${activeTab === 'flights' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              Flight Management
            </button>
            <button onClick={() => setActiveTab('passengers')} className={`${activeTab === 'passengers' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
              Passenger Data
            </button>
          </nav>
        </div>
        <div className="mt-8">{renderContent()}</div>
      </div>
    </div>
  );
};

const StatsTab: React.FC<{bookings: Booking[], flights: Flight[]}> = ({ bookings, flights }) => {
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalPassengers = bookings.length;
    const [summary, setSummary] = useState("Generating summary...");

    useEffect(() => {
        const fetchSummary = async () => {
            const result = await generateAdminStatsSummary(totalRevenue, totalPassengers, flights.length);
            setSummary(result);
        };
        fetchSummary();
    }, [totalRevenue, totalPassengers, flights.length]);
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</h4>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">${totalRevenue.toLocaleString()}</p>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Passengers</h4>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalPassengers}</p>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Flights</h4>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{flights.length}</p>
                </div>
            </div>
             <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Gemini AI Analysis</h4>
                <p className="text-gray-600 dark:text-gray-300">{summary}</p>
            </div>
        </div>
    );
};

interface FlightManagementProps {
    flights: Flight[];
    bookings: Booking[];
    customers: Customer[];
    addFlight: (f: Flight) => void;
    updateFlight: (fn: string, f: Flight) => void;
    removeFlight: (fn: string) => void;
}

const FlightManagementTab: React.FC<FlightManagementProps> = ({ flights, bookings, customers, addFlight, updateFlight, removeFlight }) => {
    const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
    const [viewingManifest, setViewingManifest] = useState<Flight | null>(null);

    const handleRemove = (flightNumber: string) => {
        if(window.confirm(`Are you sure you want to delete flight ${flightNumber}? This action cannot be undone.`)){
            removeFlight(flightNumber);
        }
    }

    const handleUpdateFlight = (updatedFlight: Flight) => {
        updateFlight(updatedFlight.flightNumber, updatedFlight);
        setEditingFlight(null);
    }
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Manage Flights</h3>
                <button onClick={() => {
                    const newFlight: Flight = {
                        flightNumber: `FH${Math.floor(100 + Math.random() * 900)}`,
                        departure: 'SFO',
                        arrival: 'JFK',
                        departureTime: new Date().toISOString(),
                        arrivalTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
                        availableSeats: 150,
                        basePrice: 450.00,
                        gate: `B${Math.floor(1 + Math.random() * 20)}`,
                        status: FlightStatus.ON_TIME
                    };
                    addFlight(newFlight);
                }} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">Add Flight</button>
            </div>
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Flight No.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Route</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Departure</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Seats Left</th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {flights.map(f => (
                            <tr key={f.flightNumber}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{f.flightNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{f.departure} &rarr; {f.arrival}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(f.departureTime).toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{f.availableSeats}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{f.status}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button onClick={() => setEditingFlight(f)} className="text-primary-600 hover:text-primary-900">Edit</button>
                                    <button onClick={() => handleRemove(f.flightNumber)} className="text-red-600 hover:text-red-900">Delete</button>
                                    <button onClick={() => setViewingManifest(f)} className="text-green-600 hover:text-green-900">Manifest</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {editingFlight && <EditFlightModal flight={editingFlight} onSave={handleUpdateFlight} onCancel={() => setEditingFlight(null)} />}
            {viewingManifest && <ViewManifestModal flight={viewingManifest} bookings={bookings} customers={customers} onClose={() => setViewingManifest(null)} />}
        </div>
    );
};

const PassengerManagementTab: React.FC<{customers: Customer[], bookings: Booking[]}> = ({ customers, bookings }) => {
    const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
             <h3 className="text-xl font-bold mb-4">Customer Data</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total Bookings</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Loyalty Points</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {customers.map(c => (
                            <tr key={c.id} onClick={() => setViewingCustomer(c)} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{c.fullName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{c.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{bookings.filter(b => b.customer.id === c.id).length}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{c.loyaltyPoints}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {viewingCustomer && <ViewCustomerBookingsModal customer={viewingCustomer} bookings={bookings.filter(b => b.customer.id === viewingCustomer.id)} onClose={() => setViewingCustomer(null)} />}
        </div>
    );
};

// --- Modals --- //

const EditFlightModal: React.FC<{flight: Flight, onSave: (f: Flight) => void, onCancel: () => void}> = ({ flight, onSave, onCancel }) => {
    const [formData, setFormData] = useState(flight);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: name === 'availableSeats' || name === 'basePrice' ? Number(value) : value }));
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Edit Flight {flight.flightNumber}</h3>
                <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
                     <input name="departure" value={formData.departure} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700" placeholder="Departure"/>
                     <input name="arrival" value={formData.arrival} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700" placeholder="Arrival"/>
                     <input type="number" name="availableSeats" value={formData.availableSeats} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700" placeholder="Seats"/>
                     <input type="number" step="0.01" name="basePrice" value={formData.basePrice} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700" placeholder="Price"/>
                     <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700">
                        {Object.values(FlightStatus).map(s => <option key={s} value={s}>{s}</option>)}
                     </select>
                     <div className="flex justify-end gap-2">
                        <button type="button" onClick={onCancel} className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded bg-primary-600 text-white">Save</button>
                     </div>
                </form>
            </div>
        </div>
    )
}

const ViewManifestModal: React.FC<{flight: Flight, bookings: Booking[], customers: Customer[], onClose: () => void}> = ({ flight, bookings, customers, onClose }) => {
    const passengerBookings = bookings.filter(b => b.flight.flightNumber === flight.flightNumber);
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-4">Passenger Manifest for {flight.flightNumber}</h3>
                {passengerBookings.length > 0 ? (
                    <ul className="space-y-2 max-h-80 overflow-y-auto">
                        {passengerBookings.map(b => (
                            <li key={b.bookingId} className="p-2 bg-gray-100 dark:bg-gray-700 rounded">{b.customer.fullName} ({b.customer.email})</li>
                        ))}
                    </ul>
                ) : <p>No passengers have booked this flight yet.</p>}
                 <div className="flex justify-end mt-4">
                    <button onClick={onClose} className="px-4 py-2 rounded bg-primary-600 text-white">Close</button>
                 </div>
            </div>
        </div>
    )
}

const ViewCustomerBookingsModal: React.FC<{customer: Customer, bookings: Booking[], onClose: () => void}> = ({ customer, bookings, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-4">Bookings for {customer.fullName}</h3>
                {bookings.length > 0 ? (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {bookings.map(b => (
                            <div key={b.bookingId} className="p-3 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">{b.flight.flightNumber}: {b.flight.departure} to {b.flight.arrival}</p>
                                <p className="text-sm">Date: {new Date(b.bookingDate).toLocaleDateString()}</p>
                                <p className="text-sm">Status: {b.status}</p>
                            </div>
                        ))}
                    </div>
                ) : <p>{customer.fullName} has no bookings.</p>}
                 <div className="flex justify-end mt-4">
                    <button onClick={onClose} className="px-4 py-2 rounded bg-primary-600 text-white">Close</button>
                 </div>
            </div>
        </div>
    )
}


export default AdminDashboard;