import admin from "./firebaseAdmin.js";
const db = admin.firestore();

export default async function onLogWriteHandler(eventData, params) {
  if (!eventData?.after?.exists) return null;

  const uid = params.uid;
  const date = params.date;
  const logs = eventData.after.data();

  // --- Adherence calculation ---
  const targetCalories = 1800;
  const consumed = logs?.calories ?? 0;
  const calorieScore = Math.max(0, 1 - Math.abs(consumed - targetCalories) / targetCalories);
  const workoutCount = logs?.workouts?.length ?? 0;
  const workoutScore = Math.min(1, workoutCount / 1);
  const adherence = Math.round((calorieScore * 0.7 + workoutScore * 0.3) * 100);

  const userRef = db.collection("users").doc(uid);
  const gameRef = userRef.collection("game").doc("stats");

  await db.runTransaction(async (t) => {
    const snap = await t.get(gameRef);
    let xp = 0;
    let streak = 0;
    let xpHistory = [];

    if (snap.exists) {
      const d = snap.data();
      xp = d?.xp ?? 0;
      streak = d?.streak ?? 0;
      xpHistory = d?.xpHistory || [];
    }

    const threshold = 70;
    streak = adherence >= threshold ? streak + 1 : 0;

    const xpEarned = Math.min(50, 10 + Math.floor(adherence / 10) + Math.floor(streak / 3) * 2);
    xp += xpEarned;

    // --- Push daily XP to history ---
    xpHistory.push({ date, xpEarned });

    t.set(
      gameRef,
      {
        xp,
        level: Math.floor(xp / 100) + 1,
        streak,
        lastActiveDate: admin.firestore.Timestamp.now(),
        badges: [],
        xpHistory,
      },
      { merge: true }
    );

    // --- Pointer document ---
    const pointerRef = userRef.collection("pointers").doc(date);
    t.set(
      pointerRef,
      {
        date,
        adherence,
        xpEarned,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  });

  // --- Update the log itself ---
  await userRef.collection("logs").doc(date).set(
    {
      adherence,
      calories: logs?.calories,
      workouts: logs?.workouts,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return null;
}

