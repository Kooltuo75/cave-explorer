import { useState } from 'react';
import { Cave } from '../types/cave';
import './CaveComparison.css';

interface CaveComparisonProps {
  caves: Cave[];
  selectedCaves: Cave[];
  onCaveSelect: (cave: Cave) => void;
  onCaveDeselect: (caveId: string) => void;
  onClose: () => void;
}

const CaveComparison = ({ caves, selectedCaves, onCaveSelect, onCaveDeselect, onClose }: CaveComparisonProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCaves = caves.filter(cave =>
    cave.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedCaves.find(sc => sc.id === cave.id)
  );

  const formatLength = (meters?: number) => {
    if (!meters) return 'N/A';
    const feet = meters * 3.28084;
    return `${meters.toLocaleString()}m (${feet.toLocaleString(undefined, {maximumFractionDigits: 0})}ft)`;
  };

  const formatDepth = (meters?: number) => {
    if (!meters) return 'N/A';
    const feet = meters * 3.28084;
    return `${meters.toLocaleString()}m (${feet.toLocaleString(undefined, {maximumFractionDigits: 0})}ft)`;
  };

  const maxDepth = Math.max(...selectedCaves.map(c => c.depth_meters || 0));
  const maxLength = Math.max(...selectedCaves.map(c => c.length_meters || 0));

  return (
    <div className="cave-comparison-overlay">
      <div className="cave-comparison-container">
        <div className="comparison-header">
          <h2>Compare Caves</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="comparison-content">
          {/* Cave Selection Area */}
          <div className="cave-selector">
            <h3>Add Caves to Compare ({selectedCaves.length}/4)</h3>
            {selectedCaves.length < 4 && (
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search caves..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="search-results">
                  {filteredCaves.slice(0, 10).map(cave => (
                    <div
                      key={cave.id}
                      className="search-result-item"
                      onClick={() => onCaveSelect(cave)}
                    >
                      <strong>{cave.name}</strong>
                      <span className="cave-location">{cave.state}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="selected-caves-chips">
              {selectedCaves.map(cave => (
                <div key={cave.id} className="cave-chip">
                  {cave.name}
                  <button onClick={() => onCaveDeselect(cave.id)}>×</button>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          {selectedCaves.length >= 2 && (
            <div className="comparison-table-container">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    {selectedCaves.map(cave => (
                      <th key={cave.id}>{cave.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Location</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>{cave.state}, {cave.country}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Depth</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id} className={cave.depth_meters === maxDepth ? 'highlight' : ''}>
                        {formatDepth(cave.depth_meters)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Length</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id} className={cave.length_meters === maxLength ? 'highlight' : ''}>
                        {formatLength(cave.length_meters)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Difficulty</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>
                        <span className={`difficulty-badge ${cave.difficulty}`}>
                          {cave.difficulty || 'N/A'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Cave Type</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>{cave.cave_type || 'N/A'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Public Access</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>{cave.is_public ? '✓ Yes' : '✗ No'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Permit Required</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>{cave.requires_permit ? '✓ Yes' : '✗ No'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>3D Model</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>{cave.has_3d_model ? '✓ Available' : '✗ Not Available'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>Features</strong></td>
                    {selectedCaves.map(cave => (
                      <td key={cave.id}>
                        {cave.features && cave.features.length > 0
                          ? cave.features.join(', ')
                          : 'None listed'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>

              {/* Visual Depth Comparison */}
              <div className="visual-comparison">
                <h3>Depth Comparison</h3>
                <div className="depth-bars">
                  {selectedCaves.map(cave => {
                    const depth = cave.depth_meters || 0;
                    const percentage = maxDepth > 0 ? (depth / maxDepth) * 100 : 0;
                    return (
                      <div key={cave.id} className="depth-bar-container">
                        <div className="cave-name-label">{cave.name}</div>
                        <div className="depth-bar-wrapper">
                          <div
                            className="depth-bar"
                            style={{ height: `${percentage}%` }}
                          >
                            <span className="depth-label">{formatDepth(cave.depth_meters)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Visual Length Comparison */}
              <div className="visual-comparison">
                <h3>Length Comparison</h3>
                <div className="length-bars">
                  {selectedCaves.map(cave => {
                    const length = cave.length_meters || 0;
                    const percentage = maxLength > 0 ? (length / maxLength) * 100 : 0;
                    return (
                      <div key={cave.id} className="length-bar-container">
                        <div className="cave-name-label">{cave.name}</div>
                        <div
                          className="length-bar"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="length-label">{formatLength(cave.length_meters)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {selectedCaves.length < 2 && (
            <div className="comparison-placeholder">
              <p>Select at least 2 caves to compare</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CaveComparison;
