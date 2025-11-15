/* eslint-env node */

import { onCall } from "firebase-functions/v2/https";
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineSecret } from "firebase-functions/params";
import "./firebaseAdmin.js";

import generatePlanHandler from "./generatePlan.js";
import onLogWriteHandler from "./onLogWrite.js";
import aggregateLeaderboardHandler from "./aggregateLeaderboard.js";


const OPENAI_API_KEY = defineSecret("OPENAI_API_KEY");

// Token-based callable: generatePlanWithToken
export const generatePlanWithToken = onCall(
  {
    region: "us-central1",
    secrets: [OPENAI_API_KEY],
  },
  async (request) => {
   
    const idToken = request?.data?.idToken;
    const inputs = request?.data?.inputs;
    if (!idToken) {
      throw new Error("Missing idToken in request.data");
    }
    
    const env = { OPENAI_API_KEY: OPENAI_API_KEY.value() };
    // Reuse the same handler, but pass token via data
    // The handler will verify idToken and extract uid
    return generatePlanHandler({ idToken, inputs }, request.context, env);
  }
);


export const generatePlan = onCall(
  {
    region: "us-central1",
    secrets: [OPENAI_API_KEY],  
  },
  async (request) => {
    
    const uid = request.auth?.uid;
    if (!uid) {
      throw new functions.https.HttpsError("unauthenticated", "User must be signed in");
    }
    const env = { OPENAI_API_KEY: OPENAI_API_KEY.value() };
    // Forward to the same handler, but without an idToken
    return generatePlanHandler(request.data, request.context, env);
  }
);

export const onLogWrite = onDocumentWritten("users/{uid}/logs/{date}", async (event) => {
  return onLogWriteHandler(event.data, event.params);
});

export const aggregateLeaderboard = onSchedule("every 12 hours", async () => {
  return aggregateLeaderboardHandler();
});

