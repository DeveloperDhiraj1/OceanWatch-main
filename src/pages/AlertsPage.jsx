// src/pages/AlertsPage.jsx
import React, { useState, useEffect } from 'react';
import styles from './AlertsPage.module.css';
import PageHeader from '../components/PageHeader';
import { FaBell, FaExclamationTriangle, FaBiohazard, FaExclamationCircle } from 'react-icons/fa';

const severityConfig = {
  critical: { icon: <FaBiohazard />, style: styles.critical },
  high: { icon: <FaExclamationTriangle />, style: styles.high },
  moderate: { icon: <FaExclamationCircle />, style: styles.moderate },
};

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await fetch('http://localhost:3001/alerts');
        const data = await response.json();
        setAlerts(data);
      } catch (error) {
        console.error("Failed to fetch alerts:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  const formatTimestamp = (timestamp) => {
    const dateObj = new Date(timestamp);
    return `${dateObj.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })} at ${dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true })}`;
  };

  return (
    <div className={styles.pageContainer}>
      <PageHeader title="Urgent Alerts" icon={<FaBell />} />

      <div className={styles.alertsList}>
        {isLoading ? (
          <p>Loading alerts...</p>
        ) : (
          alerts.map(alert => {
            const config = severityConfig[alert.severity] || severityConfig.moderate;
            return (
              <div key={alert.id} className={`${styles.alertCard} ${config.style}`}>
                <div className={styles.alertIcon}>{config.icon}</div>
                <div className={styles.alertContent}>
                  <div className={styles.alertHeader}>
                    <h3>{alert.title}</h3>
                    <span className={styles.timestamp}>{formatTimestamp(alert.timestamp)}</span>
                  </div>
                  <p className={styles.details}>{alert.details}</p>
                  <p className={styles.location}>📍 {alert.location}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AlertsPage;
