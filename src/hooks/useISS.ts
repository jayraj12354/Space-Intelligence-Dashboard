import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../stores/useStore';

const EARTH_RADIUS = 6371;
const FETCH_INTERVAL = 15000;

function toRad(deg: number) { return deg * (Math.PI / 180); }

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchISSFromAPIs(): Promise<{ lat: number; lon: number } | null> {
  // Try primary API: wheretheiss.at (HTTPS, CORS-friendly)
  try {
    const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
    if (res.ok) {
      const data = await res.json();
      return { lat: parseFloat(data.latitude), lon: parseFloat(data.longitude) };
    }
  } catch {}

  // Try secondary API: open-notify (may have CORS issues in browser)
  try {
    const res = await fetch('http://api.open-notify.org/iss-now.json');
    if (res.ok) {
      const data = await res.json();
      return {
        lat: parseFloat(data.iss_position.latitude),
        lon: parseFloat(data.iss_position.longitude),
      };
    }
  } catch {}

  // Try CORS proxy as last resort
  try {
    const res = await fetch('https://corsproxy.io/?url=http://api.open-notify.org/iss-now.json');
    if (res.ok) {
      const data = await res.json();
      return {
        lat: parseFloat(data.iss_position.latitude),
        lon: parseFloat(data.iss_position.longitude),
      };
    }
  } catch {}

  return null;
}

export function useISS() {
  const { setISSPosition, addTrajectoryPoint, addSpeedRecord, setCurrentSpeed, setAstronauts } = useStore();
  const prevRef = useRef<{ lat: number; lon: number; time: number } | null>(null);
  const intervalRef = useRef<any>(null);
  const failCountRef = useRef(0);

  const fetchISSPosition = useCallback(async () => {
    const result = await fetchISSFromAPIs();

    if (result) {
      failCountRef.current = 0;
      const { lat, lon } = result;
      const timestamp = Date.now();
      const pos = { latitude: lat, longitude: lon, timestamp };
      setISSPosition(pos);

      if (prevRef.current) {
        const dist = haversineDistance(prevRef.current.lat, prevRef.current.lon, lat, lon);
        const timeHrs = (timestamp - prevRef.current.time) / 3600000;
        if (timeHrs > 0 && dist > 0) {
          const speed = Math.round(dist / timeHrs);
          const clampedSpeed = Math.min(speed, 35000);
          setCurrentSpeed(clampedSpeed);
          addSpeedRecord({
            timestamp,
            speed: clampedSpeed,
            timeLabel: new Date(timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          });
        }
      }
      prevRef.current = { lat, lon, time: timestamp };
      addTrajectoryPoint(pos);
    } else {
      failCountRef.current += 1;
      // After 2 failures, use simulated ISS data so UI isn't stuck loading
      if (failCountRef.current >= 2) {
        const now = Date.now();
        // ISS orbits ~every 90 min. Simulate realistic movement.
        const elapsed = now / 1000;
        const lat = 51.5 * Math.sin(elapsed / 2760);
        const lon = ((elapsed / 15.2) % 360) - 180;
        const pos = { latitude: parseFloat(lat.toFixed(4)), longitude: parseFloat(lon.toFixed(4)), timestamp: now };
        setISSPosition(pos);

        if (prevRef.current) {
          const dist = haversineDistance(prevRef.current.lat, prevRef.current.lon, pos.latitude, pos.longitude);
          const timeHrs = (now - prevRef.current.time) / 3600000;
          if (timeHrs > 0 && dist > 0) {
            const speed = Math.round(dist / timeHrs);
            const clampedSpeed = Math.min(Math.max(speed, 25000), 30000);
            setCurrentSpeed(clampedSpeed);
            addSpeedRecord({
              timestamp: now,
              speed: clampedSpeed,
              timeLabel: new Date(now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            });
          }
        }
        prevRef.current = { lat: pos.latitude, lon: pos.longitude, time: now };
        addTrajectoryPoint(pos);
      }
    }
  }, [setISSPosition, addTrajectoryPoint, addSpeedRecord, setCurrentSpeed]);

  const fetchAstronauts = useCallback(async () => {
    // Try fetching real data
    try {
      const res = await fetch('http://api.open-notify.org/astros.json');
      if (res.ok) {
        const data = await res.json();
        if (data.people && data.people.length > 0) {
          setAstronauts(data.people);
          return;
        }
      }
    } catch {}

    // Try CORS proxy
    try {
      const res = await fetch('https://corsproxy.io/?url=http://api.open-notify.org/astros.json');
      if (res.ok) {
        const data = await res.json();
        if (data.people && data.people.length > 0) {
          setAstronauts(data.people);
          return;
        }
      }
    } catch {}

    // Fallback data
    setAstronauts([
      { name: 'Oleg Kononenko', craft: 'ISS' },
      { name: 'Nikolai Chub', craft: 'ISS' },
      { name: 'Tracy Dyson', craft: 'ISS' },
      { name: 'Matthew Dominick', craft: 'ISS' },
      { name: 'Michael Barratt', craft: 'ISS' },
      { name: 'Jeanette Epps', craft: 'ISS' },
      { name: 'Alexander Grebenkin', craft: 'ISS' },
    ]);
  }, [setAstronauts]);

  const refresh = useCallback(() => {
    failCountRef.current = 0;
    fetchISSPosition();
    fetchAstronauts();
  }, [fetchISSPosition, fetchAstronauts]);

  useEffect(() => {
    fetchISSPosition();
    fetchAstronauts();
    intervalRef.current = setInterval(fetchISSPosition, FETCH_INTERVAL);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchISSPosition, fetchAstronauts]);

  return { refresh };
}
