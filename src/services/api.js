import { getFunctions, httpsCallable } from "firebase/functions";
import { auth } from "../services/firebase";


export async function generatePlan(payload) {
  const user = auth.currentUser;
   if (!user) {
    console.error("generatePlan: user not signed in");
    throw new Error("Not signed in");
  }

  const functions = getFunctions(undefined, "us-central1");
  const callGeneratePlan = httpsCallable(functions, "generatePlan");

  try {
    console.log("generatePlan: invoking Cloud Function with payload:", payload);
    const res = await callGeneratePlan(payload);
    console.log("generatePlan: function response data:", res?.data);
    return res.data; // { planId, plan }
  } catch (err) {
   
    console.error("generatePlan: Cloud Function call failed", { message: err?.message,
      code: err?.code,
      name: err?.name,
      details: err?.details,
      toString: String(err)});
    
    throw err;
  }
}

