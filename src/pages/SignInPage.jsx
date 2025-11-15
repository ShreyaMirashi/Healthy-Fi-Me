import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  // Optional fallback:
  // signInWithRedirect,
  // getRedirectResult,
} from "firebase/auth";
import { auth } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext.jsx";

const google = new GoogleAuthProvider();

google.setCustomParameters({ prompt: "select_account" });

export default function SignInPage() {
  const { currentUser } = useAuth();
  const [mode, setMode] = useState("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (currentUser) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setBusy(true);
    try {
      if (mode === "signIn") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      // onAuthStateChanged will redirect via PrivateRoute
    } catch (e) {
      setErrorMsg(humanizeFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }

  async function onGooglePopup() {
    setErrorMsg("");
    setBusy(true);
    try {
      
      await signInWithPopup(auth, google);
    } catch (e) {
      
      setErrorMsg(humanizeFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full mx-auto mb-7 max-w-sm bg-white border rounded p-6">
        <h2 className="text-lg font-semibold mb-4">
          {mode === "signIn" ? "Sign in" : "Create account"}
        </h2>

        {errorMsg && (
          <div className="mb-3 text-sm text-red-600 whitespace-pre-wrap">
            {errorMsg}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="w-full border rounded px-3 py-2"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
          />
          <input
            className="w-full border rounded px-3 py-2"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
          />
          <button
            className="w-full bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-60"
            disabled={busy}
          >
            {mode === "signIn" ? "Sign in" : "Sign up"}
          </button>
        </form>

        <button
          className="w-full mt-3 border rounded px-3 py-2 disabled:opacity-60"
          onClick={onGooglePopup}
          disabled={busy}
        >
          Continue with Google
        </button>

        <div className="mt-3 text-sm">
          {mode === "signIn" ? (
            <button className="text-blue-600" onClick={() => setMode("signUp")}>
              Create account
            </button>
          ) : (
            <button className="text-blue-600" onClick={() => setMode("signIn")}>
              Have an account? Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function humanizeFirebaseError(e) {
  const code = e?.code || "";
  switch (code) {
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups for this site and try again.";
    case "auth/popup-closed-by-user":
      return "Popup was closed before completing sign-in.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "Google sign-in is not enabled. Enable it in Firebase Console → Authentication → Sign-in method.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with the same email but different sign-in method.";
    default:
      return e?.message || String(e);
  }
}

