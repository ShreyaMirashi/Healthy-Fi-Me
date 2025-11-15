import { onCall } from "firebase-functions/v2/https";
import "./firebaseAdmin.js";
import generatePlanHandler from "./generatePlan.js";
import { defineSecret } from "firebase-functions/params";

const OPENAI_API_KEY = defineSecret("OPENAI_API_KEY");


export const generatePlanWithToken = onCall(
  { region: "us-central1" },
  async (request) => {
    
    const data = request.data || {};
    const idToken = data.idToken;

    if (!idToken) {
      throw new Error("Missing idToken in request.data");
    }

    // Build env for OpenAI using Secret Manager
    const env = { OPENAI_API_KEY: OPENAI_API_KEY.value() };

    
    return generatePlanHandler(data, request.context, env);
  }
);