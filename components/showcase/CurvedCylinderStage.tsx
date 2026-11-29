"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ShowcaseProject } from "./showcaseData";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function paintRoundedCardCanvas(
  canvas: HTMLCanvasElement,
  accent: string,
  img?: HTMLImageElement
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const pad = 10;
  const cardW = w - pad * 2;
  const cardH = h - pad * 2;
  const cornerRadius = 64; // Smooth Apple-like rounded corners

  ctx.clearRect(0, 0, w, h);

  // Soft studio drop shadow around rounded card
  ctx.save();
  drawRoundedRectPath(ctx, pad, pad, cardW, cardH, cornerRadius);
  ctx.fillStyle = "#e8e5dc";
  ctx.fill();
  ctx.restore();

  // Clip to rounded silhouette & draw cover image
  ctx.save();
  drawRoundedRectPath(ctx, pad, pad, cardW, cardH, cornerRadius);
  ctx.clip();

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const cardAspect = cardW / cardH;
    let drawW = cardW;
    let drawH = cardH;
    let offsetX = pad;
    let offsetY = pad;

    if (imgAspect > cardAspect) {
      drawW = cardH * imgAspect;
      offsetX = pad - (drawW - cardW) / 2;
    } else {
      drawH = cardW / imgAspect;
      offsetY = pad - (drawH - cardH) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Subtle top glass sheen for Apple-style tactile depth
    const sheen = ctx.createLinearGradient(pad, pad, pad, pad + cardH * 0.38);
    sheen.addColorStop(0, "rgba(255,255,255,0.16)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(pad, pad, cardW, cardH * 0.38);
  } else {
    const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + cardH);
    grad.addColorStop(0, "#ece9e0");
    grad.addColorStop(1, `${accent}26`);
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, cardW, cardH);
  }
  ctx.restore();

  // Luminous accent-tinted cinema rim + inner glass specular hairline
  ctx.save();
  drawRoundedRectPath(ctx, pad + 1.5, pad + 1.5, cardW - 3, cardH - 3, cornerRadius - 1.5);
  ctx.strokeStyle = "rgba(255,255,255,0.62)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, pad, pad, cardW, cardH, cornerRadius);
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = `${accent}7a`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

interface CurvedCylinderStageProps {
  projects: ShowcaseProject[];
  angleRef: React.MutableRefObject<number>;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onDragDelta: (deltaRad: number) => void;
  onDragEnd: () => void;
}

