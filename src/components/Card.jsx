import React from "react";

export default function Card({ children, title }) {
  return (
    <section className="card">
      {title && <h4 className="font-semibold mb-2">{title}</h4>}
      {children}
    </section>
  );
}