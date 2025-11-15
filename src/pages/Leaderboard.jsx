import React, { useEffect, useState } from "react";
import { db } from "../services/firebase";
import { doc, onSnapshot } from "firebase/firestore";

export default function Leaderboard() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const ref = doc(db, "leaderboard", "current");

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      if (snapshot.exists()) {
        setUsers(snapshot.data().users || []);
      } else {
        setUsers([]);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="p-4">
      <h2 className="font-semibold mb-4">Leaderboard</h2>

      {/* When no users */}
      {users.length === 0 ? (
        <div className="border rounded p-4 text-gray-600">
          No leaderboard data yet. (No one opted in.)
        </div>
      ) : (
        <div className="border rounded p-4">
          {users.map((user, index) => (
            <div
              key={user.uid}
              className="flex justify-between py-2 border-b last:border-none"
            >
              <span>
                <strong>#{index + 1}</strong> — {user.name || "Anonymous"}
              </span>
              <span>{user.xp ?? 0} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


