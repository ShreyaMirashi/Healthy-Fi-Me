import React, { useState } from "react";
import { auth, db } from "../services/firebase";
import { doc, setDoc } from "firebase/firestore";

export default function Logs() {
  const [date, setDate] = useState(() => {
    const today = new Date().toISOString().split("T")[0];
    return today;
  });

  const [calories, setCalories] = useState("");
  const [workout, setWorkout] = useState("");
  const [workouts, setWorkouts] = useState([]);
  const [status, setStatus] = useState("");

  const addWorkout = () => {
    if (workout.trim() === "") return;
    setWorkouts([...workouts, workout.trim()]);
    setWorkout("");
  };

  const saveLog = async () => {
    const user = auth.currentUser;
    if (!user) {
      setStatus("❌ You must be logged in.");
      return;
    }

    setStatus("Saving...");

    try {
      const uid = user.uid;

      await setDoc(
        doc(db, "users", uid, "logs", date),
        {
          calories: Number(calories),
          workouts: workouts
        },
        { merge: true }
      );

      setStatus("✅ Log saved! Cloud Function triggered.");
    } catch (err) {
      console.error(err);
      setStatus("❌ Error saving log.");
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Daily Logs</h2>

      <div className="border rounded p-4 space-y-4 bg-white">
        
        {/* Date */}
        <div>
          <label className="block font-medium">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border p-2 rounded w-full"
          />
        </div>

        {/* Calories */}
        <div>
          <label className="block font-medium">Calories Consumed</label>
          <input
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="e.g., 1500"
            className="border p-2 rounded w-full"
          />
        </div>

        {/* Workouts */}
        <div>
          <label className="block font-medium">Workouts</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={workout}
              onChange={(e) => setWorkout(e.target.value)}
              placeholder="e.g., running"
              className="border p-2 rounded flex-1"
            />
            <button
              onClick={addWorkout}
              className="bg-blue-600 text-white px-4 rounded"
            >
              Add
            </button>
          </div>

          {/* Workout List */}
          <ul className="mt-2 list-disc ml-6">
            {workouts.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>

        {/* Save Button */}
        <button
          onClick={saveLog}
          className="w-full bg-green-600 text-white p-2 rounded"
        >
          Save Log
        </button>

        {/* Status */}
        {status && <p className="mt-2 text-sm">{status}</p>}
      </div>
    </div>
  );
}

