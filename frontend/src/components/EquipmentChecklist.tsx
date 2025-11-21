import { useState } from 'react';
import { Cave } from '../types/cave';
import './EquipmentChecklist.css';

interface EquipmentChecklistProps {
  cave: Cave;
  onClose: () => void;
}

interface EquipmentItem {
  name: string;
  category: 'essential' | 'recommended' | 'optional';
  reason?: string;
  checked: boolean;
}

const EquipmentChecklist = ({ cave, onClose }: EquipmentChecklistProps) => {
  const generateChecklist = (): EquipmentItem[] => {
    const checklist: EquipmentItem[] = [];

    // Essential items for all caves
    checklist.push(
      { name: 'Primary headlamp with extra batteries', category: 'essential', reason: 'Main light source', checked: false },
      { name: 'Backup headlamp or flashlight', category: 'essential', reason: 'Safety redundancy', checked: false },
      { name: 'Helmet with chin strap', category: 'essential', reason: 'Head protection', checked: false },
      { name: 'First aid kit', category: 'essential', reason: 'Emergency medical supplies', checked: false },
      { name: 'Water (at least 1 liter per person)', category: 'essential', reason: 'Hydration', checked: false },
      { name: 'Emergency whistle', category: 'essential', reason: 'Signaling for help', checked: false },
      { name: 'Cave map or GPS coordinates', category: 'essential', reason: 'Navigation', checked: false }
    );

    // Difficulty-based equipment
    switch (cave.difficulty) {
      case 'expert':
      case 'advanced':
        checklist.push(
          { name: 'Vertical equipment (rope, harness, ascenders, descenders)', category: 'essential', reason: 'Required for vertical sections', checked: false },
          { name: 'Backup rope and carabiners', category: 'essential', reason: 'Safety redundancy', checked: false },
          { name: 'Prusik cords', category: 'recommended', reason: 'Self-rescue capability', checked: false },
          { name: 'Rope bag', category: 'recommended', reason: 'Rope protection', checked: false }
        );
        // Fall through to intermediate
      case 'intermediate':
        checklist.push(
          { name: 'Knee and elbow pads', category: 'recommended', reason: 'Protection in tight passages', checked: false },
          { name: 'Gloves (leather or heavy-duty)', category: 'recommended', reason: 'Hand protection', checked: false },
          { name: 'Extra layers of clothing', category: 'recommended', reason: 'Temperature regulation', checked: false }
        );
        // Fall through to beginner
      case 'beginner':
      default:
        checklist.push(
          { name: 'Sturdy boots with ankle support', category: 'essential', reason: 'Foot protection and stability', checked: false },
          { name: 'Long pants and long-sleeved shirt', category: 'essential', reason: 'Skin protection', checked: false }
        );
    }

    // Feature-based equipment
    if (cave.features) {
      if (cave.features.some(f => f.toLowerCase().includes('water') || f.toLowerCase().includes('river') || f.toLowerCase().includes('stream'))) {
        checklist.push(
          { name: 'Waterproof bag for electronics', category: 'essential', reason: 'Protect from water', checked: false },
          { name: 'Wetsuit or drysuit', category: 'recommended', reason: 'Hypothermia prevention', checked: false },
          { name: 'Waterproof boots', category: 'recommended', reason: 'Keep feet dry', checked: false }
        );
      }

      if (cave.features.some(f => f.toLowerCase().includes('mud'))) {
        checklist.push(
          { name: 'Spare set of clothes', category: 'recommended', reason: 'Change after muddy exploration', checked: false },
          { name: 'Plastic bags for muddy gear', category: 'recommended', reason: 'Contain mess', checked: false }
        );
      }

      if (cave.features.some(f => f.toLowerCase().includes('ice') || f.toLowerCase().includes('glacier'))) {
        checklist.push(
          { name: 'Insulated clothing', category: 'essential', reason: 'Extreme cold protection', checked: false },
          { name: 'Crampons', category: 'recommended', reason: 'Traction on ice', checked: false },
          { name: 'Ice axe', category: 'optional', reason: 'Ice climbing assistance', checked: false }
        );
      }
    }

    // Length-based equipment
    if (cave.length_meters && cave.length_meters > 5000) {
      checklist.push(
        { name: 'Food/energy bars', category: 'recommended', reason: 'Long exploration duration', checked: false },
        { name: 'Extra batteries (double normal)', category: 'essential', reason: 'Extended light needs', checked: false },
        { name: 'Backup communication device', category: 'recommended', reason: 'Emergency contact', checked: false }
      );
    }

    // Additional optional items
    checklist.push(
      { name: 'Camera with extra batteries', category: 'optional', reason: 'Documentation', checked: false },
      { name: 'Notebook and pencil', category: 'optional', reason: 'Note-taking', checked: false },
      { name: 'Multi-tool or knife', category: 'optional', reason: 'General utility', checked: false },
      { name: 'Trash bag', category: 'recommended', reason: 'Leave no trace', checked: false },
      { name: 'Emergency blanket', category: 'recommended', reason: 'Hypothermia prevention', checked: false }
    );

    return checklist;
  };

  const [checklist, setChecklist] = useState<EquipmentItem[]>(generateChecklist());

  const toggleItem = (index: number) => {
    const newChecklist = [...checklist];
    newChecklist[index].checked = !newChecklist[index].checked;
    setChecklist(newChecklist);
  };

  const exportChecklist = () => {
    const text = `Equipment Checklist for ${cave.name}\n\n` +
      `Difficulty: ${cave.difficulty || 'Unknown'}\n\n` +
      checklist.map(item => `${item.checked ? '✓' : '☐'} ${item.name} (${item.category})\n   ${item.reason || ''}`).join('\n\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cave.name.replace(/\s+/g, '_')}_equipment_checklist.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printChecklist = () => {
    window.print();
  };

  const essentialItems = checklist.filter(item => item.category === 'essential');
  const recommendedItems = checklist.filter(item => item.category === 'recommended');
  const optionalItems = checklist.filter(item => item.category === 'optional');

  const progress = Math.round((checklist.filter(item => item.checked).length / checklist.length) * 100);

  return (
    <div className="equipment-checklist-overlay">
      <div className="equipment-checklist-modal">
        <div className="checklist-header">
          <div>
            <h2>Equipment Checklist</h2>
            <p className="cave-name">{cave.name} - {cave.difficulty || 'Unknown'} difficulty</p>
          </div>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        <div className="checklist-progress">
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">{progress}% packed ({checklist.filter(i => i.checked).length}/{checklist.length} items)</div>
        </div>

        <div className="checklist-content">
          <div className="checklist-intro">
            <p>✓ This checklist has been customized based on:</p>
            <ul>
              <li>Cave difficulty: <strong>{cave.difficulty || 'beginner'}</strong></li>
              {cave.features && cave.features.length > 0 && (
                <li>Features: <strong>{cave.features.slice(0, 3).join(', ')}</strong></li>
              )}
              {cave.length_meters && cave.length_meters > 5000 && (
                <li>Length: <strong>{cave.length_meters}m (extended exploration)</strong></li>
              )}
            </ul>
          </div>

          <div className="checklist-section">
            <h3 className="section-title essential">🚨 Essential Items ({essentialItems.filter(i => i.checked).length}/{essentialItems.length})</h3>
            <p className="section-description">These items are required for safe cave exploration</p>
            <div className="checklist-items">
              {essentialItems.map((item, index) => (
                <div
                  key={index}
                  className={`checklist-item ${item.checked ? 'checked' : ''}`}
                  onClick={() => toggleItem(checklist.indexOf(item))}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => {}}
                    className="checkbox"
                  />
                  <div className="item-info">
                    <div className="item-name">{item.name}</div>
                    {item.reason && <div className="item-reason">{item.reason}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="checklist-section">
            <h3 className="section-title recommended">⭐ Recommended Items ({recommendedItems.filter(i => i.checked).length}/{recommendedItems.length})</h3>
            <p className="section-description">Highly suggested for this cave's conditions</p>
            <div className="checklist-items">
              {recommendedItems.map((item, index) => (
                <div
                  key={index}
                  className={`checklist-item ${item.checked ? 'checked' : ''}`}
                  onClick={() => toggleItem(checklist.indexOf(item))}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => {}}
                    className="checkbox"
                  />
                  <div className="item-info">
                    <div className="item-name">{item.name}</div>
                    {item.reason && <div className="item-reason">{item.reason}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {optionalItems.length > 0 && (
            <div className="checklist-section">
              <h3 className="section-title optional">💡 Optional Items ({optionalItems.filter(i => i.checked).length}/{optionalItems.length})</h3>
              <p className="section-description">Nice to have but not required</p>
              <div className="checklist-items">
                {optionalItems.map((item, index) => (
                  <div
                    key={index}
                    className={`checklist-item ${item.checked ? 'checked' : ''}`}
                    onClick={() => toggleItem(checklist.indexOf(item))}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => {}}
                      className="checkbox"
                    />
                    <div className="item-info">
                      <div className="item-name">{item.name}</div>
                      {item.reason && <div className="item-reason">{item.reason}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="checklist-actions">
          <button onClick={exportChecklist} className="export-btn">
            📥 Download Checklist
          </button>
          <button onClick={printChecklist} className="print-btn">
            🖨️ Print Checklist
          </button>
        </div>
      </div>
    </div>
  );
};

export default EquipmentChecklist;
