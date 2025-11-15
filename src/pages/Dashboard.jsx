import React, { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import {
  doc,
  collection,
  query,
  orderBy,
  limit,
  getDoc,
  getDocs,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../services/firebase.js";
import ChartPanel from "../components/ChartPanel.jsx";

export default function Dashboard() {
  const auth = getAuth();
  const user = auth.currentUser;
  const uid = user?.uid;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    weightTrend: [],
    adherence: [],
    xpHistory: [],
    level: 1,
    streak: 0,
    badges: [],
  });

  useEffect(() => {
    if (!uid) return;

    let unsubGame = null;

    const fetchData = async () => {
      try {
        // --- Game stats ---
        const gameRef = doc(db, "users", uid, "game", "stats");
        const gameSnap = await getDoc(gameRef);
        if (gameSnap.exists()) {
          const g = gameSnap.data();
          setData((prev) => ({
            ...prev,
            xpHistory: g.xpHistory?.map((e) => e.xpEarned) || [],
            level: g.level || 1,
            streak: g.streak || 0,
            badges: g.badges || [],
          }));
        }

        // --- Listen for live updates ---
        unsubGame = onSnapshot(gameRef, (snap) => {
          if (snap.exists()) {
            const g = snap.data();
            setData((prev) => ({
              ...prev,
              xpHistory: g.xpHistory?.map((e) => e.xpEarned) || [],
              level: g.level || 1,
              streak: g.streak || 0,
              badges: g.badges || [],
            }));
          }
        });

        // --- Logs for weight & adherence trends ---
        const logsRef = collection(db, "users", uid, "logs");
        const logsQuery = query(logsRef, orderBy("updatedAt", "desc"), limit(30));
        const logsSnap = await getDocs(logsQuery);

        const weightTrend = [];
        const adherenceTrend = [];
        logsSnap.forEach((doc) => {
          const log = doc.data();
          if (log.weight != null) weightTrend.unshift(log.weight);
          if (log.adherence != null) adherenceTrend.unshift(log.adherence);
        });

        setData((prev) => ({
          ...prev,
          weightTrend,
          adherence: adherenceTrend,
        }));
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      if (unsubGame) unsubGame();
    };
  }, [uid]);

  if (!uid) return <p>Please sign in to view your dashboard.</p>;
  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div className="p-4 space-y-6">
      {/* Level, Streak, Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded p-4 shadow-sm text-center">
          <h3 className="font-semibold">Level</h3>
          <p className="text-xl">{data.level}</p>
        </div>
        <div className="border rounded p-4 shadow-sm text-center">
          <h3 className="font-semibold">Streak</h3>
          <p className="text-xl">{data.streak}</p>
        </div>
        <div className="border rounded p-4 shadow-sm text-center">
          <h3 className="font-semibold">Badges</h3>
          <p>{data.badges.length ? data.badges.join(", ") : "None"}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartPanel title="Weight Trend" data={data.weightTrend} />
        <ChartPanel title="Adherence Trend" data={data.adherence} />
      </div>
      <ChartPanel title="XP History" data={data.xpHistory} />
    </div>
  );
}

