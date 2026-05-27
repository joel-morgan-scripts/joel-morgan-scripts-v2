import { useState, useEffect } from 'react';
import React from 'react';

// ============================================================
// REPLACE THESE TWO LINES WITH YOUR SUPABASE VALUES (Step 3)
// ============================================================
const SUPABASE_URL = 'https://kauvagbxmigrzknxbxyc.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImthdXZhZ2J4bWlncnprbnhieHljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4OTM3NjksImV4cCI6MjA5NTQ2OTc2OX0.Qy_Evd3gHCpKznmtTpX8No17MgacgjHGLjNXN31BvrM';
// ============================================================

const GENRES = [
  'Drama',
  'Thriller',
  'Comedy',
  'Horror',
  'Sci-Fi',
  'Action',
  'Romance',
  'Crime',
  'Documentary',
  'Animation',
  'Biopic',
  'Mystery',
  'Western',
  'Period Piece',
  'Dark Comedy',
];
const DEFAULT_SETTINGS = {
  siteTitle: 'JOEL MORGAN SCRIPTS',
  tagline: 'Original screenplays by Joel Morgan',
  ownerName: 'Joel Morgan',
  adminPassword: 'joelmorgan',
  viewFormspreeId: '',
  contactFormspreeId: '',
};
const RED = '#C0272D',
  RED_LIGHT = '#D94040',
  RED_DIM = '#7A1A1E',
  BG = '#070608',
  SURFACE = '#0E0C0D',
  SURFACE2 = '#141114',
  BORDER = 'rgba(192,39,45,0.14)',
  BORDER_SUB = 'rgba(255,255,255,0.04)',
  TEXT = '#EDE6E6',
  SUB = '#887E7E',
  MUTED = '#4A4040';

interface Script {
  id: string;
  title: string;
  genre: string;
  logline: string;
  pages: number;
  year: string;
  writer: string;
  extraDetails: string;
  scriptUrl: string;
  accentColor: string;
  uploadedAt: string;
  viewsCount: number;
}
interface Settings {
  siteTitle: string;
  tagline: string;
  ownerName: string;
  adminPassword: string;
  viewFormspreeId: string;
  contactFormspreeId: string;
}
interface ViewLog {
  timestamp: string;
  scriptTitle: string;
}

