import React from "react";
import agents from "../data/agents.json";

export default function AgentTeam() {
  return (
    <>
      <div className="crumb">
        My Computer › Research Vault › Archive › Agent Team
      </div>
      <p className="archive-note">
        <strong>Archived.</strong> This was my agent setup in spring 2026. It is
        kept as a record and is no longer how I work.
      </p>
      <div className="agent-grid">
        {agents.map((a) => (
          <div className="agent-card" key={a.id}>
            <h4>{a.name}</h4>
            <span className="role">{a.role}</span>
            <p>{a.desc}</p>
          </div>
        ))}
      </div>
      <div className="status-bar">
        <p className="status-bar-field">{agents.length} items</p>
        <p className="status-bar-field">Archived</p>
      </div>
    </>
  );
}
