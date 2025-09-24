// src/pages/CreateReportPage.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './CreateReportPage.module.css';
import { FaFileUpload, FaMapMarkerAlt, FaPencilAlt, FaPlusCircle } from 'react-icons/fa';
import PageHeader from '../components/PageHeader';

const CreateReportPage = () => {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [dangerLevel, setDangerLevel] = useState('low');
  const [mediaFile, setMediaFile] = useState(null);
  const [reports, setReports] = useState([]);

  const navigate = useNavigate();

  // Auto-detect user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(`${position.coords.latitude}, ${position.coords.longitude}`);
        },
        (err) => console.warn('Geolocation error:', err)
      );
    }
  }, []);

  // Fetch existing reports
  useEffect(() => {
    fetch('http://localhost:3001/reports')
      .then(res => res.json())
      .then(data => setReports(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newReport = {
      username: 'Coastal Authority',
      imageUrl: mediaFile ? URL.createObjectURL(mediaFile) : '/images/placeholder-hazard.jpg',
      description,
      location,
      dangerLevel,
      createdAt: new Date().toISOString()
    };

    try {
      const response = await fetch('http://localhost:3001/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport),
      });

      if (response.ok) {
        const savedReport = await response.json();
        setReports([...reports, savedReport]); // Add to local state instantly
        alert('Report submitted successfully!');
        // Clear form
        setLocation('');
        setDescription('');
        setDangerLevel('low');
        setMediaFile(null);
        // Optional: navigate to reports list page
        // navigate('/reports');
      } else {
        alert('Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('An error occurred while submitting the report.');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.formCard}>
        <PageHeader
          title="Create New Report"
          subtitle="Fill in the details below to submit a new report as an authority."
          icon={<FaPlusCircle />}
        />

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Location */}
          <div className={styles.inputGroup}>
            <label htmlFor="location"><FaMapMarkerAlt /> Location</label>
            <input
              id="location"
              type="text"
              placeholder="Latitude, Longitude - e.g., 13.0827, 80.2707"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className={styles.inputGroup}>
            <label htmlFor="description"><FaPencilAlt /> Description</label>
            <textarea
              id="description"
              placeholder="Provide a detailed description of the hazard..."
              rows="6"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          {/* Danger Level */}
          <div className={styles.inputGroup}>
            <label htmlFor="dangerLevel">Initial Danger Level</label>
            <select
              id="dangerLevel"
              value={dangerLevel}
              onChange={(e) => setDangerLevel(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Media Upload */}
          <div className={styles.inputGroup}>
            <label htmlFor="mediaFile"><FaFileUpload /> Upload Media (Photo/Video)</label>
            <div className={styles.fileInputContainer}>
              <input
                id="mediaFile"
                type="file"
                onChange={(e) => setMediaFile(e.target.files[0])}
                className={styles.fileInput}
              />
              <span className={styles.fileInputLabel}>
                {mediaFile ? mediaFile.name : 'Choose a file...'}
              </span>
            </div>
            {mediaFile && (
              <div style={{ marginTop: '10px' }}>
                <strong>Preview:</strong>
                {mediaFile.type.startsWith('image/') && (
                  <img
                    src={URL.createObjectURL(mediaFile)}
                    alt="preview"
                    style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }}
                  />
                )}
              </div>
            )}
          </div>

          <button type="submit" className={styles.submitButton}>Submit Report</button>
        </form>

        {/* Optional: Display current reports list */}
        <div style={{ marginTop: '30px' }}>
          <h3>📋 Existing Reports</h3>
          <ul>
            {reports.map(r => (
              <li key={r.id}>
                {r.description} — <strong>{r.location}</strong> | Danger: {r.dangerLevel}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CreateReportPage;
