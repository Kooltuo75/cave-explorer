import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Cave, CaveSearchFilters } from '../types/cave';
import { caveData } from '../data/caveData';
import './CaveMap.css';

interface CaveMapProps {
  filters: CaveSearchFilters;
  onCaveSelect: (cave: Cave) => void;
  selectedCave: Cave | null;
  onLocationUpdate?: (location: [number, number]) => void;
}

const CaveMap = ({ filters, onCaveSelect, selectedCave, onLocationUpdate }: CaveMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const userMarker = useRef<mapboxgl.Marker | null>(null);
  const [caves, setCaves] = useState<Cave[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;

    const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;

    if (!mapboxToken) {
      console.error('Mapbox token not found. Please add VITE_MAPBOX_TOKEN to your .env file');
      setLoading(false);
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/outdoors-v12',
      center: [-85.0, 44.5], // Center on Michigan
      zoom: 6,
      projection: 'globe' as any
    });

    map.current.on('load', () => {
      setLoading(false);

      // Add 3D terrain
      if (map.current) {
        map.current.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14
        });

        map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

        // Add sky layer
        map.current.addLayer({
          id: 'sky',
          type: 'sky',
          paint: {
            'sky-type': 'atmosphere',
            'sky-atmosphere-sun': [0.0, 0.0],
            'sky-atmosphere-sun-intensity': 15
          }
        });
      }
    });

    // Cleanup
    return () => {
      if (userMarker.current) {
        userMarker.current.remove();
      }
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  // Fetch caves based on filters
  useEffect(() => {
    const fetchCaves = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const params = new URLSearchParams();

        if (filters.state) params.append('state', filters.state);
        if (filters.country) params.append('country', filters.country);
        if (filters.difficulty) params.append('difficulty', filters.difficulty);
        if (filters.has_3d_model !== undefined) params.append('has_3d_model', String(filters.has_3d_model));

        const response = await fetch(`${apiUrl}/caves?${params}`);
        const data = await response.json();

        setCaves(data.caves || []);
      } catch (error) {
        console.log('Backend not available, using local cave data');

        // Filter caves based on current filters
        let filtered = caveData;

        if (filters.state) {
          filtered = filtered.filter(cave => cave.state === filters.state);
        }
        if (filters.difficulty) {
          filtered = filtered.filter(cave => cave.difficulty === filters.difficulty);
        }
        if (filters.has_3d_model) {
          filtered = filtered.filter(cave => cave.has_3d_model);
        }
        if (filters.min_length) {
          filtered = filtered.filter(cave => (cave.length_meters || 0) >= filters.min_length!);
        }
        if (filters.min_depth) {
          filtered = filtered.filter(cave => (cave.depth_meters || 0) >= filters.min_depth!);
        }

        setCaves(filtered);
      }
    };

    fetchCaves();
  }, [filters]);

  // Update cave markers on map with clustering
  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return;

    const mapInstance = map.current;

    // Remove existing layers and sources if they exist
    if (mapInstance.getLayer('clusters')) mapInstance.removeLayer('clusters');
    if (mapInstance.getLayer('cluster-count')) mapInstance.removeLayer('cluster-count');
    if (mapInstance.getLayer('unclustered-point')) mapInstance.removeLayer('unclustered-point');
    if (mapInstance.getLayer('selected-cave')) mapInstance.removeLayer('selected-cave');
    if (mapInstance.getSource('caves')) mapInstance.removeSource('caves');

    // Convert caves to GeoJSON
    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: caves.map(cave => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [cave.longitude, cave.latitude]
        },
        properties: {
          id: cave.id,
          name: cave.name,
          state: cave.state,
          depth_meters: cave.depth_meters || 0,
          has_3d_model: cave.has_3d_model,
          is_selected: selectedCave?.id === cave.id
        }
      }))
    };

    // Add GeoJSON source with clustering
    mapInstance.addSource('caves', {
      type: 'geojson',
      data: geojson,
      cluster: true,
      clusterMaxZoom: 14, // Max zoom to cluster points
      clusterRadius: 50 // Radius of each cluster when clustering points
    });

    // Add cluster circles
    mapInstance.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'caves',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': [
          'step',
          ['get', 'point_count'],
          '#FF6B00', 10,
          '#FFD700', 20,
          '#9b59b6'
        ],
        'circle-radius': [
          'step',
          ['get', 'point_count'],
          20, 10,
          30, 20,
          40
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff'
      }
    });

    // Add cluster count labels
    mapInstance.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'caves',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': '{point_count_abbreviated}',
        'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
        'text-size': 14
      },
      paint: {
        'text-color': '#ffffff'
      }
    });

    // Add selected cave layer (gold)
    mapInstance.addLayer({
      id: 'selected-cave',
      type: 'circle',
      source: 'caves',
      filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 'is_selected'], true]],
      paint: {
        'circle-color': '#FFD700',
        'circle-radius': 10,
        'circle-stroke-width': 3,
        'circle-stroke-color': '#ffffff'
      }
    });

    // Add unclustered points layer
    mapInstance.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: 'caves',
      filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 'is_selected'], false]],
      paint: {
        'circle-color': [
          'case',
          ['get', 'has_3d_model'],
          '#FF1493', // Hot pink for 3D models
          '#FF6B00'  // Orange for standard
        ],
        'circle-radius': 8,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff'
      }
    });

    // Click handler for clusters - zoom in
    mapInstance.on('click', 'clusters', (e) => {
      const features = mapInstance.queryRenderedFeatures(e.point, {
        layers: ['clusters']
      });

      if (features.length > 0) {
        const clusterId = features[0].properties?.cluster_id;
        const source = mapInstance.getSource('caves') as mapboxgl.GeoJSONSource;

        source.getClusterExpansionZoom(clusterId, (err, zoom) => {
          if (err) return;

          const coordinates = (features[0].geometry as GeoJSON.Point).coordinates;
          mapInstance.easeTo({
            center: [coordinates[0], coordinates[1]],
            zoom: zoom || mapInstance.getZoom() + 2
          });
        });
      }
    });

    // Click handler for unclustered points
    const handlePointClick = (e: mapboxgl.MapLayerMouseEvent) => {
      const features = mapInstance.queryRenderedFeatures(e.point, {
        layers: ['unclustered-point', 'selected-cave']
      });

      if (features.length > 0) {
        const caveId = features[0].properties?.id;
        const cave = caves.find(c => c.id === caveId);
        if (cave) {
          onCaveSelect(cave);
        }
      }
    };

    mapInstance.on('click', 'unclustered-point', handlePointClick);
    mapInstance.on('click', 'selected-cave', handlePointClick);

    // Change cursor on hover
    mapInstance.on('mouseenter', 'clusters', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });
    mapInstance.on('mouseleave', 'clusters', () => {
      mapInstance.getCanvas().style.cursor = '';
    });
    mapInstance.on('mouseenter', 'unclustered-point', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });
    mapInstance.on('mouseleave', 'unclustered-point', () => {
      mapInstance.getCanvas().style.cursor = '';
    });
    mapInstance.on('mouseenter', 'selected-cave', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });
    mapInstance.on('mouseleave', 'selected-cave', () => {
      mapInstance.getCanvas().style.cursor = '';
    });

    // Add popups on hover
    const popup = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 15
    });

    mapInstance.on('mouseenter', 'unclustered-point', (e) => {
      if (e.features && e.features[0]) {
        const feature = e.features[0];
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice();
        const { name, state, depth_meters, has_3d_model } = feature.properties || {};

        popup
          .setLngLat([coordinates[0], coordinates[1]])
          .setHTML(`
            <div class="cave-popup">
              <h3>${name}</h3>
              <p>${state || 'Unknown State'}</p>
              ${depth_meters ? `<p>Depth: ${depth_meters}m</p>` : ''}
              ${has_3d_model ? '<p class="has-3d-badge">3D Available</p>' : ''}
            </div>
          `)
          .addTo(mapInstance);
      }
    });

    mapInstance.on('mouseleave', 'unclustered-point', () => {
      popup.remove();
    });

    mapInstance.on('mouseenter', 'selected-cave', (e) => {
      if (e.features && e.features[0]) {
        const feature = e.features[0];
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice();
        const { name, state, depth_meters } = feature.properties || {};

        popup
          .setLngLat([coordinates[0], coordinates[1]])
          .setHTML(`
            <div class="cave-popup">
              <h3>${name}</h3>
              <p>${state || 'Unknown State'}</p>
              ${depth_meters ? `<p>Depth: ${depth_meters}m</p>` : ''}
              <p class="has-3d-badge">Selected</p>
            </div>
          `)
          .addTo(mapInstance);
      }
    });

    mapInstance.on('mouseleave', 'selected-cave', () => {
      popup.remove();
    });

  }, [caves, selectedCave, onCaveSelect]);

  // Get user location
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('❌ Geolocation is not supported by your browser.\n\nPlease use a modern browser like Chrome, Firefox, or Edge.');
      return;
    }

    // Check if we're on HTTPS or localhost
    const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
    if (!isSecure) {
      console.warn('Geolocation works best on HTTPS. You may experience issues on HTTP.');
    }

    console.log('Requesting user location...');
    console.log('Current protocol:', window.location.protocol);
    console.log('Current hostname:', window.location.hostname);

    // Show loading state
    const button = document.querySelector('.locate-btn') as HTMLButtonElement;
    if (button) {
      button.disabled = true;
      button.textContent = '📍 Locating...';
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        console.log('✅ Location obtained successfully!');
        console.log('Latitude:', latitude);
        console.log('Longitude:', longitude);
        console.log('Accuracy:', accuracy, 'meters');

        const location: [number, number] = [longitude, latitude];
        setUserLocation(location);

        // Notify parent component of location update
        if (onLocationUpdate) {
          onLocationUpdate(location);
        }

        if (map.current) {
          // Remove existing marker if it exists
          if (userMarker.current) {
            userMarker.current.remove();
          }

          // Fly to user location
          map.current.flyTo({
            center: [longitude, latitude],
            zoom: 10,
            duration: 2000
          });

          // Create custom marker element
          const el = document.createElement('div');
          el.className = 'user-location-marker';
          el.innerHTML = `
            <div class="user-marker-outer">
              <div class="user-marker-inner"></div>
            </div>
          `;

          // Add user location marker
          userMarker.current = new mapboxgl.Marker({
            element: el,
            anchor: 'center'
          })
            .setLngLat([longitude, latitude])
            .setPopup(
              new mapboxgl.Popup({ offset: 25 })
                .setHTML(`
                  <div class="location-popup">
                    <strong>📍 Your Location</strong>
                    <p>${latitude.toFixed(6)}, ${longitude.toFixed(6)}</p>
                  </div>
                `)
            )
            .addTo(map.current);
        }

        // Reset button
        if (button) {
          button.disabled = false;
          button.textContent = '📍 Locate Me';
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);

        let errorMessage = 'Unable to get your location.\n\n';
        switch (error.code) {
          case 1: // PERMISSION_DENIED
            errorMessage += '❌ Permission Denied\n\n';
            errorMessage += 'To enable location access:\n';
            errorMessage += '1. Click the lock icon (🔒) in your browser\'s address bar\n';
            errorMessage += '2. Find "Location" permissions\n';
            errorMessage += '3. Change to "Allow"\n';
            errorMessage += '4. Refresh the page and try again';
            break;
          case 2: // POSITION_UNAVAILABLE
            errorMessage += '📡 Location Unavailable\n\n';
            errorMessage += 'Your device cannot determine your location.\n\n';
            errorMessage += 'Common causes:\n';
            errorMessage += '• Using a desktop computer without GPS\n';
            errorMessage += '• Windows Location Services are disabled\n';
            errorMessage += '• Browser cannot access location services\n\n';
            errorMessage += 'To fix on Windows:\n';
            errorMessage += '1. Press Win + I to open Settings\n';
            errorMessage += '2. Go to Privacy & Security > Location\n';
            errorMessage += '3. Turn ON "Location services"\n';
            errorMessage += '4. Allow apps to access location\n';
            errorMessage += '5. Restart your browser and try again\n\n';
            errorMessage += 'Alternatively, you can manually select a cave from the map!';
            break;
          case 3: // TIMEOUT
            errorMessage += '⏱️ Request Timed Out\n\n';
            errorMessage += 'Location request took too long.\n';
            errorMessage += 'Please try again.';
            break;
          default:
            errorMessage += '⚠️ Unknown Error\n\n';
            errorMessage += 'An unexpected error occurred.\n';
            errorMessage += 'Please check your browser settings.';
        }

        alert(errorMessage);

        // Reset button
        if (button) {
          button.disabled = false;
          button.textContent = '📍 Locate Me';
        }
      },
      {
        enableHighAccuracy: false, // Changed to false for better desktop support
        timeout: 5000,
        maximumAge: 60000 // Allow cached location up to 1 minute
      }
    );
  };

  return (
    <div className="cave-map-wrapper">
      {loading && <div className="map-loading">Loading map...</div>}
      <div ref={mapContainer} className="map" />

      <div className="map-controls">
        <button onClick={handleLocateMe} className="locate-btn" title="Get your location to find nearby caves">
          📍 Locate Me
        </button>
        {userLocation && (
          <div className="location-indicator">
            ✓ Location enabled
          </div>
        )}
        <div className="cave-count">
          {caves.length} cave{caves.length !== 1 ? 's' : ''} found
        </div>
      </div>
    </div>
  );
};

export default CaveMap;
