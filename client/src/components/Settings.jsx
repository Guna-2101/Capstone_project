import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Palette,
  Target,
  User,
  Save
} from "lucide-react";

import "./Settings.css";

function Settings({
  user,
  notificationPermission,
  onEnableNotifications,
  theme,
  onThemeChange
}) {
  const [dailyGoal, setDailyGoal] = useState(() =>
    localStorage.getItem("studyflowDailyGoal") || "120"
  );

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem("studyflowDailyGoal", dailyGoal);
  }, [dailyGoal]);

  const saveSettings = () => {
    localStorage.setItem("studyflowDailyGoal", dailyGoal);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="settings-page">
      <div className="settings-heading">
        <span className="eyebrow">PERSONALIZE YOUR EXPERIENCE</span>
        <h2>Settings</h2>
        <p>Manage your StudyFlow preferences.</p>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <User size={20} />
          <div>
            <h3>Profile</h3>
            <p>Your account information</p>
          </div>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">
            {user?.name?.charAt(0).toUpperCase() || "S"}
          </div>

          <div>
            <strong>{user?.name || "Student"}</strong>
            <p>{user?.email || "No email available"}</p>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Palette size={20} />
          <div>
            <h3>Appearance</h3>
            <p>Choose your preferred display theme</p>
          </div>
        </div>

        <div className="settings-option">
          <span>Application theme</span>

          <select
            value={theme}
            onChange={(e) => onThemeChange(e.target.value)}
          >
            <option value="light">Light theme</option>
            <option value="dark">Dark theme</option>
          </select>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Bell size={20} />
          <div>
            <h3>Notifications</h3>
            <p>Manage your study reminders</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Browser notifications</strong>
            <p className="settings-description">
              Permission: {notificationPermission}
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={onEnableNotifications}
            disabled={notificationPermission === "granted"}
          >
            {notificationPermission === "granted"
              ? "Enabled"
              : "Enable"}
          </button>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Target size={20} />
          <div>
            <h3>Study preferences</h3>
            <p>Set your daily study target</p>
          </div>
        </div>

        <div className="settings-option">
          <label htmlFor="dailyGoal">Daily study goal (minutes)</label>

          <input
            id="dailyGoal"
            type="number"
            min="15"
            max="1440"
            value={dailyGoal}
            onChange={(e) => setDailyGoal(e.target.value)}
          />
        </div>
      </div>

      <button className="primary-btn settings-save" onClick={saveSettings}>
        <Save size={17} />
        {saved ? "Settings saved!" : "Save settings"}
      </button>
    </section>
  );
}

export default Settings;