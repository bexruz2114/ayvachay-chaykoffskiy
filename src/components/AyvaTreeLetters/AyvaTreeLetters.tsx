import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import './AyvaTreeLetters.css';

interface TreeLetter {
  id: string;
  author_name: string;
  message: string;
  created_at: string;
}

interface Spot {
  top: number; // %
  left: number; // %
}

// Archa shoxlari bo'ylab joylashgan maktub-konvert nuqtalari
const LETTER_SPOTS: Spot[] = [
  { top: 22, left: 50 },
  { top: 30, left: 41 },
  { top: 30, left: 59 },
  { top: 39, left: 34 },
  { top: 39, left: 50 },
  { top: 39, left: 66 },
  { top: 49, left: 28 },
  { top: 49, left: 43 },
  { top: 49, left: 57 },
  { top: 49, left: 72 },
  { top: 60, left: 22 },
  { top: 60, left: 37 },
  { top: 60, left: 51 },
  { top: 60, left: 65 },
  { top: 60, left: 78 },
  { top: 71, left: 19 },
  { top: 71, left: 34 },
  { top: 71, left: 50 },
  { top: 71, left: 66 },
  { top: 71, left: 81 },
];

// Har bir maktub qo'shilganda archada qo'shimcha yonadigan chiroq koordinatalari
const EXTRA_BULB_SPOTS: Spot[] = [
  { top: 18, left: 50 },
  { top: 26, left: 46 },
  { top: 26, left: 54 },
  { top: 35, left: 38 },
  { top: 35, left: 50 },
  { top: 35, left: 62 },
  { top: 44, left: 31 },
  { top: 44, left: 46 },
  { top: 44, left: 54 },
  { top: 44, left: 69 },
  { top: 55, left: 25 },
  { top: 55, left: 40 },
  { top: 55, left: 50 },
  { top: 55, left: 60 },
  { top: 55, left: 75 },
  { top: 66, left: 29 },
  { top: 66, left: 44 },
  { top: 66, left: 56 },
  { top: 66, left: 71 },
  { top: 75, left: 26 },
  { top: 75, left: 41 },
  { top: 75, left: 59 },
  { top: 75, left: 74 },
];

const BULB_COLORS = ['#facc15', '#ef4444', '#38bdf8', '#f472b6', '#fef08a', '#4ade80'];

function getNewYearTarget(): Date {
  const now = new Date();
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
}

function formatCountdown(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { isZero: true, text: '00:00 — Tilaklar nur bo‘lib uchmoqda!' };
  }
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  return {
    isZero: false,
    text: `${d}k : ${String(h).padStart(2, '0')}s : ${String(m).padStart(2, '0')}d : ${String(s).padStart(2, '0')}sn`,
  };
}

