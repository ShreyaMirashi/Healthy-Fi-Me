import React from "react";

export default function Button({ children, onClick, className = "", ...rest }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 bg-blue-600 text-white rounded ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
