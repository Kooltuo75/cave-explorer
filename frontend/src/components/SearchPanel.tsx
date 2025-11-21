import { useState } from 'react';
import { Cave, CaveSearchFilters } from '../types/cave';
import SearchAutocomplete from './SearchAutocomplete';
import './SearchPanel.css';

interface SearchPanelProps {
  filters: CaveSearchFilters;
  onFiltersChange: (filters: CaveSearchFilters) => void;
  userLocation?: [number, number] | null;
  caves: Cave[];
  onCaveSelect?: (cave: Cave) => void;
  onOpenOfflineDownloads?: () => void;
  onOpenEmergencyContacts?: () => void;
}

const SearchPanel = ({ filters, onFiltersChange, userLocation, caves, onCaveSelect, onOpenOfflineDownloads, onOpenEmergencyContacts }: SearchPanelProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const handleFilterChange = (key: keyof CaveSearchFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined
    });
  };

  const handleReset = () => {
    onFiltersChange({ country: 'USA' });
  };

  return (
    <div className={`search-panel ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className="panel-header">
        <h2>Search & Filter</h2>
        <button
          className="toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? '◀' : '▶'}
        </button>
      </div>

      {isExpanded && (
        <div className="panel-content">
          <div className="filter-group">
            <label>Search Caves</label>
            <SearchAutocomplete
              caves={caves}
              value={filters.search_query || ''}
              onChange={(value) => handleFilterChange('search_query', value)}
              onCaveSelect={onCaveSelect}
            />
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select
              value={filters.sort_by || 'name'}
              onChange={(e) => handleFilterChange('sort_by', e.target.value)}
            >
              <option value="name">Name (A-Z)</option>
              <option value="depth">Depth (Deepest First)</option>
              <option value="length">Length (Longest First)</option>
              {userLocation && <option value="distance">Distance (Nearest First)</option>}
            </select>
          </div>

          {userLocation && (
            <div className="filter-group">
              <label>
                Max Distance: {filters.max_distance_miles || 'Any'}
                {filters.max_distance_miles && ' miles'}
              </label>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={filters.max_distance_miles || 500}
                onChange={(e) => handleFilterChange('max_distance_miles', parseInt(e.target.value))}
                className="distance-slider"
              />
              <div className="distance-controls">
                <button
                  onClick={() => handleFilterChange('max_distance_miles', undefined)}
                  className="clear-distance-btn"
                >
                  Clear Distance Filter
                </button>
              </div>
            </div>
          )}

          <div className="filter-group">
            <label>Location</label>
            <select
              value={filters.state || ''}
              onChange={(e) => handleFilterChange('state', e.target.value)}
            >
              <option value="">All States</option>
              <option value="Michigan">Michigan</option>
              <option value="Kentucky">Kentucky</option>
              <option value="Tennessee">Tennessee</option>
              <option value="Virginia">Virginia</option>
              <option value="West Virginia">West Virginia</option>
              <option value="Missouri">Missouri</option>
              <option value="New Mexico">New Mexico</option>
              <option value="South Dakota">South Dakota</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Difficulty</label>
            <select
              value={filters.difficulty || ''}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
            >
              <option value="">Any Difficulty</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Minimum Length (meters)</label>
            <input
              type="number"
              placeholder="e.g., 100"
              value={filters.min_length || ''}
              onChange={(e) => handleFilterChange('min_length', parseInt(e.target.value))}
            />
          </div>

          <div className="filter-group">
            <label>Minimum Depth (meters)</label>
            <input
              type="number"
              placeholder="e.g., 50"
              value={filters.min_depth || ''}
              onChange={(e) => handleFilterChange('min_depth', parseInt(e.target.value))}
            />
          </div>

          <div className="filter-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={filters.has_3d_model || false}
                onChange={(e) => handleFilterChange('has_3d_model', e.target.checked || undefined)}
              />
              <span>Only show caves with 3D models</span>
            </label>
          </div>

          <div className="filter-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={filters.is_public !== false}
                onChange={(e) => handleFilterChange('is_public', e.target.checked || undefined)}
              />
              <span>Public access only</span>
            </label>
          </div>

          <div className="filter-actions">
            <button onClick={handleReset} className="reset-btn">
              Reset Filters
            </button>
          </div>

          {(onOpenOfflineDownloads || onOpenEmergencyContacts) && (
            <div className="tools-section">
              <h3>Safety Tools</h3>
              {onOpenOfflineDownloads && (
                <button onClick={onOpenOfflineDownloads} className="tool-btn offline-btn">
                  📥 Offline Downloads
                </button>
              )}
              {onOpenEmergencyContacts && (
                <button onClick={onOpenEmergencyContacts} className="tool-btn emergency-btn">
                  🚨 Emergency Contacts
                </button>
              )}
            </div>
          )}

          <div className="info-section">
            <h3>Legend</h3>
            <div className="legend-item">
              <span className="marker red"></span>
              <span>Standard Cave</span>
            </div>
            <div className="legend-item">
              <span className="marker purple"></span>
              <span>3D Model Available</span>
            </div>
            <div className="legend-item">
              <span className="marker orange"></span>
              <span>Selected Cave</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPanel;
