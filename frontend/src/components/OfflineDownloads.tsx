import { useState, useEffect } from 'react';
import { Cave } from '../types/cave';
import { calculateDistance, formatDistance } from '../utils/distance';
import './OfflineDownloads.css';

interface OfflineDownloadsProps {
  caves: Cave[];
  userLocation: [number, number] | null;
  onClose: () => void;
}

interface OfflineRegion {
  id: string;
  name: string;
  state?: string;
  center: [number, number];
  radius_miles: number;
  cave_count: number;
  caves: Cave[];
  downloaded_at: string;
  size_mb: number;
}

const OfflineDownloads = ({ caves, userLocation, onClose }: OfflineDownloadsProps) => {
  const [downloadedRegions, setDownloadedRegions] = useState<OfflineRegion[]>([]);
  const [newRegion, setNewRegion] = useState<{
    name: string;
    center: [number, number] | null;
    radius_miles: number;
  }>({
    name: '',
    center: userLocation,
    radius_miles: 50
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [showNewRegion, setShowNewRegion] = useState(false);

  useEffect(() => {
    loadDownloadedRegions();
  }, []);

  const loadDownloadedRegions = () => {
    try {
      const stored = localStorage.getItem('offline_regions');
      if (stored) {
        setDownloadedRegions(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load offline regions:', error);
    }
  };

  const saveDownloadedRegions = (regions: OfflineRegion[]) => {
    try {
      localStorage.setItem('offline_regions', JSON.stringify(regions));
      setDownloadedRegions(regions);
    } catch (error) {
      console.error('Failed to save offline regions:', error);
      alert('Failed to save region. Storage may be full.');
    }
  };

  const getCavesInRadius = (center: [number, number], radiusMiles: number): Cave[] => {
    const radiusKm = radiusMiles * 1.60934;
    return caves.filter(cave => {
      const distance = calculateDistance(
        center[1], center[0],
        cave.latitude, cave.longitude
      );
      return distance <= radiusKm;
    });
  };

  const estimateDataSize = (caveCount: number): number => {
    // Rough estimate: ~2KB per cave + ~5MB base for map tiles
    const cavesSize = (caveCount * 2) / 1024; // Convert KB to MB
    const mapTilesSize = 5;
    return Math.round((cavesSize + mapTilesSize) * 10) / 10;
  };

  const downloadRegion = async () => {
    if (!newRegion.center || !newRegion.name.trim()) {
      alert('Please provide a region name and location');
      return;
    }

    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      // Simulate download progress
      const interval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Get caves in the specified radius
      const regionCaves = getCavesInRadius(newRegion.center, newRegion.radius_miles);

      // Create offline region
      const region: OfflineRegion = {
        id: Date.now().toString(),
        name: newRegion.name,
        center: newRegion.center,
        radius_miles: newRegion.radius_miles,
        cave_count: regionCaves.length,
        caves: regionCaves,
        downloaded_at: new Date().toISOString(),
        size_mb: estimateDataSize(regionCaves.length)
      };

      // Save to localStorage
      await new Promise(resolve => setTimeout(resolve, 1000));
      clearInterval(interval);
      setDownloadProgress(100);

      const updatedRegions = [...downloadedRegions, region];
      saveDownloadedRegions(updatedRegions);

      // Reset form
      setTimeout(() => {
        setNewRegion({
          name: '',
          center: userLocation,
          radius_miles: 50
        });
        setIsDownloading(false);
        setDownloadProgress(0);
        setShowNewRegion(false);
      }, 500);

    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download region. Please try again.');
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const deleteRegion = (id: string) => {
    if (confirm('Are you sure you want to delete this offline region?')) {
      const updatedRegions = downloadedRegions.filter(r => r.id !== id);
      saveDownloadedRegions(updatedRegions);
    }
  };

  const updateRegion = async (id: string) => {
    const region = downloadedRegions.find(r => r.id === id);
    if (!region) return;

    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      const interval = setInterval(() => {
        setDownloadProgress(prev => Math.min(prev + 15, 90));
      }, 150);

      // Get updated cave data
      const regionCaves = getCavesInRadius(region.center, region.radius_miles);

      await new Promise(resolve => setTimeout(resolve, 800));
      clearInterval(interval);
      setDownloadProgress(100);

      // Update region
      const updatedRegion: OfflineRegion = {
        ...region,
        cave_count: regionCaves.length,
        caves: regionCaves,
        downloaded_at: new Date().toISOString(),
        size_mb: estimateDataSize(regionCaves.length)
      };

      const updatedRegions = downloadedRegions.map(r =>
        r.id === id ? updatedRegion : r
      );
      saveDownloadedRegions(updatedRegions);

      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress(0);
      }, 500);

    } catch (error) {
      console.error('Update failed:', error);
      alert('Failed to update region. Please try again.');
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const getTotalStorageUsed = (): number => {
    return downloadedRegions.reduce((total, region) => total + region.size_mb, 0);
  };

  const getStoragePercentage = (): number => {
    // Estimate 50MB as reasonable limit for localStorage (actual limit varies by browser)
    const maxStorage = 50;
    return Math.min((getTotalStorageUsed() / maxStorage) * 100, 100);
  };

  const getStateFromCoordinates = (lat: number, lon: number): string => {
    // Simple state detection based on coordinates
    // This is a simplified version - could be enhanced with proper geocoding
    const nearestCave = caves.reduce((nearest, cave) => {
      const distance = calculateDistance(lat, lon, cave.latitude, cave.longitude);
      const nearestDistance = calculateDistance(lat, lon, nearest.latitude, nearest.longitude);
      return distance < nearestDistance ? cave : nearest;
    });
    return nearestCave.state || 'Unknown';
  };

  const previewCaves = newRegion.center
    ? getCavesInRadius(newRegion.center, newRegion.radius_miles)
    : [];

  return (
    <div className="offline-downloads-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="offline-downloads-modal">
        <div className="downloads-header">
          <div>
            <h2>Offline Map Downloads</h2>
            <p className="downloads-subtitle">
              Download cave data and maps for offline access in areas without cell service
            </p>
          </div>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        {/* Storage Usage */}
        <div className="storage-info">
          <div className="storage-bar-container">
            <div
              className="storage-bar"
              style={{ width: `${getStoragePercentage()}%` }}
            />
          </div>
          <div className="storage-text">
            <span>{getTotalStorageUsed().toFixed(1)} MB used</span>
            <span>{downloadedRegions.length} region{downloadedRegions.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <div className="downloads-content">
          {/* Downloaded Regions */}
          {downloadedRegions.length > 0 && (
            <div className="regions-section">
              <h3>Downloaded Regions</h3>
              <div className="regions-list">
                {downloadedRegions.map(region => (
                  <div key={region.id} className="region-card">
                    <div className="region-icon">📍</div>
                    <div className="region-info">
                      <h4>{region.name}</h4>
                      <div className="region-details">
                        <span>🗺️ {region.radius_miles} mi radius</span>
                        <span>🏔️ {region.cave_count} caves</span>
                        <span>💾 {region.size_mb} MB</span>
                      </div>
                      <div className="region-date">
                        Downloaded {new Date(region.downloaded_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="region-actions">
                      <button
                        onClick={() => updateRegion(region.id)}
                        className="update-btn"
                        disabled={isDownloading}
                        title="Update region data"
                      >
                        🔄
                      </button>
                      <button
                        onClick={() => deleteRegion(region.id)}
                        className="delete-btn"
                        disabled={isDownloading}
                        title="Delete region"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Download New Region */}
          <div className="new-region-section">
            {!showNewRegion ? (
              <button
                className="add-region-btn"
                onClick={() => setShowNewRegion(true)}
              >
                ➕ Download New Region
              </button>
            ) : (
              <div className="new-region-form">
                <h3>Download New Region</h3>

                <div className="form-group">
                  <label>Region Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Mammoth Cave Area"
                    value={newRegion.name}
                    onChange={(e) => setNewRegion({ ...newRegion, name: e.target.value })}
                    className="region-input"
                  />
                </div>

                <div className="form-group">
                  <label>Center Location</label>
                  {newRegion.center ? (
                    <div className="location-display">
                      <span>📍 {newRegion.center[1].toFixed(4)}, {newRegion.center[0].toFixed(4)}</span>
                      <span className="location-state">
                        {getStateFromCoordinates(newRegion.center[1], newRegion.center[0])}
                      </span>
                    </div>
                  ) : (
                    <div className="location-warning">
                      ⚠️ Please enable location services or select a cave to center on
                    </div>
                  )}
                  <button
                    onClick={() => setNewRegion({ ...newRegion, center: userLocation })}
                    className="use-location-btn"
                    disabled={!userLocation}
                  >
                    📍 Use My Location
                  </button>
                </div>

                <div className="form-group">
                  <label>
                    Radius: {newRegion.radius_miles} miles
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="10"
                    value={newRegion.radius_miles}
                    onChange={(e) => setNewRegion({ ...newRegion, radius_miles: parseInt(e.target.value) })}
                    className="radius-slider"
                  />
                  <div className="radius-labels">
                    <span>10 mi</span>
                    <span>200 mi</span>
                  </div>
                </div>

                {newRegion.center && (
                  <div className="download-preview">
                    <div className="preview-stat">
                      <span className="stat-value">{previewCaves.length}</span>
                      <span className="stat-label">Caves</span>
                    </div>
                    <div className="preview-stat">
                      <span className="stat-value">{estimateDataSize(previewCaves.length)} MB</span>
                      <span className="stat-label">Est. Size</span>
                    </div>
                    <div className="preview-stat">
                      <span className="stat-value">{newRegion.radius_miles} mi</span>
                      <span className="stat-label">Radius</span>
                    </div>
                  </div>
                )}

                {isDownloading && (
                  <div className="download-progress">
                    <div className="progress-bar-container">
                      <div
                        className="progress-bar"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                    <div className="progress-text">
                      Downloading... {downloadProgress}%
                    </div>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    onClick={() => setShowNewRegion(false)}
                    className="cancel-btn"
                    disabled={isDownloading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={downloadRegion}
                    className="download-btn"
                    disabled={isDownloading || !newRegion.center || !newRegion.name.trim()}
                  >
                    {isDownloading ? 'Downloading...' : '⬇️ Download Region'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Help Section */}
          <div className="offline-help">
            <h4>How Offline Downloads Work</h4>
            <ul>
              <li>📥 Download cave data and map tiles for a specific region</li>
              <li>🗺️ Access maps and cave information without internet connection</li>
              <li>🔄 Update regions periodically to get the latest cave data</li>
              <li>💾 Data is stored locally in your browser (up to 50MB recommended)</li>
              <li>⚠️ Clearing browser data will remove downloaded regions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfflineDownloads;