export function CurvedCylinderStage({
  projects,
  angleRef,
  activeIndex,
  onSelectIndex,
  onDragDelta,
  onDragEnd,
}: CurvedCylinderStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const onSelectRef = useRef(onSelectIndex);
  const onDragDeltaRef = useRef(onDragDelta);
  const onDragEndRef = useRef(onDragEnd);

  useEffect(() => {
    onSelectRef.current = onSelectIndex;
    onDragDeltaRef.current = onDragDelta;
    onDragEndRef.current = onDragEnd;
  }, [onSelectIndex, onDragDelta, onDragEnd]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let initialized = false;
    let cleanupThree: (() => void) | null = null;

    const init = async () => {
      if (initialized || disposed) return;
      initialized = true;

      try {
        const THREE = await import("three");
        if (disposed || !host) return;

        const width = host.clientWidth || window.innerWidth;
        const height = host.clientHeight || 480;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        host.innerHTML = "";
        renderer.domElement.style.display = "block";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.touchAction = "pan-y";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        const getCameraParams = (w: number, h: number) => {
          const aspect = w / Math.max(h, 1);
          const isPortrait = w < 768 || aspect < 1.05;
          return {
            aspect,
            fov: isPortrait ? 41 : 33,
            camY: isPortrait ? 0.6 : 0.54,
            camZ: isPortrait ? 11.3 : 9.85,
            lookY: -0.04,
            radius: isPortrait ? 4.35 : 5.3,
            panelHeight: isPortrait ? 2.28 : 2.66,
          };
        };

        let params = getCameraParams(width, height);
        const camera = new THREE.PerspectiveCamera(params.fov, params.aspect, 0.1, 100);
        camera.position.set(0, params.camY, params.camZ);
        camera.lookAt(0, params.lookY, 0);

        const ringGroup = new THREE.Group();
        scene.add(ringGroup);

        const total = projects.length;
        const angleStep = (Math.PI * 2) / total;
        const panelArc = angleStep * 0.78; // 22% open gap between curved panels

        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

        const meshes: InstanceType<typeof THREE.Mesh>[] = [];
        const materials: InstanceType<typeof THREE.MeshBasicMaterial>[] = [];
        let sharedGeo = new THREE.CylinderGeometry(
          params.radius,
          params.radius,
          params.panelHeight,
          44,
          1,
          true,
          -panelArc / 2,
          panelArc
        );

        projects.forEach((project, idx) => {
          const cardCanvas = document.createElement("canvas");
          cardCanvas.width = 1024;
          cardCanvas.height = 640;
          paintRoundedCardCanvas(cardCanvas, project.accent);

          const tex = new THREE.CanvasTexture(cardCanvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;

          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            if (disposed) return;
            paintRoundedCardCanvas(cardCanvas, project.accent, img);
            tex.needsUpdate = true;
          };
          img.src = project.image;

          const mat = new THREE.MeshBasicMaterial({
            map: tex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 1,
            color: new THREE.Color(0xffffff),
          });
          materials.push(mat);

          const mesh = new THREE.Mesh(sharedGeo, mat);
          mesh.rotation.y = idx * angleStep;
          mesh.userData = { projectIndex: idx, baseAngle: idx * angleStep };
          ringGroup.add(mesh);
          meshes.push(mesh);
        });

        // Pointer drag + raycast click on side curved panels
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let isDragging = false;
        let dragMoved = false;
        let dragAxis: "none" | "x" | "y" = "none";
        let startX = 0;
        let startY = 0;
        let lastX = 0;

        const domEl = renderer.domElement;

        const onPointerDown = (e: PointerEvent) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          isDragging = true;
          dragMoved = false;
          dragAxis = "none";
          startX = e.clientX;
          startY = e.clientY;
          lastX = e.clientX;
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!isDragging) return;
          const totalDx = Math.abs(e.clientX - startX);
          const totalDy = Math.abs(e.clientY - startY);

          if (dragAxis === "none" && (totalDx > 7 || totalDy > 7)) {
            dragAxis = totalDx >= totalDy ? "x" : "y";
          }

          // Let vertical touch scrolling pass through naturally without fighting horizontal drag
          if (dragAxis !== "x") {
            lastX = e.clientX;
            return;
          }

          const dx = e.clientX - lastX;
          lastX = e.clientX;
          dragMoved = true;
          const sensitivity = window.innerWidth < 768 ? 0.0062 : 0.0042;
          onDragDeltaRef.current(-dx * sensitivity);
        };

        const onPointerUp = (e: PointerEvent) => {
          if (!isDragging) return;
          isDragging = false;
          if (dragMoved) {
            onDragEndRef.current();
            return;
          }

          // Click-to-focus a visible curved panel via raycasting
          const rect = domEl.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(meshes, false);
          if (hits.length > 0) {
            const idx = hits[0].object.userData?.projectIndex;
            if (typeof idx === "number") {
              onSelectRef.current(idx);
            }
          }
        };

        domEl.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerup", onPointerUp);

        const onResize = () => {
          if (disposed || !host) return;
          const w = host.clientWidth || window.innerWidth;
          const h = host.clientHeight || 480;
          const next = getCameraParams(w, h);
          const needsGeoRebuild =
            Math.abs(next.radius - params.radius) > 0.05 ||
            Math.abs(next.panelHeight - params.panelHeight) > 0.05;
          params = next;

          camera.fov = params.fov;
          camera.aspect = params.aspect;
          camera.position.set(0, params.camY, params.camZ);
          camera.lookAt(0, params.lookY, 0);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);

          if (needsGeoRebuild) {
            const newGeo = new THREE.CylinderGeometry(
              params.radius,
              params.radius,
              params.panelHeight,
              44,
              1,
              true,
              -panelArc / 2,
              panelArc
            );
            meshes.forEach((m) => {
              m.geometry = newGeo;
            });
            sharedGeo.dispose();
            sharedGeo = newGeo;
          }
        };
        window.addEventListener("resize", onResize, { passive: true });

        let displayedAngle = angleRef.current;
        const brightColor = new THREE.Color(0xffffff);
        const dimColor = new THREE.Color(0xc5c1b8);
        const tempColor = new THREE.Color();

        const renderFrame = (now: number) => {
          if (disposed) return;
          if (!isVisible) {
            rafId = 0;
            return;
          }

          const target = angleRef.current;
          if (prefersReducedMotion) {
            displayedAngle = target;
          } else {
            // Smooth spring-like damping
            displayedAngle += (target - displayedAngle) * 0.12;
          }

          const velocity = target - displayedAngle;
          ringGroup.rotation.y = -displayedAngle;
          // Subtle cinematic roll when spinning fast
          ringGroup.rotation.z = prefersReducedMotion
            ? 0
            : Math.max(-0.028, Math.min(0.028, -velocity * 0.045));

          const breath = prefersReducedMotion ? 0 : Math.sin(now * 0.0022) * 0.032;

          // Cohesive 360° orbit ring: keep neighboring & back panels clearly visible
          // while giving the centered active panel a subtle, refined pop
          for (let i = 0; i < total; i++) {
            const baseAngle = i * angleStep;
            const relAngle = baseAngle - displayedAngle;
            const cosRel = Math.cos(relAngle);
            const facing = (cosRel + 1) * 0.5; // 1 = front, 0 = back
            const focus = Math.pow(Math.max(0, cosRel), 3.0);

            const popScale = prefersReducedMotion ? 1 : 0.98 + focus * 0.055;
            const radialPush = prefersReducedMotion ? 0 : focus * 0.12;
            const liftY = prefersReducedMotion ? 0 : focus * 0.06 + breath * focus;

            const mesh = meshes[i];
            mesh.scale.set(popScale, popScale, popScale);
            mesh.position.set(
              Math.sin(baseAngle) * radialPush,
              liftY,
              Math.cos(baseAngle) * radialPush
            );

            const shade = 0.52 + 0.48 * Math.pow(facing, 0.85);
            tempColor.copy(dimColor).lerp(brightColor, shade);
            materials[i].color.copy(tempColor);
            materials[i].opacity = 0.74 + 0.26 * facing;
          }

          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(renderFrame);
        };

        const startLoop = () => {
          if (!rafId && !disposed && isVisible) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };
        startLoop();

        (host as unknown as { __startLoop?: () => void }).__startLoop = startLoop;

        cleanupThree = () => {
          window.removeEventListener("resize", onResize);
          domEl.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          if (rafId) window.cancelAnimationFrame(rafId);
          sharedGeo.dispose();
          materials.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
          renderer.dispose();
          if (domEl.parentNode === host) {
            host.removeChild(domEl);
          }
        };
      } catch {
        if (!disposed) setWebglFailed(true);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) {
          if (!initialized) {
            init();
          } else {
            const start = (host as unknown as { __startLoop?: () => void }).__startLoop;
            if (start) start();
          }
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(host);

    return () => {
      disposed = true;
      observer.disconnect();
      if (cleanupThree) cleanupThree();
    };
  }, [projects, angleRef, prefersReducedMotion]);

  const activeProject = projects[activeIndex] || projects[0];

  if (webglFailed) {
    // Graceful static fallback only if WebGL context cannot be created
    return (
      <div className="relative w-full h-[clamp(260px,46vh,460px)] flex items-center justify-center px-4">
        <div className="relative w-full max-w-2xl aspect-[16/10] overflow-hidden rounded-[28px] border border-line bg-surface shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeProject.image}
            alt={activeProject.imageAlt}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="relative w-full max-w-full overflow-hidden h-[240px] sm:h-[clamp(295px,46vh,460px)] cursor-grab active:cursor-grabbing select-none"
      role="img"
      aria-label={`3D curved cylindrical showcase displaying ${activeProject.name}: ${activeProject.headline}`}
    />
  );
}

