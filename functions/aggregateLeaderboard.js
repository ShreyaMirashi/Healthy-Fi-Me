import admin from "./firebaseAdmin.js";
const db = admin.firestore();

export default async function aggregateLeaderboardHandler() {
  const userProfiles = await db.collectionGroup("profile").where("optIn", "==", true).get();
  const users = [];

  for (const doc of userProfiles.docs) {
    const uid = doc.ref.parent.parent.id;
    try {
      const gameSnap = await db.doc(`users/${uid}/game/stats`).get();
      const game = gameSnap.exists ? gameSnap.data() : { xp: 0, adherence: 0 };
      const normalizedXp = (game.xp ?? 0) / 100;
      const score = normalizedXp * 0.7 + (game.adherence ?? 0) * 0.3;
      users.push({ uid, score, xp: game.xp ?? 0, adherence: game.adherence ?? 0 });
    } catch (e) {
      console.error(`Leaderboard calc failed for ${uid}`, e);
    }
  }

  users.sort((a, b) => b.score - a.score);
  await db.doc("leaderboard/current").set({
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    users
  });

  return null;
}
