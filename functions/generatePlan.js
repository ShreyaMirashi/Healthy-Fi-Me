/* eslint-env node */

import axios from "axios";
import * as functions from "firebase-functions";
import admin from "./firebaseAdmin.js";

const db = admin.firestore();

export default async function generatePlanHandler(data, context, env = {}) {
  
  console.log("generatePlanHandler invoked with data:", JSON.stringify(data, null, 2));

 
  const payload = data || {};
  const idToken = payload.idToken;
  let uid = null;

  if (idToken) {
    // Verify the ID token via Firebase Admin
    try {
      const decoded = await admin.auth().verifyIdToken(idToken);
      uid = decoded.uid;
      console.info("generatePlan: Verified idToken, uid =", uid);
    } catch (e) {
      console.error("generatePlan: idToken verification failed", e);
      throw new functions.https.HttpsError("unauthenticated", "Invalid ID token");
    }
  } else if (context?.auth?.uid) {
    uid = context.auth.uid;
    console.info("generatePlan: auth.uid from context =", uid);
  } else {
    console.error("generatePlan: unauthenticated request (no idToken and no context.auth.uid)");
    throw new functions.https.HttpsError("unauthenticated", "User must be signed in");
  }

  const inputs = payload?.inputs;
  if (!inputs) {
    console.error("generatePlan: missing inputs", payload);
    throw new functions.https.HttpsError("invalid-argument", "Missing inputs");
  }

  
  const OPENAI_API_KEY = env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) {
    console.error("generatePlan: missing OPENAI_API_KEY in env");
    throw new functions.https.HttpsError("internal", "OpenAI key not configured");
  }

  // Build prompt and call OpenAI
  try {
    const res = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4",
        messages: [{ role: "user", content: buildPlanPrompt(inputs) }],
        temperature: 0.7
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        timeout: 30000
      }
    );

    const text = res.data?.choices?.[0]?.message?.content ?? "";
    let planJson;
    try {
      planJson = JSON.parse(text);
    } catch {
      planJson = { raw: text };
    }

    const planId = `plan_${Date.now()}`;

    // Save plan under the authenticated uid
    await db.collection("users").doc(uid).collection("plans").doc(planId).set({
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      plan: planJson,
      inputs
    });

    console.log("generatePlan: plan generated, planId=", planId);
    return { planId, plan: planJson };
  } catch (err) {
    const status = err?.response?.status;
    const detail = err?.response?.data || err?.message || String(err);
    console.error("OpenAI request failed:", status, detail);
    throw new functions.https.HttpsError(
      "internal",
      `OpenAI error ${status || ""}: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`
    );
  }
}

function buildPlanPrompt(inputs) {
  const { goal, height, weight, activityLevel, dietaryPrefs } = inputs;
  const prefs = Array.isArray(dietaryPrefs) ? dietaryPrefs.join(", ") : (dietaryPrefs || "none");
  return `
You are a nutrition/fitness planning assistant.

Goal: ${goal}
User metrics: height ${height} cm, weight ${weight} kg
Activity level: ${activityLevel}
Dietary preferences: ${prefs}

Provide a JSON object with:
{
  "title": "Plan Title",
  "durationWeeks": 8,
  "meals": [],
  "workouts": [],
  "notes": "..."
}

Output strictly JSON only.
`;
}

