import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import api from "../api";

const DEFAULT_CENTER = [18.5204, 73.8567];

export default function MapView() {
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    api.get("/issues").then(({ data }) => setIssues(data));
  }, []);

  const center = issues.length ? [issues[0].location.lat, issues[0].location.lng] : DEFAULT_CENTER;

  return (
    <div className="page-shell">
      <h1 className="page-title">Issue map</h1>
      <p className="page-sub">Every open report in one view — click a pin for details.</p>

      <div className="map-frame full-map-frame">
        <MapContainer center={center} zoom={13} style={{ height: "560px", width: "100%", borderRadius: "12px" }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {issues.map((issue) => (
            <Marker key={issue._id} position={[issue.location.lat, issue.location.lng]}>
              <Popup>
                <strong>{issue.title}</strong><br />
                {issue.category} · {issue.status}<br />
                <Link to={`/issues/${issue._id}`}>View details →</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
