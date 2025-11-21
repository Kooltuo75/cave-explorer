import { useState, useEffect } from 'react';
import CaveMap from './components/CaveMap';
import CaveDetails from './components/CaveDetails';
import SearchPanel from './components/SearchPanel';
import CaveComparison from './components/CaveComparison';
import CrossSectionView from './components/CrossSectionView';
import RoutePlanner from './components/RoutePlanner';
import OfflineDownloads from './components/OfflineDownloads';
import EmergencyContacts from './components/EmergencyContacts';
import { Cave, CaveSearchFilters } from './types/cave';
import { caveData } from './data/caveData';
import { calculateDistance, kmToMiles, milesToKm } from './utils/distance';
import './App.css';

function App() {
  const [selectedCave, setSelectedCave] = useState<Cave | null>(null);
  const [filters, setFilters] = useState<CaveSearchFilters>({
    country: 'USA'
  });
  const [showDetails, setShowDetails] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showRoutePlanner, setShowRoutePlanner] = useState(false);
  const [showOfflineDownloads, setShowOfflineDownloads] = useState(false);
  const [showEmergencyContacts, setShowEmergencyContacts] = useState(false);
  const [comparisonCaves, setComparisonCaves] = useState<Cave[]>([]);
  const [filteredCaves, setFilteredCaves] = useState<Cave[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  // Filter and sort caves based on current filters
  useEffect(() => {
    let filtered: Cave[] = caveData.map(cave => ({ ...cave }));

    // Calculate distance from user location if available
    if (userLocation) {
      filtered = filtered.map(cave => ({
        ...cave,
        distance_km: calculateDistance(
          userLocation[1], // latitude
          userLocation[0], // longitude
          cave.latitude,
          cave.longitude
        )
      }));
    }

    // Apply search query filter (autocomplete-like)
    if (filters.search_query && filters.search_query.trim()) {
      const query = filters.search_query.toLowerCase().trim();
      filtered = filtered.filter(cave =>
        cave.name.toLowerCase().includes(query) ||
        cave.state.toLowerCase().includes(query) ||
        cave.country.toLowerCase().includes(query) ||
        cave.cave_type?.toLowerCase().includes(query) ||
        cave.features?.some(f => f.toLowerCase().includes(query)) ||
        cave.description?.toLowerCase().includes(query)
      );
    }

    // Apply distance filter
    if (filters.max_distance_miles && userLocation) {
      const maxDistanceKm = milesToKm(filters.max_distance_miles);
      filtered = filtered.filter(cave =>
        cave.distance_km !== undefined && cave.distance_km <= maxDistanceKm
      );
    }

    // Apply existing filters
    if (filters.state) {
      filtered = filtered.filter(cave => cave.state === filters.state);
    }
    if (filters.country) {
      filtered = filtered.filter(cave => cave.country === filters.country);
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

    // Apply sorting
    const sortBy = filters.sort_by || 'name';
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          return (a.distance_km || Infinity) - (b.distance_km || Infinity);
        case 'depth':
          return (b.depth_meters || 0) - (a.depth_meters || 0);
        case 'length':
          return (b.length_meters || 0) - (a.length_meters || 0);
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredCaves(filtered);
  }, [filters, userLocation]);

  const handleCaveSelect = (cave: Cave) => {
    setSelectedCave(cave);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
  };

  const handleOpenComparison = () => {
    setShowComparison(true);
  };

  const handleCloseComparison = () => {
    setShowComparison(false);
  };

  const handleOpenRoutePlanner = () => {
    setShowRoutePlanner(true);
  };

  const handleCloseRoutePlanner = () => {
    setShowRoutePlanner(false);
  };

  const handleOpenOfflineDownloads = () => {
    setShowOfflineDownloads(true);
  };

  const handleCloseOfflineDownloads = () => {
    setShowOfflineDownloads(false);
  };

  const handleOpenEmergencyContacts = () => {
    setShowEmergencyContacts(true);
  };

  const handleCloseEmergencyContacts = () => {
    setShowEmergencyContacts(false);
  };

  const handleAddCaveToComparison = (cave: Cave) => {
    if (comparisonCaves.length < 4 && !comparisonCaves.find(c => c.id === cave.id)) {
      setComparisonCaves([...comparisonCaves, cave]);
    }
  };

  const handleRemoveCaveFromComparison = (caveId: string) => {
    setComparisonCaves(comparisonCaves.filter(c => c.id !== caveId));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>Cave Explorer</h1>
            <p>Discover and explore caves around the world</p>
          </div>
          <div className="header-actions">
            <button className="compare-btn" onClick={handleOpenComparison}>
              Compare Caves
            </button>
            <button className="route-btn" onClick={handleOpenRoutePlanner}>
              Plan Route
            </button>
          </div>
        </div>
      </header>

      <div className="app-content">
        <SearchPanel
          filters={filters}
          onFiltersChange={setFilters}
          userLocation={userLocation}
          caves={caveData}
          onCaveSelect={handleCaveSelect}
          onOpenOfflineDownloads={handleOpenOfflineDownloads}
          onOpenEmergencyContacts={handleOpenEmergencyContacts}
        />

        <div className="main-view">
          <div className="map-container">
            <CaveMap
              filters={filters}
              onCaveSelect={handleCaveSelect}
              selectedCave={selectedCave}
              onLocationUpdate={setUserLocation}
            />
          </div>

          <div className="cross-section-wrapper">
            <CrossSectionView
              caves={filteredCaves}
              onCaveClick={handleCaveSelect}
              selectedCave={selectedCave}
            />
          </div>
        </div>

        {showDetails && selectedCave && (
          <CaveDetails
            cave={selectedCave}
            onClose={handleCloseDetails}
          />
        )}

        {showComparison && (
          <CaveComparison
            caves={caveData}
            selectedCaves={comparisonCaves}
            onCaveSelect={handleAddCaveToComparison}
            onCaveDeselect={handleRemoveCaveFromComparison}
            onClose={handleCloseComparison}
          />
        )}

        {showRoutePlanner && (
          <RoutePlanner
            caves={caveData}
            onClose={handleCloseRoutePlanner}
            onCaveSelect={handleCaveSelect}
            userLocation={userLocation}
          />
        )}

        {showOfflineDownloads && (
          <OfflineDownloads
            caves={caveData}
            userLocation={userLocation}
            onClose={handleCloseOfflineDownloads}
          />
        )}

        {showEmergencyContacts && (
          <EmergencyContacts
            state={selectedCave?.state}
            onClose={handleCloseEmergencyContacts}
          />
        )}
      </div>
    </div>
  );
}

export default App;
