"use client";

import { useEffect, useState } from "react";

type LinkItem = {
  code: string;
  target: string;
  clicks: number;
  lastClicked?: string | null;
};

export default function HomePage() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState("");
  const [code, setCode] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadLinks() {
    try {
      const res = await fetch("/api/links");
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      console.error("loadLinks error", err);
      setLinks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);

  async function createLink(e: any) {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, code }),
      });

      if (res.ok) {
        setTarget("");
        setCode("");
        await loadLinks();
        alert("Link created!");
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err?.error || "Error creating link");
      }
    } catch (err) {
      console.error("createLink error", err);
      alert("Network error creating link");
    } finally {
      setCreating(false);
    }
  }

  async function deleteLink(codeToDelete: string) {
    if (!confirm("Delete this link?")) return;

    try {
      // call DELETE API
      const res = await fetch(`/api/links/${encodeURIComponent(codeToDelete)}`, {
        method: "DELETE",
      });

      if (res.status === 200 || res.status === 404) {
        alert("Deleted successfully");
        loadLinks();
        return;
      }

      const err = await res.json().catch(() => ({}));
      alert(err.error || "Server error deleting");
    } catch (err) {
      console.error("deleteLink error", err);
      alert("Network error deleting link");
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-5">
      <h1 className="text-3xl font-bold mb-6 text-center">TinyLink Dashboard</h1>

      {/* Create Link Form */}
      <form onSubmit={createLink} className="bg-white shadow p-5 rounded mb-8 space-y-4">
        <h2 className="text-xl font-semibold">Create a Short Link</h2>

        <div>
          <label className="block font-medium">Target URL</label>
          <input
            type="url"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full border p-2 rounded"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block font-medium">Custom Code (optional)</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full border p-2 rounded"
            placeholder="e.g. abc123"
          />
          <p className="text-xs text-gray-500">Must be 6–8 letters or numbers.</p>
        </div>

        <button disabled={creating} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          {creating ? "Creating..." : "Create Link"}
        </button>
      </form>

      <h2 className="text-2xl font-semibold mb-3">Your Links</h2>

      {loading ? (
        <p>Loading...</p>
      ) : links.length === 0 ? (
        <p>No links created yet.</p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Short Code</th>
              <th className="border p-2">Target</th>
              <th className="border p-2">Clicks</th>
              <th className="border p-2">Last Clicked</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {links.map((link) => (
              <tr key={link.code} className="border">
                <td className="border p-2">
                  <a className="text-blue-600 underline" href={`/code/${link.code}`}>
                    {link.code}
                  </a>
                </td>

                <td className="border p-2 truncate max-w-xs">
                  <a href={link.target} target="_blank" className="text-blue-500 underline">
                    {link.target}
                  </a>
                </td>

                <td className="border p-2 text-center">{link.clicks}</td>

                <td className="border p-2 text-center">
                  {link.lastClicked ? new Date(link.lastClicked).toLocaleString() : "Never"}
                </td>

                <td className="border p-2 space-x-2 text-center">
                  <button
                    onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${link.code}`)}
                    className="px-3 py-1 bg-green-600 text-white rounded"
                  >
                    Copy
                  </button>

                  <button onClick={() => deleteLink(link.code)} className="px-3 py-1 bg-red-600 text-white rounded">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
