import { useState } from 'react';
import { Cave } from '../types/cave';
import Cave3DView from './Cave3DView';
import CaveAlerts from './CaveAlerts';
import CaveWeather from './CaveWeather';
import EquipmentChecklist from './EquipmentChecklist';
import TripSharing from './TripSharing';
import './CaveDetails.css';

interface CaveDetailsProps {
  cave: Cave;
  onClose: () => void;
}

const CaveDetails = ({ cave, onClose }: CaveDetailsProps) => {
  const [show3D, setShow3D] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);
  const [showTripSharing, setShowTripSharing] = useState(false);

  return (
    <div className="cave-details-overlay">
      <div className="cave-details">
        <div className="details-header">
          <h2>{cave.name}</h2>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        <div className="details-content">
          <div className="details-section">
            <h3>Location</h3>
            <p><strong>State:</strong> {cave.state || 'Unknown'}</p>
            <p><strong>Country:</strong> {cave.country}</p>
            <p>
              <strong>Coordinates:</strong> {cave.latitude.toFixed(6)}, {cave.longitude.toFixed(6)}
            </p>
          </div>

          {cave.description && (
            <div className="details-section">
              <h3>Description</h3>
              <p>{cave.description}</p>
            </div>
          )}

          {/* Conditions and Alerts */}
          <CaveAlerts condition={cave.current_condition} alerts={cave.alerts} />

          {cave.seasonal_notes && (
            <div className="details-section seasonal-info">
              <h3>Seasonal Information</h3>
              <p>{cave.seasonal_notes}</p>
              {cave.best_season && (
                <p><strong>Best Season to Visit:</strong> {cave.best_season}</p>
              )}
            </div>
          )}

          {/* Weather Information */}
          <CaveWeather cave={cave} />

          <div className="details-section">
            <h3>Characteristics</h3>
            {cave.length_meters && (
              <p><strong>Length:</strong> {cave.length_meters.toFixed(0)} meters ({(cave.length_meters * 3.28084).toFixed(0)} feet)</p>
            )}
            {cave.depth_meters && (
              <p><strong>Depth:</strong> {cave.depth_meters.toFixed(0)} meters ({(cave.depth_meters * 3.28084).toFixed(0)} feet)</p>
            )}
            {cave.vertical_extent_meters && (
              <p><strong>Vertical Extent:</strong> {cave.vertical_extent_meters.toFixed(0)} meters</p>
            )}
            {cave.entrance_elevation_meters && (
              <p><strong>Entrance Elevation:</strong> {cave.entrance_elevation_meters.toFixed(0)} meters</p>
            )}
            {cave.difficulty && (
              <p><strong>Difficulty:</strong> <span className={`difficulty ${cave.difficulty}`}>{cave.difficulty}</span></p>
            )}
            {cave.cave_type && (
              <p><strong>Cave Type:</strong> {cave.cave_type}</p>
            )}
          </div>

          {cave.features && cave.features.length > 0 && (
            <div className="details-section">
              <h3>Features</h3>
              <div className="features-list">
                {cave.features.map((feature, index) => (
                  <span key={index} className="feature-badge">{feature}</span>
                ))}
              </div>
            </div>
          )}

          {/* Safety Tools */}
          <div className="details-section safety-tools">
            <h3>Safety & Planning</h3>
            <button
              className="equipment-btn"
              onClick={() => setShowEquipment(true)}
            >
              🎒 Generate Equipment Checklist
            </button>
            <p className="tool-description">Get a custom gear list based on this cave's difficulty and features</p>

            <button
              className="trip-sharing-btn"
              onClick={() => setShowTripSharing(true)}
            >
              📤 Share Trip Plan
            </button>
            <p className="tool-description">Create a safety plan to share with friends and family</p>
          </div>

          <div className="details-section">
            <h3>Access Information</h3>
            <p><strong>Public Access:</strong> {cave.is_public ? 'Yes' : 'No'}</p>
            <p><strong>Permit Required:</strong> {cave.requires_permit ? 'Yes' : 'No'}</p>
            {cave.access_restrictions && (
              <p><strong>Restrictions:</strong> {cave.access_restrictions}</p>
            )}
            {cave.conservation_status && (
              <p><strong>Conservation Status:</strong> {cave.conservation_status}</p>
            )}
          </div>

          {cave.has_3d_model && (
            <div className="details-section">
              <h3>3D Visualization</h3>
              <button
                className="view-3d-btn"
                onClick={() => setShow3D(!show3D)}
              >
                {show3D ? 'Hide 3D View' : 'View 3D Model'}
              </button>
              {show3D && <Cave3DView cave={cave} />}
            </div>
          )}

          {cave.data_source && (
            <div className="details-section metadata">
              <p><strong>Data Source:</strong> {cave.data_source}</p>
              {cave.last_surveyed && (
                <p><strong>Last Surveyed:</strong> {new Date(cave.last_surveyed).toLocaleDateString()}</p>
              )}
            </div>
          )}
        </div>

        {/* Equipment Checklist Modal */}
        {showEquipment && (
          <EquipmentChecklist
            cave={cave}
            onClose={() => setShowEquipment(false)}
          />
        )}

        {/* Trip Sharing Modal */}
        {showTripSharing && (
          <TripSharing
            cave={cave}
            onClose={() => setShowTripSharing(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CaveDetails;
