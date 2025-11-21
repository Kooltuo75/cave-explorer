import { useState } from 'react';
import { Cave } from '../types/cave';
import { calculateDistance, formatDistance } from '../utils/distance';
import './RoutePlanner.css';

interface RoutePlannerProps {
  caves: Cave[];
  onClose: () => void;
  onCaveSelect?: (cave: Cave) => void;
  userLocation?: [number, number] | null;
}

interface RouteStop {
  cave: Cave;
  distanceFromPrevious?: number; // km
}

const RoutePlanner = ({ caves, onClose, onCaveSelect, userLocation }: RoutePlannerProps) => {
  const [routeStops, setRouteStops] = useState<RouteStop[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showOptimizeConfirm, setShowOptimizeConfirm] = useState(false);

  // Calculate distance from previous stop
  const calculateRouteDistances = (stops: Cave[]): RouteStop[] => {
    const routeWithDistances: RouteStop[] = [];

    stops.forEach((cave, index) => {
      if (index === 0) {
        // First stop - calculate from user location if available
        const distance = userLocation
          ? calculateDistance(userLocation[1], userLocation[0], cave.latitude, cave.longitude)
          : undefined;
        routeWithDistances.push({ cave, distanceFromPrevious: distance });
      } else {
        // Calculate from previous stop
        const prevCave = stops[index - 1];
        const distance = calculateDistance(
          prevCave.latitude,
          prevCave.longitude,
          cave.latitude,
          cave.longitude
        );
        routeWithDistances.push({ cave, distanceFromPrevious: distance });
      }
    });

    return routeWithDistances;
  };

  const handleAddCave = (cave: Cave) => {
    if (!routeStops.find(stop => stop.cave.id === cave.id)) {
      const newStops = [...routeStops.map(s => s.cave), cave];
      setRouteStops(calculateRouteDistances(newStops));
    }
  };

  const handleRemoveCave = (caveId: string) => {
    const newStops = routeStops.filter(stop => stop.cave.id !== caveId).map(s => s.cave);
    setRouteStops(calculateRouteDistances(newStops));
  };

  const handleMoveStop = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= routeStops.length) return;

    const stops = routeStops.map(s => s.cave);
    const [removed] = stops.splice(index, 1);
    stops.splice(newIndex, 0, removed);
    setRouteStops(calculateRouteDistances(stops));
  };

  const optimizeRoute = () => {
    if (routeStops.length < 3) {
      alert('Add at least 3 caves to optimize the route');
      return;
    }

    // Simple nearest neighbor algorithm
    const stops = routeStops.map(s => s.cave);
    const optimized: Cave[] = [];
    const remaining = [...stops];

    // Start with first stop (or closest to user if location available)
    let current: Cave;
    if (userLocation) {
      current = remaining.reduce((closest, cave) => {
        const closestDist = calculateDistance(
          userLocation[1],
          userLocation[0],
          closest.latitude,
          closest.longitude
        );
        const caveDist = calculateDistance(
          userLocation[1],
          userLocation[0],
          cave.latitude,
          cave.longitude
        );
        return caveDist < closestDist ? cave : closest;
      });
    } else {
      current = remaining[0];
    }

    optimized.push(current);
    remaining.splice(remaining.indexOf(current), 1);

    // Find nearest neighbor for each subsequent stop
    while (remaining.length > 0) {
      const nearest = remaining.reduce((closest, cave) => {
        const closestDist = calculateDistance(
          current.latitude,
          current.longitude,
          closest.latitude,
          closest.longitude
        );
        const caveDist = calculateDistance(
          current.latitude,
          current.longitude,
          cave.latitude,
          cave.longitude
        );
        return caveDist < closestDist ? cave : closest;
      });

      optimized.push(nearest);
      remaining.splice(remaining.indexOf(nearest), 1);
      current = nearest;
    }

    setRouteStops(calculateRouteDistances(optimized));
    setShowOptimizeConfirm(false);
  };

  const getTotalDistance = () => {
    return routeStops.reduce((total, stop) => total + (stop.distanceFromPrevious || 0), 0);
  };

  const exportToGoogleMaps = () => {
    if (routeStops.length === 0) return;

    const waypoints = routeStops
      .map(stop => `${stop.cave.latitude},${stop.cave.longitude}`)
      .join('/');

    const url = `https://www.google.com/maps/dir/${waypoints}`;
    window.open(url, '_blank');
  };

  const filteredCaves = caves.filter(
    cave =>
      !routeStops.find(stop => stop.cave.id === cave.id) &&
      (cave.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cave.state.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="route-planner-overlay">
      <div className="route-planner-modal">
        <div className="route-planner-header">
          <h2>🗺️ Route Planner</h2>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        <div className="route-planner-content">
          <div className="route-stops-panel">
            <div className="panel-section">
              <h3>Your Route ({routeStops.length} stops)</h3>

              {routeStops.length > 0 && (
                <div className="route-summary">
                  <div className="summary-stat">
                    <span className="stat-label">Total Distance:</span>
                    <span className="stat-value">{formatDistance(getTotalDistance())}</span>
                  </div>
                  <div className="summary-stat">
                    <span className="stat-label">Est. Drive Time:</span>
                    <span className="stat-value">
                      {Math.round((getTotalDistance() * 0.621371) / 55)} hrs
                    </span>
                  </div>
                </div>
              )}

              <div className="route-stops-list">
                {userLocation && routeStops.length > 0 && (
                  <div className="route-stop start-location">
                    <div className="stop-icon">📍</div>
                    <div className="stop-info">
                      <div className="stop-name">Your Location (Start)</div>
                    </div>
                  </div>
                )}

                {routeStops.map((stop, index) => (
                  <div key={stop.cave.id} className="route-stop">
                    <div className="stop-number">{index + 1}</div>
                    <div className="stop-info">
                      <div className="stop-name">{stop.cave.name}</div>
                      <div className="stop-location">{stop.cave.state}</div>
                      {stop.distanceFromPrevious && (
                        <div className="stop-distance">
                          {formatDistance(stop.distanceFromPrevious)} from previous
                        </div>
                      )}
                    </div>
                    <div className="stop-actions">
                      <button
                        onClick={() => handleMoveStop(index, 'up')}
                        disabled={index === 0}
                        className="move-btn"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => handleMoveStop(index, 'down')}
                        disabled={index === routeStops.length - 1}
                        className="move-btn"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => onCaveSelect && onCaveSelect(stop.cave)}
                        className="view-btn"
                        title="View details"
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => handleRemoveCave(stop.cave.id)}
                        className="remove-btn"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}

                {routeStops.length === 0 && (
                  <div className="empty-route">
                    <p>No stops added yet</p>
                    <p className="empty-hint">Search and add caves below to start planning your route</p>
                  </div>
                )}
              </div>

              {routeStops.length > 0 && (
                <div className="route-actions">
                  <button onClick={() => setShowOptimizeConfirm(true)} className="optimize-btn">
                    ⚡ Optimize Route
                  </button>
                  <button onClick={exportToGoogleMaps} className="export-btn">
                    📱 Open in Google Maps
                  </button>
                  <button
                    onClick={() => setRouteStops([])}
                    className="clear-btn"
                  >
                    🗑️ Clear All
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="cave-search-panel">
            <div className="panel-section">
              <div className="search-header">
                <h3>Add Caves</h3>
                <div className="cave-count-badge">
                  {caves.length} caves available
                </div>
              </div>
              <input
                type="text"
                placeholder="Search caves..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />

              <div className="search-results-info">
                Showing {Math.min(filteredCaves.length, 20)} of {filteredCaves.length} results
              </div>

              <div className="cave-list">
                {filteredCaves.slice(0, 20).map(cave => (
                  <div key={cave.id} className="cave-item">
                    <div className="cave-info">
                      <div className="cave-name">{cave.name}</div>
                      <div className="cave-location">{cave.state}, {cave.country}</div>
                      {cave.depth_meters && (
                        <div className="cave-depth">Depth: {cave.depth_meters}m</div>
                      )}
                    </div>
                    <button onClick={() => handleAddCave(cave)} className="add-btn">
                      + Add
                    </button>
                  </div>
                ))}
                {filteredCaves.length === 0 && (
                  <div className="no-results">
                    No caves found matching "{searchQuery}"
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {showOptimizeConfirm && (
          <div className="confirm-overlay">
            <div className="confirm-dialog">
              <h3>Optimize Route?</h3>
              <p>This will reorder your stops to minimize travel distance using a nearest-neighbor algorithm.</p>
              <div className="confirm-actions">
                <button onClick={optimizeRoute} className="confirm-yes-btn">
                  Yes, Optimize
                </button>
                <button onClick={() => setShowOptimizeConfirm(false)} className="confirm-no-btn">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoutePlanner;
