"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INDIA_SOI_POLY } from "@/data/india-soi-poly";

const INVESTMENT_ITEMS = [
  { label: "Production", amount: 2500000, formatted: "₹25,00,000", pct: 50, color: "#FF7A00" },
  {
    label: "Distribution and Marketing",
    amount: 1000000,
    formatted: "₹10,00,000",
    pct: 20,
    color: "#F4F1E8",
  },
  { label: "Talent", amount: 1000000, formatted: "₹10,00,000", pct: 20, color: "#C2410C" },
  {
    label: "Documentation & Releasing Process",
    amount: 500000,
    formatted: "₹5,00,000",
    pct: 10,
    color: "#78736A",
  },
];

export default function RisevoltShow() {
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const $ = <T extends Element = HTMLElement>(s: string, c?: ParentNode) =>
      (c || document).querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string, c?: ParentNode) =>
      Array.prototype.slice.call((c || document).querySelectorAll<T>(s)) as T[];

    function cl(x: number, a?: number, b?: number) {
      return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x));
    }
    function rng(p: number, a: number, b: number) {
      return cl((p - a) / (b - a));
    }
    function eo(t: number) {
      return 1 - Math.pow(1 - t, 3);
    }
    function eio(t: number) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    const cs = getComputedStyle(document.documentElement);
    const hfFont = cs.getPropertyValue("--hf").trim() || "Montserrat, Arial, sans-serif";
    const moFont = cs.getPropertyValue("--mo").trim() || '"JetBrains Mono", monospace';

    const fine = matchMedia("(pointer:fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

    let vw = innerWidth;
    let vh = innerHeight;

    let lenis: Lenis | null = null;
    try {
      if (!reduce) {
        lenis = new Lenis({
          lerp: 0.08,
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.5,
        });
      }
    } catch {
      lenis = null;
    }

    const pb = $("#pb");
    const updateProgress = (progress: number) => {
      if (pb) pb.style.transform = "scaleX(" + cl(progress) + ")";
    };

    if (lenis) {
      lenis.on("scroll", (e: { progress: number }) => {
        ScrollTrigger.update();
        updateProgress(e.progress);
      });
    }

    const onNativeScroll = () => {
      if (!lenis) {
        const max = document.documentElement.scrollHeight - vh;
        updateProgress(max > 0 ? scrollY / max : 0);
      }
    };
    window.addEventListener("scroll", onNativeScroll, { passive: true });

    const fns: Array<(t: number) => void> = [];
    const ptr = { x: vw * 0.6, y: vh * 0.5, vx: 0, vy: 0, real: 0 };
    const onPointerMove = (e: PointerEvent) => {
      ptr.vx = e.clientX - ptr.x;
      ptr.vy = e.clientY - ptr.y;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.real = 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    function PX() {
      return ptr.real ? ptr.x : -9999;
    }
    function PY() {
      return ptr.real ? ptr.y : -9999;
    }

    function burst(x: number, y: number, n: number) {
      for (let i = 0; i < n; i++) {
        const d = document.createElement("i");
        d.style.cssText =
          "position:fixed;z-index:95;width:8px;height:12px;pointer-events:none;left:" +
          x +
          "px;top:" +
          y +
          "px;background:" +
          ["#FF7A00", "#F4F1E8", "#FF9500"][i % 3] +
          ";clip-path:polygon(0 100%,50% 0,100% 0,50% 100%)";
        document.body.appendChild(d);
        const a = Math.random() * 6.28;
        const v = 50 + Math.random() * 130;
        d.animate(
          [
            { transform: "translate(0,0)", opacity: 1 },
            {
              transform:
                "translate(" +
                Math.cos(a) * v +
                "px," +
                (Math.sin(a) * v + 60) +
                "px) rotate(300deg)",
              opacity: 0,
            },
          ],
          { duration: 900 }
        ).onfinish = () => d.remove();
      }
    }

    /* GSAP ScrollTrigger helper — synced 1:1 with Lenis */
    const triggers: ScrollTrigger[] = [];
    function ST(el: HTMLElement | null, fn: (p: number) => void) {
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => fn(self.progress),
      });
      triggers.push(st);
      fn(st.progress);
    }

    /* Visibility tracking via IntersectionObserver (zero per-frame getBoundingClientRect) */
    const visibleIds = new Set<string>();
    const vio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).id;
          if (!id) return;
          if (entry.isIntersecting) visibleIds.add(id);
          else visibleIds.delete(id);
        });
      },
      { rootMargin: "120px 0px", threshold: 0 }
    );
    ["s1", "s2", "s3", "s4", "s7", "s8", "s9"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) vio.observe(el);
    });
    function vis(id: string) {
      return visibleIds.has(id);
    }

    function cvs(id: string) {
      const c = $<HTMLCanvasElement>(id)!;
      const o = {
        c,
        x: c.getContext("2d")!,
        w: 0,
        h: 0,
        fit: () => {},
      };
      o.fit = () => {
        const d = Math.min(1.5, devicePixelRatio || 1);
        o.w = c.clientWidth;
        o.h = c.clientHeight;
        c.width = o.w * d;
        c.height = o.h * d;
        o.x.setTransform(d, 0, 0, d, 0, 0);
      };
      o.fit();
      return o;
    }

    /* nav label, magnets, reveals */
    const mags = $$(".mag");
    const updateMags = () => {
      if (!fine || !ptr.real) return;
      mags.forEach((m) => {
        const r = m.getBoundingClientRect();
        const dx = ptr.x - (r.left + r.width / 2);
        const dy = ptr.y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        m.style.transform =
          d < 110 ? "translate3d(" + dx * 0.3 + "px," + dy * 0.3 + "px,0)" : "";
      });
    };
    window.addEventListener("pointermove", updateMags, { passive: true });

    $$<HTMLElement>("section[data-n]").forEach((s) => {
      const nl = $("#nl");
      const label = s.dataset.n || "";
      const st = ScrollTrigger.create({
        trigger: s,
        start: "top center",
        end: "bottom center",
        onEnter: () => {
          if (nl) nl.textContent = label;
        },
        onEnterBack: () => {
          if (nl) nl.textContent = label;
        },
      });
      triggers.push(st);
    });

    const rio = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            rio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    $$(".rv").forEach((e) => rio.observe(e));

    /* 1 hero */
    const lg = $("#lg")!;
    const fl = $("#fl")!;
    const fo = $$(".fo");
    const bgm = $("#bgm")!;
    const px = $("#px")!;
    const spot = $("#spot")!;
    let p1 = 0;
    const sk = cvs("#sk");
    const SP: Array<{ x: number; y: number; s: number; v: number }> = [];
    for (let i = 0; i < 70; i++) {
      SP.push({
        x: Math.random(),
        y: Math.random(),
        s: Math.random() * 2 + 0.6,
        v: Math.random() * 0.0007 + 0.0002,
      });
    }
    ST($("#s1"), (p) => {
      p1 = p;
      const q = eio(rng(p, 0.06, 0.9));
      lg.style.transform = q === 0 ? "none" : "scale(" + Math.pow(46, q) + ")";
      lg.style.visibility = p > 0.985 ? "hidden" : "visible";
      fl.style.opacity = String(rng(p, 0.86, 0.99));
      const o = 1 - rng(p, 0, 0.1);
      fo.forEach((f) => {
        f.style.opacity = String(o);
      });
      spot.style.opacity = String(1 - rng(p, 0.4, 0.8));
    });

    fns.push(() => {
      if (!vis("s1")) return;
      const mxx = ptr.x / vw - 0.5;
      bgm.style.transform =
        "translate3d(" + mxx * -18 + "px," + p1 * -30 + "px,0) scale(" + (1.06 + p1 * 0.1) + ")";
      const a = (ptr.x / vw - 0.5) * (1 - rng(p1, 0, 0.15));
      const b = (ptr.y / vh - 0.5) * (1 - rng(p1, 0, 0.15));
      px.style.transform = "translate3d(" + a * -22 + "px," + b * -14 + "px,0)";
      spot.style.transform = "translate3d(" + ptr.x + "px," + ptr.y + "px,0)";
      const x = sk.x;
      const w = sk.w;
      const h = sk.h;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#FF9500";
      SP.forEach((sp) => {
        sp.y -= sp.v * (1 + Math.abs(ptr.vy) * 0.03);
        const px_ = sp.x * w;
        const py = sp.y * h;
        const dx = px_ - ptr.x;
        const dy = py - ptr.y;
        const d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) {
          sp.x += (dx / d) * 0.003;
          sp.y += (dy / d) * 0.003;
        }
        if (sp.y < -0.02) {
          sp.y = 1.02;
          sp.x = Math.random();
        }
        x.globalAlpha = 0.25 + 0.5 * Math.min(1, sp.y * 1.4);
        x.fillRect(sp.x * w, sp.y * h, sp.s, sp.s * 2.6);
      });
      x.globalAlpha = 1;
      ptr.vx *= 0.9;
      ptr.vy *= 0.9;
    });

    /* 2 what is */
    function wd(el: HTMLElement, str: string) {
      let h = "";
      str.split(" ").forEach((w) => {
        let c = "w";
        if (w[0] === "*") {
          c += " e";
          w = w.slice(1);
        } else if (w[0] === "~") {
          c += " k";
          w = w.slice(1);
        } else if (w[0] === "^") {
          c += " f";
          w = w.slice(1);
        }
        h += '<span class="' + c + '">' + w + "</span> ";
      });
      el.innerHTML = h;
      return $$(".w", el);
    }

    const lc = $("#lc")!;
    const dvl = $("#dvl")!;
    const s2sub = $("#s2sub")!;
    const fx2 = $("#fx2")!;
    const st2 = $("#st2")!;
    const s2 = $("#s2")!;
    let P2 = 0;
    let D2 = vw * 1.2;
    let clashed = 0;

    (() => {
      let b = "";
      for (let i = 0; i < 26; i++) {
        b +=
          '<i style="--h:' +
          (20 + Math.random() * 80) +
          "%;--d:" +
          (-Math.random() * 3).toFixed(2) +
          's"></i>';
      }
      $("#bars")!.innerHTML = b;
      const E = ["👎", "👍", "😬", "🤔", "🔥", "⭐", "😍", "🙄", "💸", "😮"];
      let r = "";
      for (let i = 0; i < 16; i++) {
        r +=
          '<span class="bub" style="left:' +
          (4 + Math.random() * 90).toFixed(1) +
          "%;--t:" +
          (7 + Math.random() * 6).toFixed(1) +
          "s;--d:" +
          (-Math.random() * 12).toFixed(1) +
          's">' +
          E[i % E.length] +
          "</span>";
      }
      $("#rx")!.innerHTML = r;
    })();

    const PW = wd(
      $("#para")!,
      "Risevolt is a high-stakes docu-reality business series that dissects India’s fastest-growing brands from two clashing perspectives: the ^cold ^boardroom ^math of a ^Business ^Titan and the *unfiltered *reality of the *Everyday *Indian *Consumer."
    );
    ST(s2, (p) => {
      P2 = p;
      if (p > 0.3 && !clashed) {
        clashed = 1;
        fx2.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 650 });
        st2.classList.remove("shake");
        void st2.offsetWidth;
        st2.classList.add("shake");
      }
      if (p < 0.2) clashed = 0;
      const o = rng(p, 0.34, 0.5);
      s2sub.style.opacity = String(0.35 + 0.65 * o);
      const u = rng(p, 0.42, 0.86) * PW.length;
      PW.forEach((w, i) => {
        const q = cl(u - i + 1);
        w.style.opacity = String(0.2 + 0.8 * q);
        if (w.classList.contains("e") || w.classList.contains("f")) {
          w.classList.toggle("on", q > 0.95);
        }
      });
    });

    fns.push((t) => {
      if (!vis("s2")) return;
      const W = vw;
      const H = vh;
      const k = H * 0.1;
      const sw = eo(rng(P2, 0.03, 0.32));
      const base = W * (1.2 - 0.7 * sw);
      const tg =
        fine && ptr.real ? cl(ptr.x / W, 0.2, 0.8) * W : W * (0.5 + 0.1 * Math.sin(t / 1800));
      const mix = rng(P2, 0.3, 0.42);
      const dt = base * (1 - mix) + (mix ? tg : base) * mix;
      if (Math.abs(dt - D2) < 0.15) return;
      D2 += (dt - D2) * 0.14;
      lc.style.clipPath =
        "polygon(" + (D2 + k) + "px 0,100% 0,100% 100%," + (D2 - k) + "px 100%)";
      dvl.style.left = D2 + "px";
    });

    /* 3 concept */
    const WS = wd($("#hk1")!, "Heck to grow your business rapidly without spending any penny").concat(
      wd(
        $("#hk2")!,
        "*The *Hook *(Zero-Rupee *Growth): Every episode puts a real business under the microscope to uncover raw, zero-budget growth hacks—proving that *jugaad, *sharp *positioning, and *consumer *psychology beat ~massive ~marketing ~budgets every time."
      )
    );
    const hk2 = $("#hk2")!;
    let p3 = 0;
    const s3 = $("#s3")!;
    ST(s3, (p) => {
      p3 = p;
      const u = rng(p, 0.04, 0.8) * WS.length;
      WS.forEach((w, i) => {
        const o = cl(u - i + 1);
        w.style.opacity = String(0.12 + 0.88 * o);
        if (w.classList.contains("e")) w.classList.toggle("on", o > 0.95);
      });
      hk2.style.setProperty("--k", String(rng(p, 0.72, 0.84)));
    });

    const cm = cvs("#cm");
    const NODES = [
      { n: "Jugaad", a: -2.5, r: 0.52, f: 0, c: 0 },
      { n: "Sharp positioning", a: -0.55, r: 0.46, f: 0, c: 0 },
      { n: "Consumer psychology", a: 1.75, r: 0.5, f: 0, c: 0 },
    ];
    let COINS: Array<{ x: number; y: number; s: number; vx: number; vy: number }> = [];
    const M = { lx: 0, ly: 0, win: 0, wt: 0, found: 0 };
    function mkCoins() {
      COINS = [];
      for (let i = 0; i < 130; i++) {
        const a = Math.random() * 6.28;
        const r = Math.sqrt(Math.random()) * 0.95;
        COINS.push({
          x: Math.cos(a) * r,
          y: Math.sin(a) * r,
          s: 0.025 + Math.random() * 0.035,
          vx: (Math.random() - 0.5) * 0.0006,
          vy: (Math.random() - 0.5) * 0.0006,
        });
      }
    }
    mkCoins();

    fns.push((t) => {
      if (!vis("s3")) return;
      const x = cm.x;
      const w = cm.w;
      const h = cm.h;
      if (!w) return;
      const R = Math.min(w, h) / 2 - 8;
      const cx = w / 2;
      const cy = h / 2;
      const rc = cm.c.getBoundingClientRect();
      const px_ = PX() - rc.left;
      const py = PY() - rc.top;
      const inside = fine && ptr.real && px_ > 0 && px_ < w && py > 0 && py < h;
      let tx: number;
      let ty: number;
      if (inside) {
        tx = px_;
        ty = py;
      } else {
        const nextNode = NODES.find((n) => !n.f);
        const nn = nextNode || NODES[Math.floor(t / 1100) % 3];
        const orb = Math.sin(t / 330) * R * 0.03;
        tx =
          p3 > 0.15 ? cx + Math.cos(nn.a) * nn.r * R + orb : cx + Math.cos(t / 1400) * R * 0.3;
        ty =
          p3 > 0.15 ? cy + Math.sin(nn.a) * nn.r * R + orb : cy + Math.sin(t / 1100) * R * 0.3;
      }
      if (!M.lx) {
        M.lx = cx;
        M.ly = cy;
      }
      const lSpeed = inside ? 0.14 : 0.11;
      M.lx += (tx - M.lx) * lSpeed;
      M.ly += (ty - M.ly) * lSpeed;
      const LR = R * 0.2;
      x.clearRect(0, 0, w, h);
      x.save();
      x.beginPath();
      x.arc(cx, cy, R, 0, 6.283);
      x.clip();
      x.fillStyle = "#0d0d10";
      x.fillRect(0, 0, w, h);
      const ca = (1 - M.win) * 1;
      COINS.forEach((c) => {
        c.x += c.vx;
        c.y += c.vy;
        if (c.x * c.x + c.y * c.y > 0.9) {
          c.vx *= -1;
          c.vy *= -1;
        }
        const X = cx + c.x * R;
        const Y = cy + c.y * R;
        const S = c.s * R;
        const dl = Math.hypot(X - M.lx, Y - M.ly);
        if (dl < LR + S) return;
        x.globalAlpha = ca;
        x.fillStyle = "rgba(168,163,152,.13)";
        x.strokeStyle = "rgba(168,163,152,.42)";
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(X, Y, S, 0, 6.283);
        x.fill();
        x.stroke();
        x.beginPath();
        x.arc(X, Y, S * 0.62, 0, 6.283);
        x.stroke();
      });
      x.globalAlpha = 1;
      let cnt = 0;
      NODES.forEach((n) => {
        const X = cx + Math.cos(n.a) * n.r * R;
        const Y = cy + Math.sin(n.a) * n.r * R;
        const d = Math.hypot(X - M.lx, Y - M.ly);
        if (!n.f) {
          if (d < LR * 0.85) {
            n.c = Math.min(1, n.c + 0.042);
            if (n.c >= 1) {
              n.f = 1;
              burst(rc.left + X, rc.top + Y, 18);
            }
          } else {
            n.c = Math.max(0, n.c - 0.01);
          }
          if (d < LR) {
            x.fillStyle = "#FF7A00";
            x.beginPath();
            x.arc(X, Y, 6, 0, 6.283);
            x.fill();
            x.strokeStyle = "#FF7A00";
            x.lineWidth = 3;
            x.beginPath();
            x.arc(X, Y, 16, -1.57, -1.57 + 6.283 * n.c);
            x.stroke();
          } else {
            x.fillStyle = "rgba(255,122,0," + (0.18 + 0.12 * Math.sin(t / 400 + n.a)) + ")";
            x.beginPath();
            x.arc(X, Y, 4, 0, 6.283);
            x.fill();
          }
        } else {
          cnt++;
          x.fillStyle = "rgba(255,122,0,.22)";
          x.beginPath();
          x.arc(X, Y, 14, 0, 6.283);
          x.fill();
          x.fillStyle = "#FF7A00";
          x.beginPath();
          x.arc(X, Y, 8, 0, 6.283);
          x.fill();
          x.font = "800 " + Math.max(11, R * 0.052) + "px " + hfFont;
          x.textAlign = "center";
          const tw = x.measureText(n.n.toUpperCase()).width + 22;
          x.fillStyle = "rgba(11,11,13,.9)";
          x.fillRect(X - tw / 2, Y - R * 0.12 - 12, tw, 24);
          x.fillStyle = "#FF7A00";
          x.fillText(n.n.toUpperCase(), X, Y - R * 0.12 + 5);
        }
      });
      M.found = cnt;
      if (cnt === 3) {
        M.win = Math.min(1, M.win + 0.02);
        M.wt++;
      } else if (M.win > 0 && !inside && M.wt > 400) {
        M.win = Math.max(0, M.win - 0.02);
        if (M.win === 0) {
          NODES.forEach((n) => {
            n.f = 0;
            n.c = 0;
          });
          M.wt = 0;
          mkCoins();
        }
      }
      x.restore();
      if (M.win > 0) {
        x.save();
        x.globalAlpha = M.win;
        x.textAlign = "center";
        x.fillStyle = "rgba(255,122,0,.14)";
        x.strokeStyle = "#FF7A00";
        x.lineWidth = 3;
        x.font = "800 " + R * 1.15 + "px " + hfFont;
        x.fillText("0", cx, cy + R * 0.4);
        x.strokeText("0", cx, cy + R * 0.4);
        x.fillStyle = "#F4F1E8";
        x.font = "800 " + R * 0.065 + "px " + hfFont;
        x.fillText("ZERO-RUPEE GROWTH", cx, cy + R * 0.72);
        x.restore();
      }
      x.strokeStyle = "rgba(244,241,232,.25)";
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, R, 0, 6.283);
      x.stroke();
      if (M.win < 0.6) {
        x.strokeStyle = "#F4F1E8";
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(M.lx, M.ly, LR, 0, 6.283);
        x.stroke();
        x.strokeStyle = "rgba(244,241,232,.5)";
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(M.lx - LR - 8, M.ly);
        x.lineTo(M.lx - LR + 10, M.ly);
        x.moveTo(M.lx + LR - 10, M.ly);
        x.lineTo(M.lx + LR + 8, M.ly);
        x.moveTo(M.lx, M.ly - LR - 8);
        x.lineTo(M.lx, M.ly - LR + 10);
        x.moveTo(M.lx, M.ly + LR - 10);
        x.lineTo(M.lx, M.ly + LR + 8);
        x.stroke();
      }
      const mc = $("#mc");
      if (mc) mc.textContent = String(cnt);
    });

    /* 4 positioning */
    const IN = INDIA_SOI_POLY;
    const T1 = [
      [77.2, 28.6], [72.9, 19.1], [88.4, 22.6], [80.3, 13.1], [77.6, 13], [78.5, 17.4],
    ];
    const T2 = [
      [75.8, 26.9], [80.9, 26.8], [72.6, 23], [73.9, 18.5], [75.9, 22.7], [85.1, 25.6],
      [79.1, 21.1], [77.4, 23.3], [76.8, 30.7], [76.3, 10], [77, 11], [72.8, 21.2],
      [91.7, 26.1], [85.8, 20.3], [83.3, 17.7], [85.3, 23.4],
    ];
    const c4 = cvs("#cv4");
    const s4 = $("#s4")!;
    interface MapDot {
      x: number;
      y: number;
      t: number;
      r: number;
      sec: boolean;
      sp: number;
    }
    let DT: MapDot[] = [];
    const a4 = [0, 0, 0];
    const tip = $("#tip")!;
    let hovG = -1;
    const gbs = $$(".gb");

    function inpoly(x: number, y: number) {
      let c = false;
      for (let i = 0, j = IN.length - 1; i < IN.length; j = i++) {
        const xi = IN[i][0];
        const yi = IN[i][1];
        const xj = IN[j][0];
        const yj = IN[j][1];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    }

    function mk4() {
      DT = [];
      const w = c4.w;
      const h = c4.h;
      if (!w) return;
      const sc = Math.min(w / 27.4, h / 30.2) * 0.94;
      const ox = (w - 27.4 * sc) / 2;
      const oy = (h - 30.2 * sc) / 2;
      function P(lo: number, la: number) {
        return [ox + (lo - 68.1) * 0.92 * sc, oy + (37.5 - la) * sc];
      }
      const sp = Math.max(7, Math.round(sc * 0.52));
      const c1 = T1.map((a) => P(a[0], a[1]));
      const c2 = T2.map((a) => P(a[0], a[1]));
      for (let y = oy; y < oy + 30.2 * sc; y += sp) {
        for (
          let x = ox + (Math.round((y - oy) / sp) % 2 ? sp / 2 : 0);
          x < ox + 27.4 * sc;
          x += sp
        ) {
          const lo = 68.1 + (x - ox) / (0.92 * sc);
          const la = 37.5 - (y - oy) / sc;
          if (!inpoly(lo, la)) continue;
          let d1 = 1e9;
          let d2 = 1e9;
          c1.forEach((c) => {
            d1 = Math.min(d1, Math.hypot(c[0] - x, c[1] - y));
          });
          c2.forEach((c) => {
            d2 = Math.min(d2, Math.hypot(c[0] - x, c[1] - y));
          });
          DT.push({
            x,
            y,
            t: d1 < sp * 2.1 ? 1 : d2 < sp * 2.4 ? 2 : 3,
            r: Math.random(),
            sec: Math.random() < 0.3,
            sp,
          });
        }
      }
    }
    mk4();

    const gbCleanups: Array<() => void> = [];
    gbs.forEach((el, i) => {
      const onEnter = () => {
        hovG = i;
      };
      const onLeave = () => {
        hovG = -1;
      };
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
      gbCleanups.push(() => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      });
    });

    ST(s4, (p) => {
      a4[0] = rng(p, 0.1, 0.34);
      a4[1] = rng(p, 0.42, 0.6);
      a4[2] = rng(p, 0.7, 0.9);
      gbs.forEach((g, i) => g.classList.toggle("on", a4[i] > 0.02));
      const ag = $("#ag")!;
      ag.style.opacity = String(a4[0]);
      ag.style.transform = "translate3d(0," + (1 - a4[0]) * 20 + "px,0)";
      $("#dhw")!.style.opacity = String(a4[2] * 0.3);
    });

    fns.push((t) => {
      if (!vis("s4")) return;
      const x = c4.x;
      const w = c4.w;
      const h = c4.h;
      const r = c4.c.getBoundingClientRect();
      const px_ = PX() - r.left;
      const py = PY() - r.top;
      let near: MapDot | null = null;
      let nd = 16;
      if (!w) return;
      if (!DT.length) mk4();
      x.clearRect(0, 0, w, h);
      const wave = a4[2] > 0 ? (t / 1400) % 1 : -1;
      const mr = Math.hypot(w, h) * 0.6;
      for (let i = 0; i < DT.length; i++) {
        const d = DT[i];
        const sp = d.sp;
        const base = sp * 0.2;
        let col = "rgba(244,241,232,.15)";
        let sz = base;
        const hi = hovG === 0 ? 1 : 0;
        const tier = d.t;
        let l =
          tier === 1
            ? rng(a4[0], 0, 0.35)
            : tier === 2
              ? rng(a4[0], 0.25, 0.65)
              : rng(a4[0], 0.55, 1);
        l = Math.max(l, hi);
        const on = l > d.r * 0.9 && l > 0;
        if (on) {
          sz = tier === 1 ? sp * 0.5 : tier === 2 ? sp * 0.34 : sp * 0.26;
          col = "rgba(255,122,0," + (0.55 + 0.45 * l) + ")";
        }
        if (d.sec && (a4[1] > d.r || hovG === 1)) {
          col = "rgba(244,241,232,.95)";
          sz = Math.max(sz, sp * 0.3);
        }
        if (wave >= 0 && (on || (d.sec && a4[1] > d.r))) {
          const dd = Math.abs(Math.hypot(d.x - w / 2, d.y - h / 2) - wave * mr);
          if (dd < sp * 3.4) {
            const k = 1 - dd / (sp * 3.4);
            sz += k * sp * 0.28;
            col = "rgba(255," + (122 + k * 100) + "," + k * 160 + ",1)";
          }
        }
        const dx = d.x - px_;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < 80) sz *= 1 + (1 - dist / 80) * 0.9;
        if (dist < nd) {
          nd = dist;
          near = d;
        }
        x.fillStyle = col;
        x.beginPath();
        x.arc(d.x, d.y, sz, 0, 6.283);
        x.fill();
      }
      if (near && fine && ptr.real) {
        const g =
          near.sec && a4[1] > near.r
            ? "Secondary"
            : a4[0] > 0
              ? "Primary (18–35)"
              : "India";
        tip.textContent = "Tier " + near.t + (a4[0] > 0 ? " · " + g : "");
        tip.style.left = near.x + "px";
        tip.style.top = near.y + "px";
        tip.style.opacity = "1";
      } else {
        tip.style.opacity = "0";
      }
    });

    /* 5 pilot */
    const D = [0, 30, 90, 150, 180];
    const fr5 = $$("#mon .fr");
    const cp = $$(".cp");
    const sg = $$("#bar5 .sg i");
    let ci5 = -1;
    const s5 = $("#s5")!;
    ST(s5, (p) => {
      const t = rng(p, 0.06, 0.94) * 180;
      const i = t >= 150 ? 3 : t >= 90 ? 2 : t >= 30 ? 1 : 0;
      $("#ph")!.style.left = (t / 180) * 100 + "%";
      sg.forEach((s, j) => {
        s.style.transform = "scaleX(" + cl((t - D[j]) / (D[j + 1] - D[j])) + ")";
      });
      $("#tcs")!.textContent =
        Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") + " / 3:00";
      fr5.forEach((f, j) => {
        f.style.transform =
          "scale(" + (1.02 + (j === i ? 0.1 * cl((t - D[i]) / (D[i + 1] - D[i])) : 0)) + ")";
      });
      if (i !== ci5) {
        ci5 = i;
        fr5.forEach((f, j) => f.classList.toggle("on", j === i));
        cp.forEach((c, j) => c.classList.toggle("on", j === i));
      }
    });

    let dr = 0;
    const bar5 = $("#bar5")!;
    function sc5(e: PointerEvent) {
      const b = bar5.getBoundingClientRect();
      const q = 0.06 + cl((e.clientX - b.left) / b.width) * 0.88;
      const y = s5.offsetTop + q * (s5.offsetHeight - vh);
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else scrollTo(0, y);
    }
    const onBar5Down = (e: PointerEvent) => {
      dr = 1;
      bar5.setPointerCapture(e.pointerId);
      sc5(e);
    };
    const onBar5Move = (e: PointerEvent) => {
      if (dr) sc5(e);
    };
    const onBar5Up = () => {
      dr = 0;
    };
    bar5.addEventListener("pointerdown", onBar5Down);
    bar5.addEventListener("pointermove", onBar5Move);
    bar5.addEventListener("pointerup", onBar5Up);

    /* 6 acts */
    const trk = $("#trk")!;
    const N6 = $$(".ap", trk).length;
    const ets = $$("#et i");
    const scan = $("#scan")!;
    const a2 = $("#a2")!;
    const b1 = $("#b1")!;
    const b2 = $("#b2")!;
    const fx = $("#fx")!;
    const fp = $<SVGPathElement>("#fp")!;
    const dyn = $("#dy")!;
    ST($("#s6"), (p) => {
      const f = p * (N6 - 1);
      trk.style.transform = "translate3d(" + -f * vw + "px,0,0)";
      function q(i: number) {
        return cl((f - i + 1) / 0.85);
      }
      scan.style.top = rng(f, 0.4, 1.6) * 100 + "%";
      const q2 = q(2);
      a2.style.opacity = String(0.3 + 0.7 * q2);
      a2.style.transform = "scale(" + (1.15 - 0.1 * q2) + ")";
      const q3 = eo(q(3));
      b1.style.transform = "translate3d(" + -(1 - q3) * 115 + "%,0,0)";
      b2.style.transform = "translate3d(" + (1 - q3) * 115 + "%,0,0)";
      fx.style.opacity = String(q3 > 0.96 ? (1 - q3) * 25 : 0);
      const q4 = q(4);
      fp.style.strokeDashoffset = String(1 - eo(q4));
      dyn.textContent = String(Math.round(q4 * 30));
      const on = Math.floor(p * 8.999);
      ets.forEach((e, i) => e.classList.toggle("on", i <= on && p > 0.02));
    });

    /* 7 distribution */
    const c7 = cvs("#cv7");
    const s7 = $("#s7")!;
    interface Node7 {
      n: string;
      x: number;
      y: number;
      h?: boolean;
    }
    const N7: { pl: Node7[]; o: { x: number; y: number; p: number }; ty: Node7[] } = {
      pl: [],
      o: { x: 0, y: 0, p: 0 },
      ty: [],
    };
    const pt7: Array<{ x: number; y: number; vx: number; vy: number; b: number }> = [];
    let p7 = 0;
    let L7 = 0;
    const ac7 = [0, 0, 0, 0, 0];

    function lay7() {
      const w = c7.w;
      const h = c7.h;
      const m = w < 860;
      N7.pl = [0, 1, 2].map((a) => ({
        n: ["Instagram Reels", "YouTube Shorts", "LinkedIn"][a],
        x: w * (m ? 0.2 : 0.55),
        y: h * (m ? 0.6 + a * 0.13 : 0.28 + a * 0.22),
      }));
      N7.o = { x: w * (m ? 0.8 : 0.9), y: h * (m ? 0.73 : 0.5), p: 0 };
      N7.ty = [
        { n: "Founders / Tycoons", x: w * (m ? 0.5 : 0.74), y: h * (m ? 0.58 : 0.12) },
        { n: "Founders / Tycoons", x: w * (m ? 0.5 : 0.74), y: h * (m ? 0.92 : 0.88) },
      ];
    }
    lay7();
    ST(s7, (p) => {
      p7 = p;
    });
    function emit(n: Node7, big: number) {
      const a = Math.random() * 6.28;
      pt7.push({ x: n.x, y: n.y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5, b: big });
    }
    fns.push((t) => {
      if (!vis("s7")) return;
      const dt = Math.min(50, t - (L7 || t));
      L7 = t;
      const x = c7.x;
      const w = c7.w;
      const h = c7.h;
      const r = c7.c.getBoundingClientRect();
      const px_ = PX() - r.left;
      const py = PY() - r.top;
      const O = N7.o;
      if (!w) return;
      x.clearRect(0, 0, w, h);
      x.setLineDash([6, 9]);
      x.strokeStyle = "rgba(255,122,0,.22)";
      x.lineWidth = 1.5;
      N7.pl.concat(N7.ty).forEach((n) => {
        x.beginPath();
        x.moveTo(n.x, n.y);
        x.quadraticCurveTo((n.x + O.x) / 2, (n.y + O.y) / 2, O.x, O.y);
        x.stroke();
      });
      x.setLineDash([]);
      N7.pl.forEach((n, i) => {
        ac7[i] += (dt * (9 + p7 * 8)) / 1000;
        while (ac7[i] >= 1 && pt7.length < 340) {
          emit(n, 0);
          ac7[i]--;
        }
        if (ac7[i] > 3) ac7[i] = 0;
      });
      N7.ty.forEach((n, i) => {
        const d = Math.hypot(px_ - n.x, py - n.y);
        n.h = d < 80;
        ac7[3 + i] += (dt * (n.h ? 60 : 1.6)) / 1000;
        while (ac7[3 + i] >= 1 && pt7.length < 380) {
          emit(n, 1);
          ac7[3 + i]--;
        }
        if (ac7[3 + i] > 3) ac7[3 + i] = 0;
      });
      x.lineCap = "round";
      for (let i = pt7.length - 1; i >= 0; i--) {
        const p = pt7[i];
        const ddx = O.x - p.x;
        const ddy = O.y - p.y;
        const d = Math.hypot(ddx, ddy) || 1;
        p.vx += (ddx / d) * 0.3;
        p.vy += (ddy / d) * 0.3;
        const qx = px_ - p.x;
        const qy = py - p.y;
        const qd = Math.hypot(qx, qy) || 1;
        if (qd < 160) {
          p.vx += (qx / qd) * 0.5 - (qy / qd) * 0.4;
          p.vy += (qy / qd) * 0.5 + (qx / qd) * 0.4;
        }
        p.vx *= 0.95;
        p.vy *= 0.95;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 10) {
          p.vx *= 10 / sp;
          p.vy *= 10 / sp;
        }
        p.x += p.vx;
        p.y += p.vy;
        x.strokeStyle = p.b ? "#F4F1E8" : "#FF7A00";
        x.lineWidth = p.b ? 4 : 2.5;
        x.beginPath();
        x.moveTo(p.x - p.vx * 3.5, p.y - p.vy * 3.5);
        x.lineTo(p.x, p.y);
        x.stroke();
        if (d < 26) {
          pt7.splice(i, 1);
          O.p = 1;
        }
      }
      O.p *= 0.92;
      x.textAlign = "center";
      N7.pl.forEach((n) => {
        x.fillStyle = "#1A1A1A";
        x.strokeStyle = "#FF7A00";
        x.lineWidth = 3;
        x.beginPath();
        x.arc(n.x, n.y, 13, 0, 6.3);
        x.fill();
        x.stroke();
        x.fillStyle = "#FF7A00";
        x.beginPath();
        x.arc(n.x, n.y, 5, 0, 6.3);
        x.fill();
        x.font = "700 12px " + moFont;
        x.fillStyle = "#F4F1E8";
        x.fillText(n.n.toUpperCase(), n.x, n.y - 24);
      });
      N7.ty.forEach((n) => {
        const g = n.h ? 1.35 : 1;
        x.fillStyle = "rgba(244,241,232,.18)";
        x.beginPath();
        x.arc(n.x, n.y, 26 * g, 0, 6.3);
        x.fill();
        x.fillStyle = "#F4F1E8";
        x.beginPath();
        x.arc(n.x, n.y, 18 * g, 0, 6.3);
        x.fill();
        x.strokeStyle = "#FF7A00";
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(n.x, n.y, 30 * g, 0, 6.3);
        x.stroke();
        x.fillStyle = "#F4F1E8";
        x.font = "700 12px " + moFont;
        x.fillText(n.n.toUpperCase(), n.x, n.y + (n.y < h / 2 ? 58 : -46));
      });
      const rr = 40 + O.p * 18;
      x.fillStyle = "rgba(255,122,0,.18)";
      x.beginPath();
      x.arc(O.x, O.y, rr + 14, 0, 6.3);
      x.fill();
      x.fillStyle = "#FF7A00";
      x.beginPath();
      x.arc(O.x, O.y, rr, 0, 6.3);
      x.fill();
      x.strokeStyle = "rgba(255,122,0,.45)";
      x.lineWidth = 2;
      for (let k = 0; k < 2; k++) {
        x.beginPath();
        x.arc(O.x, O.y, rr + 16 + k * 16 + Math.sin(t / 300 + k) * 4, 0, 6.3);
        x.stroke();
      }
      x.fillStyle = "#0B0B0D";
      x.font = "800 15px " + hfFont;
      x.fillText("OTT", O.x, O.y + 5);
      x.fillStyle = "#F4F1E8";
      x.font = "700 12px " + moFont;
      x.fillText("OTT APP", O.x, O.y + rr + 52);
    });

    /* 8 viewership */
    const c8 = cvs("#cv8");
    const s8 = $("#s8")!;
    let dots: Array<{ x: number; y: number; r: number; ph: number }> = [];
    let f8 = 0;
    const n8 = $("#n8")!;
    function mk8() {
      dots = [];
      const s = c8.w < 700 ? 18 : 24;
      for (let y = s / 2; y < c8.h; y += s) {
        for (let x = s / 2; x < c8.w; x += s) {
          dots.push({ x, y, r: Math.random(), ph: Math.random() * 6.28 });
        }
      }
    }
    mk8();
    ST(s8, (p) => {
      f8 = eo(rng(p, 0.08, 0.82));
      n8.textContent = Math.round(100 * f8) + "M+";
    });
    fns.push((t) => {
      if (!vis("s8")) return;
      const x = c8.x;
      const w = c8.w;
      const h = c8.h;
      const r = c8.c.getBoundingClientRect();
      const px_ = PX() - r.left;
      const py = PY() - r.top;
      if (!w) return;
      x.clearRect(0, 0, w, h);
      const tk = Math.floor(t / 380);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const ddx = d.x - px_;
        const ddy = d.y - py;
        const dd = Math.hypot(ddx, ddy) || 1;
        const on = d.r < f8;
        const k = dd < 130 ? 1 - dd / 130 : 0;
        const ox = k ? (ddx / dd) * k * 16 : 0;
        const oy = k ? (ddy / dd) * k * 16 : 0;
        const fl_ = on && (i * 7 + tk * 13) % 41 === 0;
        let s: number;
        if (on) {
          s = 3.4 + 1.5 * Math.sin(t / 520 + d.ph) + k * 5 + (fl_ ? 4 : 0);
          x.fillStyle = fl_
            ? "#F4F1E8"
            : "rgba(255," +
              (110 + Math.floor(60 * Math.sin(t / 700 + d.ph) + 30)) +
              ",0," +
              (0.62 + 0.38 * Math.sin(t / 600 + d.ph)) +
              ")";
        } else {
          s = 1.5 + k * 4;
          x.fillStyle = "rgba(244,241,232," + (0.09 + k * 0.25) + ")";
        }
        x.beginPath();
        x.arc(d.x + ox, d.y + oy, s / 2, 0, 6.283);
        x.fill();
      }
    });

    /* 9 why */
    const c9 = cvs("#cv9");
    fns.push((t) => {
      if (!vis("s9")) return;
      const x = c9.x;
      const w = c9.w;
      const h = c9.h;
      const r = c9.c.getBoundingClientRect();
      const inside =
        ptr.real && ptr.x > r.left && ptr.x < r.right && ptr.y > r.top - 90 && ptr.y < r.bottom + 90;
      const gx = inside ? PX() - r.left : w * (0.5 + 0.32 * Math.sin(t / 1700));
      const m = h / 2;
      x.clearRect(0, 0, w, h);
      x.lineWidth = 2.5;
      x.lineJoin = "round";
      x.strokeStyle = "#a8a398";
      x.beginPath();
      for (let i = 0; i <= gx; i += 3) {
        const y = m + Math.sin(i * 0.03 + t / 700) * 5;
        if (i) x.lineTo(i, y);
        else x.moveTo(i, y);
      }
      x.stroke();
      x.strokeStyle = "#FF7A00";
      x.beginPath();
      for (let j = gx; j <= w; j += 3) {
        const a = Math.abs(Math.sin(j * 0.012 + t / 500));
        const y2 = m + Math.sin(j * 0.09 + t / 90) * h * 0.42 * Math.pow(a, 2.4);
        if (j === gx) x.moveTo(j, y2);
        else x.lineTo(j, y2);
      }
      x.stroke();
      x.strokeStyle = "rgba(244,241,232,.5)";
      x.setLineDash([4, 5]);
      x.beginPath();
      x.moveTo(gx, 0);
      x.lineTo(gx, h);
      x.stroke();
      x.setLineDash([]);
    });

    const slots = $$("#eb .sl");
    let filled = 0;
    const chipCleanups: Array<() => void> = [];
    $$(".chip").forEach((ch) => {
      let sx = 0;
      let sy = 0;
      let dr2 = 0;
      const onDown = (e: PointerEvent) => {
        dr2 = 1;
        ch.setPointerCapture(e.pointerId);
        ch.classList.add("dg");
        sx = e.clientX;
        sy = e.clientY;
        ch.style.transition = "none";
      };
      const onMove = (e: PointerEvent) => {
        if (!dr2) return;
        ch.style.transform =
          "translate3d(" +
          (e.clientX - sx) +
          "px," +
          (e.clientY - sy) +
          "px,0) rotate(" +
          (e.clientX - sx) * 0.04 +
          "deg)";
      };
      const onUp = () => {
        if (!dr2) return;
        dr2 = 0;
        ch.classList.remove("dg");
        const r = ch.getBoundingClientRect();
        const cx_ = r.left + r.width / 2;
        const cy_ = r.top + r.height / 2;
        let hit: HTMLElement | null = null;
        slots.forEach((s) => {
          if (s.dataset.f) return;
          const b = s.getBoundingClientRect();
          if (cx_ > b.left - 14 && cx_ < b.right + 14 && cy_ > b.top - 40 && cy_ < b.bottom + 40) {
            hit = s;
          }
        });
        if (hit) {
          const target = hit as HTMLElement;
          target.dataset.f = "1";
          target.classList.add("s");
          target.textContent = ch.dataset.s || "";
          ch.classList.add("gone");
          filled++;
          if (filled === 3) {
            $("#eb")!.classList.add("ok");
          }
        } else {
          ch.style.transition = "transform .6s cubic-bezier(.3,1.6,.5,1)";
          ch.style.transform = "";
        }
      };
      ch.addEventListener("pointerdown", onDown);
      ch.addEventListener("pointermove", onMove);
      ch.addEventListener("pointerup", onUp);
      chipCleanups.push(() => {
        ch.removeEventListener("pointerdown", onDown);
        ch.removeEventListener("pointermove", onMove);
        ch.removeEventListener("pointerup", onUp);
      });
    });

    /* anchors, resize */
    const anchorCleanups: Array<() => void> = [];
    $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      const onClick = (e: MouseEvent) => {
        const href = a.getAttribute("href");
        if (!href) return;
        const t = $(href);
        if (!t) return;
        e.preventDefault();
        const y = t.getBoundingClientRect().top + scrollY;
        if (lenis) {
          lenis.scrollTo(y, {
            duration: 1.4,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
        } else {
          scrollTo({ top: y, behavior: "smooth" });
        }
      };
      a.addEventListener("click", onClick);
      anchorCleanups.push(() => a.removeEventListener("click", onClick));
    });

    const onResize = () => {
      vw = innerWidth;
      vh = innerHeight;
      [sk, c7, c8, c9, c4, cm].forEach((c) => c.fit());
      lay7();
      mk8();
      mk4();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    /* Unified GSAP ticker driving Lenis + all canvas/cursor loops */
    gsap.ticker.lagSmoothing(0);
    const tickerFn = (time: number) => {
      const t = time * 1000;
      if (lenis) lenis.raf(t);
      for (let i = 0; i < fns.length; i++) fns[i](t);
    };
    gsap.ticker.add(tickerFn);
    ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      gsap.ticker.remove(tickerFn);
      triggers.forEach((st) => st.kill());
      if (lenis) lenis.destroy();
      vio.disconnect();
      rio.disconnect();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointermove", updateMags);
      window.removeEventListener("resize", onResize);
      bar5.removeEventListener("pointerdown", onBar5Down);
      bar5.removeEventListener("pointermove", onBar5Move);
      bar5.removeEventListener("pointerup", onBar5Up);
      gbCleanups.forEach((fn) => fn());
      chipCleanups.forEach((fn) => fn());
      anchorCleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      <div id="pb" />
      <nav>
        <a href="#s1" aria-label="Risevolt home" data-cur="Top">
          <img src="/images/risevolt-logo.webp" alt="Risevolt" />
        </a>
        <span id="nl">01 / Risevolt</span>
        <a className="btn mag" href="#s5" data-cur="Go">
          Watch the pilot
        </a>
      </nav>

      <section id="s1" className="tall" data-n="01 / Risevolt" style={{ height: "320vh" }}>
        <div className="stg">
          <div className="bgm hi" id="bgm" />
          <div className="vg" />
          <div className="spot" id="spot" />
          <canvas id="sk" />
          <div className="px" id="px">
            <div className="lgw">
              <div id="lg" role="img" aria-label="Risevolt">
                <svg viewBox="368 221 1860 355" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#FF9500" />
                      <stop offset=".55" stopColor="#FF5E00" />
                      <stop offset="1" stopColor="#C2410C" />
                    </linearGradient>
                  </defs>
                  <polygon points="368,576 611,377 687,377 687,457 535,576" fill="url(#gg)" />
                  <polygon points="719,330 862,221 862,409 719,516" fill="url(#gg)" />
                </svg>
                <img
                  className="lg-wordmark"
                  src="/images/risevolt-wordmark.webp"
                  alt=""
                />
              </div>
            </div>
          </div>
          <div className="hl fo">
            <p className="show">THE SHOW</p>
            <p className="tag">Ideas. People. Business. A brighter tomorrow.</p>
          </div>
          <div className="scr fo">
            SCROLL
            <i />
          </div>
          <div className="fl" id="fl" />
        </div>
      </section>

      <section
        id="s2"
        className="tall"
        data-n="02 / What is Risevolt"
        style={{ height: "360vh" }}
      >
        <div className="stg" id="st2">
          <div className="ly lt" id="lt">
            <div className="bars" id="bars" />
            <svg className="cline" viewBox="0 0 400 160" preserveAspectRatio="none">
              <path
                pathLength={1}
                d="M0 140 L40 120 L80 128 L130 80 L180 96 L230 50 L290 66 L340 20 L400 8"
              />
            </svg>
            <div className="lab labT">
              <small>The cold boardroom math</small>
              <b>The Business Titan</b>
            </div>
            <svg
              className="pack"
              viewBox="0 0 240 320"
              fill="none"
              stroke="#F4F1E8"
              strokeWidth={1.6}
              strokeLinejoin="round"
            >
              <path d="M30 90H150V300H30Z" />
              <path d="M150 90L210 60V270L150 300" />
              <path d="M30 90L90 60H210L150 90" />
              <path d="M90 60V270L30 300" strokeDasharray="4 5" />
              <path d="M90 270H210" strokeDasharray="4 5" />
              <g stroke="#FF7A00" strokeWidth={2}>
                <path d="M12 90V300M6 90H18M6 300H18" />
                <path d="M30 314H150M30 308V320M150 308V320" />
                <path d="M222 60V270M216 60H228M216 270H228" />
              </g>
              <g fill="#FF7A00" stroke="none">
                <circle cx={30} cy={90} r={3.5} />
                <circle cx={150} cy={90} r={3.5} />
                <circle cx={210} cy={60} r={3.5} />
                <circle cx={150} cy={300} r={3.5} />
                <circle cx={30} cy={300} r={3.5} />
              </g>
              <path d="M90 195H210M90 150V240" strokeDasharray="2 5" stroke="#FF7A00" />
            </svg>
          </div>
          <div className="ly lc" id="lc">
            <div className="rx" id="rx" />
            <div className="lab labC">
              <small>The unfiltered reality</small>
              <b>The Everyday Indian Consumer</b>
            </div>
            <svg
              className="pack"
              viewBox="0 0 240 320"
              stroke="#0B0B0D"
              strokeWidth={5}
              strokeLinejoin="round"
            >
              <path d="M30 90H150V300H30Z" fill="#F4F1E8" />
              <path d="M150 90L210 60V270L150 300Z" fill="#d3cdbd" />
              <path d="M30 90L90 60H210L150 90Z" fill="#fffaf0" />
              <rect x={30} y={150} width={120} height={58} fill="#FF7A00" />
              <g
                stroke="none"
                fill="#0B0B0D"
                transform="translate(52 160) scale(.1) translate(-368 -221)"
              >
                <polygon points="368,576 611,377 687,377 687,457 535,576" />
                <polygon points="719,330 862,221 862,409 719,516" />
              </g>
              <path d="M46 240H134M46 258H110" strokeWidth={6} strokeLinecap="round" />
            </svg>
          </div>
          <i className="dvl" id="dvl" />
          <div className="c2t">
            <span className="tg">02</span>
            <h2>
              <span>What is Risevolt</span>
            </h2>
            <p className="sub" id="s2sub">
              A show that showcases the case studies of various businesses through the lenses of a
              business expert and a consumer.
            </p>
          </div>
          <div className="para glass" id="para" />
          <i className="fx2" id="fx2" />
        </div>
      </section>

      <section id="s3" className="tall" data-n="03 / Concept" style={{ height: "380vh" }}>
        <div className="stg pad">
          <div className="g3">
            <div>
              <span className="tg">03</span>
              <h2>
                <span>Concept</span>
              </h2>
              <p id="hk1" />
              <p id="hk2" />
            </div>
            <div className="mic">
              <canvas id="cm" data-cur="Explore" />
              <div className="mh" id="mh">
                <b id="mc">0</b> / 3 uncovered
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="s4" className="tall" data-n="04 / Positioning" style={{ height: "360vh" }}>
        <div className="stg pad">
          <div className="g4">
            <div className="l4">
              <span className="tg">04</span>
              <h2>
                <span>Positioning</span>
              </h2>
              <p className="sub">
                Aspired entrepreneurs, established business persons, Marketing students, anyone who
                likes to DHANDHA!
              </p>
              <div className="hd">Target Audience (The Dhandha Generation):</div>
              <div className="gbs">
                <div className="gb">
                  <b>Primary (18–35):</b>
                  <p>Tier 1, 2 &amp; 3 hustlers, aspiring founders, and Shark Tank India fans.</p>
                </div>
                <div className="gb">
                  <b>Secondary:</b>
                  <p>SME owners, family-run businesses, and management students.</p>
                </div>
                <div className="gb">
                  <b>Cultural Hook:</b>
                  <p>
                    Celebrates the unapologetic Indian obsession with Dhandha—making business
                    entertaining, aspirational, and accessible.
                  </p>
                </div>
              </div>
            </div>
            <div className="map">
              <canvas id="cv4" data-cur="Explore" />
              <div className="ag" id="ag">
                18–35<small>Primary</small>
              </div>
              <div className="key">
                <span>
                  <i style={{ width: 13, height: 13 }} />
                  Tier 1
                </span>
                <span>
                  <i style={{ width: 9, height: 9 }} />
                  Tier 2
                </span>
                <span>
                  <i style={{ width: 5, height: 5 }} />
                  Tier 3
                </span>
              </div>
              <div className="dhw" id="dhw">
                DHANDHA
              </div>
              <div className="tip" id="tip" />
            </div>
          </div>
        </div>
      </section>

      <section
        id="s5"
        className="tall"
        data-n="05 / Pitch / Pilot Video"
        style={{ height: "440vh" }}
      >
        <div className="stg pad">
          <div className="g5">
            <div className="l5">
              <span className="tg">05</span>
              <h2>
                <span>Pitch / Pilot Video</span>
              </h2>
              <div className="hd">The 3-Minute Sizzle Reel:</div>
              <div className="caps">
                <div className="cp on">
                  <b>0:00–0:30</b>
                  <p>
                    Fast-paced montage of founders sweating over real numbers + consumers brutally
                    rejecting their product.
                  </p>
                </div>
                <div className="cp">
                  <b>0:30–1:30</b>
                  <p>The clash between the Expert (profit focus) and the Consumer (value focus).</p>
                </div>
                <div className="cp">
                  <b>1:30–2:30</b>
                  <p>The “Zero-Penny Hack” reveal and the dramatic turnaround.</p>
                </div>
                <div className="cp">
                  <b>2:30–3:00</b>
                  <p>High-energy cliffhanger.</p>
                </div>
              </div>
            </div>
            <div className="r5">
              <div className="mon" id="mon">
                <div
                  className="fr hi"
                  style={{ backgroundSize: "cover", backgroundPosition: "60% 70%" }}
                />
                <div
                  className="fr hi"
                  style={{ backgroundSize: "230%", backgroundPosition: "82% 26%" }}
                />
                <div
                  className="fr hi"
                  style={{ backgroundSize: "260%", backgroundPosition: "12% 78%" }}
                />
                <div
                  className="fr hi"
                  style={{ backgroundSize: "200%", backgroundPosition: "100% 38%" }}
                />
                <span className="rc">
                  <i />
                  REC
                </span>
                <div className="mt">PILOT VIDEO</div>
                <span className="tcs" id="tcs">
                  0:00 / 3:00
                </span>
              </div>
              <div className="bar5" id="bar5" data-cur="Drag">
                <div className="sg" style={{ flex: 30 }}>
                  <i />
                  <span>0:00–0:30</span>
                </div>
                <div className="sg" style={{ flex: 60 }}>
                  <i />
                  <span>0:30–1:30</span>
                </div>
                <div className="sg" style={{ flex: 60 }}>
                  <i />
                  <span>1:30–2:30</span>
                </div>
                <div className="sg" style={{ flex: 30 }}>
                  <i />
                  <span>2:30–3:00</span>
                </div>
                <i className="ph" id="ph" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="s6"
        className="tall"
        data-n="06 / Strategy (Show Format)"
        style={{ height: "620vh" }}
      >
        <div className="stg">
          <div className="et" id="et">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="trk" id="trk">
            <div className="ap ai">
              <div>
                <span className="tg">06</span>
                <h2>
                  <span>Strategy (Show Format)</span>
                </h2>
                <div className="hd">The 4-Act Episode Structure (35–40 Mins / 8 Episodes):</div>
                <div className="st">
                  <b>35–40</b>
                  <span>Mins</span>
                  <b>8</b>
                  <span>Episodes</span>
                </div>
              </div>
            </div>
            <div className="ap">
              <div className="av">
                <div className="xh" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    d="M0 52 L30 50 L60 54 L100 51"
                    fill="none"
                    stroke="#F4F1E8"
                    strokeWidth=".8"
                  />
                </svg>
                <i className="scan" id="scan" />
              </div>
              <div className="at">
                <span className="an">1</span>
                <h3>Act 1 (The Autopsy):</h3>
                <p>A struggling or plateauing brand enters the arena.</p>
              </div>
            </div>
            <div className="ap">
              <div className="av">
                <div
                  className="hi"
                  id="a2"
                  style={{
                    position: "absolute",
                    inset: "-10%",
                    backgroundSize: "190%",
                    backgroundPosition: "80% 28%",
                  }}
                />
              </div>
              <div className="at">
                <span className="an">2</span>
                <h3>Act 2 (Street Test):</h3>
                <p>Real consumers test the product blind—unfiltered and brutal.</p>
              </div>
            </div>
            <div className="ap">
              <div className="av">
                <div className="bl1" id="b1">
                  Expert
                </div>
                <div className="bl2" id="b2">
                  Consumer
                </div>
                <i className="fx" id="fx" />
              </div>
              <div className="at">
                <span className="an">3</span>
                <h3>Act 3 (Boardroom Clash):</h3>
                <p>The Expert and Consumer advocate debate what is broken.</p>
              </div>
            </div>
            <div className="ap">
              <div className="av">
                <div className="xh" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path
                    className="fp"
                    id="fp"
                    pathLength={1}
                    d="M0 92 C20 90 30 82 45 66 S75 28 100 6"
                  />
                </svg>
                <div className="dy">
                  <small>IMPACT</small>
                  <span id="dy">0</span> <small style={{ display: "inline" }}>/ 30</small>
                </div>
              </div>
              <div className="at">
                <span className="an">4</span>
                <h3>Act 4 (The Zero-Cost Pivot):</h3>
                <p>Implementing one zero-rupee hack and tracking the 30-day impact.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="s7"
        className="tall"
        data-n="07 / Distribution Strategy"
        style={{ height: "230vh" }}
      >
        <div className="stg">
          <canvas id="cv7" data-cur="Steer" />
          <div className="c7">
            <div>
              <span className="tg">07</span>
              <h2 style={{ marginBottom: 8 }}>
                <span>Distribution Strategy</span>
              </h2>
            </div>
            <p className="sub" style={{ margin: 0 }}>
              Short form content redirection from multiple sources. Videos that attract the
              traction from the established business tycoons
            </p>
            <div className="hd" style={{ margin: "4px 0 0" }}>
              360° Funnel &amp; Tycoon Amplification:
            </div>
            <div className="glass">
              <p className="bd">
                <strong>Hook Clips:</strong> 60-second fiery debates (“Expert vs. Consumer”) seeded
                on Instagram Reels, YouTube Shorts, and LinkedIn to drive traffic to the OTT app.
              </p>
            </div>
            <div className="glass">
              <p className="bd">
                <strong>B2B Virality:</strong> Featuring cameo appearances and reactions from
                recognizable Indian founders/tycoons who share episodes with their built-in
                audiences.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="s8"
        className="tall"
        data-n="08 / Viewership Assumption"
        style={{ height: "270vh" }}
      >
        <div className="stg">
          <canvas id="cv8" data-cur="Touch" />
          <div className="c8">
            <span className="tg">08</span>
            <h2 style={{ marginBottom: 0 }}>
              <span>Viewership Assumption</span>
            </h2>
            <span id="n8">0M+</span>
            <div className="hd">Market Validation &amp; Projections:</div>
          </div>
          <div className="b8 glass">
            <ul className="pl">
              <li>
                Business reality content (Shark Tank India, Pitchers) has proven massive mainstream
                appeal beyond metro cities.
              </li>
              <li>
                Projected Reach: 100M+ organic impressions via short-form clips; high completion rates
                driven by relatable consumer reactions and actionable takeaways.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="s9" data-n="09 / Why Risevolt">
        <span className="tg">09</span>
        <h2>
          <span>Why Risevolt</span>
        </h2>
        <p className="sub">To learn nitty gritties of all business aspects</p>
        <div className="hd">Why Now &amp; Why OTT:</div>
        <div className="two">
          <div className="glass">
            <h3>Edutainment Gap</h3>
            <p className="bd">
              Audiences are tired of theoretical podcasts; they want real-world business case studies
              with dramatic tension.
            </p>
            <canvas id="cv9" data-cur="Move" />
            <div className="lbs">
              <span>Theoretical podcasts</span>
              <b>Dramatic tension</b>
            </div>
          </div>
          <div className="glass">
            <h3>Brand Integration Potential</h3>
            <p className="bd">
              Built-in avenues for fintech, SaaS, and B2B sponsors to integrate seamlessly into
              episodes.
            </p>
            <div className="chips">
              <button className="chip" data-s="Fintech" data-cur="Drag">
                Fintech
              </button>
              <button className="chip" data-s="SaaS" data-cur="Drag">
                SaaS
              </button>
              <button className="chip" data-s="B2B" data-cur="Drag">
                B2B
              </button>
            </div>
            <div className="eb" id="eb">
              <div className="sl" />
              <div className="sl" />
              <div className="sl" />
              <div className="sl" />
              <div className="sl" />
            </div>
          </div>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <div>
          <span>Expert vs. Consumer</span>
          <i>/</i>
          <span>Zero-Rupee Growth</span>
          <i>/</i>
          <span>Dhandha</span>
          <i>/</i>
          <span>Expert vs. Consumer</span>
          <i>/</i>
          <span>Zero-Rupee Growth</span>
          <i>/</i>
          <span>Dhandha</span>
          <i>/</i>
          <span>Expert vs. Consumer</span>
          <i>/</i>
          <span>Zero-Rupee Growth</span>
          <i>/</i>
          <span>Dhandha</span>
          <i>/</i>
        </div>
      </div>

      <section id="s10" className="mid" data-n="10 / Investment">
        <div>
          <span className="tg rv">10</span>
          <h2 className="big rv" style={{ margin: 0 }}>
            <span>Investment</span>
          </h2>
          <div className="inv-wrap rv">
            <div className="donut-box" onMouseLeave={() => setActiveSlice(null)}>
              <svg className="donut-svg" viewBox="0 0 280 280" role="img" aria-label="Investment breakdown donut chart">
                {(() => {
                  const r = 104;
                  const circ = 2 * Math.PI * r;
                  const gap = 5;
                  let offset = 0;
                  return INVESTMENT_ITEMS.map((item, idx) => {
                    const segLen = (item.pct / 100) * circ - gap;
                    const dashArray = `${segLen} ${circ - segLen}`;
                    const dashOffset = -offset;
                    offset += (item.pct / 100) * circ;
                    const isActive = activeSlice === idx;
                    const isDim = activeSlice !== null && !isActive;
                    return (
                      <circle
                        key={item.label}
                        className="donut-seg"
                        cx={140}
                        cy={140}
                        r={r}
                        stroke={item.color}
                        strokeWidth={isActive ? 42 : 34}
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        style={{ opacity: isDim ? 0.35 : 1 }}
                        onMouseEnter={() => setActiveSlice(idx)}
                        onClick={() => setActiveSlice(isActive ? null : idx)}
                      />
                    );
                  });
                })()}
              </svg>
              <div className="donut-center">
                <small>
                  {activeSlice !== null ? `${INVESTMENT_ITEMS[activeSlice].pct}% OF ASK` : "TOTAL ASK"}
                </small>
                <b>
                  {activeSlice !== null
                    ? INVESTMENT_ITEMS[activeSlice].formatted
                    : "₹50,00,000"}
                </b>
                <span>
                  {activeSlice !== null
                    ? INVESTMENT_ITEMS[activeSlice].label
                    : "4 Allocation Heads"}
                </span>
              </div>
            </div>
            <div className="glass inv-list" onMouseLeave={() => setActiveSlice(null)}>
              {INVESTMENT_ITEMS.map((item, idx) => {
                const isActive = activeSlice === idx;
                const isDim = activeSlice !== null && !isActive;
                return (
                  <div
                    key={item.label}
                    className={`inv-row${isActive ? " on" : ""}${isDim ? " dim" : ""}`}
                    onMouseEnter={() => setActiveSlice(idx)}
                    onClick={() => setActiveSlice(isActive ? null : idx)}
                  >
                    <span className="inv-sw" style={{ background: item.color }} />
                    <span className="inv-name">{item.label}</span>
                    <span className="inv-pct">{item.pct}%</span>
                    <span className="inv-amt">{item.formatted}</span>
                  </div>
                );
              })}
              <div className="inv-total">
                <span>Total Ask</span>
                <span>₹50,00,000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="s11"
        className="mid"
        data-n="11 / Thank you"
        style={{
          background: "radial-gradient(60% 60% at 50% 100%,rgba(255,94,0,.3),transparent 70%)",
        }}
      >
        <div>
          <span className="tg rv">11</span>
          <img className="lg2 rv" src="/images/risevolt-logo.webp" alt="Risevolt" />
          <h2 className="big rv" style={{ margin: "0 0 26px" }}>
            Thank you
          </h2>
          <a className="btn mag rv" href="#s1" data-cur="Top">
            Back to the top
          </a>
        </div>
      </section>
    </>
  );
}
