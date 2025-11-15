import React, { StrictMode } from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import Router from "./routes/Router.jsx";
import { useAuth } from "./contexts/AuthContext.jsx";
import { Link } from "react-router-dom";
import { auth } from "./services/firebase";
import { signOut } from "firebase/auth";

export default function App() {
  return (
    <StrictMode>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50 text-gray-900">
            <Header />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <Router />
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </StrictMode>
  );
}

function Header() {
  const { currentUser } = useAuth();
  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl font-semibold">Healthy-Fi-Me</span>
          <nav className="hidden md:flex space-x-4">
            <Link to="/" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
            <Link to="/plans" className="text-gray-600 hover:text-gray-900">Plans</Link>
            <Link to="/logs" className="text-gray-600 hover:text-gray-900">Logs</Link>
            <Link to="/leaderboard" className="text-gray-600 hover:text-gray-900">Leaderboard</Link>
            <Link to="/settings" className="text-gray-600 hover:text-gray-900">Settings</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <span className="text-sm text-gray-600">{currentUser.email || currentUser.uid}</span>
              <button onClick={() => signOut(auth)} className="text-sm text-blue-600 hover:underline">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/sign-in" className="text-sm text-blue-600 hover:underline">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}

