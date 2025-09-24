// src/pages/ResponsesPage.jsx
import React, { useState, useEffect } from 'react';
import styles from './ResponsesPage.module.css';
import PageHeader from '../components/PageHeader';
import { FaHistory, FaPlusCircle, FaMapMarkerAlt, FaPencilAlt, FaCheckCircle, FaSpinner, FaTruck } from 'react-icons/fa';

const statusConfig = {
  dispatched: { icon: <FaTruck />, style: styles.dispatched },
  'on-site': { icon: <FaSpinner className={styles.spinning} />, style: styles.onSite },
  resolved: { icon: <FaCheckCircle />, style: styles.resolved },
};

const statusOptions = ['dispatched', 'on-site', 'resolved'];

const ResponsesPage = () => {
  const [responses, setResponses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [reportTitle, setReportTitle] = useState('');
  const [forwardedTo, setForwardedTo] = useState('');
  const [status, setStatus] = useState('dispatched');
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/responses')
      .then(res => res.json())
      .then(data => setResponses(data))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setLocation(`${pos.coords.latitude}, ${pos.coords.longitude}`);
      });
    }
  }, []);

  const formatTimestamp = (timestamp) => {
    const dateObj = new Date(timestamp);
    return `${dateObj.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })} at ${dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true })}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newResponse = {
      reportTitle,
      forwardedTo,
      status,
      location,
      timestamp: new Date().toISOString(),
    };

    try {
      const res = await fetch('http://localhost:3001/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResponse),
      });

      if (res.ok) {
        const savedResponse = await res.json();
        setResponses([...responses, savedResponse]);
        setReportTitle('');
        setForwardedTo('');
        setStatus('dispatched');
        alert('Response submitted successfully!');
      } else {
        alert('Failed to submit response');
      }
    } catch (error) {
      console.error('Error submitting response:', error);
      alert('Error occurred while submitting response');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <PageHeader title="Response History" icon={<FaHistory />} />

      {/* Form */}
      <div className={styles.formCard}>
        <h3><FaPlusCircle /> Add New Response</h3>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label><FaPencilAlt /> Report Title</label>
            <input type="text" value={reportTitle} onChange={e => setReportTitle(e.target.value)} required />
          </div>

          <div className={styles.inputGroup}>
            <label>Forwarded To</label>
            <input type="text" value={forwardedTo} onChange={e => setForwardedTo(e.target.value)} required />
          </div>

          <div className={styles.inputGroup}>
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label><FaMapMarkerAlt /> Location</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} required />
          </div>

          <button type="submit" className={styles.submitButton}>Add Response</button>
        </form>
      </div>

      {/* Timeline */}
      <div className={styles.timeline}>
        {isLoading ? (
          <p>Loading history...</p>
        ) : (
          responses.map(response => {
            const config = statusConfig[response.status] || {};
            return (
              <div key={response.id} className={styles.timelineItem}>
                <div className={`${styles.timelineIcon} ${config.style}`}>{config.icon}</div>
                <div className={styles.timelineContent}>
                  <h3>{response.reportTitle}</h3>
                  <p>Forwarded to: <strong>{response.forwardedTo}</strong></p>
                  <p>Location: <strong>{response.location}</strong></p>
                  <div className={styles.meta}>
                    <span className={`${styles.statusBadge} ${config.style}`}>{response.status}</span>
                    <span className={styles.timestamp}>{formatTimestamp(response.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ResponsesPage;