export const AyvaTreeLetters: React.FC = () => {
  const [letters, setLetters] = useState<TreeLetter[]>([]);
  const [activeLetter, setActiveLetter] = useState<TreeLetter | null>(null);
  const [focusSpot, setFocusSpot] = useState<Spot>({ top: 48, left: 50 });
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState<number>(1);
  const [countdown, setCountdown] = useState(() => formatCountdown(getNewYearTarget()));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isMidnightFlight = countdown.isZero;

  const loadLetters = async () => {
    const { data, error } = await supabase
      .from('tree_letters')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);

    if (!error && data) {
      setLetters(data);
      if (data.length > 0 && !activeLetter) {
        setActiveLetter(data[0]);
        setFocusSpot(LETTER_SPOTS[0]);
      }
    }
  };

  useEffect(() => {
    loadLetters();
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(getNewYearTarget()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Faqat 00:00 da avtomatik mushakbozlik
  useEffect(() => {
    if (!isMidnightFlight) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
    }

    const sparks: Spark[] = [];
    const palette = ['#facc15', '#fef08a', '#fb923c', '#38bdf8', '#f472b6', '#4ade80'];

    const burst = () => {
      const cx = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      const cy = Math.random() * canvas.height * 0.45 + 60;
      const color = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 38; i++) {
        const angle = (Math.PI * 2 * i) / 38;
        const speed = 1.5 + Math.random() * 4;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
        });
      }
    };

    burst();
    const burstTimer = window.setInterval(burst, 750);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      animId = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.clearInterval(burstTimer);
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isMidnightFlight]);

  const handleSelectLetter = (item: TreeLetter, index: number) => {
    setActiveLetter(item);
    const spot = LETTER_SPOTS[index % LETTER_SPOTS.length];
    setFocusSpot(spot);
    setZoom((prev) => (prev < 1.55 ? 1.65 : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = author.trim() || 'Mehmon';
    const cleanMsg = message.trim();
    if (!cleanMsg) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('tree_letters')
      .insert([{ author_name: cleanAuthor, message: cleanMsg }])
      .select()
      .single();
    setLoading(false);

    if (!error && data) {
      setLetters((prev) => [data, ...prev]);
      setActiveLetter(data);
      setFocusSpot(LETTER_SPOTS[0]);
      setMessage('');
    }
  };

  // Tanlangan maktub nuqtasini markazda ushlab turuvchi transform hisobi
  const offsetX = zoom > 1 ? (50 - focusSpot.left) * 2.2 * (zoom - 1) : 0;
  const offsetY = zoom > 1 ? (50 - focusSpot.top) * 2.2 * (zoom - 1) : 0;

  // Har bir maktub qo'shilganda archada qo'shimcha chiroqlar ko'payadi
  const activeBulbsCount = Math.min(EXTRA_BULB_SPOTS.length, letters.length * 2 + 4);

  return (
    <section className="ayva-world" id="ayva-tree-letters">
      {isMidnightFlight && <canvas ref={canvasRef} className="ayva-fireworks-canvas" />}

      <div className="ayva-top-banner">
        <h2 className="ayva-mega-title">AYVACHAY ARCHASI</h2>
        <p className="ayva-top-sub">
          Shu teskari sanoq tugagandan keyin tilaklaringiz osmonga nur bo‘lib uchishini kuzating.
        </p>
        <div className="ayva-countdown-pill">
          <span>⏳</span>
          <span>{countdown.text}</span>
        </div>
      </div>

      <div className="ayva-stage-wrap">
        <div className="ayva-zoom-bar">
          <span>
            🔍 Maktubni bosing — aynan o‘sha joyga yaqinlashadi | Chiroqlar: <b>{activeBulbsCount} ta</b> | Zoom: <b>{Math.round(zoom * 100)}%</b>
          </span>
          <div className="ayva-zoom-btns">
            <button
              type="button"
              className="ayva-zoom-btn"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            >
              −
            </button>
            <button
              type="button"
              className="ayva-zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
            >
              +
            </button>
            <button
              type="button"
              className="ayva-zoom-reset"
              onClick={() => {
                setZoom(1);
                setFocusSpot({ top: 48, left: 50 });
              }}
            >
              100%
            </button>
          </div>
        </div>

        <div className="ayva-tree-viewport">
          <div
            className="ayva-tree-scale-box"
            style={{
              transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
            }}
          >
            {/* IDEAL QATLAMLI ARCHA + GIRLYANDA + SOVG'A QUTILARI */}
            <svg viewBox="0 0 380 460" className="ayva-svg-tree" aria-hidden="true">
              <defs>
                <linearGradient id="richPine1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="60%" stopColor="#15803d" />
                  <stop offset="100%" stopColor="#052e16" />
                </linearGradient>
                <linearGradient id="richPine2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a" />
                  <stop offset="65%" stopColor="#166534" />
                  <stop offset="100%" stopColor="#052e16" />
                </linearGradient>
                <linearGradient id="goldStarGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="50%" stopColor="#facc15" />
                  <stop offset="100%" stopColor="#ca8a04" />
                </linearGradient>
              </defs>

              {/* TANA */}
              <rect x="172" y="348" width="36" height="44" rx="5" fill="#5c2d12" />
              <ellipse cx="190" cy="396" rx="115" ry="14" fill="rgba(255, 255, 255, 0.12)" />

              {/* PASTKI QALIN SHOXLAR */}
              <path
                d="M190 195 L42 356 L82 346 L56 364 L190 344 L324 364 L298 346 L338 356 Z"
                fill="url(#richPine2)"
              />
              {/* 3-QATLAM */}
              <path
                d="M190 142 L66 286 L102 276 L78 294 L190 276 L302 294 L278 276 L314 286 Z"
                fill="url(#richPine1)"
              />
              {/* 2-QATLAM */}
              <path
                d="M190 92 L92 214 L122 206 L102 222 L190 206 L278 222 L258 206 L288 214 Z"
                fill="url(#richPine2)"
              />
              {/* YUQORI QATLAM */}
              <path
                d="M190 46 L122 142 L145 136 L130 148 L190 136 L250 148 L235 136 L258 142 Z"
                fill="url(#richPine1)"
              />

              {/* SPIRAL TILLA GIRLYANDA TASMASI */}
              <path
                d="M155 102 Q215 124 135 162 Q245 194 118 242 Q265 276 105 325"
                fill="none"
                stroke="#fde047"
                strokeWidth="2.5"
                strokeDasharray="6 5"
                opacity="0.75"
              />

              {/* TEPADAGI YULDUZ */}
              <polygon
                points="190,12 199,30 219,33 204,47 208,67 190,57 172,67 176,47 161,33 181,30"
                fill="url(#goldStarGrad)"
                stroke="#fef9c3"
                strokeWidth="1.5"
              />

              {/* ARCHA TAGIDAGI SOVG'A QUTILARI */}
              <g transform="translate(88, 356)">
                <rect x="0" y="0" width="46" height="38" rx="5" fill="#dc2626" />
                <rect x="20" y="0" width="6" height="38" fill="#facc15" />
                <rect x="0" y="16" width="46" height="6" fill="#facc15" />
              </g>
              <g transform="translate(142, 364)">
                <rect x="0" y="0" width="38" height="32" rx="4" fill="#0284c7" />
                <rect x="17" y="0" width="4" height="32" fill="#fde047" />
                <rect x="0" y="14" width="38" height="4" fill="#fde047" />
              </g>
              <g transform="translate(192, 360)">
                <rect x="0" y="0" width="44" height="36" rx="5" fill="#eab308" />
                <rect x="19" y="0" width="6" height="36" fill="#dc2626" />
                <rect x="0" y="15" width="44" height="6" fill="#dc2626" />
              </g>
              <g transform="translate(244, 355)">
                <rect x="0" y="0" width="48" height="40" rx="5" fill="#16a34a" />
                <rect x="21" y="0" width="6" height="40" fill="#facc15" />
                <rect x="0" y="17" width="48" height="6" fill="#facc15" />
              </g>
            </svg>

            {/* HAR MAKTUB QO'SHILGANDA KO'PAYADIGAN CHIROQLAR */}
            {EXTRA_BULB_SPOTS.slice(0, activeBulbsCount).map((bulb, idx) => {
              const color = BULB_COLORS[idx % BULB_COLORS.length];
              return (
                <span
                  key={`bulb-${idx}`}
                  style={{
                    top: `${bulb.top}%`,
                    left: `${bulb.left}%`,
                    backgroundColor: color,
                    boxShadow: `0 0 10px ${color}`,
                    animationDelay: `${idx * 0.14}s`,
                  }}
                  className="ayva-dynamic-bulb"
                />
              );
            })}

            {/* ARCHAGA OSILGAN MAKTUB-KONVERTLAR */}
            {letters.slice(0, LETTER_SPOTS.length).map((item, idx) => {
              const spot = LETTER_SPOTS[idx];
              const isFocused = activeLetter?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLetter(item, idx)}
                  style={{
                    top: `${spot.top}%`,
                    left: `${spot.left}%`,
                    animationDelay: isMidnightFlight ? `${idx * 0.16}s` : undefined,
                  }}
                  className={`ayva-hang-letter ${isFocused ? 'focused' : ''} ${
                    isMidnightFlight ? 'ascending' : ''
                  }`}
                  title={`${item.author_name}: ${item.message}`}
                >
                  <span>✉️</span>
                  <span>{item.author_name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeLetter && (
          <div className="ayva-open-letter">
            <div className="ayva-open-letter-head">
              <span>✉️ {activeLetter.author_name}</span>
              <span>⏳ {countdown.text}</span>
            </div>
            <p className="ayva-open-letter-body">“{activeLetter.message}”</p>
            <div className="ayva-open-letter-foot">
              Shu teskari sanoq tugagandan keyin tilaklaringiz osmonga nur bo‘lib uchishini kuzating.
            </div>
          </div>
        )}
      </div>

      {/* YANGI MAKTUB QO'SHISH */}
      <form className="ayva-form-box" onSubmit={handleSubmit}>
        <input
          className="ayva-input"
          type="text"
          maxLength={40}
          placeholder="Ismingiz yoki stol (masalan: Aziz / 5-stol)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <textarea
          className="ayva-textarea"
          rows={3}
          maxLength={180}
          placeholder="Archaga osiladigan maktubingizni yozing..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        <div className="ayva-form-bottom">
          <span style={{ fontSize: 12, color: '#fde68a' }}>
            ⏳ {countdown.text}
          </span>
          <button type="submit" className="ayva-submit-btn" disabled={loading}>
            {loading ? 'Osilmoqda...' : 'Maktubni osish ✉️'}
          </button>
        </div>
      </form>

      {/* MAKTUB VARAQLARI */}
      <div className="ayva-letters-grid">
        {letters.map((item, idx) => (
          <article
            key={item.id}
            onClick={() => handleSelectLetter(item, idx)}
            style={isMidnightFlight ? { animationDelay: `${idx * 0.16}s` } : undefined}
            className={`ayva-scroll-card ${isMidnightFlight ? 'ascending' : ''}`}
          >
            <div className="ayva-scroll-seal">✉️ {item.author_name}</div>
            <p className="ayva-scroll-text">{item.message}</p>
            <div className="ayva-scroll-timer">
              ⏳ {countdown.text}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};