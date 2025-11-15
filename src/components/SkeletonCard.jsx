import React from "react";

export default function SkeletonCard({ lines = 3 }) {
  return (
    <div className="border rounded-lg p-4 shadow animate-pulse bg-white">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-4 bg-slate-200 rounded w-3/4 my-2" />
      ))}
    </div>
  );
}