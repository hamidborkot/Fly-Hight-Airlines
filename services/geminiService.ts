import { GoogleGenAI, Type } from "@google/genai";
// Fix: 'FlightStatus' is used as a value, so it cannot be a type-only import.
import { type Flight, FlightStatus } from '../types';

// IMPORTANT: This file assumes that process.env.API_KEY is set in the environment.
// In a real application, you would use a secure way to handle API keys.

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const flightSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            flightNumber: { type: Type.STRING, description: "Unique flight identifier, e.g., 'GX234'" },
            departure: { type: Type.STRING, description: "Departure airport IATA code, e.g., 'JFK'" },
            arrival: { type: Type.STRING, description: "Arrival airport IATA code, e.g., 'LAX'" },
            departureTime: { type: Type.STRING, description: "Departure time in ISO 8601 format" },
            arrivalTime: { type: Type.STRING, description: "Arrival time in ISO 8601 format" },
            availableSeats: { type: Type.INTEGER, description: "Number of available seats" },
            basePrice: { type: Type.NUMBER, description: "Price for one ticket" },
            gate: { type: Type.STRING, description: "Departure gate, e.g., 'A12'" },
            status: { type: Type.STRING, enum: ["ON_TIME", "DELAYED", "CANCELLED", "BOARDING"], description: "Current status of the flight" },
        },
        required: ["flightNumber", "departure", "arrival", "departureTime", "arrivalTime", "availableSeats", "basePrice", "gate", "status"]
    }
};

export const generateFlights = async (from: string, to: string, date: string): Promise<Flight[]> => {
    const prompt = `Generate a list of 5 realistic international flights from ${from} to ${to} for the date ${date}. Include varied flight times, statuses, and seat availability.`;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: flightSchema,
            },
        });
        const jsonText = response.text.trim();
        const flightsData = JSON.parse(jsonText);

        // Type assertion to ensure the data matches the Flight interface
        return flightsData.map((flight: any) => ({
            ...flight,
            status: flight.status as FlightStatus
        })) as Flight[];
    } catch (error) {
        console.error("Error generating flights with Gemini:", error);
        // Fallback to mock data if API fails
        return [
            { flightNumber: 'ER-404', departure: from, arrival: to, departureTime: new Date().toISOString(), arrivalTime: new Date().toISOString(), availableSeats: 0, basePrice: 500, gate: 'C3', status: FlightStatus.CANCELLED }
        ];
    }
};

export const generateAdminStatsSummary = async (totalRevenue: number, totalPassengers: number, totalFlights: number): Promise<string> => {
    const prompt = `As an airline business analyst, provide a short, insightful summary (2-3 sentences) based on these key metrics: Total Revenue: $${totalRevenue}, Total Passengers: ${totalPassengers}, Total Active Flights: ${totalFlights}. Highlight a potential strength and a point of attention.`;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Error generating admin stats summary:", error);
        return "Could not generate AI summary. Check API connection.";
    }
};
