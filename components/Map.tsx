'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Polygon, HeatmapLayer, Polyline, InfoWindow } from '@react-google-maps/api';
import { MapPin, Shield, Map as MapIcon, Route, AlertCircle, Info, TrendingUp, Search, Layers, RefreshCcw, Loader2, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';

const center = { lat: 28.6129, lng: 77.2295 };

const boundary = [
    { lat: 28.6150, lng: 77.2270 },
    { lat: 28.6150, lng: 77.2320 },
    { lat: 28.6100, lng: 77.2320 },
    { lat: 28.6100, lng: 77.2270 },
];

const mockReports = [
    { id: '1', pos: { lat: 28.6140, lng: 77.2285 }, risk: 'high', type: 'Plastic', density: 85 },
    { id: '2', pos: { lat: 28.6115, lng: 77.2305 }, risk: 'medium', type: 'Organic', density: 45 },
    { id: '3', pos: { lat: 28.6125, lng: 77.2315 }, risk: 'low', type: 'Metal', density: 20 },
    { id: '4', pos: { lat: 28.6135, lng: 77.2295 }, risk: 'high', type: 'Plastic', density: 92 },
];

// Route for Garbage Truck (connecting high risk points)
const routePath = [
    { lat: 28.6129, lng: 77.2295 }, // Start at depot
    { lat: 28.6140, lng: 77.2285 }, // Hotspot 1
    { lat: 28.6135, lng: 77.2295 }, // Hotspot 2
    { lat: 28.6115, lng: 77.2305 }, // Intermediate
];

type LiveMarker = { id: string; pos: { lat: number; lng: number }; risk: string; type: string; density: number };

export const MapComponent = ({ apiKey = "YOUR_API_KEY", liveMarkers }: { apiKey?: string; liveMarkers?: LiveMarker[] }) => {
    const displayMarkers = (liveMarkers && liveMarkers.length > 0) ? liveMarkers : mockReports;
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey,
        libraries: ['visualization']
    });

    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [showRoute, setShowRoute] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [selectedMarker, setSelectedMarker] = useState<LiveMarker | null>(null);

    // Simulated Admin Login Hook
    useEffect(() => {
        setIsAdmin(true); // For demo purposes
    }, []);

    if (loadError) {
        return (
            <div className="w-full h-[650px] bg-red-50 rounded-4xl flex items-center justify-center p-6 text-center">
                <div className="flex flex-col items-center gap-4 text-red-500">
                    <AlertCircle size={48} />
                    <span className="text-sm font-bold">Error loading Google Maps API</span>
                </div>
            </div>
        );
    }

    return isLoaded ? (
        <div className="relative w-full h-[650px] rounded-4xl overflow-hidden border border-gray-100 shadow-2xl">
            {/* Map Controls */}
            <div className="absolute top-6 left-6 right-6 z-10 flex flex-col md:flex-row justify-between items-start gap-4 pointer-events-none">
                <div className="flex gap-3 pointer-events-auto">
                    <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-xl flex items-center gap-2 border border-white/50">
                        <button
                            onClick={() => setShowHeatmap(!showHeatmap)}
                            className={clsx(
                                "p-3 rounded-xl transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest",
                                showHeatmap ? "bg-orange-100 text-saffron" : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                            )}
                        >
                            <Layers size={18} />
                            {showHeatmap ? 'Disable Heatmap' : 'Enable Heatmap'}
                        </button>
                        <button
                            onClick={() => setShowRoute(!showRoute)}
                            className={clsx(
                                "p-3 rounded-xl transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest",
                                showRoute ? "bg-templegreen text-white shadow-lg shadow-green-100" : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                            )}
                        >
                            <Route size={18} />
                            {showRoute ? 'Optimizing Route...' : 'Smart Truck Route'}
                        </button>
                    </div>
                    <button className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-white/50 text-gray-400 hover:text-saffron transition-all pointer-events-auto">
                        <RefreshCcw size={20} />
                    </button>
                </div>

                <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-xl border border-white/50 pointer-events-auto flex flex-col gap-3 min-w-[200px]">
                    <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1">Density Legend</div>
                    <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full bg-red-500 shadow-sm shadow-red-200"></div>
                        <span className="text-xs font-bold text-gray-600">High Resolution Impact</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full bg-orange-500 shadow-sm shadow-orange-200"></div>
                        <span className="text-xs font-bold text-gray-600">Moderate Detection</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full bg-green-500 shadow-sm shadow-green-200"></div>
                        <span className="text-xs font-bold text-gray-600">Clean Zone Optimal</span>
                    </div>
                </div>
            </div>

            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={center}
                zoom={15}
                options={{
                    styles: silverMapStyle,
                    disableDefaultUI: true,
                    zoomControl: true,
                    scrollwheel: true,
                }}
            >
                {!showHeatmap && displayMarkers.map(report => (
                    <Marker
                        key={report.id}
                        position={report.pos}
                        icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            fillColor: report.risk === 'high' ? '#ef4444' : report.risk === 'medium' ? '#f59e0b' : '#10b981',
                            fillOpacity: 0.9,
                            strokeColor: '#FFFFFF',
                            strokeWeight: 4,
                            scale: 14,
                        }}
                        onClick={() => setSelectedMarker(report)}
                    />
                ))}

                {selectedMarker && (
                    <InfoWindow
                        position={selectedMarker.pos}
                        onCloseClick={() => setSelectedMarker(null)}
                        options={{ pixelOffset: new window.google.maps.Size(0, -15) }}
                    >
                        <div className="p-2 min-w-[200px]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className={clsx(
                                    "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest text-white shadow-sm",
                                    selectedMarker.risk === 'high' ? 'bg-red-500' : selectedMarker.risk === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                                )}>
                                    {selectedMarker.risk} Risk
                                </div>
                                <span className="text-xs font-bold text-gray-400">ID: {selectedMarker.id.slice(0, 6)}</span>
                            </div>
                            <h4 className="text-sm font-black text-gray-900 mb-1">{selectedMarker.type} Waste</h4>
                            <p className="text-xs font-bold text-gray-500 mb-2">AI Confidence: {Math.round(selectedMarker.density)}%</p>
                            <div className="flex items-center gap-1 text-[10px] font-black tracking-widest uppercase text-templegreen">
                                <CheckCircle2 size={12} /> Public Report
                            </div>
                        </div>
                    </InfoWindow>
                )}

                {showHeatmap && (
                    <HeatmapLayer
                        data={mockReports.map(r => ({ location: new google.maps.LatLng(r.pos.lat, r.pos.lng), weight: r.density }))}
                        options={{ radius: 50, opacity: 0.8 }}
                    />
                )}

                {showRoute && (
                    <Polyline
                        path={routePath}
                        options={{
                            strokeColor: "#138808",
                            strokeOpacity: 1.0,
                            strokeWeight: 6,
                            icons: [{
                                icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW, fillColor: '#FFF', fillOpacity: 1, scale: 3, strokeWeight: 0 },
                                offset: '100%',
                                repeat: '100px'
                            }]
                        }}
                    />
                )}

                <Polygon
                    paths={boundary}
                    options={{
                        fillColor: "#FF9933",
                        fillOpacity: 0.05,
                        strokeColor: "#FF9933",
                        strokeOpacity: 0.6,
                        strokeWeight: 2,
                        clickable: false,
                    }}
                />
            </GoogleMap>
        </div>
    ) : (
        <div className="w-full h-[650px] bg-gray-50 rounded-4xl flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="animate-spin text-saffron" size={48} />
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Initing Geodata...</span>
            </div>
        </div>
    );
};

const silverMapStyle = [
    { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
    { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#f5f5f5" }] },
    { "featureType": "administrative.land_parcel", "elementType": "labels.text.fill", "stylers": [{ "color": "#bdbdbd" }] },
    { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#eeeeee" }] },
    { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
    { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
    { "featureType": "road.arterial", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
    { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#dadada" }] },
    { "featureType": "road.highway", "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
    { "featureType": "road.local", "elementType": "labels.text.fill", "stylers": [{ "color": "#9e9e9e" }] },
    { "featureType": "transit.line", "elementType": "geometry", "stylers": [{ "color": "#e5e5e5" }] },
    { "featureType": "transit.station", "elementType": "geometry", "stylers": [{ "color": "#eeeeee" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#c9c9c9" }] },
    { "featureType": "water", "elementType": "labels.text.fill", "stylers": [{ "color": "#9e9e9e" }] }
];
