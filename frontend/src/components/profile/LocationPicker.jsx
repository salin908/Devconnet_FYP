import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationMarker = ({ position, radius, onLocationSelect, onAddressFetched }) => {
    useMapEvents({
        async click(e) {
            const lat = e.latlng.lat;
            const lng = e.latlng.lng;
            onLocationSelect(lat, lng);

            if (onAddressFetched) {
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
                    const data = await res.json();
                    if (data && data.address) {
                        const parts = [];
                        if (data.address.city || data.address.town || data.address.village || data.address.county) {
                            parts.push(data.address.city || data.address.town || data.address.village || data.address.county);
                        }
                        if (data.address.country) parts.push(data.address.country);
                        const shortStr = parts.join(', ') || data.display_name;
                        onAddressFetched(shortStr);
                    }
                } catch (err) {
                    console.error('Reverse geocoding failed', err);
                }
            }
        },
    });

    const map = useMap();

    const markerRef = React.useRef(null);
    const eventHandlers = React.useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    const lat = marker.getLatLng().lat;
                    const lng = marker.getLatLng().lng;
                    onLocationSelect(lat, lng);
                    
                    if (onAddressFetched) {
                        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`)
                        .then(res => res.json())
                        .then(data => {
                            if (data && data.address) {
                                const parts = [];
                                if (data.address.city || data.address.town || data.address.village || data.address.county) {
                                    parts.push(data.address.city || data.address.town || data.address.village || data.address.county);
                                }
                                if (data.address.country) parts.push(data.address.country);
                                const shortStr = parts.join(', ') || data.display_name;
                                onAddressFetched(shortStr);
                            }
                        }).catch(err => console.error('Reverse geocoding failed', err));
                    }
                }
            },
        }),
        [onLocationSelect, onAddressFetched],
    );

    useEffect(() => {
        if (position && position[0] && position[1]) {
            // Only fly if the map center is significantly different
            const currentCenter = map.getCenter();
            if (Math.abs(currentCenter.lat - position[0]) > 0.005 || Math.abs(currentCenter.lng - position[1]) > 0.005) {
                map.flyTo(position, map.getZoom());
            }
        }
    }, [position ? position[0] : null, position ? position[1] : null, map]);

    return position === null ? null : (
        <>
            <Marker 
                draggable={true}
                eventHandlers={eventHandlers}
                position={position}
                ref={markerRef}
            />
            {radius && (
                <Circle
                    key={`circle-${radius}-${position[0]}-${position[1]}`}
                    center={position}
                    radius={Number(radius) * 1000} // Convert km to meters
                    pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.2 }}
                />
            )}
        </>
    );
};

const LocationPicker = ({ latitude, longitude, radius, onLocationChange, onAddressFetched }) => {
    const defaultPosition = [28.3949, 84.1240]; // Default center (Nepal)
    const position = latitude && longitude ? [Number(latitude), Number(longitude)] : null;

    return (
        <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm relative z-0">
            <MapContainer 
                center={position || defaultPosition} 
                zoom={10} 
                scrollWheelZoom={true} 
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker 
                    position={position} 
                    radius={radius} 
                    onLocationSelect={onLocationChange} 
                    onAddressFetched={onAddressFetched}
                />
            </MapContainer>
            
            {/* Overlay hint */}
            {!position ? (
                <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-[400] pointer-events-none">
                    <span className="bg-white px-4 py-2 rounded-full shadow-lg text-sm font-bold text-gray-700">
                        Click on the map to set your location
                    </span>
                </div>
            ) : (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[400] pointer-events-none">
                    <span className="bg-indigo-600/90 text-white px-4 py-2 rounded-full shadow-lg text-sm font-bold flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
                        You can drag the marker to move it!
                    </span>
                </div>
            )}
        </div>
    );
};

export default LocationPicker;
