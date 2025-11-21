import { CaveAlert, CaveCondition } from '../types/cave';
import './CaveAlerts.css';

interface CaveAlertsProps {
  condition?: CaveCondition;
  alerts?: CaveAlert[];
}

const CaveAlerts = ({ condition, alerts }: CaveAlertsProps) => {
  if (!condition && (!alerts || alerts.length === 0)) {
    return null;
  }

  const getConditionClass = (status: string) => {
    switch (status) {
      case 'good':
        return 'condition-good';
      case 'caution':
        return 'condition-caution';
      case 'danger':
        return 'condition-danger';
      case 'closed':
        return 'condition-closed';
      default:
        return '';
    }
  };

  const getAlertClass = (severity: string) => {
    switch (severity) {
      case 'info':
        return 'alert-info';
      case 'warning':
        return 'alert-warning';
      case 'critical':
        return 'alert-critical';
      default:
        return '';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'closure':
        return '🚫';
      case 'flooding':
        return '💧';
      case 'weather':
        return '⛈️';
      case 'wildlife':
        return '🦇';
      case 'maintenance':
        return '🔧';
      default:
        return '⚠️';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="cave-alerts-container">
      {/* Current Condition */}
      {condition && (
        <div className={`cave-condition ${getConditionClass(condition.status)}`}>
          <div className="condition-header">
            <span className="condition-status">{condition.status.toUpperCase()}</span>
            <span className="condition-updated">Updated: {formatDate(condition.last_updated)}</span>
          </div>
          <p className="condition-description">{condition.description}</p>
          {condition.reported_by && (
            <span className="condition-reporter">Reported by: {condition.reported_by}</span>
          )}
        </div>
      )}

      {/* Alerts */}
      {alerts && alerts.length > 0 && (
        <div className="cave-alerts-list">
          <h4>Active Alerts</h4>
          {alerts.map(alert => (
            <div key={alert.id} className={`cave-alert ${getAlertClass(alert.severity)}`}>
              <div className="alert-header">
                <span className="alert-icon">{getAlertIcon(alert.type)}</span>
                <span className="alert-title">{alert.title}</span>
                <span className={`alert-severity ${alert.severity}`}>
                  {alert.severity.toUpperCase()}
                </span>
              </div>
              <p className="alert-message">{alert.message}</p>
              <div className="alert-dates">
                <span>Active from: {formatDate(alert.start_date)}</span>
                {alert.end_date && <span> until {formatDate(alert.end_date)}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CaveAlerts;
