const urlThree = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";

export function seguirCursor(pantalla) {
  let objetivo = { x: 0, y: 0 };
  let actual = { x: 0, y: 0 };
  let ultimoMovimiento = 0;
  let activo = true;
  let rafId = 0;

  function mover(cx, cy) {
    objetivo.x = Math.max(-1, Math.min(1, (cx / window.innerWidth) * 2 - 1));
    objetivo.y = Math.max(-1, Math.min(1, (cy / window.innerHeight) * 2 - 1));
    ultimoMovimiento = performance.now();
  }

  function alMover(e) {
    mover(e.clientX, e.clientY);
  }

  function alTocar(e) {
    if (e.touches && e.touches[0]) mover(e.touches[0].clientX, e.touches[0].clientY);
  }

  window.addEventListener("pointermove", alMover, { passive: true });
  window.addEventListener("touchmove", alTocar, { passive: true });

  function cuadro(ahora) {
    if (!activo) return;
    if (ahora - ultimoMovimiento > 2500) {
      let s = ahora / 1000;
      objetivo.x = Math.sin(s * 0.7) * 0.35;
      objetivo.y = Math.sin(s * 0.9) * 0.2;
    }
    actual.x += (objetivo.x - actual.x) * 0.08;
    actual.y += (objetivo.y - actual.y) * 0.08;
    pantalla.style.setProperty("--mx", actual.x.toFixed(4));
    pantalla.style.setProperty("--my", actual.y.toFixed(4));
    rafId = requestAnimationFrame(cuadro);
  }

  rafId = requestAnimationFrame(cuadro);

  return {
    puntero: actual,
    detener() {
      activo = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("touchmove", alTocar);
    }
  };
}

