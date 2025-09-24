import React, { useState, useEffect } from 'react';
import styles from './ProfilePage.module.css';
import PageHeader from '../components/PageHeader';
import { 
  FaUserCircle, FaFileAlt, FaCheck, FaExclamationCircle, FaTasks, FaEdit, FaShieldAlt, FaSave, FaTimes 
} from 'react-icons/fa';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', role: '', avatarUrl: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('http://localhost:3001/profile');
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();
        setProfile(data);
        setEditData({ name: data.name, role: data.role, avatarUrl: data.avatarUrl });
      } catch (e) {
        console.error("Failed to fetch profile:", e);
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (isLoading) return <div className={styles.message}>Loading Profile...</div>;
  if (error) return <div className={styles.message}>Error: {error}</div>;
  if (!profile) return <div className={styles.message}>No profile data found.</div>;

  const recentActivity = [
    { id: 1, icon: <FaCheck />, text: "Validated Report #203 - Algae Bloom", time: "2 hours ago" },
    { id: 2, icon: <FaFileAlt />, text: "Filed New Report: Unidentified Substance", time: "8 hours ago" },
    { id: 3, icon: <FaExclamationCircle />, text: "Flagged Report #199 as fake", time: "1 day ago" },
  ];

  // Handle input change in edit mode
  const handleChange = e => setEditData({ ...editData, [e.target.name]: e.target.value });

  // Submit updated profile
  const handleSave = async () => {
    try {
      const response = await fetch('http://localhost:3001/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (!response.ok) throw new Error('Failed to update profile');
      const updated = await response.json();
      setProfile(updated);
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <PageHeader title="Profile" icon={<FaUserCircle />} />
      <div className={styles.profileGrid}>

        {/* Identity Card */}
        <div className={styles.profileIdentityCard}>
          <div className={styles.avatarGlow}>
            <img src={profile.avatarUrl} alt={profile.name} className={styles.avatar} />
          </div>

          {isEditing ? (
            <>
              <input type="text" name="name" value={editData.name} onChange={handleChange} className={styles.editInput} />
              <input type="text" name="role" value={editData.role} onChange={handleChange} className={styles.editInput} />
              <input type="text" name="avatarUrl" value={editData.avatarUrl} onChange={handleChange} className={styles.editInput} placeholder="Avatar URL" />
              <div className={styles.editActions}>
                <button className={styles.saveButton} onClick={handleSave}><FaSave /> Save</button>
                <button className={styles.cancelButton} onClick={() => setIsEditing(false)}><FaTimes /> Cancel</button>
              </div>
            </>
          ) : (
            <>
              <h2 className={styles.name}>{profile.name}</h2>
              <p className={styles.role}>{profile.role}</p>
              <div className={styles.status}><span className={styles.statusIndicator}></span>Online</div>
              <div className={styles.profileActions}>
                <button className={styles.actionButton} onClick={() => setIsEditing(true)}><FaEdit /> Edit Profile</button>
                <button className={styles.actionButton}><FaShieldAlt /> Security Settings</button>
              </div>
            </>
          )}
        </div>

        {/* Stats & Activity */}
        <div className={styles.detailsContainer}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <FaFileAlt className={styles.statIcon} />
              <span className={styles.statValue}>{profile.stats?.reportsFiled || 0}</span>
              <span className={styles.statLabel}>Reports Filed</span>
            </div>
            <div className={styles.statCard}>
              <FaCheck className={styles.statIcon} />
              <span className={styles.statValue}>{profile.stats?.reportsValidated || 0}</span>
              <span className={styles.statLabel}>Validated</span>
            </div>
            <div className={styles.statCard}>
              <FaTasks className={styles.statIcon} />
              <span className={styles.statValue}>{profile.stats?.activeTasks || 0}</span>
              <span className={styles.statLabel}>Active Tasks</span>
            </div>
          </div>

          <div className={styles.activityCard}>
            <h3>Recent Activity</h3>
            <ul className={styles.activityList}>
              {recentActivity.map(activity => (
                <li key={activity.id} className={styles.activityItem}>
                  <div className={styles.activityIcon}>{activity.icon}</div>
                  <div className={styles.activityText}>
                    <p>{activity.text}</p>
                    <span>{activity.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
