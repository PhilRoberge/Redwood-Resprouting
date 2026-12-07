/* Interactive 3D Gaussian splat of a resprouting redwood (cut out of a Luma AI capture). */
import * as THREE from "three";
import * as GS from "@mkkellogg/gaussian-splats-3d";

const stage = document.getElementById("t3-stage");
const loading = document.getElementById("t3-loading");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let started = false;

function start() {
  if (started) return; started = true;
  const w = stage.clientWidth, h = stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(38, w / h, 0.01, 100);
  camera.position.set(2.7, 1.4, 2.7);
  camera.up.set(0, 1, 0);

  const viewer = new GS.Viewer({
    renderer, camera, rootElement: stage,
    selfDrivenMode: true, useBuiltInControls: true,
    initialCameraLookAt: [0, 1.12, 0],
    sharedMemoryForWorkers: false, gpuAcceleratedSort: false,
    sphericalHarmonicsDegree: 0, antialiased: true,
    sceneRevealMode: GS.SceneRevealMode.Gradual,
    logLevel: GS.LogLevel.None,
  });
  // GitHub Pages gzips the file, which confuses the library's own download progress check,
  // so fetch it here (the browser decompresses it) and hand the viewer a local blob URL.
  fetch("assets/3d/redwood.splat?v=2").then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
  .then((buf) => viewer.addSplatScene(URL.createObjectURL(new Blob([buf])), {
    format: GS.SceneFormat.Splat, showLoadingUI: false, progressiveLoad: false, splatAlphaRemovalThreshold: 5,
  })).then(() => {
    loading.classList.add("done");
    const c = viewer.controls;
    if (c) {
      c.target.set(0, 1.12, 0);
      c.enablePan = false; c.minDistance = 1.2; c.maxDistance = 6;
      c.minPolarAngle = 0.15; c.maxPolarAngle = Math.PI * 0.56;
      c.autoRotate = !reduceMotion; c.autoRotateSpeed = 0.9;
      c.enableDamping = true; c.dampingFactor = 0.08;
      c.update();
      // stop the slow spin once someone takes over
      stage.addEventListener("pointerdown", () => { c.autoRotate = false; }, { once: true });
    }
    // let vertical swipes scroll the page on phones; sideways swipes still turn the tree
    renderer.domElement.style.touchAction = "pan-y";
    viewer.start();
  }).catch((err) => { console.error("3D tree:", err); loading.innerHTML = "The 3D tree could not be loaded in this browser."; });

  new ResizeObserver(() => {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix();
  }).observe(stage);
}

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "400px 0px" });
  io.observe(stage);
} else start();