export async function iniciarPersonaje3D(canvas, puntero) {
  let nulo = { festejar() {}, detener() {} };
  if (!canvas) return nulo;

  let THREE;
  try {
    THREE = await import(urlThree);
  } catch (e) {
    canvas.hidden = true;
    return nulo;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    canvas.hidden = true;
    return nulo;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  let escena = new THREE.Scene();
  let camara = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camara.position.set(0, 2.1, 9.4);
  camara.lookAt(0, 1.8, 0);

  escena.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1c22, 0.9));
  let sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(3.5, 6, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.camera.left = -3;
  sol.shadow.camera.right = 3;
  sol.shadow.camera.top = 5;
  sol.shadow.camera.bottom = -1;
  sol.shadow.radius = 6;
  sol.shadow.bias = -0.0008;
  escena.add(sol);
  let contra = new THREE.DirectionalLight(0x5b7cff, 2.2);
  contra.position.set(-4, 3, -4);
  escena.add(contra);
  let relleno = new THREE.PointLight(0x335fff, 6, 8);
  relleno.position.set(0, 1, 3);
  escena.add(relleno);

  let suelo = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.45 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  escena.add(suelo);

  function cajaRedonda(w, h, d, r) {
    let rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    let s = new THREE.Shape();
    let x = -w / 2;
    let y = -h / 2;
    s.moveTo(x + rr, y);
    s.lineTo(x + w - rr, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rr);
    s.lineTo(x + w, y + h - rr);
    s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    s.lineTo(x + rr, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rr);
    s.lineTo(x, y + rr);
    s.quadraticCurveTo(x, y, x + rr, y);
    let bisel = Math.min(rr, d / 2 - 0.001);
    let g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - bisel * 2),
      bevelEnabled: true,
      bevelThickness: bisel,
      bevelSize: bisel * 0.9,
      bevelSegments: 5,
      curveSegments: 10
    });
    g.translate(0, 0, -(d - bisel * 2) / 2);
    g.computeVertexNormals();
    return g;
  }

  function mat(color, extra = {}) {
    return new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05, clearcoat: 0.25, clearcoatRoughness: 0.5 }, extra));
  }

  function malla(geo, material, x = 0, y = 0, z = 0) {
    let m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  let matBlanco = mat(0xe9edf5, { roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  let matSudadera = mat(0x335fff, { roughness: 0.8, clearcoat: 0, sheen: 1, sheenColor: new THREE.Color(0x8fa8ff), sheenRoughness: 0.6 });
  let matSudaderaOsc = mat(0x2647d6, { roughness: 0.85, clearcoat: 0 });
  let matPantalon = mat(0x2a2d36, { roughness: 0.9, clearcoat: 0 });
  let matPantalla = new THREE.MeshPhysicalMaterial({ color: 0x0b0e1a, roughness: 0.15, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  let matBrillo = new THREE.MeshStandardMaterial({ color: 0x9fd0ff, emissive: 0x4f8cff, emissiveIntensity: 2.6 });
  let matSuela = mat(0x1b1d24, { roughness: 0.9 });

  let robot = new THREE.Group();
  escena.add(robot);

  let cadera = new THREE.Group();
  cadera.position.y = 1.32;
  robot.add(cadera);

  let torso = new THREE.Group();
  cadera.add(torso);
  let cuerpo = malla(cajaRedonda(1.35, 1.25, 0.78, 0.22), matSudadera, 0, 0.62, 0);
  torso.add(cuerpo);
  let bolsillo = malla(cajaRedonda(0.8, 0.32, 0.08, 0.1), matSudaderaOsc, 0, 0.25, 0.39);
  torso.add(bolsillo);
  let cierre = malla(new THREE.BoxGeometry(0.035, 0.6, 0.03), matBlanco, 0, 0.82, 0.4);
  torso.add(cierre);
  for (let lado of [-1, 1]) {
    let cordon = malla(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), matBlanco, 0.15 * lado, 0.95, 0.41);
    torso.add(cordon);
  }
  let capucha = malla(new THREE.TorusGeometry(0.42, 0.13, 14, 32, Math.PI), matSudaderaOsc, 0, 1.25, -0.12);
  capucha.rotation.x = -0.35;
  torso.add(capucha);

  let cuello = new THREE.Group();
  cuello.position.y = 1.28;
  torso.add(cuello);
  cuello.add(malla(new THREE.CylinderGeometry(0.17, 0.2, 0.18, 16), matBlanco, 0, 0.05, 0));

  let cabeza = new THREE.Group();
  cabeza.position.y = 0.12;
  cuello.add(cabeza);
  cabeza.add(malla(cajaRedonda(1.35, 1.15, 1.15, 0.3), matBlanco, 0, 0.6, 0));
  let pantallaCara = malla(cajaRedonda(1.05, 0.78, 0.06, 0.18), matPantalla, 0, 0.62, 0.56);
  pantallaCara.castShadow = false;
  cabeza.add(pantallaCara);

  let ojos = new THREE.Group();
  ojos.position.set(0, 0.68, 0.6);
  cabeza.add(ojos);
  let geoOjo = cajaRedonda(0.14, 0.24, 0.03, 0.07);
  let ojoI = new THREE.Mesh(geoOjo, matBrillo);
  let ojoD = new THREE.Mesh(geoOjo, matBrillo);
  ojoI.position.x = -0.22;
  ojoD.position.x = 0.22;
  ojos.add(ojoI, ojoD);
  let sonrisa = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24, Math.PI * 0.8), matBrillo);
  sonrisa.rotation.z = Math.PI + Math.PI * 0.1;
  sonrisa.position.set(0, -0.12, 0.005);
  ojos.add(sonrisa);

  for (let lado of [-1, 1]) {
    let oreja = malla(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 20), matSudadera, 0.7 * lado, 0.6, 0);
    oreja.rotation.z = Math.PI / 2;
    cabeza.add(oreja);
  }
  let antena = malla(new THREE.CylinderGeometry(0.025, 0.03, 0.38, 8), matBlanco, 0, 1.33, 0);
  cabeza.add(antena);
  let bolaAntena = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), matBrillo);
  bolaAntena.position.set(0, 1.55, 0);
  cabeza.add(bolaAntena);
  let luzAntena = new THREE.PointLight(0x4f8cff, 1.2, 2);
  luzAntena.position.copy(bolaAntena.position);
  cabeza.add(luzAntena);

  function hacerBrazo(lado) {
    let hombro = new THREE.Group();
    hombro.position.set(0.86 * lado, 1.08, 0);
    torso.add(hombro);
    let manga = malla(cajaRedonda(0.36, 0.95, 0.38, 0.15), matSudadera, 0, -0.42, 0);
    hombro.add(manga);
    let puno = malla(cajaRedonda(0.38, 0.1, 0.4, 0.04), matSudaderaOsc, 0, -0.88, 0);
    hombro.add(puno);
    let mano = malla(new THREE.SphereGeometry(0.17, 24, 18), matBlanco, 0, -1.03, 0);
    hombro.add(mano);
    hombro.rotation.z = 0.12 * lado;
    return hombro;
  }
  let brazoI = hacerBrazo(-1);
  let brazoD = hacerBrazo(1);

  function hacerPierna(lado) {
    let muslo = new THREE.Group();
    muslo.position.set(0.32 * lado, 0.05, 0);
    cadera.add(muslo);
    muslo.add(malla(cajaRedonda(0.5, 1.05, 0.52, 0.16), matPantalon, 0, -0.5, 0));
    let zapato = malla(cajaRedonda(0.54, 0.26, 0.74, 0.12), matBlanco, 0, -1.15, 0.1);
    muslo.add(zapato);
    muslo.add(malla(cajaRedonda(0.56, 0.07, 0.76, 0.03), matSuela, 0, -1.28, 0.1));
    return muslo;
  }
  let piernaI = hacerPierna(-1);
  let piernaD = hacerPierna(1);
  cadera.add(malla(cajaRedonda(1.25, 0.32, 0.6, 0.12), matPantalon, 0, 0.05, 0));

  function ajustar() {
    let r = canvas.getBoundingClientRect();
    let w = Math.max(1, Math.round(r.width));
    let h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  ajustar();
  window.addEventListener("resize", ajustar);

  let reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inicio = performance.now();
  let saludoHasta = 3.4;
  let saludoDesde = 1.1;
  let fiesta = false;
  let fiestaDesde = 0;
  let parpadeo = 2;
  let activo = true;
  let rafId = 0;
  let mira = { x: 0, y: 0 };

  canvas.addEventListener("click", () => {
    let t = (performance.now() - inicio) / 1000;
    saludoDesde = t;
    saludoHasta = t + 2.2;
  });

  function suave(x) {
    return x * x * (3 - 2 * x);
  }

  function cuadro(ahora) {
    if (!activo) return;
    let t = (ahora - inicio) / 1000;
    let px = puntero ? puntero.x : 0;
    let py = puntero ? puntero.y : 0;
    mira.x += (px - mira.x) * 0.12;
    mira.y += (py - mira.y) * 0.12;

    let caida = reducido ? 1 : Math.min(1, t / 0.9);
    let rebote = caida < 1 ? (1 - suave(caida)) * 6 : 0;
    let aterrizaje = t > 0.9 && t < 1.3 ? Math.sin(((t - 0.9) / 0.4) * Math.PI) : 0;

    let respira = Math.sin(t * 2.2);
    robot.position.y = rebote;
    cadera.scale.set(1 + aterrizaje * 0.06, 1 - aterrizaje * 0.08, 1 + aterrizaje * 0.06);
    torso.scale.y = 1 + respira * 0.012;
    torso.rotation.y = mira.x * 0.25;
    torso.rotation.z = Math.sin(t * 1.1) * 0.02;

    cabeza.rotation.y = mira.x * 0.55;
    cabeza.rotation.x = mira.y * 0.32;
    cabeza.rotation.z = -mira.x * 0.06 + Math.sin(t * 1.3) * 0.02;
    ojos.position.x = mira.x * 0.12;
    ojos.position.y = 0.68 - mira.y * 0.07;

    if (t > parpadeo) {
      let k = (t - parpadeo) / 0.16;
      let esc = k < 1 ? Math.max(0.08, Math.abs(1 - k * 2)) : 1;
      ojoI.scale.y = esc;
      ojoD.scale.y = esc;
      if (k >= 1) parpadeo = t + 2.5 + Math.random() * 3;
    }

    matBrillo.emissiveIntensity = 2.3 + Math.sin(t * 3) * 0.4;
    bolaAntena.position.y = 1.55 + Math.sin(t * 4) * 0.02;

    let baseI = -(0.12 + Math.sin(t * 2.2) * 0.04);
    let baseD = 0.12 + Math.sin(t * 2.2 + 1) * 0.04;
    brazoI.rotation.set(Math.sin(t * 1.4) * 0.06, 0, baseI);
    brazoD.rotation.set(-Math.sin(t * 1.4) * 0.06, 0, baseD);
    piernaI.rotation.x = 0;
    piernaD.rotation.x = 0;

    if (fiesta) {
      let f = t - fiestaDesde;
      let salto = Math.abs(Math.sin(f * 5.5));
      robot.position.y = salto * 0.55;
      cadera.scale.set(1, 1, 1);
      brazoI.rotation.set(0, 0, -2.6 - Math.sin(f * 11) * 0.25);
      brazoD.rotation.set(0, 0, 2.6 + Math.sin(f * 11) * 0.25);
      piernaI.rotation.x = salto * 0.25;
      piernaD.rotation.x = -salto * 0.25;
      cabeza.rotation.x = -0.15;
    } else if (t > saludoDesde && t < saludoHasta) {
      let s = Math.min(1, (t - saludoDesde) / 0.35, (saludoHasta - t) / 0.35);
      let e = suave(Math.max(0, s));
      brazoD.rotation.z = baseD * (1 - e) + (2.55 + Math.sin(t * 13) * 0.35) * e;
      brazoD.rotation.x = -0.15 * e;
      cabeza.rotation.z += 0.08 * e;
    }

    renderer.render(escena, camara);
    rafId = requestAnimationFrame(cuadro);
  }

  rafId = requestAnimationFrame(cuadro);

  return {
    festejar() {
      fiesta = true;
      fiestaDesde = (performance.now() - inicio) / 1000;
    },
    detener() {
      activo = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", ajustar);
      renderer.dispose();
    }
  };
}
