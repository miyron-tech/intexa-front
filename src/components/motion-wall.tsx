"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motionPalettes } from "@/lib/motion-palettes";
import { caption, showcaseVideos } from "@/lib/showcase";

function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Tiles that take turns playing: the middle row first, so the moving clip is always in view */
const PLAY_ORDER = [7, 6, 8, 2, 12, 1, 11, 3, 13];

/**
 * First screen: 15 still frames and exactly one playing clip. The other clips are never requested,
 * so the page downloads one video instead of fifteen. The playing tile moves on every palette change.
 */
export function MotionWall({ paused, setPaused }: { paused: boolean; setPaused: (paused: boolean) => void }) {
  const [turn, setTurn] = useState(0);
  const [faces, setFaces] = useState([0, 1]);
  const [visible, setVisible] = useState(true);
  const [explicitPlay, setExplicitPlay] = useState(false);
  const reduced = useReducedMotion();
  const stopped = paused || (reduced && !explicitPlay);
  const wall = useRef<HTMLDivElement>(null);
  const currentTurn = useRef(0);
  const lastFlip = useRef(0);

  const flip = useCallback((palette?: number) => {
    if (Date.now() - lastFlip.current < 1700) return;
    lastFlip.current = Date.now();
    const nextTurn = ++currentTurn.current;
    setFaces(previous => {
      const next = [...previous];
      next[nextTurn % 2] = palette ?? (previous[(nextTurn - 1) % 2] + 1) % motionPalettes.length;
      return next;
    });
    setTurn(nextTurn);
  }, []);

  useEffect(() => {
    let intersecting = true;
    const update = () => setVisible(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; update(); }, { threshold: 0.05 });
    if (wall.current) observer.observe(wall.current);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  useEffect(() => {
    if (stopped || !visible) return;
    const timer = setTimeout(() => flip(), 15000);
    return () => clearTimeout(timer);
  }, [stopped, visible, turn, flip]);

  const active = PLAY_ORDER[turn % PLAY_ORDER.length];
  const own = showcaseVideos.length ? showcaseVideos[turn % showcaseVideos.length] : null;
  const playing = !stopped && visible;

  useEffect(() => {
    const video = wall.current?.querySelector("video");
    if (!video) return;
    if (playing) void video.play().catch(() => { /* Keep the still frame if autoplay is unavailable. */ });
    else video.pause();
  }, [playing, turn]);

  const selected = faces[turn % 2];
  return <>
    <div ref={wall} className="motion-wall" aria-hidden="true" data-palette={motionPalettes[selected].name}>
      {Array.from({ length: 15 }, (_, index) => <div className="motion-tile" key={index}>
        <div className="tile-rotator" style={{ transform: `rotateY(${turn * 180}deg)`, "--delay": `${(index % 5 + Math.floor(index / 5)) * 75}ms` } as CSSProperties}>
          {faces.map((palette, face) => {
            const clip = motionPalettes[palette].clips[index];
            const live = playing && face === turn % 2 && index === active;
            const source = own ?? clip;
            const poster = own?.poster ?? clip.poster;
            return <div key={face} className={`tile-face ${face ? "tile-back" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative still frames sized by the grid */}
              <img src={clip.poster} alt="" width={432} height={384} decoding="async" fetchPriority={index === 7 ? "high" : "low"} />
              {live && <video key={source.src} src={source.src} poster={poster} width={432} height={384} muted loop playsInline autoPlay preload="auto" disablePictureInPicture />}
            </div>;
          })}
        </div>
      </div>)}
    </div>
    <div className="hero-bottom">
      <div className="hero-caption"><span className="live-dot" />{own ? `MADE WITH INTEXA · ${caption(own).replace(/^Made with /, "").toUpperCase()}` : "ILLUSTRATIVE STOCK FOOTAGE"}</div>
      <div className="palette-controls">
        <span className="palette-label">Palette / {motionPalettes[selected].name}</span>
        <div className="palette-swatches">{motionPalettes.map((palette, index) => <button key={palette.name} className={selected === index ? "selected" : ""} aria-label={`Palette ${palette.name}`} aria-pressed={selected === index} onClick={() => { if (selected !== index) flip(index); }} style={{ background: palette.color }} />)}</div>
        <button className="pause-button" onClick={() => { if (stopped) { setExplicitPlay(true); setPaused(false); } else setPaused(true); }} aria-label={stopped ? "Play animation" : "Pause animation"} aria-pressed={stopped}>{stopped ? "▷" : "Ⅱ"}</button>
      </div>
    </div>
  </>;
}

/** The video card below the first screen: nothing is downloaded until it scrolls into view. */
export function MotionFeature() {
  const own = showcaseVideos[0];
  const stock = motionPalettes[1].clips[0];
  const source = own ?? stock;
  const poster = own?.poster ?? stock.poster;
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(false);
  const [explicitPlay, setExplicitPlay] = useState(false);
  const reduced = useReducedMotion();
  const stopped = paused || (reduced && !explicitPlay);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let inView = false;
    const update = () => {
      if (!inView || document.hidden || stopped || !element.src) element.pause();
      else void element.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) setNear(true);
      update();
    }, { threshold: 0.1, rootMargin: "200px 0px" });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); element.pause(); };
  }, [stopped, near]);

  const label = own ? caption(own) : "Illustrative stock clip: cherries splashing through water";
  return <div className="feature-card feature-video">
    <video ref={video} src={near ? source.src : undefined} poster={poster} width={432} height={384} muted loop playsInline preload="none" aria-label={label} />
    <div className="feature-top"><span className="glass-tag">{own ? "MADE WITH INTEXA" : "IDEA → MOTION"}</span><button className="round-arrow" onClick={() => { if (stopped) { setExplicitPlay(true); setPaused(false); } else setPaused(true); }} aria-label={stopped ? "Play video" : "Pause video"}>{stopped ? "▷" : "Ⅱ"}</button></div>
    <div className="feature-caption"><span>02 — VIDEO</span><h3>Ideas were made<br />to move.</h3><p>{own ? caption(own) : "Short product videos from 2 to 60 seconds."}</p></div>
  </div>;
}
