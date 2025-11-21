import { useState, useEffect } from 'react';
import './EmergencyContacts.css';

interface EmergencyContactsProps {
  state?: string;
  onClose: () => void;
}

interface PersonalContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface RescueOrganization {
  name: string;
  phone: string;
  coverage: string[];
  available_24_7: boolean;
  website?: string;
}

const RESCUE_ORGANIZATIONS: RescueOrganization[] = [
  {
    name: 'National Cave Rescue Commission (NCRC)',
    phone: '911',
    coverage: ['National'],
    available_24_7: true,
    website: 'https://caves.org/commission/ncrc/'
  },
  {
    name: 'Kentucky Cave Rescue',
    phone: '502-552-0034',
    coverage: ['Kentucky'],
    available_24_7: true,
    website: 'https://www.kyunderground.org/rescue'
  },
  {
    name: 'Tennessee Cave Rescue',
    phone: '615-504-8881',
    coverage: ['Tennessee'],
    available_24_7: true
  },
  {
    name: 'West Virginia Cave Rescue',
    phone: '304-692-3062',
    coverage: ['West Virginia'],
    available_24_7: true
  },
  {
    name: 'Virginia Cave Rescue',
    phone: '540-772-3447',
    coverage: ['Virginia'],
    available_24_7: true
  },
  {
    name: 'Missouri Cave Rescue',
    phone: '417-839-2960',
    coverage: ['Missouri'],
    available_24_7: true
  },
  {
    name: 'New Mexico Cave Rescue',
    phone: '575-887-5002',
    coverage: ['New Mexico'],
    available_24_7: true
  },
  {
    name: 'South Dakota Cave Rescue',
    phone: '605-673-8300',
    coverage: ['South Dakota'],
    available_24_7: true
  },
  {
    name: 'Michigan Cave Rescue',
    phone: '906-226-1339',
    coverage: ['Michigan'],
    available_24_7: false
  }
];

