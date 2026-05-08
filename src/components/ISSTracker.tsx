import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { RefreshCw, MapPin, Gauge, Users, Globe, Navigation, Orbit } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { useISS } from '../hooks/useISS';
import StatsCard from './StatsCard';
import LoadingSpinner from './LoadingSpinner';

const issIcon = L.divIcon({
  html: `<div style="font-size:32px;filter:drop-shadow(0 0 8px #00d4ff)">🛰️</div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function MapUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true, duration: 1 });
  }, [lat, lng, map]);
  return null;
}

export default function ISSTracker() {
  const { issPosition, trajectory, currentSpeed, astronauts } = useStore();
  const { refresh } = useISS();

  const trajectoryLatLngs = useMemo(
    () => trajectory.map(p => [p.latitude, p.longitude] as [number, number]),
    [trajectory]
  );

  if (!issPosition) return <LoadingSpinner text="Acquiring ISS signal..." />;

  const lat = issPosition.latitude;
  const lng = issPosition.longitude;
  const issCrafts = [...new Set(astronauts.map(a => a.craft))];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-5"
    >
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatsCard icon={<MapPin size={18} />} label="Latitude" value={lat.toFixed(4) + '°'} color="#00d4ff" />
        <StatsCard icon={<Globe size={18} />} label="Longitude" value={lng.toFixed(4) + '°'} color="#8b5cf6" />
        <StatsCard icon={<Gauge size={18} />} label="Speed" value={`${currentSpeed.toLocaleString()} km/h`} color="#00ff88" />
        <StatsCard icon={<Users size={18} />} label="In Space" value={astronauts.length} sub={`across ${issCrafts.length} craft`} color="#ff6b35" />
        <StatsCard icon={<Orbit size={18} />} label="Tracked Pts" value={trajectory.length} sub="of 10 max" color="#ff0080" />
      </div>

      {/* Map */}
      <div className="glass overflow-hidden relative" style={{ height: '420px' }}>
        <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2">
          <div className="glass-strong px-3 py-1.5 flex items-center gap-2 text-xs font-medium">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="text-neon-green">TRACKING LIVE</span>
          </div>
          <button
            onClick={refresh}
            className="glass-strong px-3 py-1.5 flex items-center gap-1.5 text-xs text-gray-300 hover:text-neon-blue transition-colors"
          >
            <RefreshCw size={12} />
            Refresh
          </button>
        </div>
        <MapContainer
          center={[lat, lng]}
          zoom={3}
          className="w-full h-full z-0"
          zoomControl={true}
          attributionControl={false}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <MapUpdater lat={lat} lng={lng} />
          <Marker position={[lat, lng]} icon={issIcon}>
            <Popup>
              <div className="text-xs space-y-1">
                <strong className="text-sm">🛰️ International Space Station</strong>
                <p>Lat: {lat.toFixed(4)}° | Lng: {lng.toFixed(4)}°</p>
                <p>Speed: {currentSpeed.toLocaleString()} km/h</p>
                <p>Altitude: ~408 km</p>
              </div>
            </Popup>
          </Marker>
          {trajectoryLatLngs.length > 1 && (
            <Polyline
              positions={trajectoryLatLngs}
              pathOptions={{ color: '#00d4ff', weight: 2, opacity: 0.7, dashArray: '8 4' }}
            />
          )}
        </MapContainer>
      </div>

      {/* People in Space */}
      {astronauts.length > 0 && (
        <motion.div
          className="glass p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Users size={16} className="text-neon-orange" />
            People In Space Right Now — {astronauts.length} Astronauts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {issCrafts.map(craft => (
              <div key={craft} className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-neon-blue flex items-center gap-1.5">
                  <Navigation size={10} /> {craft}
                </div>
                {astronauts.filter(a => a.craft === craft).map(a => (
                  <div key={a.name} className="flex items-center gap-2 text-xs text-gray-300 pl-4">
                    <span>👨‍🚀</span>
                    <span>{a.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
