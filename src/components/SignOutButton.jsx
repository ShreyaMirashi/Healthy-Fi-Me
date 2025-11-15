import React from "react";
import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";

export default function SignOutButton({ className = "" }) {
  return (
    <button onClick={() => signOut(auth)} className={className}>
      Sign out
    </button>
  );
}