const EmergencyContacts = ({ state, onClose }: EmergencyContactsProps) => {
  const [personalContacts, setPersonalContacts] = useState<PersonalContact[]>([]);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: ''
  });
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  useEffect(() => {
    loadPersonalContacts();
  }, []);

  const loadPersonalContacts = () => {
    try {
      const stored = localStorage.getItem('emergency_contacts');
      if (stored) {
        setPersonalContacts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load emergency contacts:', error);
    }
  };

  const savePersonalContacts = (contacts: PersonalContact[]) => {
    try {
      localStorage.setItem('emergency_contacts', JSON.stringify(contacts));
      setPersonalContacts(contacts);
    } catch (error) {
      console.error('Failed to save emergency contacts:', error);
      alert('Failed to save contact. Storage may be full.');
    }
  };

  const addContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) {
      alert('Please provide name and phone number');
      return;
    }

    const contact: PersonalContact = {
      id: Date.now().toString(),
      name: newContact.name,
      phone: newContact.phone,
      relationship: newContact.relationship
    };

    const updatedContacts = [...personalContacts, contact];
    savePersonalContacts(updatedContacts);

    setNewContact({ name: '', phone: '', relationship: '' });
    setShowAddContact(false);
  };

  const deleteContact = (id: string) => {
    if (confirm('Are you sure you want to delete this contact?')) {
      const updatedContacts = personalContacts.filter(c => c.id !== id);
      savePersonalContacts(updatedContacts);
    }
  };

  const copyToClipboard = (phone: string) => {
    navigator.clipboard.writeText(phone).then(() => {
      setCopiedPhone(phone);
      setTimeout(() => setCopiedPhone(null), 2000);
    }).catch(err => {
      console.error('Failed to copy:', err);
      alert('Failed to copy phone number');
    });
  };

  const callNumber = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const getRelevantRescueOrgs = (): RescueOrganization[] => {
    if (!state) {
      return RESCUE_ORGANIZATIONS;
    }
    return RESCUE_ORGANIZATIONS.filter(org =>
      org.coverage.includes('National') || org.coverage.includes(state)
    );
  };

  const relevantOrgs = getRelevantRescueOrgs();

  return (
    <div className="emergency-contacts-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="emergency-contacts-modal">
        <div className="emergency-header">
          <div>
            <h2>🚨 Emergency Contacts</h2>
            <p className="emergency-subtitle">
              Cave rescue organizations and personal emergency contacts
            </p>
          </div>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        <div className="emergency-content">
          {/* Emergency Alert Banner */}
          <div className="emergency-alert">
            <div className="alert-icon">🚨</div>
            <div>
              <h3>In Case of Emergency</h3>
              <p>1. Call 911 immediately for life-threatening situations</p>
              <p>2. Contact the nearest cave rescue organization</p>
              <p>3. Provide exact location and nature of emergency</p>
              <p>4. Do not attempt rescue alone - wait for professionals</p>
            </div>
          </div>

          {/* National Emergency */}
          <div className="emergency-section">
            <h3>🆘 Emergency Services</h3>
            <div className="contact-card emergency-card">
              <div className="contact-info">
                <h4>911 - Emergency Services</h4>
                <p className="contact-phone">911</p>
                <p className="contact-description">
                  For immediate life-threatening emergencies (injury, medical emergency, trapped)
                </p>
              </div>
              <div className="contact-actions">
                <button
                  onClick={() => callNumber('911')}
                  className="call-btn emergency-call"
                >
                  📞 Call Now
                </button>
              </div>
            </div>
          </div>

          {/* Cave Rescue Organizations */}
          <div className="emergency-section">
            <h3>⛑️ Cave Rescue Organizations</h3>
            {state && (
              <p className="section-description">
                Showing rescue organizations for {state} and national coverage
              </p>
            )}
            <div className="contacts-list">
              {relevantOrgs.map((org, index) => (
                <div key={index} className="contact-card">
                  <div className="contact-info">
                    <h4>{org.name}</h4>
                    <p className="contact-phone">{org.phone}</p>
                    <div className="contact-meta">
                      <span className="coverage-badge">
                        📍 {org.coverage.join(', ')}
                      </span>
                      {org.available_24_7 && (
                        <span className="availability-badge">
                          🕐 24/7 Available
                        </span>
                      )}
                    </div>
                    {org.website && (
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="org-website"
                      >
                        🌐 Visit Website
                      </a>
                    )}
                  </div>
                  <div className="contact-actions">
                    <button
                      onClick={() => copyToClipboard(org.phone)}
                      className="copy-btn"
                      title="Copy phone number"
                    >
                      {copiedPhone === org.phone ? '✓ Copied' : '📋 Copy'}
                    </button>
                    <button
                      onClick={() => callNumber(org.phone)}
                      className="call-btn"
                    >
                      📞 Call
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Emergency Contacts */}
          <div className="emergency-section">
            <h3>👥 Personal Emergency Contacts</h3>
            <p className="section-description">
              Add friends and family who should be notified in case of emergency
            </p>

            {personalContacts.length > 0 && (
              <div className="contacts-list">
                {personalContacts.map(contact => (
                  <div key={contact.id} className="contact-card personal-card">
                    <div className="contact-info">
                      <h4>{contact.name}</h4>
                      <p className="contact-phone">{contact.phone}</p>
                      {contact.relationship && (
                        <p className="contact-relationship">{contact.relationship}</p>
                      )}
                    </div>
                    <div className="contact-actions">
                      <button
                        onClick={() => copyToClipboard(contact.phone)}
                        className="copy-btn"
                        title="Copy phone number"
                      >
                        {copiedPhone === contact.phone ? '✓' : '📋'}
                      </button>
                      <button
                        onClick={() => callNumber(contact.phone)}
                        className="call-btn"
                      >
                        📞
                      </button>
                      <button
                        onClick={() => deleteContact(contact.id)}
                        className="delete-btn"
                        title="Delete contact"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!showAddContact ? (
              <button
                className="add-contact-btn"
                onClick={() => setShowAddContact(true)}
              >
                ➕ Add Personal Contact
              </button>
            ) : (
              <div className="add-contact-form">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="contact-input"
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="555-123-4567"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="contact-input"
                  />
                </div>

                <div className="form-group">
                  <label>Relationship (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g., Spouse, Friend, Parent"
                    value={newContact.relationship}
                    onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                    className="contact-input"
                  />
                </div>

                <div className="form-actions">
                  <button
                    onClick={() => {
                      setShowAddContact(false);
                      setNewContact({ name: '', phone: '', relationship: '' });
                    }}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addContact}
                    className="save-btn"
                  >
                    💾 Save Contact
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Safety Tips */}
          <div className="safety-tips">
            <h4>📋 Safety Best Practices</h4>
            <ul>
              <li>Always tell someone where you're going and when you'll return</li>
              <li>Carry a fully charged phone and backup battery</li>
              <li>Save offline maps before entering areas without service</li>
              <li>Never cave alone - bring at least two other experienced cavers</li>
              <li>Carry multiple light sources with extra batteries</li>
              <li>Know your limitations and turn back if conditions worsen</li>
              <li>Check weather forecasts - avoid caving during heavy rain</li>
              <li>Leave a detailed trip plan with emergency contacts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContacts;
