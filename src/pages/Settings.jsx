import React, { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../services/firebase";

export default function Settings() {
  const auth = getAuth();
  const user = auth.currentUser;
  const uid = user?.uid;

  const [settings, setSettings] = useState({
    leaderboardOptIn: false,
    dailyReminder: false,
    units: "metric", // or 'imperial'
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load user settings from Firestore
  useEffect(() => {
    if (!uid) return;

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "users", uid, "settings", "preferences");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data());
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [uid]);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const docRef = doc(db, "users", uid, "settings", "preferences");
      await setDoc(docRef, settings, { merge: true });
      alert("Settings saved!");
    } catch (err) {
      console.error("Error saving settings:", err);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <p>Please log in to access settings.</p>;
  if (loading) return <p>Loading settings...</p>;

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Settings</h2>
      <div className="border rounded p-4 space-y-4 bg-white shadow-sm">
        {/* Leaderboard Opt-in */}
        <div className="flex items-center justify-between">
          <label className="font-medium">Leaderboard Opt-in</label>
          <input
            type="checkbox"
            name="leaderboardOptIn"
            checked={settings.leaderboardOptIn}
            onChange={handleChange}
            className="h-5 w-5"
          />
        </div>

        {/* Daily Reminder */}
        <div className="flex items-center justify-between">
          <label className="font-medium">Daily Reminder</label>
          <input
            type="checkbox"
            name="dailyReminder"
            checked={settings.dailyReminder}
            onChange={handleChange}
            className="h-5 w-5"
          />
        </div>

        {/* Units Preference */}
        <div className="flex flex-col">
          <label className="font-medium mb-1">Units</label>
          <select
            name="units"
            value={settings.units}
            onChange={handleChange}
            className="border rounded p-2"
          >
            <option value="metric">Metric (kg, cm)</option>
            <option value="imperial">Imperial (lbs, in)</option>
          </select>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

