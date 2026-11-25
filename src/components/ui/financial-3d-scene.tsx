"use client";

import * as React from "react";
import * as THREE from "three";
import { Box, Move3d, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Financial3DSeriesPoint {
  label: string;
  income: number;
  expense: number;
  net: number;
}

interface Financial3DSceneProps {
  title?: string;
  description?: string;
  data: Financial3DSeriesPoint[];
  className?: string;
  height?: number;
}

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function Financial3DScene({
  title = "Matriz Financeira 3D (WebGL)",
  description = "Arraste para girar o ângulo 3D e passe o mouse sobre as colunas para inspecionar Receitas, Despesas e Resultado.",
  data,
  className,
  height = 340,
}: Financial3DSceneProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = React.useState<{
    x: number;
    y: number;
    point: Financial3DSeriesPoint;
    metric: "Receitas" | "Despesas" | "Resultado";
    value: number;
    color: string;
  } | null>(null);
  const [autoRotate, setAutoRotate] = React.useState(true);
  const [webglUnsupported, setWebglUnsupported] = React.useState(false);
  const resetCameraRef = React.useRef<(() => void) | null>(null);
  const autoRotateRef = React.useRef(autoRotate);

  React.useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const hasValues = React.useMemo(
    () => data.some((d) => d.income > 0 || d.expense > 0 || d.net !== 0),
    [data]
  );

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || !hasValues) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = container.clientWidth || 600;
    const sceneHeight = height;

    renderer.setSize(width, sceneHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / sceneHeight, 0.1, 100);
    let targetTheta = 0.55;
    let targetPhi = 0.92;
    let currentTheta = targetTheta;
    let currentPhi = targetPhi;
    const radius = Math.max(9.5, data.length * 1.65);

    resetCameraRef.current = () => {
      targetTheta = 0.55;
      targetPhi = 0.92;
    };

    // Iluminação neon cinematográfica
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const emeraldLight = new THREE.PointLight(0x10b981, 2.2, 22);
    emeraldLight.position.set(-6, 5, 4);
    scene.add(emeraldLight);

    const cyanLight = new THREE.PointLight(0x0ea5e9, 2.0, 22);
    cyanLight.position.set(6, 4, -4);
    scene.add(cyanLight);

    // Plano base glass + grade espacial
    const grid = new THREE.GridHelper(Math.max(10, data.length * 2.2), 14, 0x10b981, 0x1e293b);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    scene.add(grid);

    const floorGeo = new THREE.PlaneGeometry(Math.max(10, data.length * 2.2), 6);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x050d15,
      transparent: true,
      opacity: 0.55,
      roughness: 0.35,
      metalness: 0.4,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const maxAbs = Math.max(
      1,
      ...data.flatMap((d) => [Math.abs(d.income), Math.abs(d.expense), Math.abs(d.net)])
    );
    const maxHeight = 3.8;

    const interactiveMeshes: THREE.Mesh[] = [];
    const group = new THREE.Group();
    scene.add(group);

    const spacingX = 1.65;
    const startX = -((data.length - 1) * spacingX) / 2;

    const makeBar = (
      x: number,
      z: number,
      rawValue: number,
      colorHex: number,
      emissiveHex: number,
      meta: {
        point: Financial3DSeriesPoint;
        metric: "Receitas" | "Despesas" | "Resultado";
        value: number;
        color: string;
      }
    ) => {
      const normalized = Math.max(0.08, (Math.abs(rawValue) / maxAbs) * maxHeight);
      const geo = new THREE.BoxGeometry(0.42, normalized, 0.42);
      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.28,
        roughness: 0.22,
        metalness: 0.25,
        transmission: 0.18,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const isNegative = rawValue < 0;
      mesh.position.set(x, isNegative ? -normalized / 2 : normalized / 2, z);
      mesh.castShadow = true;
      mesh.userData = { ...meta, baseEmissive: 0.28 };
      group.add(mesh);
      interactiveMeshes.push(mesh);
    };

    data.forEach((point, idx) => {
      const x = startX + idx * spacingX;
      makeBar(x, -0.75, point.income, 0x10b981, 0x059669, {
        point,
        metric: "Receitas",
        value: point.income,
        color: "#10b981",
      });
      makeBar(x, 0, point.expense, 0xf43f5e, 0xbe123c, {
        point,
        metric: "Despesas",
        value: point.expense,
        color: "#f43f5e",
      });
      makeBar(x, 0.75, point.net, point.net >= 0 ? 0x0ea5e9 : 0xf59e0b, point.net >= 0 ? 0x0284c7 : 0xd97706, {
        point,
        metric: "Resultado",
        value: point.net,
        color: point.net >= 0 ? "#0ea5e9" : "#f59e0b",
      });
    });

    // Interação de arraste e hover raycasting
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let activeMesh: THREE.Mesh | null = null;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;
        targetTheta -= dx * 0.008;
        targetPhi = Math.max(0.35, Math.min(1.42, targetPhi - dy * 0.006));
      }

      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);

      if (activeMesh && (!hits.length || hits[0].object !== activeMesh)) {
        const mat = activeMesh.material as THREE.MeshPhysicalMaterial;
        mat.emissiveIntensity = activeMesh.userData.baseEmissive ?? 0.28;
        activeMesh.scale.set(1, 1, 1);
        activeMesh = null;
      }

      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        activeMesh = hitMesh;
        const mat = hitMesh.material as THREE.MeshPhysicalMaterial;
        mat.emissiveIntensity = 0.75;
        hitMesh.scale.set(1.08, 1.04, 1.08);
        const meta = hitMesh.userData as {
          point: Financial3DSeriesPoint;
          metric: "Receitas" | "Despesas" | "Resultado";
          value: number;
          color: string;
        };
        setHovered({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          ...meta,
        });
        renderer.domElement.style.cursor = "pointer";
      } else {
        setHovered(null);
        renderer.domElement.style.cursor = isDragging ? "grabbing" : "grab";
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      camera.aspect = w / sceneHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(w, sceneHeight);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.012;
      if (autoRotateRef.current && !isDragging && !activeMesh) {
        targetTheta += 0.0025;
      }
      currentTheta += (targetTheta - currentTheta) * 0.08;
      currentPhi += (targetPhi - currentPhi) * 0.08;

      camera.position.x = radius * Math.sin(currentPhi) * Math.sin(currentTheta);
      camera.position.y = radius * Math.cos(currentPhi) + 1.1;
      camera.position.z = radius * Math.sin(currentPhi) * Math.cos(currentTheta);
      camera.lookAt(0, 1.0, 0);

      emeraldLight.intensity = 2.0 + Math.sin(t * 1.7) * 0.35;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      interactiveMeshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
    };
  }, [data, hasValues, height]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/95 via-[#040B12]/90 to-[#02060A]/95",
        "border border-white/10 shadow-[0_14px_45px_rgba(0,0,0,0.65)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-400">
              <Box className="h-3.5 w-3.5" /> WebGL 3D Interativo
            </span>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
              Three.js
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
          <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer",
              autoRotate
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-white/10 bg-slate-900/70 text-slate-300 hover:text-white"
            )}
          >
            <Move3d className="h-3.5 w-3.5" />
            {autoRotate ? "Órbita ativa" : "Pausado"}
          </button>
          <button
            type="button"
            onClick={() => resetCameraRef.current?.()}
            className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-white/10 bg-slate-900/70 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Resetar ângulo da câmera 3D"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!hasValues || webglUnsupported ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/10 bg-black/25 p-6 text-center text-sm text-slate-400">
          <Sparkles className="h-7 w-7 text-cyan-400/60" />
          <p>
            {webglUnsupported
              ? "Visualização WebGL 3D indisponível neste navegador."
              : "Sem movimentações suficientes no período para renderizar a matriz 3D."}
          </p>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-white/5 bg-slate-950/50 overflow-hidden">
          <div ref={containerRef} style={{ height }} className="w-full" />

          {hovered && (
            <div
              className="pointer-events-none absolute z-20 rounded-xl border border-white/15 bg-slate-950/90 px-3 py-2 text-xs shadow-2xl backdrop-blur-md"
              style={{
                left: Math.min(Math.max(hovered.x + 12, 12), 420),
                top: Math.max(hovered.y - 68, 12),
              }}
            >
              <div className="font-bold text-white mb-0.5">{hovered.point.label}</div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hovered.color }} />
                <span className="text-slate-300">{hovered.metric}:</span>
                <span className="font-bold text-white tabular-nums">{formatBRL(hovered.value)}</span>
              </div>
            </div>
          )}

          {/* Legenda rápida inferior */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 bg-slate-950/70 px-4 py-2.5 text-[11px] text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                Receitas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                Despesas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500 shadow-[0_0_8px_#0ea5e9]" />
                Resultado
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
              {data.map((d) => (
                <span key={d.label} className="rounded-md bg-white/5 px-1.5 py-0.5">
                  {d.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
