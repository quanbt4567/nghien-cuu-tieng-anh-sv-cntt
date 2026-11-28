"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Eye, EyeOff, Navigation, Pin } from "lucide-react";

const PIN_STORAGE_KEY = "speakit_bee_pin_v1";
const HIDDEN_STORAGE_KEY = "speakit_bee_hidden_v1";
const BEE_SIZE = 112;
const VIEWPORT_PAD = 12;

interface PinPosition {
  xRatio: number;
  yRatio: number;
}

function clampPosition(x: number, y: number): { x: number; y: number } {
  if (typeof window === "undefined") return { x, y };
  const maxX = Math.max(VIEWPORT_PAD, window.innerWidth - BEE_SIZE - VIEWPORT_PAD);
  const maxY = Math.max(VIEWPORT_PAD, window.innerHeight - BEE_SIZE - VIEWPORT_PAD);
  return {
    x: Math.min(Math.max(VIEWPORT_PAD, x), maxX),
    y: Math.min(Math.max(64, y), maxY),
  };
}

export function FloatingBeeMascot() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Mutable refs for 60fps animation loop without re-renders
  const posRef = useRef({ x: 80, y: 140 });
  const pinnedRef = useRef(false);
  const draggingRef = useRef(false);
  const hiddenRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const targetYawRef = useRef(0.3);
  const currentYawRef = useRef(0.3);
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });
  const dragStartPointerRef = useRef({ x: 0, y: 0, moved: false });
  const waveUntilRef = useRef(0);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<{
    idle?: THREE.AnimationAction;
    fly?: THREE.AnimationAction;
    wave?: THREE.AnimationAction;
  }>({});
  const activeAnimRef = useRef<"idle" | "fly" | "wave" | null>(null);

  const switchAnimation = useCallback((next: "idle" | "fly" | "wave") => {
    if (activeAnimRef.current === next) return;
    const actions = actionsRef.current;
    const nextAction = actions[next] ?? actions.idle ?? actions.fly;
    if (!nextAction) return;

    const prevKey = activeAnimRef.current;
    const prevAction = prevKey ? actions[prevKey] : undefined;

    nextAction.reset();
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.play();
    if (prevAction && prevAction !== nextAction) {
      prevAction.crossFadeTo(nextAction, 0.28, false);
    }
    activeAnimRef.current = next;
  }, []);

  // Hydrate saved pin / hidden / reduced-motion preferences
  useEffect(() => {
    if (typeof window === "undefined") return;
    reducedMotionRef.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    try {
      const hiddenSaved = window.localStorage.getItem(HIDDEN_STORAGE_KEY);
      if (hiddenSaved === "1") {
        hiddenRef.current = true;
        setIsHidden(true);
      }

      const pinSaved = window.localStorage.getItem(PIN_STORAGE_KEY);
      if (pinSaved) {
        const parsed = JSON.parse(pinSaved) as PinPosition;
        if (typeof parsed.xRatio === "number" && typeof parsed.yRatio === "number") {
          const clamped = clampPosition(
            parsed.xRatio * window.innerWidth,
            parsed.yRatio * window.innerHeight
          );
          posRef.current = clamped;
          pinnedRef.current = true;
          setIsPinned(true);
          return;
        }
      }
    } catch {}

    if (reducedMotionRef.current) {
      const fallback = clampPosition(window.innerWidth - BEE_SIZE - 24, window.innerHeight - BEE_SIZE - 96);
      posRef.current = fallback;
      pinnedRef.current = true;
      setIsPinned(true);
    } else {
      posRef.current = clampPosition(window.innerWidth * 0.78, window.innerHeight * 0.28);
    }
  }, []);

  // Main Three.js + flight loop
  useEffect(() => {
    if (isAdmin || isHidden) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let modelRoot: THREE.Object3D | null = null;

    const timer = window.setTimeout(() => {
      if (disposed) return;

      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(BEE_SIZE, BEE_SIZE);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      camera.position.set(0, 0.35, 3.35);
      camera.lookAt(0, 0.1, 0);

      const ambient = new THREE.AmbientLight(0xffffff, 1.35);
      const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.8);
      keyLight.position.set(2.5, 3.5, 3.5);
      const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
      rimLight.position.set(-2.5, 1.5, -2.0);
      scene.add(ambient, keyLight, rimLight);

      const loader = new GLTFLoader();
      loader.load(
        "/models/bee-mascot.glb",
        (gltf) => {
          if (disposed || !scene) return;
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 1.45 / maxDim;
          root.scale.setScalar(scale);
          root.position.set(-center.x * scale, -center.y * scale + 0.05, -center.z * scale);

          const pivot = new THREE.Group();
          pivot.add(root);
          scene.add(pivot);
          modelRoot = pivot;

          const mixer = new THREE.AnimationMixer(root);
          mixerRef.current = mixer;
          for (const clip of gltf.animations) {
            const lower = clip.name.toLowerCase();
            if (lower.includes("idle")) actionsRef.current.idle = mixer.clipAction(clip);
            else if (lower.includes("fly")) actionsRef.current.fly = mixer.clipAction(clip);
            else if (lower.includes("wave")) actionsRef.current.wave = mixer.clipAction(clip);
          }

          switchAnimation(pinnedRef.current ? "idle" : "fly");
          setIsReady(true);
        },
        undefined,
        () => {
          // Ignore network/load errors silently
        }
      );

      let lastTime = performance.now();
      const startTime = lastTime;

      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;

        // Autonomous gentle figure-8 flight when not pinned and not dragging
        if (!pinnedRef.current && !draggingRef.current && !reducedMotionRef.current) {
          const w = window.innerWidth;
          const h = window.innerHeight;
          const marginX = w < 640 ? 20 : 48;
          const usableW = Math.max(120, w - BEE_SIZE - marginX * 2);
          const usableH = Math.max(120, h - BEE_SIZE - 170);

          const t = elapsed * 0.24;
          const nx = marginX + usableW * (0.5 + 0.44 * Math.sin(t));
          const ny = 82 + usableH * (0.42 + 0.34 * Math.sin(t * 2 + 0.6));

          const dx = nx - posRef.current.x;
          posRef.current = clampPosition(nx, ny);

          if (Math.abs(dx) > 0.05) {
            targetYawRef.current = dx > 0 ? 0.55 : -0.55;
          }
        } else if (pinnedRef.current && !draggingRef.current) {
          // Gentle hover bobbing when pinned
          targetYawRef.current = Math.sin(elapsed * 0.9) * 0.22;
        }

        if (containerRef.current) {
          const bob = pinnedRef.current && !draggingRef.current && !reducedMotionRef.current
            ? Math.sin(elapsed * 2.4) * 4
            : 0;
          containerRef.current.style.transform = `translate3d(${posRef.current.x.toFixed(1)}px, ${(posRef.current.y + bob).toFixed(1)}px, 0)`;
        }

        // Animation state
        if (now < waveUntilRef.current) {
          switchAnimation("wave");
        } else if (draggingRef.current || !pinnedRef.current) {
          switchAnimation("fly");
        } else {
          switchAnimation("idle");
        }

        if (modelRoot) {
          currentYawRef.current += (targetYawRef.current - currentYawRef.current) * Math.min(1, dt * 6);
          modelRoot.rotation.y = currentYawRef.current;
        }

        mixerRef.current?.update(dt);
        if (renderer && scene) {
          renderer.render(scene, camera);
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    }, 350);

    const handleResize = () => {
      posRef.current = clampPosition(posRef.current.x, posRef.current.y);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
      actionsRef.current = {};
      activeAnimRef.current = null;
      if (scene) {
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
      renderer?.dispose();
      if (host) host.innerHTML = "";
    };
  }, [isAdmin, isHidden, switchAnimation]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    dragOffsetRef.current = {
      dx: e.clientX - posRef.current.x,
      dy: e.clientY - posRef.current.y,
    };
    dragStartPointerRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dist = Math.hypot(
      e.clientX - dragStartPointerRef.current.x,
      e.clientY - dragStartPointerRef.current.y
    );
    if (dist > 4) dragStartPointerRef.current.moved = true;

    const next = clampPosition(
      e.clientX - dragOffsetRef.current.dx,
      e.clientY - dragOffsetRef.current.dy
    );
    const dx = next.x - posRef.current.x;
    if (Math.abs(dx) > 0.5) {
      targetYawRef.current = dx > 0 ? 0.6 : -0.6;
    }
    posRef.current = next;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    draggingRef.current = false;
    setIsDragging(false);

    if (dragStartPointerRef.current.moved) {
      // Dropped -> pin at this fixed viewport position
      pinnedRef.current = true;
      setIsPinned(true);
      waveUntilRef.current = performance.now() + 1400;
      try {
        const ratio: PinPosition = {
          xRatio: posRef.current.x / Math.max(1, window.innerWidth),
          yRatio: posRef.current.y / Math.max(1, window.innerHeight),
        };
        window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(ratio));
      } catch {}
    } else {
      // Quick click/tap -> wave hello!
      waveUntilRef.current = performance.now() + 1800;
    }
  };

  const handleResumeFlight = () => {
    pinnedRef.current = false;
    setIsPinned(false);
    try {
      window.localStorage.removeItem(PIN_STORAGE_KEY);
    } catch {}
  };

  const handleToggleHidden = (hide: boolean) => {
    hiddenRef.current = hide;
    setIsHidden(hide);
    try {
      if (hide) window.localStorage.setItem(HIDDEN_STORAGE_KEY, "1");
      else window.localStorage.removeItem(HIDDEN_STORAGE_KEY);
    } catch {}
  };

  if (isAdmin) return null;

  if (isHidden) {
    return (
      <button
        type="button"
        onClick={() => handleToggleHidden(false)}
        title="Hiện ong SpeakIT 3D"
        aria-label="Hiện ong SpeakIT 3D"
        className="fixed bottom-20 md:bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold liquid-glass-pill shadow-md hover:scale-105 active:scale-95 transition-transform"
      >
        <Eye className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
        <span>Ong 3D</span>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        width: BEE_SIZE,
        height: BEE_SIZE,
        touchAction: "none",
        transform: `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`,
      }}
      className={`group fixed top-0 left-0 z-40 select-none transition-opacity duration-300 ${
        isReady ? "opacity-100" : "opacity-0 pointer-events-none"
      } ${isDragging ? "cursor-grabbing scale-105" : "cursor-grab"}`}
      role="region"
      aria-label="Mascot ong 3D SpeakIT — kéo thả để ghim vị trí"
    >
      <div
        ref={canvasHostRef}
        className="w-full h-full drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] dark:drop-shadow-[0_10px_22px_rgba(245,158,11,0.18)]"
      />

      {/* Subtle floating controls on hover / when pinned */}
      <div
        className={`absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold bg-[#FFFDF9]/95 dark:bg-[#1E293B]/95 border border-[#D6BCAE]/70 dark:border-white/15 text-[#1A1714] dark:text-slate-100 shadow-md transition-opacity duration-200 ${
          isDragging ? "opacity-0" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
        }`}
      >
        {isPinned ? (
          <button
            type="button"
            onClick={handleResumeFlight}
            className="inline-flex items-center gap-1 px-1 py-0.5 rounded-full hover:text-[#E5484D] transition-colors"
            title="Thả ong bay vòng quanh trang"
          >
            <Navigation className="w-2.5 h-2.5" aria-hidden="true" />
            <span>Bay tiếp</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 px-1 py-0.5 text-[#5C5249] dark:text-slate-300">
            <Pin className="w-2.5 h-2.5" aria-hidden="true" />
            <span>Kéo để ghim</span>
          </span>
        )}
        <span className="opacity-30">|</span>
        <button
          type="button"
          onClick={() => handleToggleHidden(true)}
          className="inline-flex items-center p-0.5 rounded-full hover:text-[#E5484D] transition-colors"
          title="Ẩn ong 3D"
          aria-label="Ẩn ong 3D"
        >
          <EyeOff className="w-2.5 h-2.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
