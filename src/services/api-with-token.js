import { getFunctions, httpsCallable } from "firebase/functions";

export async function generatePlanWithToken(payload) {
  // payload should be { idToken: string, inputs: object }
  const idToken = payload?.idToken;
  const inputs = payload?.inputs;

  if (!idToken) {
    throw new Error("Missing idToken in payload");
  }

  const functions = getFunctions(undefined, "us-central1");
  const callGeneratePlan = httpsCallable(functions, "generatePlanWithToken");

  const res = await callGeneratePlan({ idToken, inputs });
  
  return res?.data;
}