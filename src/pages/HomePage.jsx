// src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import styles from './HomePage.module.css';
import LeftSidebar from '../components/LeftSidebar';
import RightSidebar from '../components/RightSidebar';
import ReportCard from '../components/ReportCard';
import HighlightsBar from '../components/HighlightsBar';

const HomePage = () => {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const response = await fetch('http://localhost:3001/reports');
      const data = await response.json();
      setReports(data.reverse()); // latest first
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div className={`${styles.homeGrid} page-fade-in`}>
      <nav className={styles.leftSidebar}><LeftSidebar /></nav>
      
      <main className={styles.mainFeed}>
        <HighlightsBar />
        {isLoading ? (
          <div className={styles.loadingMessage}>Loading reports...</div>
        ) : (
          reports.map((report, index) => (
            <ReportCard 
              key={report.id}
              index={index} 
              username={report.username}
              description={report.description}
              location={report.location}
              imageUrl={report.imageUrl}
            />
          ))
        )}
      </main>

      <aside className={styles.rightSidebar}><RightSidebar /></aside>
    </div>
  );
};

export default HomePage;
