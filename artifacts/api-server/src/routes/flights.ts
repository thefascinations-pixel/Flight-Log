import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router: IRouter = Router();

interface FlightRecord {
  flight: string;
  date: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  airline: string;
  miles: number;
  km: number;
  year: number;
}

function parseFlights(): FlightRecord[] {
  const filePath = path.join(__dirname, "../../data/flights.tsv");
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.trim().split("\n");
  const flights: FlightRecord[] = [];
  const seen = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split("\t");
    if (parts.length < 6) continue;

    const [flight, dateStr, route, airline, milesStr, kmStr] = parts;

    const routeMatch = route.match(/^(.+?)\s*\((\w+)\)\s*→\s*(.+?)\s*\((\w+)\)$/);
    if (!routeMatch) continue;

    const [, origin, originCode, destination, destinationCode] = routeMatch;

    const miles = parseFloat(milesStr.replace(/,/g, ""));
    const km = parseFloat(kmStr.replace(/,/g, ""));

    let parsedDate: Date;
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      parsedDate = new Date(dateStr);
    } else {
      parsedDate = new Date(dateStr);
    }

    if (isNaN(parsedDate.getTime())) continue;

    const year = parsedDate.getFullYear();
    const isoDate = parsedDate.toISOString().split("T")[0];

    const key = `${flight.trim()}-${isoDate}-${originCode}-${destinationCode}`;
    if (seen.has(key)) continue;
    seen.add(key);

    flights.push({
      flight: flight.trim(),
      date: isoDate,
      origin: origin.trim(),
      originCode: originCode.trim(),
      destination: destination.trim(),
      destinationCode: destinationCode.trim(),
      airline: airline.trim(),
      miles,
      km,
      year,
    });
  }

  flights.sort((a, b) => a.date.localeCompare(b.date));
  return flights;
}

let cachedFlights: FlightRecord[] | null = null;
function getFlights(): FlightRecord[] {
  if (!cachedFlights) {
    cachedFlights = parseFlights();
  }
  return cachedFlights;
}

router.get("/flights", (_req, res): void => {
  res.json(getFlights());
});

router.get("/flights/stats", (_req, res): void => {
  const flights = getFlights();

  const totalFlights = flights.length;
  const totalMiles = flights.reduce((sum, f) => sum + f.miles, 0);
  const totalKm = flights.reduce((sum, f) => sum + f.km, 0);

  const destinations = new Set<string>();
  flights.forEach((f) => {
    destinations.add(f.originCode);
    destinations.add(f.destinationCode);
  });
  const uniqueDestinations = destinations.size;

  const airlines = new Set<string>();
  flights.forEach((f) => airlines.add(f.airline));
  const uniqueAirlines = airlines.size;

  const yearMap = new Map<number, { flights: number; miles: number }>();
  flights.forEach((f) => {
    const existing = yearMap.get(f.year) || { flights: 0, miles: 0 };
    existing.flights++;
    existing.miles += f.miles;
    yearMap.set(f.year, existing);
  });
  const flightsByYear = Array.from(yearMap.entries())
    .map(([year, stats]) => ({ year, ...stats }))
    .sort((a, b) => a.year - b.year);

  const airlineMap = new Map<string, { flights: number; miles: number }>();
  flights.forEach((f) => {
    const existing = airlineMap.get(f.airline) || { flights: 0, miles: 0 };
    existing.flights++;
    existing.miles += f.miles;
    airlineMap.set(f.airline, existing);
  });
  const flightsByAirline = Array.from(airlineMap.entries())
    .map(([airline, stats]) => ({ airline, ...stats }))
    .sort((a, b) => b.miles - a.miles);

  const routeMap = new Map<string, { flights: number; miles: number }>();
  flights.forEach((f) => {
    const routeKey = [f.originCode, f.destinationCode].sort().join(" ↔ ");
    const existing = routeMap.get(routeKey) || { flights: 0, miles: 0 };
    existing.flights++;
    existing.miles += f.miles;
    routeMap.set(routeKey, existing);
  });
  const topRoutes = Array.from(routeMap.entries())
    .map(([route, stats]) => ({ route, ...stats }))
    .sort((a, b) => b.flights - a.flights)
    .slice(0, 10);

  const monthMap = new Map<string, { miles: number; flights: number }>();
  flights.forEach((f) => {
    const month = f.date.substring(0, 7);
    const existing = monthMap.get(month) || { miles: 0, flights: 0 };
    existing.miles += f.miles;
    existing.flights++;
    monthMap.set(month, existing);
  });
  const milesByMonth = Array.from(monthMap.entries())
    .map(([month, stats]) => ({ month, ...stats }))
    .sort((a, b) => a.month.localeCompare(b.month));

  res.json({
    totalFlights,
    totalMiles,
    totalKm,
    uniqueDestinations,
    uniqueAirlines,
    flightsByYear,
    flightsByAirline,
    topRoutes,
    milesByMonth,
  });
});

export default router;
