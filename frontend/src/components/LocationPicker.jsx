import React, { useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";

// Default marker icon fix (Leaflet + bundlers issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const DEFAULT_CENTER = [18.5204, 73.8567]; // Pune — used only if geolocation is unavailable

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function Recenter({ position }) {
  const map = useMap();
  React.useEffect(() => {
    if (position) map.setView(position, map.getZoom());
  }, [position]);
  return null;
}

export default function LocationPicker({ value, onChange }) {
  const [position, setPosition] = useState(value || null);

  const handlePick = useCallback((pos) => {
    setPosition(pos);
    onChange({ lat: pos[0], lng: pos[1] });
  }, [onChange]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation isn't available in this browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => handlePick([pos.coords.latitude, pos.coords.longitude]),
      () => alert("Couldn't get your location — click on the map instead")
    );
  };

  return (
    <div className="location-picker">
      <div className="location-actions">
        <button type="button" className="btn-ghost small" onClick={useMyLocation}>📍 Use my current location</button>
        {position && <span className="location-coords">{position[0].toFixed(5)}, {position[1].toFixed(5)}</span>}
      </div>
      <div className="map-frame">
        <MapContainer center={position || DEFAULT_CENTER} zoom={15} style={{ height: "260px", width: "100%", borderRadius: "10px" }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={handlePick} />
          {position && <Marker position={position} />}
          <Recenter position={position} />
        </MapContainer>
      </div>
      <p className="location-hint">Click on the map to set the exact spot, or use your current location.</p>
    </div>
  );
}
