import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Plans from "../pages/Plans.jsx";
import Logs from "../pages/Logs.jsx";
import Leaderboard from "../pages/Leaderboard.jsx";
import Settings from "../pages/Settings.jsx";
import SignInPage from "../pages/SignInPage.jsx";

export default function Router() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="plans" element={<Plans />} />
        <Route path="logs" element={<Logs />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

