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

function Recenter({ position, zoom }) {
  const map = useMap();
  React.useEffect(() => {
    if (position) map.setView(position, zoom || map.getZoom());
  }, [position]);
  return null;
}

export default function LocationPicker({ value, onChange }) {
  const [position, setPosition] = useState(value || null);
  const [accuracy, setAccuracy] = useState(null);
  const [locating, setLocating] = useState(false);
  const [zoomTo, setZoomTo] = useState(null);

  const handlePick = useCallback((pos) => {
    setPosition(pos);
    setAccuracy(null); // manual pick/drag is exact — no GPS error margin to show
    onChange({ lat: pos[0], lng: pos[1] });
  }, [onChange]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation isn't available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = [pos.coords.latitude, pos.coords.longitude];
        setPosition(pt);
        setAccuracy(pos.coords.accuracy); // meters — GPS is rarely exact, so show it
        setZoomTo(18); // zoom in close so the drag-to-fix-precision step is easy
        onChange({ lat: pt[0], lng: pt[1] });
        setLocating(false);
      },
      () => {
        alert("Couldn't get your location — click on the map instead");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 } // force GPS-grade fix instead of a coarse network/IP estimate
    );
  };

  return (
    <div className="location-picker">
      <div className="location-actions">
        <button type="button" className="btn-ghost small" onClick={useMyLocation} disabled={locating}>
          <span className="nav-icon">📍</span>{locating ? "Locating…" : "Use my current location"}
        </button>
        {position && <span className="location-coords">{position[0].toFixed(5)}, {position[1].toFixed(5)}</span>}
      </div>
      {accuracy != null && (
        <p className="location-hint accuracy-hint">
          GPS accuracy ≈ ±{Math.round(accuracy)}m. If the pin isn't exactly on the spot, drag it or tap the map to fine-tune.
        </p>
      )}
      <div className="map-frame">
        <MapContainer center={position || DEFAULT_CENTER} zoom={position ? 17 : 15} style={{ height: "260px", width: "100%", borderRadius: "10px" }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <ClickHandler onPick={handlePick} />
          {position && (
            <Marker
              position={position}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  handlePick([lat, lng]);
                },
              }}
            />
          )}
          <Recenter position={position} zoom={zoomTo} />
        </MapContainer>
      </div>
      <p className="location-hint">Drag the pin or click on the map to set the exact spot for best accuracy.</p>
    </div>
  );
}
