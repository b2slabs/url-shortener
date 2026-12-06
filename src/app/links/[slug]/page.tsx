"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Click = {
  id: number;
  createdAt: string;
  referrer: string | null;
  userAgent: string | null;
};

type LinkDetail = {
  id: number;
  slug: string;
  url: string;
  createdAt: string;
  clicks: Click[];
};

export default function LinkDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [link, setLink] = useState<LinkDetail | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/links/${slug}`);
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      setLink(await res.json());
    }
    load();
  }, [slug]);

  if (notFound) return <p style={{ margin: 40 }}>Link not found.</p>;
  if (!link) return <p style={{ margin: 40 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px" }}>
      <p>
        <a href="/">&larr; back</a>
      </p>
      <h1>/{link.slug}</h1>
      <p>
        Destination: <a href={link.url}>{link.url}</a>
      </p>
      <p>Total clicks: {link.clicks.length}</p>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Time</th>
            <th style={{ textAlign: "left" }}>Referrer</th>
          </tr>
        </thead>
        <tbody>
          {link.clicks.map((click) => (
            <tr key={click.id}>
              <td>{new Date(click.createdAt).toLocaleString()}</td>
              <td>{click.referrer ?? "(direct)"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
