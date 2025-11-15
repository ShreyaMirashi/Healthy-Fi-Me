import React, { useState } from "react";
import { generatePlanWithToken } from "../services/api-with-token.js";
import { auth } from "../services/firebase";


export default function Plans() {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);

  // existing payload
  const payload = {
    inputs: {
      goal: "Lose 5 kg in 12 weeks",
      height: 170,
      weight: 90,
      activityLevel: "Moderate",
      dietaryPrefs: ["pescatarian"]
    }
  };

  async function handleGenerate() {
    const user = auth.currentUser;
    
    if (!user) {
      setError("Please sign in to generate plans.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch fresh ID token
      const idToken = await user.getIdToken(true);
      // Call API wrapper that sends idToken in payload
      const res = await generatePlanWithToken({ idToken, inputs: payload.inputs });
      setPlan(res?.plan ?? null);
    } catch (e) {
      console.error("Error generating plan with token:", e);
      setError(e?.message ?? "Error generating plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 space-y-4">
      <button
        className="px-4 py-2 bg-blue-600 text-white rounded"
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? "Generating..." : "Generate Plan (ChatGPT)"}
      </button>
      {error && <div className="text-red-600">{error}</div>}
      {plan && (
        <div className="border p-4 rounded bg-white">
          <h4 className="font-semibold mb-2">Generated Plan</h4>
          <pre className="whitespace-pre-wrap">{JSON.stringify(plan, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