const db = {
  h: {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
  } as Record<string, string>,
  async getScripts(): Promise<Script[]> {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/scripts?order=uploaded_at.asc`,
        { headers: this.h }
      );
      if (!res.ok) return [];
      const data = await res.json();
      return data.map((s: any) => ({
        id: s.id,
        title: s.title,
        genre: s.genre || 'Drama',
        logline: s.logline || '',
        pages: s.pages || 0,
        year: s.year || '',
        writer: s.writer || '',
        extraDetails: s.extra_details || '',
        scriptUrl: s.script_url || '',
        accentColor: s.accent_color || RED,
        uploadedAt: s.uploaded_at,
        viewsCount: s.views_count || 0,
      }));
    } catch {
      return [];
    }
  },
  async addScript(s: Script): Promise<boolean> {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/scripts`, {
        method: 'POST',
        headers: { ...this.h, Prefer: 'return=representation' },
        body: JSON.stringify({
          id: s.id,
          title: s.title,
          genre: s.genre,
          logline: s.logline,
          pages: s.pages,
          year: s.year,
          writer: s.writer,
          extra_details: s.extraDetails,
          script_url: s.scriptUrl,
          accent_color: s.accentColor,
          uploaded_at: s.uploadedAt,
          views_count: 0,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
  async deleteScript(id: string): Promise<void> {
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/scripts?id=eq.${encodeURIComponent(id)}`,
        { method: 'DELETE', headers: this.h }
      );
    } catch {}
  },
  async recordView(scriptId: string, currentCount: number): Promise<void> {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/view_logs`, {
        method: 'POST',
        headers: this.h,
        body: JSON.stringify({ script_id: scriptId }),
      });
      await fetch(
        `${SUPABASE_URL}/rest/v1/scripts?id=eq.${encodeURIComponent(scriptId)}`,
        {
          method: 'PATCH',
          headers: this.h,
          body: JSON.stringify({ views_count: currentCount + 1 }),
        }
      );
    } catch {}
  },
  async getRecentViews(): Promise<ViewLog[]> {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/view_logs?select=viewed_at,scripts(title)&order=viewed_at.desc&limit=20`,
        { headers: this.h }
      );
      if (!res.ok) return [];
      const data = await res.json();
      return data.map((v: any) => ({
        timestamp: v.viewed_at,
        scriptTitle: v.scripts?.title || 'Unknown',
      }));
    } catch {
      return [];
    }
  },
};

const inp: React.CSSProperties = {
  width: '100%',
  background: '#0E0C0D',
  border: `1px solid rgba(192,39,45,0.2)`,
  borderRadius: '4px',
  padding: '0.72rem 1rem',
  color: TEXT,
  fontSize: '0.9rem',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};
const lbl: React.CSSProperties = {
  display: 'block',
  color: RED_DIM,
  fontSize: '0.68rem',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  marginBottom: '0.4rem',
  fontWeight: 600,
};
const fg: React.CSSProperties = { marginBottom: '1.2rem' };

function Slash() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        margin: '0.5rem 0 1.75rem',
      }}
    >
      <div
        style={{
          height: '1px',
          flex: 1,
          background: `linear-gradient(to right, ${RED}, transparent)`,
        }}
      />
      <div
        style={{
          width: '6px',
          height: '6px',
          background: RED,
          transform: 'rotate(45deg)',
        }}
      />
      <div
        style={{
          height: '1px',
          flex: 1,
          background: `linear-gradient(to left, ${RED}, transparent)`,
        }}
      />
    </div>
  );
}

function PrimaryBtn({
  children,
  onClick,
  disabled,
  style = {},
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  const [h, setH] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: h ? RED_LIGHT : RED,
        color: '#fff',
        border: 'none',
        borderRadius: '3px',
        padding: '0.8rem 1.75rem',
        fontSize: '0.78rem',
        fontWeight: 800,
        letterSpacing: '0.12em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textTransform: 'uppercase',
        opacity: disabled ? 0.5 : 1,
        transition: 'background 0.15s',
        fontFamily: 'inherit',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostBtn({
  children,
  onClick,
  danger = false,
  style = {},
}: {
  children: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
  style?: React.CSSProperties;
}) {
  const [h, setH] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: h
          ? danger
            ? 'rgba(180,30,30,0.12)'
            : 'rgba(192,39,45,0.08)'
          : 'transparent',
        color: danger ? (h ? RED_LIGHT : RED_DIM) : h ? RED_LIGHT : SUB,
        border: `1px solid ${
          danger ? 'rgba(180,30,30,0.25)' : 'rgba(192,39,45,0.2)'
        }`,
        borderRadius: '3px',
        padding: '0.42rem 0.9rem',
        fontSize: '0.74rem',
        cursor: 'pointer',
        transition: 'all 0.15s',
        fontFamily: 'inherit',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function ScriptCard({
  script,
  onRead,
}: {
  script: Script;
  onRead: (s: Script) => void;
}) {
  const [h, setH] = useState(false);
  const ac = script.accentColor || RED;
  const views = script.viewsCount || 0;
  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: h ? SURFACE2 : SURFACE,
        border: `1px solid ${h ? 'rgba(192,39,45,0.32)' : BORDER}`,
        borderLeft: `3px solid ${ac}`,
        borderRadius: '5px',
        padding: '1.6rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.9rem',
        transform: h ? 'translateY(-4px)' : 'none',
        transition: 'all 0.22s ease',
        boxShadow: h ? `0 10px 36px rgba(0,0,0,0.6)` : 'none',
      }}
    >
      <div>
        <span
          style={{
            display: 'inline-block',
            padding: '0.18rem 0.65rem',
            borderRadius: '2px',
            fontSize: '0.62rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            fontWeight: 700,
            color: '#fff',
            background: ac,
            marginBottom: '0.65rem',
          }}
        >
          {script.genre}
        </span>
        <div
          style={{
            fontFamily: "Georgia,'Times New Roman',serif",
            fontSize: '1.2rem',
            fontWeight: 400,
            color: TEXT,
            lineHeight: 1.25,
          }}
        >
          {script.title}
        </div>
        {script.writer && (
          <div
            style={{
              fontSize: '0.72rem',
              color: RED_DIM,
              marginTop: '0.25rem',
            }}
          >
            Written by {script.writer}
          </div>
        )}
      </div>
      <p
        style={
          {
            color: SUB,
            fontSize: '0.845rem',
            lineHeight: 1.7,
            margin: 0,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
          } as React.CSSProperties
        }
      >
        {script.logline}
      </p>
      {script.extraDetails && (
        <p
          style={{
            color: MUTED,
            fontSize: '0.78rem',
            lineHeight: 1.6,
            margin: 0,
            fontStyle: 'italic',
            borderLeft: `2px solid ${RED_DIM}`,
            paddingLeft: '0.75rem',
          }}
        >
          {script.extraDetails}
        </p>
      )}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '0.9rem',
          borderTop: `1px solid ${BORDER_SUB}`,
          marginTop: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            color: MUTED,
            fontSize: '0.76rem',
          }}
        >
          <span>
            👁 {views} {views === 1 ? 'read' : 'reads'}
          </span>
          {script.pages > 0 && <span>{script.pages}pp</span>}
          {script.year && <span>{script.year}</span>}
        </div>
        <button
          onClick={() => onRead(script)}
          onMouseEnter={(e) => (e.currentTarget.style.background = RED_LIGHT)}
          onMouseLeave={(e) => (e.currentTarget.style.background = ac)}
          style={{
            background: ac,
            color: '#fff',
            border: 'none',
            borderRadius: '3px',
            padding: '0.45rem 1.1rem',
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.1em',
            cursor: 'pointer',
            textTransform: 'uppercase',
            fontFamily: 'inherit',
            transition: 'background 0.15s',
          }}
        >
          Read ›
        </button>
      </div>
    </div>
  );
}

function TabBtn({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '0.55rem 1.1rem',
        border: 'none',
        background: 'none',
        color: active ? RED_LIGHT : SUB,
        fontSize: '0.78rem',
        cursor: 'pointer',
        borderBottom: `2px solid ${active ? RED : 'transparent'}`,
        fontWeight: active ? 700 : 400,
        letterSpacing: '0.08em',
        fontFamily: 'inherit',
        transition: 'all 0.15s',
        textTransform: 'uppercase',
      }}
    >
      {label}
    </button>
  );
}

function Notif({ notif }: { notif: { msg: string; type: string } | null }) {
  if (!notif) return null;
  return (
    <div
      style={{
        position: 'fixed',
        top: '1.25rem',
        right: '1.25rem',
        zIndex: 300,
        background: notif.type === 'error' ? '#2A0808' : '#0E1E0A',
        border: `1px solid ${notif.type === 'error' ? RED_DIM : '#3A6020'}`,
        color: notif.type === 'error' ? '#D07070' : '#90C060',
        padding: '0.75rem 1.2rem',
        borderRadius: '4px',
        fontSize: '0.83rem',
        boxShadow: '0 4px 24px rgba(0,0,0,0.7)',
        maxWidth: '320px',
      }}
    >
      {notif.msg}
    </div>
  );
}

function AdminPanel({
  scripts,
  settings,
  onScriptAdded,
  onScriptDeleted,
  saveSettings,
  showNotif,
  onLogout,
}: {
  scripts: Script[];
  settings: Settings;
  onScriptAdded: (s: Script) => void;
  onScriptDeleted: (id: string) => void;
  saveSettings: (s: Settings) => void;
  showNotif: (msg: string, type?: string) => void;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState('scripts');
  const [ns, setNs] = useState({
    title: '',
    genre: 'Drama',
    logline: '',
    pages: '',
    year: '',
    writer: '',
    extraDetails: '',
    scriptUrl: '',
    accentColor: RED,
  });
  const [ls, setLs] = useState(settings);
  const [rv, setRv] = useState<ViewLog[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLs(settings);
  }, [settings]);
  useEffect(() => {
    if (tab === 'activity') db.getRecentViews().then(setRv);
  }, [tab]);
  const totalViews = scripts.reduce((a, s) => a + (s.viewsCount || 0), 0);

  const handleAdd = async () => {
    if (!ns.title || !ns.logline || !ns.scriptUrl) {
      showNotif('Title, logline, and script URL are required', 'error');
      return;
    }
    setLoading(true);
    const script: Script = {
      ...ns,
      id: `script_${Date.now()}`,
      pages: parseInt(ns.pages) || 0,
      uploadedAt: new Date().toISOString(),
      viewsCount: 0,
    };
    const ok = await db.addScript(script);
    if (ok) {
      onScriptAdded(script);
      setNs({
        title: '',
        genre: 'Drama',
        logline: '',
        pages: '',
        year: '',
        writer: '',
        extraDetails: '',
        scriptUrl: '',
        accentColor: RED,
      });
      showNotif('Script added!');
      setTab('scripts');
    } else
      showNotif(
        'Failed to save. Check your Supabase credentials in the code.',
        'error'
      );
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this script?')) return;
    await db.deleteScript(id);
    onScriptDeleted(id);
    showNotif('Script deleted');
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '3rem 2rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '0.5rem',
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: 'Georgia,serif',
              fontSize: '2rem',
              fontWeight: 400,
              color: TEXT,
              margin: 0,
              marginBottom: '0.2rem',
            }}
          >
            Admin Dashboard
          </h1>
          <p style={{ color: SUB, margin: 0, fontSize: '0.83rem' }}>
            Joel Morgan Scripts
          </p>
        </div>
        <GhostBtn onClick={onLogout}>⎋ Sign Out</GhostBtn>
      </div>
      <Slash />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3,1fr)',
          gap: '1rem',
          marginBottom: '2.5rem',
        }}
      >
        {[
          { v: scripts.length, l: 'Scripts', i: '📖' },
          { v: totalViews, l: 'Total Reads', i: '👁' },
          {
            v: scripts.length > 0 ? Math.round(totalViews / scripts.length) : 0,
            l: 'Avg Reads',
            i: '📊',
          },
        ].map(({ v, l, i }) => (
          <div
            key={l}
            style={{
              background: SURFACE,
              border: `1px solid ${BORDER}`,
              borderRadius: '5px',
              padding: '1.4rem',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '2px',
                background: RED,
              }}
            />
            <div
              style={{
                color: RED_DIM,
                marginBottom: '0.5rem',
                fontSize: '1.2rem',
              }}
            >
              {i}
            </div>
            <div
              style={{
                fontFamily: 'Georgia,serif',
                fontSize: '2.4rem',
                fontWeight: 400,
                color: RED_LIGHT,
                lineHeight: 1,
              }}
            >
              {v}
            </div>
            <div
              style={{
                color: SUB,
                fontSize: '0.68rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginTop: '0.4rem',
              }}
            >
              {l}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          borderBottom: `1px solid ${BORDER}`,
          marginBottom: '2rem',
          gap: '0.25rem',
        }}
      >
        {[
          ['scripts', 'Scripts'],
          ['add', '+ Add Script'],
          ['activity', 'Activity'],
          ['settings', 'Settings'],
        ].map(([t, l]) => (
          <TabBtn
            key={t}
            label={l}
            active={tab === t}
            onClick={() => setTab(t)}
          />
        ))}
      </div>

      {tab === 'scripts' &&
        (scripts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: MUTED }}>
            <div
              style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.3 }}
            >
              🎬
            </div>
            <div style={{ color: SUB }}>No scripts yet.</div>
          </div>
        ) : (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
          >
            {scripts.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: SURFACE,
                  border: `1px solid ${BORDER}`,
                  borderLeft: `3px solid ${s.accentColor || RED}`,
                  borderRadius: '5px',
                  padding: '0.9rem 1.2rem',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.2rem',
                    }}
                  >
                    <span style={{ fontFamily: 'Georgia,serif', color: TEXT }}>
                      {s.title}
                    </span>
                    <span
                      style={{
                        fontSize: '0.62rem',
                        color: '#fff',
                        background: s.accentColor || RED,
                        padding: '0.12rem 0.5rem',
                        borderRadius: '2px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {s.genre}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '0.73rem',
                      color: MUTED,
                      display: 'flex',
                      gap: '0.75rem',
                    }}
                  >
                    <span>👁 {s.viewsCount || 0} reads</span>
                    {s.pages > 0 && <span>{s.pages}pp</span>}
                    {s.year && <span>{s.year}</span>}
                    <span>
                      Added {new Date(s.uploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center',
                  }}
                >
                  {s.scriptUrl && (
                    <a
                      href={s.scriptUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: '0.73rem',
                        color: RED_LIGHT,
                        textDecoration: 'none',
                      }}
                    >
                      ↗ View
                    </a>
                  )}
                  <GhostBtn onClick={() => handleDelete(s.id)} danger>
                    🗑
                  </GhostBtn>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'add' && (
        <div style={{ maxWidth: '600px' }}>
          <div style={fg}>
            <label style={lbl}>Script Title *</label>
            <input
              style={inp}
              value={ns.title}
              onChange={(e) => setNs((n) => ({ ...n, title: e.target.value }))}
              placeholder="e.g. The Hollow Season"
            />
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
            }}
          >
            <div style={fg}>
              <label style={lbl}>Genre *</label>
              <select
                style={{ ...inp, cursor: 'pointer' }}
                value={ns.genre}
                onChange={(e) =>
                  setNs((n) => ({ ...n, genre: e.target.value }))
                }
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div style={fg}>
              <label style={lbl}>Page Count</label>
              <input
                style={inp}
                type="number"
                value={ns.pages}
                onChange={(e) =>
                  setNs((n) => ({ ...n, pages: e.target.value }))
                }
                placeholder="112"
              />
            </div>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
            }}
          >
            <div style={fg}>
              <label style={lbl}>Written By</label>
              <input
                style={inp}
                value={ns.writer}
                onChange={(e) =>
                  setNs((n) => ({ ...n, writer: e.target.value }))
                }
                placeholder="Joel Morgan"
              />
            </div>
            <div style={fg}>
              <label style={lbl}>Year</label>
              <input
                style={inp}
                type="number"
                value={ns.year}
                onChange={(e) => setNs((n) => ({ ...n, year: e.target.value }))}
                placeholder="2026"
              />
            </div>
          </div>
          <div style={fg}>
            <label style={lbl}>Logline *</label>
            <textarea
              style={{ ...inp, minHeight: '100px', resize: 'vertical' }}
              value={ns.logline}
              onChange={(e) =>
                setNs((n) => ({ ...n, logline: e.target.value }))
              }
              placeholder="A compelling one-to-two sentence summary..."
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Extra Details / Awards</label>
            <textarea
              style={{ ...inp, minHeight: '70px', resize: 'vertical' }}
              value={ns.extraDetails}
              onChange={(e) =>
                setNs((n) => ({ ...n, extraDetails: e.target.value }))
              }
              placeholder="e.g. Quarterfinalist — Austin Film Festival 2025"
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Script URL * (Google Drive / Dropbox)</label>
            <input
              style={inp}
              value={ns.scriptUrl}
              onChange={(e) =>
                setNs((n) => ({ ...n, scriptUrl: e.target.value }))
              }
              placeholder="https://drive.google.com/file/d/..."
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Card Accent Color</label>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
            >
              <input
                type="color"
                value={ns.accentColor}
                onChange={(e) =>
                  setNs((n) => ({ ...n, accentColor: e.target.value }))
                }
                style={{
                  width: '44px',
                  height: '36px',
                  borderRadius: '3px',
                  border: `1px solid ${BORDER}`,
                  background: 'none',
                  cursor: 'pointer',
                }}
              />
              <span style={{ fontSize: '0.8rem', color: SUB }}>
                Color for the card border and genre tag
              </span>
            </div>
          </div>
          <PrimaryBtn
            onClick={handleAdd}
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Saving...' : '＋ Add Script'}
          </PrimaryBtn>
        </div>
      )}

      {tab === 'activity' && (
        <div>
          <h3
            style={{
              fontFamily: 'Georgia,serif',
              fontWeight: 400,
              fontSize: '1.1rem',
              marginBottom: '0.25rem',
              color: TEXT,
            }}
          >
            Read Activity
          </h3>
          <p style={{ color: SUB, fontSize: '0.8rem', marginBottom: '1.5rem' }}>
            Every time someone clicks Read on a script
          </p>
          {rv.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: MUTED }}>
              <div style={{ fontSize: '2rem', opacity: 0.2 }}>👁</div>
              <div style={{ marginTop: '0.75rem' }}>No reads yet</div>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
              }}
            >
              {rv.map((v, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem',
                    background: SURFACE,
                    borderRadius: '4px',
                    border: `1px solid ${BORDER_SUB}`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.7rem',
                    }}
                  >
                    <span style={{ color: RED }}>👁</span>
                    <span style={{ color: TEXT, fontSize: '0.85rem' }}>
                      {v.scriptTitle}
                    </span>
                    <span style={{ color: MUTED, fontSize: '0.78rem' }}>
                      was read
                    </span>
                  </div>
                  <span style={{ color: MUTED, fontSize: '0.72rem' }}>
                    🕐 {new Date(v.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div style={{ maxWidth: '600px' }}>
          <div
            style={{
              background: 'rgba(192,39,45,0.06)',
              border: `1px solid rgba(192,39,45,0.22)`,
              borderRadius: '5px',
              padding: '1rem 1.25rem',
              marginBottom: '2rem',
              fontSize: '0.8rem',
              color: RED_DIM,
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: RED_LIGHT }}>✉ Email setup:</strong> Sign up
            at{' '}
            <a
              href="https://formspree.io"
              target="_blank"
              rel="noreferrer"
              style={{ color: RED_LIGHT }}
            >
              formspree.io
            </a>{' '}
            and paste your Form IDs below.
          </div>
          <div style={fg}>
            <label style={lbl}>Site Title</label>
            <input
              style={inp}
              value={ls.siteTitle}
              onChange={(e) =>
                setLs((p) => ({ ...p, siteTitle: e.target.value }))
              }
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Tagline</label>
            <input
              style={inp}
              value={ls.tagline}
              onChange={(e) =>
                setLs((p) => ({ ...p, tagline: e.target.value }))
              }
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Owner Name</label>
            <input
              style={inp}
              value={ls.ownerName}
              onChange={(e) =>
                setLs((p) => ({ ...p, ownerName: e.target.value }))
              }
            />
          </div>
          <hr style={{ borderColor: BORDER, margin: '1.5rem 0' }} />
          <div style={fg}>
            <label style={lbl}>View Alert Form ID (Formspree)</label>
            <input
              style={inp}
              value={ls.viewFormspreeId}
              onChange={(e) =>
                setLs((p) => ({ ...p, viewFormspreeId: e.target.value }))
              }
              placeholder="e.g. xvzywepp"
            />
          </div>
          <div style={fg}>
            <label style={lbl}>Contact Form ID (Formspree)</label>
            <input
              style={inp}
              value={ls.contactFormspreeId}
              onChange={(e) =>
                setLs((p) => ({ ...p, contactFormspreeId: e.target.value }))
              }
              placeholder="e.g. xyzabcde"
            />
          </div>
          <hr style={{ borderColor: BORDER, margin: '1.5rem 0' }} />
          <div style={fg}>
            <label style={lbl}>Admin Password</label>
            <input
              style={inp}
              type="password"
              value={ls.adminPassword}
              onChange={(e) =>
                setLs((p) => ({ ...p, adminPassword: e.target.value }))
              }
            />
          </div>
          <PrimaryBtn
            onClick={() => {
              saveSettings(ls);
              showNotif('Settings saved!');
            }}
            style={{ width: '100%' }}
          >
            Save Settings
          </PrimaryBtn>
        </div>
      )}
    </div>
  );
}

export default function JoelMorganScripts() {
  const [page, setPage] = useState('home');
  const [scripts, setScripts] = useState<Script[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [pwInput, setPwInput] = useState('');
  const [notif, setNotif] = useState<{ msg: string; type: string } | null>(
    null
  );
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [loadingScripts, setLoadingScripts] = useState(true);

  useEffect(() => {
    db.getScripts().then((data) => {
      setScripts(data);
      setLoadingScripts(false);
    });
    try {
      const s = localStorage.getItem('jms_settings');
      if (s) setSettings((p) => ({ ...p, ...JSON.parse(s) }));
    } catch {}
  }, []);

  const showNotif = (msg: string, type = 'success') => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3500);
  };
  const saveSettings = (s: Settings) => {
    setSettings(s);
    try {
      localStorage.setItem('jms_settings', JSON.stringify(s));
    } catch {}
  };

  const handleReadScript = async (script: Script) => {
    setScripts((prev) =>
      prev.map((s) =>
        s.id === script.id ? { ...s, viewsCount: (s.viewsCount || 0) + 1 } : s
      )
    );
    await db.recordView(script.id, script.viewsCount || 0);
    if (settings.viewFormspreeId)
      fetch(`https://formspree.io/f/${settings.viewFormspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _subject: `📖 Someone read "${script.title}"`,
          Script: script.title,
          Genre: script.genre,
          Time: new Date().toLocaleString(),
        }),
      }).catch(() => {});
    if (script.scriptUrl) window.open(script.scriptUrl, '_blank');
    else showNotif('No script file linked yet', 'error');
  };

  const handleContact = async () => {
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      showNotif('Please fill in all required fields', 'error');
      return;
    }
    setContactLoading(true);
    try {
      if (!settings.contactFormspreeId) throw new Error();
      await fetch(`https://formspree.io/f/${settings.contactFormspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _subject: `Message from ${contactForm.name}`,
          ...contactForm,
        }),
      });
      setContactSent(true);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      showNotif(
        'Contact form not configured — add Formspree ID in Settings',
        'error'
      );
    }
    setContactLoading(false);
  };

  const adminLogin = () => {
    if (pwInput === settings.adminPassword) {
      setAdminLoggedIn(true);
      setPage('admin');
      setPwInput('');
    } else showNotif('Incorrect password', 'error');
  };
  const totalReads = scripts.reduce((a, s) => a + (s.viewsCount || 0), 0);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: BG,
        color: TEXT,
        fontFamily: 'system-ui,-apple-system,sans-serif',
        lineHeight: 1.6,
      }}
    >
      <style>{`input::placeholder,textarea::placeholder{color:${MUTED}}select option{background:#0E0C0D;color:${TEXT}}*{box-sizing:border-box}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:${RED}30;border-radius:3px}`}</style>
      <Notif notif={notif} />
      <div style={{ height: '3px', background: RED }} />

      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.1rem 2.5rem',
          borderBottom: `1px solid ${BORDER}`,
          position: 'sticky',
          top: 0,
          background: 'rgba(7,6,8,0.97)',
          backdropFilter: 'blur(12px)',
          zIndex: 100,
        }}
      >
        <div
          onClick={() => setPage('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '6px',
              height: '6px',
              background: RED,
              borderRadius: '50%',
            }}
          />
          <span
            style={{
              fontFamily: "Georgia,'Times New Roman',serif",
              fontSize: '0.92rem',
              letterSpacing: '0.2em',
              color: TEXT,
              fontWeight: 400,
            }}
          >
            JOEL MORGAN SCRIPTS
          </span>
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          {(['home', 'contact'] as const).map((pg) => (
            <span
              key={pg}
              onClick={() => setPage(pg)}
              style={{
                color: page === pg ? RED_LIGHT : SUB,
                fontSize: '0.73rem',
                letterSpacing: '0.12em',
                cursor: 'pointer',
                textTransform: 'uppercase',
                fontWeight: page === pg ? 600 : 400,
                borderBottom:
                  page === pg ? `1px solid ${RED}` : '1px solid transparent',
                paddingBottom: '2px',
              }}
            >
              {pg === 'home' ? 'Portfolio' : 'Contact'}
            </span>
          ))}
          <span
            onClick={() =>
              adminLoggedIn ? setPage('admin') : setPage('admin-login')
            }
            style={{
              color:
                page === 'admin' || page === 'admin-login' ? RED_LIGHT : MUTED,
              fontSize: '0.73rem',
              letterSpacing: '0.12em',
              cursor: 'pointer',
              textTransform: 'uppercase',
            }}
          >
            ⚙ {adminLoggedIn ? 'Dashboard' : 'Admin'}
          </span>
        </div>
      </nav>

      {page === 'home' && (
        <div>
          <div
            style={{
              padding: '5.5rem 2.5rem 3rem',
              maxWidth: '900px',
              margin: '0 auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ width: '28px', height: '2px', background: RED }} />
              <span
                style={{
                  fontSize: '0.65rem',
                  letterSpacing: '0.24em',
                  textTransform: 'uppercase',
                  color: RED_DIM,
                  fontWeight: 600,
                }}
              >
                Screenwriter · {settings.ownerName}
              </span>
            </div>
            <h1
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontSize: 'clamp(2.4rem,6vw,4.5rem)',
                fontWeight: 400,
                lineHeight: 1.05,
                color: TEXT,
                margin: '0 0 1rem',
              }}
            >
              Stories that
              <br />
              <em style={{ color: RED_LIGHT }}>demand</em> to be told.
            </h1>
            <Slash />
            <p
              style={{
                color: SUB,
                fontSize: '0.95rem',
                maxWidth: '500px',
                margin: '0 0 2rem',
              }}
            >
              {settings.tagline}
            </p>
            {scripts.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: '1.5rem',
                  fontSize: '0.75rem',
                  color: MUTED,
                }}
              >
                <span>
                  {scripts.length} script{scripts.length !== 1 ? 's' : ''}
                </span>
                <span>·</span>
                <span>
                  {totalReads} total read{totalReads !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
          {loadingScripts ? (
            <div style={{ textAlign: 'center', padding: '5rem', color: MUTED }}>
              Loading scripts...
            </div>
          ) : scripts.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '5rem 2rem',
                color: MUTED,
              }}
            >
              <div
                style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.2 }}
              >
                🎬
              </div>
              <div
                style={{
                  fontFamily: 'Georgia,serif',
                  fontSize: '1.3rem',
                  marginBottom: '0.5rem',
                  color: SUB,
                }}
              >
                Portfolio coming soon
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill,minmax(295px,1fr))',
                gap: '1.25rem',
                padding: '0 2.5rem 5rem',
                maxWidth: '1180px',
                margin: '0 auto',
              }}
            >
              {scripts.map((s) => (
                <ScriptCard key={s.id} script={s} onRead={handleReadScript} />
              ))}
            </div>
          )}
        </div>
      )}

      {page === 'contact' && (
        <div
          style={{
            maxWidth: '620px',
            margin: '0 auto',
            padding: '4.5rem 2.5rem',
          }}
        >
          <h1
            style={{
              fontFamily: 'Georgia,serif',
              fontSize: '2.5rem',
              fontWeight: 400,
              color: TEXT,
              margin: '0 0 0.5rem',
            }}
          >
            Get in Touch
          </h1>
          <Slash />
          <p
            style={{ color: SUB, marginBottom: '2.5rem', fontSize: '0.875rem' }}
          >
            Send a message directly to {settings.ownerName}.
          </p>
          {contactSent ? (
            <div
              style={{
                background: 'rgba(192,39,45,0.05)',
                border: `1px solid rgba(192,39,45,0.18)`,
                borderRadius: '6px',
                padding: '2.5rem',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'Georgia,serif',
                  fontSize: '1.5rem',
                  color: RED_LIGHT,
                  marginBottom: '0.5rem',
                }}
              >
                Message Sent ✓
              </div>
              <p style={{ color: SUB, margin: '0 0 1.5rem' }}>
                Joel will get back to you soon.
              </p>
              <GhostBtn onClick={() => setContactSent(false)}>
                Send Another
              </GhostBtn>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                }}
              >
                <div style={fg}>
                  <label style={lbl}>Name *</label>
                  <input
                    style={inp}
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="Your name"
                  />
                </div>
                <div style={fg}>
                  <label style={lbl}>Email *</label>
                  <input
                    style={inp}
                    type="email"
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="you@email.com"
                  />
                </div>
              </div>
              <div style={fg}>
                <label style={lbl}>Subject</label>
                <input
                  style={inp}
                  value={contactForm.subject}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  placeholder="What's this about?"
                />
              </div>
              <div style={fg}>
                <label style={lbl}>Message *</label>
                <textarea
                  style={{ ...inp, minHeight: '140px', resize: 'vertical' }}
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, message: e.target.value }))
                  }
                  placeholder="Your message..."
                />
              </div>
              <PrimaryBtn
                onClick={handleContact}
                disabled={contactLoading}
                style={{ width: '100%' }}
              >
                {contactLoading ? 'Sending...' : 'Send Message →'}
              </PrimaryBtn>
            </div>
          )}
        </div>
      )}

      {page === 'admin-login' && !adminLoggedIn && (
        <div
          style={{ maxWidth: '380px', margin: '0 auto', padding: '5rem 2rem' }}
        >
          <h1
            style={{
              fontFamily: 'Georgia,serif',
              fontSize: '2.2rem',
              fontWeight: 400,
              color: TEXT,
              margin: '0 0 0.5rem',
            }}
          >
            Admin Portal
          </h1>
          <Slash />
          <div style={fg}>
            <label style={lbl}>Password</label>
            <input
              style={inp}
              type="password"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && adminLogin()}
              placeholder="Enter admin password"
              autoFocus
            />
          </div>
          <PrimaryBtn onClick={adminLogin} style={{ width: '100%' }}>
            Enter Dashboard →
          </PrimaryBtn>
        </div>
      )}

      {page === 'admin' && adminLoggedIn && (
        <AdminPanel
          scripts={scripts}
          settings={settings}
          onScriptAdded={(s) => setScripts((prev) => [...prev, s])}
          onScriptDeleted={(id) =>
            setScripts((prev) => prev.filter((s) => s.id !== id))
          }
          saveSettings={saveSettings}
          showNotif={showNotif}
          onLogout={() => {
            setAdminLoggedIn(false);
            setPage('home');
          }}
        />
      )}

      <div
        style={{
          borderTop: `1px solid ${BORDER}`,
          padding: '1.75rem 2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: MUTED,
          fontSize: '0.7rem',
          letterSpacing: '0.1em',
        }}
      >
        <span>JOEL MORGAN SCRIPTS</span>
        <div
          style={{
            width: '28px',
            height: '2px',
            background: RED,
            opacity: 0.5,
          }}
        />
        <span>{settings.ownerName}</span>
      </div>
    </div>
  );
}
