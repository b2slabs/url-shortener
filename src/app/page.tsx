"use client";

import { useEffect, useState } from "react";

type Link = {
  id: number;
  slug: string;
  url: string;
  createdAt: string;
  _count: { clicks: number };
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState<Link[]>([]);

  async function loadLinks() {
    const res = await fetch("/api/links");
    const data = await res.json();
    setLinks(data);
  }

  useEffect(() => {
    loadLinks();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    setUrl("");
    loadLinks();
  }

  function copyToClipboard(slug: string) {
    const shortUrl = `${window.location.origin}/${slug}`;
    navigator.clipboard.writeText(shortUrl);
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px" }}>
      <h1>URL Shortener</h1>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 32 }}>
        <input
          type="url"
          required
          placeholder="https://example.com/long/path"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit">Shorten</button>
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Short link</th>
            <th style={{ textAlign: "left" }}>Destination</th>
            <th style={{ textAlign: "left" }}>Clicks</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr key={link.id}>
              <td>
                <a href={`/links/${link.slug}`}>/{link.slug}</a>
              </td>
              <td>{link.url}</td>
              <td>{link._count.clicks}</td>
              <td>
                <button onClick={() => copyToClipboard(link.slug)}>Copy</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
