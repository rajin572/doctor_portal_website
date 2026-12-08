import React from "react";

/** Quiet empty state: serif title, one line, then the single next action. */
const EmptyState = ({ title, line, action, extra }: { title: React.ReactNode; line: React.ReactNode; action?: React.ReactNode; extra?: React.ReactNode }) => (
  <div className="empty">
    <h3>{title}</h3>
    <p>{line}</p>
    {extra}
    {action}
  </div>
);

export default EmptyState;
