import React, { useEffect, useRef, useState } from "react";
import { FileSmall } from "../icons";

// Posts live in the blog's own repository, on the same domain. The list comes
// from its /posts.json and each post's text from the published page, so a new
// post shows up here without touching or redeploying the portfolio.
type Post = { title: string; url: string; date: string };

async function get(url: string): Promise<Response> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return r;
}

async function loadPost(url: string): Promise<string> {
  const html = await (await get(url)).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const body = doc.querySelector(".post-content");
  if (!body) throw new Error(`no .post-content in ${url}`);
  const base = new URL(url, window.location.origin);
  body.querySelectorAll("script").forEach((s) => s.remove());
  // Addresses are relative to the post, not to the portfolio.
  body.querySelectorAll("img[src]").forEach((el) => {
    el.setAttribute("src", new URL(el.getAttribute("src")!, base).href);
  });
  body.querySelectorAll("a[href]").forEach((el) => {
    el.setAttribute("href", new URL(el.getAttribute("href")!, base).href);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
  return body.innerHTML;
}

export default function Blog() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [selected, setSelected] = useState<Post | null>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [postFailed, setPostFailed] = useState(false);
  const paneRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    get("/posts.json")
      .then((r) => r.json())
      .then((list: Post[]) => {
        if (!live) return;
        setPosts(list);
        setSelected(list[0] ?? null);
      })
      .catch(() => live && setListFailed(true));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let live = true;
    setHtml(null);
    setPostFailed(false);
    paneRef.current?.scrollTo(0, 0);
    loadPost(selected.url)
      .then((h) => live && setHtml(h))
      .catch(() => live && setPostFailed(true));
    return () => {
      live = false;
    };
  }, [selected]);

  if (listFailed) {
    return (
      <p>
        The posts didn't load.{" "}
        <a href="/archive/" target="_blank" rel="noopener">
          Open the blog archive
        </a>
      </p>
    );
  }

  return (
    <div className="explorer-window">
      <div className="explorer">
        <nav className="tree" aria-label="Blog posts">
          <ul>
            {(posts ?? []).map((p) => (
              <li key={p.url}>
                <button
                  type="button"
                  className={
                    "tree-item" + (selected?.url === p.url ? " selected" : "")
                  }
                  aria-current={selected?.url === p.url ? "true" : undefined}
                  onClick={() => setSelected(p)}
                >
                  <FileSmall />
                  <span>
                    {p.title}
                    <small>{p.date}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <article className="preview" ref={paneRef} tabIndex={0} aria-label="Post">
          {selected && (
            <>
              <h2>{selected.title}</h2>
              <div className="meta">
                {selected.date} ·{" "}
                <a href={selected.url} target="_blank" rel="noopener">
                  Open in a new tab
                </a>
              </div>
              {postFailed ? (
                <p>This post didn't load here. The link above still opens it.</p>
              ) : html === null ? (
                <p>Loading…</p>
              ) : (
                <div
                  className="post-body"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              )}
            </>
          )}
        </article>
      </div>
      <div className="status-bar">
        <p className="status-bar-field">
          {posts ? `${posts.length} posts` : "Loading posts…"}
        </p>
      </div>
    </div>
  );
}
