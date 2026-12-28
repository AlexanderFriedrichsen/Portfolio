import React from "react";
import projects from "../data/projects.json";

export default function Projects() {
  return (
    <>
      <ul className="project-list">
        {projects.map((p) => (
          <li key={p.name}>
            <a href={p.url} target="_blank" rel="noopener">
              {p.name}
            </a>
            <span className="project-meta">
              {p.kind} · {p.year}
            </span>
            <p>{p.desc}</p>
          </li>
        ))}
      </ul>
      <div className="status-bar">
        <p className="status-bar-field">{projects.length} projects</p>
        <p className="status-bar-field">Links open in a new tab</p>
      </div>
    </>
  );
}
