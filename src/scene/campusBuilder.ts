import * as THREE from 'three';
import {
  createBuildingSignTextTexture,
  createContactShadowTexture,
  createCourtyardTexture,
  createGlowSpriteTexture,
  createHighwayRoadTexture,
  createManicuredLawnTexture,
  createMarbleStoneTexture,
  createSolarPanelTexture,
  createThaiFlagTexture,
  createUniversitySignTextures,
} from './textures';

export interface AnimatedCar {
  group: THREE.Group;
  speed: number;
  dir: 1 | -1;
  axis: 'x' | 'z';
  minPos: number;
  maxPos: number;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
}

export interface AnimatedCloud {
  group: THREE.Group;
  speed: number;
  baseY: number;
  phase: number;
}

export interface AnimatedStudent {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  waypoints: Array<[number, number]>;
  segmentIndex: number;
  segmentProgress: number;
  speed: number;
  walkPhase: number;
  baseY: number;
}

export interface CampusBuildResult {
  interactiveGroups: Map<string, THREE.Group>;
  clickableMeshes: THREE.Object3D[];
  windowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMaterials: THREE.MeshStandardMaterial[];
  lampGlowSprites: THREE.Sprite[];
  nightPointLights: THREE.PointLight[];
  signMaterial: THREE.MeshStandardMaterial;
  flagMesh: THREE.Mesh;
  flagBasePositions: Float32Array;
  cars: AnimatedCar[];
  students: AnimatedStudent[];
  clouds: AnimatedCloud[];
  cloudMaterial: THREE.MeshStandardMaterial;
  stars: THREE.Points;
  starMaterial: THREE.PointsMaterial;
  disposables: Array<{ dispose: () => void }>;
}

const CAMPUS_Y = 0.16;

function markLocation(root: THREE.Object3D, locationId: string, clickableMeshes: THREE.Object3D[]) {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.userData.locationId = locationId;
      clickableMeshes.push(obj);
    }
  });
}

function addShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function buildCampusScene(
  scene: THREE.Scene,
  maxAnisotropy: number
): CampusBuildResult {
  const interactiveGroups = new Map<string, THREE.Group>();
  const clickableMeshes: THREE.Object3D[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const lampBulbMaterials: THREE.MeshStandardMaterial[] = [];
  const lampGlowSprites: THREE.Sprite[] = [];
  const nightPointLights: THREE.PointLight[] = [];
  const cars: AnimatedCar[] = [];
  const students: AnimatedStudent[] = [];
  const clouds: AnimatedCloud[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  // Shared procedural textures
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  const lawnTex = createManicuredLawnTexture(maxAnisotropy);
  const marbleTex = createMarbleStoneTexture(maxAnisotropy);
  const highwayTex = createHighwayRoadTexture(maxAnisotropy);
  const signTextures = createUniversitySignTextures(maxAnisotropy);
  const flagTex = createThaiFlagTexture(maxAnisotropy);
  const courtyardTex = createCourtyardTexture(maxAnisotropy);
  const glowTex = createGlowSpriteTexture();
  const shadowTex = createContactShadowTexture();
  disposables.push(
    solarTex,
    lawnTex,
    marbleTex,
    highwayTex,
    signTextures.map,
    signTextures.emissiveMap,
    flagTex,
    courtyardTex,
    glowTex,
    shadowTex
  );

  // Shared curated Low-Poly PBR Materials
  const matCreamWall = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.82, metalness: 0.02 });
  const matWarmWall = new THREE.MeshStandardMaterial({ color: 0xf3e7d5, roughness: 0.84, metalness: 0.02 });
  const matPeachCream = new THREE.MeshStandardMaterial({ color: 0xf0dfd1, roughness: 0.84, metalness: 0.02 });
  const matPureWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.76, metalness: 0.04 });
  const matLightGrayWall = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.04 });
  const matMarble = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.35, metalness: 0.08 });
  const matBlackGranite = new THREE.MeshStandardMaterial({ color: 0x161c22, roughness: 0.22, metalness: 0.35 });
  const matTrimSlate = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.52, metalness: 0.2 });
  const matConcrete = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.88, metalness: 0.02 });
  const matDarkRoof = new THREE.MeshStandardMaterial({ color: 0x475a70, roughness: 0.58, metalness: 0.16 });
  const matOrangeRoof = new THREE.MeshStandardMaterial({ color: 0xe66a35, roughness: 0.62, metalness: 0.08 });
  const matRedRoof = new THREE.MeshStandardMaterial({ color: 0xb94a3e, roughness: 0.65, metalness: 0.08 });
  const matLouverBrown = new THREE.MeshStandardMaterial({ color: 0x6c6564, roughness: 0.72, metalness: 0.12 });
  const matDeepPurple = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.44, metalness: 0.18 });
  const matRoyalPurple = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.42, metalness: 0.16 });
  const matPurpleSoft = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.48, metalness: 0.12 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xe2a829, roughness: 0.24, metalness: 0.82 });
  const matBlackBronze = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.28, metalness: 0.78 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });
  const matAsphalt = new THREE.MeshStandardMaterial({ color: 0x526071, roughness: 0.92, metalness: 0.02 });
  const matWalkway = new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.85, metalness: 0.02 });
  const matSolar = new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.22, metalness: 0.55 });
  const matHvac = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.48, metalness: 0.35 });
  const matTimber = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.8, metalness: 0.04 });
  const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.76, metalness: 0.05 });

  // Window materials that glow warmly at night
  const makeWindowMat = (dayColor: number, nightEmissive: number) => {
    const m = new THREE.MeshStandardMaterial({
      color: dayColor,
      emissive: new THREE.Color(nightEmissive),
      emissiveIntensity: 0.05,
      roughness: 0.18,
      metalness: 0.48,
    });
    windowMaterials.push(m);
    disposables.push(m);
    return m;
  };
  const matWinWarm = makeWindowMat(0x527ea8, 0xffd98a);
  const matWinBright = makeWindowMat(0x5e90bf, 0xfff0be);
  const matWinAmber = makeWindowMat(0x466d94, 0xffbf69);

  // Streetlamp bulb material
  const matLampBulb = new THREE.MeshStandardMaterial({
    color: 0xfff8e1,
    emissive: new THREE.Color(0xffcc66),
    emissiveIntensity: 0.1,
    roughness: 0.2,
    metalness: 0.1,
  });
  lampBulbMaterials.push(matLampBulb);

  const addContactShadow = (x: number, z: number, w: number, d: number, y = CAMPUS_Y + 0.015) => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.16, d * 1.16),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.44,
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    scene.add(plane);
  };

  /** Reusable Thai Marble Bench & Table Set (ชุดโต๊ะม้าหินอ่อน) */
  const createMarbleBenchSet = (x: number, z: number, baseY = CAMPUS_Y): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, baseY, z);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.65, 8), matMarble);
    leg.position.y = 0.325;
    g.add(leg);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 0.12, 12), matMarble);
    top.position.y = 0.7;
    g.add(top);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const bx = Math.cos(a) * 1.12;
      const bz = Math.sin(a) * 1.12;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.11, 0.34), matMarble);
      seat.position.set(bx, 0.44, bz);
      seat.rotation.y = -a + Math.PI / 2;
      g.add(seat);

      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.22), matConcrete);
      bLeg.position.set(bx, 0.19, bz);
      bLeg.rotation.y = -a + Math.PI / 2;
      g.add(bLeg);
    }

    addShadows(g);
    return g;
  };

  /** Reusable Outdoor Dining / Garden Table & Bench Set */
  const createWoodTableSet = (
    x: number,
    z: number,
    withUmbrellaColor?: number,
    baseY = CAMPUS_Y
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, baseY, z);

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.85), matTimber);
    tableTop.position.y = 0.68;
    g.add(tableTop);
    for (const lx of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.68), matDarkWood);
      leg.position.set(lx, 0.325, 0);
      g.add(leg);
    }
    for (const bz of [-0.65, 0.65]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.28), matTimber);
      bench.position.set(0, 0.4, bz);
      g.add(bench);
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.16), matDarkWood);
      bLeg.position.set(0, 0.18, bz);
      g.add(bLeg);
    }

    if (withUmbrellaColor !== undefined) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.25, 6), matChrome);
      pole.position.y = 1.12;
      g.add(pole);
      const umbrella = new THREE.Mesh(
        new THREE.ConeGeometry(1.3, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: withUmbrellaColor, roughness: 0.65 })
      );
      umbrella.position.y = 2.3;
      g.add(umbrella);
    }

    addShadows(g);
    return g;
  };

  /** Cute Low-Poly Parked University Bus (รถบัสมหาวิทยาลัย) */
  const createParkedBus = (x: number, z: number, rotY: number): THREE.Group => {
    const bg = new THREE.Group();
    bg.position.set(x, CAMPUS_Y + 0.04, z);
    bg.rotation.y = rotY;

    const wheelMatLocal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    // Main white coach body with royal purple & gold university stripe!
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 2.05), matPureWhite);
    lowerBody.position.y = 1.05;
    bg.add(lowerBody);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.66, 0.38, 2.09), matRoyalPurple);
    stripe.position.y = 0.82;
    bg.add(stripe);
    const goldPin = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.09, 2.11), matGold);
    goldPin.position.y = 1.05;
    bg.add(goldPin);
    // Upper panoramic glass deck
    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.82, 2.02), matWinWarm);
    glassBand.position.y = 2.02;
    bg.add(glassBand);
    // Roof cap & rooftop AC pod
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.24, 2.02), matPureWhite);
    roofCap.position.y = 2.52;
    bg.add(roofCap);
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 1.15), matHvac);
    acPod.position.y = 2.74;
    bg.add(acPod);
    // 6 wheels
    for (const wx of [-1.75, 1.25, 2.0]) {
      for (const wz of [-0.98, 0.98]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 10), wheelMatLocal);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.38, wz);
        bg.add(w);
      }
    }
    addShadows(bg);
    return bg;
  };

  /** Cute Low-Poly Parked University Van (รถตู้มหาวิทยาลัย) */
  const createParkedVan = (x: number, z: number, rotY: number, stripeColor: number): THREE.Group => {
    const vg = new THREE.Group();
    vg.position.set(x, CAMPUS_Y + 0.04, z);
    vg.rotation.y = rotY;

    const wheelMatLocal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.55), matPureWhite);
    body.position.y = 0.78;
    vg.add(body);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.24, 0.18, 1.58),
      new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.45 })
    );
    stripe.position.y = 0.68;
    vg.add(stripe);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.56, 1.52), matWinBright);
    win.position.y = 1.48;
    vg.add(win);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 1.5), matPureWhite);
    roof.position.y = 1.84;
    vg.add(roof);
    for (const wx of [-0.98, 0.98]) {
      for (const wz of [-0.74, 0.74]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 8), wheelMatLocal);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.28, wz);
        vg.add(w);
      }
    }
    addShadows(vg);
    return vg;
  };

  /** Cute Low-Poly Parked Car (รถยนต์จอดในช่องจอด) */
  const createParkedCar = (x: number, z: number, rotY: number, bodyColor: number): THREE.Group => {
    const cg = new THREE.Group();
    cg.position.set(x, CAMPUS_Y + 0.05, z);
    cg.rotation.y = rotY;

    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4, metalness: 0.18 });
    const wheelMatLocal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    const glassMatLocal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.22, metalness: 0.35 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.52, 1.18), bodyMat);
    chassis.position.y = 0.44;
    cg.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 1.04), glassMatLocal);
    cabin.position.set(-0.08, 0.86, 0);
    cg.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 1.0), bodyMat);
    roof.position.set(-0.08, 1.1, 0);
    cg.add(roof);

    // Subtle headlights (+X) and taillights (-X)
    for (const lz of [-0.38, 0.38]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.2), matPureWhite);
      hl.position.set(1.09, 0.48, lz);
      cg.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.2), matRedRoof);
      tl.position.set(-1.09, 0.48, lz);
      cg.add(tl);
    }

    for (const wx of [-0.66, 0.66]) {
      for (const wz of [-0.57, 0.57]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 8), wheelMatLocal);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.22, wz);
        cg.add(w);
      }
    }

    addShadows(cg);
    return cg;
  };

  // =========================================================================
  // 1. EXTENDED GROUND, CAMPUS BASE PAD, ROADS & EXTERNAL NORTH ROAD
  // =========================================================================
  const worldGround = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ color: 0xb7d5a8, roughness: 0.95, metalness: 0.0 })
  );
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.y = 0;
  worldGround.receiveShadow = true;
  scene.add(worldGround);

  // Raised campus ground slab (X: -41.8..45.2, Z: -25.2..25.2)
  const campusPad = new THREE.Mesh(
    new THREE.BoxGeometry(87.0, CAMPUS_Y, 50.4),
    new THREE.MeshStandardMaterial({ color: 0x6ec066, roughness: 0.9, metalness: 0.0 })
  );
  campusPad.position.set(1.7, CAMPUS_Y / 2, 0);
  campusPad.receiveShadow = true;
  scene.add(campusPad);

  // Front sidewalk along Vibhavadi Rd
  const frontSidewalk = new THREE.Mesh(new THREE.BoxGeometry(92, 0.12, 2.2), matWalkway);
  frontSidewalk.position.set(2, 0.06, 26.3);
  frontSidewalk.receiveShadow = true;
  scene.add(frontSidewalk);

  // --- Internal Campus Roads (Y = CAMPUS_Y + 0.03) ---
  const roadY = CAMPUS_Y + 0.03;
  const addCampusRoad = (x: number, z: number, w: number, d: number) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), matAsphalt);
    r.position.set(x, roadY, z);
    r.receiveShadow = true;
    scene.add(r);
  };

  // 1) Straight internal road from beside BLDG 07 (x=35) ALL THE WAY to North Exit Gate (x=-41.8)
  addCampusRoad(-3.8, 20.5, 78.0, 3.8);
  // 2) Main Gate 1 entrance road (x=14.5) running straight East along the LEFT side of BLDG 01
  addCampusRoad(14.5, 1.5, 4.6, 48.0);
  // 3) Mid cross-road behind BLDG 04 / lawn connecting to Left Zone
  addCampusRoad(-7.5, -2.5, 42.0, 3.4);
  // 4) Road directly BEHIND BLDG 03 (z = -20.8) extending from Gate 1 avenue to Back-Right Bus/Van Parking Lot!
  addCampusRoad(2.0, -21.2, 74.0, 3.6);

  // Dashed lane markings on internal roads
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let x = -38; x <= 32; x += 4.2) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.16), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, roadY + 0.03, 20.5);
    scene.add(dash);
  }
  for (let z = -20; z <= 22; z += 3.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.6), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(14.5, roadY + 0.03, z);
    scene.add(dash);
  }
  for (let x = 18; x <= 34; x += 3.8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.15), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, roadY + 0.03, -21.2);
    scene.add(dash);
  }

  // --- External Road OUTSIDE the North Fence (beside BLDG 08 & North Exit!) ---
  const northExternalRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 120),
    new THREE.MeshStandardMaterial({ color: 0x4b5868, roughness: 0.9, metalness: 0.02 })
  );
  northExternalRoad.rotation.x = -Math.PI / 2;
  northExternalRoad.position.set(-46.8, 0.035, -18);
  northExternalRoad.receiveShadow = true;
  scene.add(northExternalRoad);

  const exitApron = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 4.2), matAsphalt);
  exitApron.position.set(-43.6, 0.09, 20.5);
  exitApron.receiveShadow = true;
  scene.add(exitApron);

  for (let z = -66; z <= 26; z += 4.5) {
    const dsh = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.0), dashMat);
    dsh.rotation.x = -Math.PI / 2;
    dsh.position.set(-46.8, 0.055, z);
    scene.add(dsh);
  }

  // --- Vibhavadi Rangsit Road (Front / West +Z) ---
  const frontageRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(250, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x4b5868, roughness: 0.9, metalness: 0.02 })
  );
  frontageRoad.rotation.x = -Math.PI / 2;
  frontageRoad.position.set(2, 0.03, 30.0);
  frontageRoad.receiveShadow = true;
  scene.add(frontageRoad);

  const median = new THREE.Mesh(
    new THREE.BoxGeometry(250, 0.25, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x5fb85b, roughness: 0.88 })
  );
  median.position.set(2, 0.125, 33.4);
  median.receiveShadow = true;
  scene.add(median);

  const mainHighway = new THREE.Mesh(
    new THREE.PlaneGeometry(250, 11.5),
    new THREE.MeshStandardMaterial({ map: highwayTex, roughness: 0.88, metalness: 0.02 })
  );
  mainHighway.rotation.x = -Math.PI / 2;
  mainHighway.position.set(2, 0.03, 39.8);
  mainHighway.receiveShadow = true;
  scene.add(mainHighway);

  // Elevated Don Muang Tollway deck
  const tollwayGroup = new THREE.Group();
  const tollDeck = new THREE.Mesh(
    new THREE.BoxGeometry(250, 0.9, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x9aa5b4, roughness: 0.82 })
  );
  tollDeck.position.set(2, 5.6, 44.6);
  tollDeck.castShadow = true;
  tollDeck.receiveShadow = true;
  tollwayGroup.add(tollDeck);

  const tollAsphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(250, 5.4),
    new THREE.MeshStandardMaterial({ map: highwayTex, roughness: 0.88 })
  );
  tollAsphalt.rotation.x = -Math.PI / 2;
  tollAsphalt.position.set(2, 6.07, 44.6);
  tollwayGroup.add(tollAsphalt);

  for (const offsetZ of [-2.95, 2.95]) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(250, 0.65, 0.3), matPureWhite);
    barrier.position.set(2, 6.35, 44.6 + offsetZ);
    tollwayGroup.add(barrier);
  }
  for (let px = -92; px <= 96; px += 18) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 5.2, 8), matConcrete);
    col.position.set(px, 2.6, 44.6);
    col.castShadow = true;
    tollwayGroup.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 5.2), matConcrete);
    cap.position.set(px, 5.0, 44.6);
    tollwayGroup.add(cap);
  }
  scene.add(tollwayGroup);

  // --- Campus Perimeter Fence ---
  const fenceGroup = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.8 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.5 });

  const buildFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) return;
    const angle = Math.atan2(dx, dz);
    const segments = Math.max(1, Math.round(len / 4));

    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.7, len), pillarMat);
    wall.position.set((x1 + x2) / 2, CAMPUS_Y + 0.35, (z1 + z2) / 2);
    wall.rotation.y = angle;
    wall.castShadow = true;
    fenceGroup.add(wall);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, len), railMat);
    rail.position.set((x1 + x2) / 2, CAMPUS_Y + 1.0, (z1 + z2) / 2);
    rail.rotation.y = angle;
    fenceGroup.add(rail);

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.48, 0.46), pillarMat);
      p.position.set(x1 + dx * t, CAMPUS_Y + 0.74, z1 + dz * t);
      p.castShadow = true;
      fenceGroup.add(p);
    }
  };
  buildFenceRun(-41.8, 25.2, 11.4, 25.2);
  buildFenceRun(26.0, 25.2, 45.2, 25.2);
  buildFenceRun(45.2, 25.2, 45.2, -25.2);
  buildFenceRun(45.2, -25.2, -41.8, -25.2);
  buildFenceRun(-41.8, -25.2, -41.8, 18.0);
  buildFenceRun(-41.8, 23.0, -41.8, 25.2);
  scene.add(fenceGroup);

  // Subtle surrounding Bangkok city context blocks
  const ctxColors = [0xdde3ea, 0xe6e2da, 0xd4dde5, 0xe2dcd4, 0xcfd8e3];
  const ctxSpecs: Array<[number, number, number, number, number]> = [
    [-25, -39, 14, 10, 10],
    [-4, -40, 16, 15, 11],
    [18, -38, 12, 8, 9],
    [36, -39, 13, 12, 10],
    [-40, -38, 11, 18, 10],
    [-60, -18, 12, 20, 12],
    [-61, 4, 14, 14, 12],
    [-60, 20, 11, 15, 10],
    [57, 16, 10, 9, 12],
    [58, -2, 12, 11, 14],
    [57, -20, 11, 13, 11],
    [-35, 62, 18, 16, 12],
    [-8, 63, 16, 12, 12],
    [22, 62, 20, 18, 13],
    [48, 63, 14, 11, 12],
  ];
  ctxSpecs.forEach(([x, z, w, h, d], idx) => {
    const bMat = new THREE.MeshStandardMaterial({
      color: ctxColors[idx % ctxColors.length],
      roughness: 0.88,
      metalness: 0.02,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
    m.position.set(x, h / 2, z);
    m.receiveShadow = true;
    scene.add(m);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.45, d * 0.88), matTrimSlate);
    roof.position.set(x, h + 0.22, z);
    scene.add(roof);
  });

  // =========================================================================
  // 2. FRONT ZONE: AUTHENTIC SIGN (w1200.jfif) + SPIRIT HOUSE + GUARDHOUSE + GATE 1
  // =========================================================================
  const frontGateGroup = new THREE.Group();

  for (const gx of [11.8, 17.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.2, 0.95), matMarble);
    pillar.position.set(gx, CAMPUS_Y + 1.6, 25.2);
    frontGateGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 1.3), matPureWhite);
    cap.position.set(gx, CAMPUS_Y + 3.25, 25.2);
    frontGateGroup.add(cap);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), matLampBulb);
    globe.position.set(gx, CAMPUS_Y + 3.68, 25.2);
    frontGateGroup.add(globe);
  }
  const boomPost = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.0, 0.38), matOrangeRoof);
  boomPost.position.set(12.4, CAMPUS_Y + 0.5, 24.3);
  frontGateGroup.add(boomPost);
  const boomArm = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.12), matPureWhite);
  boomArm.position.set(14.3, CAMPUS_Y + 0.9, 24.3);
  frontGateGroup.add(boomArm);

  // Authentic University Sign (w1200.jfif)
  const signCenterX = 21.8;
  const signZ = 25.2;
  const signPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.45, 1.05), matMarble);
  signPlinth.position.set(signCenterX, CAMPUS_Y + 0.22, signZ);
  frontGateGroup.add(signPlinth);
  const graniteWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.95, 0.46), matBlackGranite);
  graniteWall.position.set(signCenterX, CAMPUS_Y + 1.92, signZ);
  frontGateGroup.add(graniteWall);
  const pedLeft = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.32, 0.62), matMarble);
  pedLeft.position.set(signCenterX - 1.75, CAMPUS_Y + 3.55, signZ);
  pedLeft.rotation.z = 0.15;
  frontGateGroup.add(pedLeft);
  const pedRight = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.32, 0.62), matMarble);
  pedRight.position.set(signCenterX + 1.75, CAMPUS_Y + 3.55, signZ);
  pedRight.rotation.z = -0.15;
  frontGateGroup.add(pedRight);
  const crestPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.6), matMarble);
  crestPedestal.position.set(signCenterX, CAMPUS_Y + 3.76, signZ);
  frontGateGroup.add(crestPedestal);

  // Authentic RMUTTO Royal Emblem (logo_rmutto.png) mounted prominently atop the University Sign!
  const rmuttoLogoTex = new THREE.TextureLoader().load('/assets/aistudio/logo_rmutto_d274f0e4.png');
  rmuttoLogoTex.colorSpace = THREE.SRGBColorSpace;
  rmuttoLogoTex.anisotropy = Math.min(8, maxAnisotropy);
  const rmuttoLogoMat = new THREE.MeshStandardMaterial({
    map: rmuttoLogoTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: rmuttoLogoTex,
    emissiveIntensity: 0.35,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
    roughness: 0.32,
    metalness: 0.1,
  });
  disposables.push(rmuttoLogoTex, rmuttoLogoMat);

  const rmuttoLogoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 2.92), rmuttoLogoMat);
  rmuttoLogoPlane.position.set(signCenterX, CAMPUS_Y + 4.38, signZ + 0.36);
  frontGateGroup.add(rmuttoLogoPlane);
  for (const px of [signCenterX - 3.95, signCenterX + 3.95]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.35, 0.92), matMarble);
    sp.position.set(px, CAMPUS_Y + 1.68, signZ);
    frontGateGroup.add(sp);
    const sCap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.32, 1.38), matMarble);
    sCap.position.set(px, CAMPUS_Y + 3.45, signZ);
    frontGateGroup.add(sCap);
    const sGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 12), matLampBulb);
    sGlobe.position.set(px, CAMPUS_Y + 3.92, signZ);
    frontGateGroup.add(sGlobe);
  }
  const signMaterial = new THREE.MeshStandardMaterial({
    map: signTextures.map,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: signTextures.emissiveMap,
    emissiveIntensity: 0.14,
    roughness: 0.24,
    metalness: 0.25,
  });
  disposables.push(signMaterial);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(7.05, 2.75), signMaterial);
  signFace.position.set(signCenterX, CAMPUS_Y + 1.88, signZ + 0.25);
  frontGateGroup.add(signFace);

  // ศาลเจ้าที่ (Thai Spirit House) right behind the University Sign
  const shrineGroup = new THREE.Group();
  shrineGroup.position.set(22.4, CAMPUS_Y, 23.1);
  const shBase1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 2.0), matMarble);
  shBase1.position.y = 0.11;
  shrineGroup.add(shBase1);
  const shBase2 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 1.55), matPureWhite);
  shBase2.position.y = 0.33;
  shrineGroup.add(shBase2);
  const shCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.25, 8), matPureWhite);
  shCol.position.y = 1.05;
  shrineGroup.add(shCol);
  const shDeck = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.15), matPureWhite);
  shDeck.position.y = 1.72;
  shrineGroup.add(shDeck);
  const shHouse = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 0.78), matCreamWall);
  shHouse.position.y = 2.16;
  shrineGroup.add(shHouse);
  const shGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.84), matGold);
  shGoldTrim.position.y = 2.52;
  shrineGroup.add(shGoldTrim);
  const shRoof1 = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.62, 4), matRedRoof);
  shRoof1.rotation.y = Math.PI / 4;
  shRoof1.position.y = 2.86;
  shrineGroup.add(shRoof1);
  const shRoof2 = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.52, 4), matGold);
  shRoof2.rotation.y = Math.PI / 4;
  shRoof2.position.y = 3.22;
  shrineGroup.add(shRoof2);
  const shSpire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 6), matGold);
  shSpire.position.y = 3.68;
  shrineGroup.add(shSpire);
  const offTable = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.52, 0.42), matPureWhite);
  offTable.position.set(0, 0.7, 0.62);
  shrineGroup.add(offTable);
  for (const mx of [-0.24, 0, 0.24]) {
    const marigold = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65 })
    );
    marigold.position.set(mx, 1.04, 0.62);
    shrineGroup.add(marigold);
  }
  frontGateGroup.add(shrineGroup);

  // ป้อม รปภ. (Security Guardhouse) on the LEFT (-X) side of Gate 1 main entrance
  const guardGroup = new THREE.Group();
  guardGroup.position.set(9.6, CAMPUS_Y, 23.7);
  const guardPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.26, 2.35), matConcrete);
  guardPlinth.position.y = 0.13;
  guardGroup.add(guardPlinth);
  const guardBody = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.25, 2.05), matCreamWall);
  guardBody.position.y = 1.38;
  guardGroup.add(guardBody);
  const guardWin = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.9, 1.6), matWinBright);
  guardWin.position.y = 1.66;
  guardGroup.add(guardWin);
  const guardRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.3, 4), matRedRoof);
  guardRoof.rotation.y = Math.PI / 4;
  guardRoof.position.y = 3.12;
  guardGroup.add(guardRoof);
  frontGateGroup.add(guardGroup);

  addShadows(frontGateGroup);
  rmuttoLogoPlane.castShadow = false;
  markLocation(frontGateGroup, 'front-gate', clickableMeshes);
  scene.add(frontGateGroup);
  interactiveGroups.set('front-gate', frontGateGroup);

  // North Exit Gate (ประตูทางออกด้านข้างทางทิศเหนือ, beside BLDG 08)
  const northExitGroup = new THREE.Group();
  for (const gz of [18.2, 22.8]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.9, 0.9), matMarble);
    p.position.set(-41.8, CAMPUS_Y + 1.45, gz);
    northExitGroup.add(p);
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.3, 1.18), matRedRoof);
    c.position.set(-41.8, CAMPUS_Y + 2.98, gz);
    northExitGroup.add(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), matLampBulb);
    b.position.set(-41.8, CAMPUS_Y + 3.35, gz);
    northExitGroup.add(b);
  }
  const exitBeam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 5.2), matRoyalPurple);
  exitBeam.position.set(-41.8, CAMPUS_Y + 3.2, 20.5);
  northExitGroup.add(exitBeam);
  const exBoomPost = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.95, 0.35), matRedRoof);
  exBoomPost.position.set(-41.0, CAMPUS_Y + 0.48, 18.7);
  northExitGroup.add(exBoomPost);
  const exBoomArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.2), matPureWhite);
  exBoomArm.position.set(-41.0, CAMPUS_Y + 0.88, 20.3);
  northExitGroup.add(exBoomArm);

  addShadows(northExitGroup);
  markLocation(northExitGroup, 'north-exit', clickableMeshes);
  scene.add(northExitGroup);
  interactiveGroups.set('north-exit', northExitGroup);

  // ชุดโต๊ะม้าหินอ่อน ริมรั้วด้านติดถนนวิภาวดีรังสิต (เว้นแนวที่จอดรถหน้าสนามหญ้า ป้อม รปภ. และเสาธง)
  [-30.5, -24.5, -14.8, 4.8, 27.2, 33.8].forEach((mx) => {
    scene.add(createMarbleBenchSet(mx, 23.7));
  });

  // =========================================================================
  // 3. LEFT ZONE: BLDG 08 (b612.png), BLDG 06 (b61.jpg), BLDG 09 (b9.jfif), CAFE, LAWN
  // =========================================================================

  // --- BLDG 08: อาคาร 8 สูง 8 ชั้น (Faithfully modeled on b612.png!) ---
  const bldg08 = new THREE.Group();
  bldg08.position.set(-33.0, CAMPUS_Y, 10.0);
  const b8Base = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.7, 10.6), matConcrete);
  b8Base.position.y = 0.35;
  bldg08.add(b8Base);
  // Crisp 8-story rectangular cream-white concrete block (matching b612.png!)
  const b8Main = new THREE.Mesh(new THREE.BoxGeometry(10.0, 15.6, 9.8), matLightGrayWall);
  b8Main.position.y = 8.5;
  bldg08.add(b8Main);
  // Deep shaded horizontal corridor bands on the North (-X) & East/South faces
  for (let f = 0; f < 7; f++) {
    const fy = 2.0 + f * 1.95;
    // Recessed horizontal open corridor band on -X and +X faces
    const corrBand = new THREE.Mesh(new THREE.BoxGeometry(10.18, 0.92, 8.2), matWinWarm);
    corrBand.position.y = fy;
    bldg08.add(corrBand);
    // Clean white floor parapet slab projecting slightly on -X/+X
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.35, 0.48, 8.6), matPureWhite);
    slab.position.y = fy - 0.52;
    bldg08.add(slab);
  }
  // Signature crisp vertical column of recessed stair windows on the front (+Z) solid cream end-wall (exact detail from b612.png!)
  for (let f = 0; f < 8; f++) {
    const fy = 1.9 + f * 1.82;
    const endWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 0.24), matWinBright);
    endWin.position.set(1.6, fy, 4.92);
    bldg08.add(endWin);
  }
  // Bold top parapet header band + golden RMUTTO crest emblem (as in b612.png!)
  const b8TopBand = new THREE.Mesh(new THREE.BoxGeometry(10.3, 1.35, 10.1), matPureWhite);
  b8TopBand.position.y = 16.4;
  bldg08.add(b8TopBand);
  const b8Crest = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 12), matGold);
  b8Crest.rotation.z = Math.PI / 2;
  b8Crest.position.set(-5.2, 16.3, 3.2);
  bldg08.add(b8Crest);
  // Rooftop telecom antennas (clearly visible atop BLDG 08 in b612.png!)
  for (const [ax, az, ah] of [
    [-3.6, 3.6, 2.8],
    [-2.4, 3.8, 2.3],
    [3.4, -3.2, 2.5],
  ]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, ah, 6), matChrome);
    mast.position.set(ax, 17.0 + ah / 2, az);
    bldg08.add(mast);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.16), matPureWhite);
    bar.position.set(ax, 17.0 + ah - 0.35, az);
    bldg08.add(bar);
  }
  // Small ground-level entrance canopy beside North side
  const b8Canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.35, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.5 })
  );
  b8Canopy.position.set(-5.6, 2.3, 2.2);
  bldg08.add(b8Canopy);

  addContactShadow(-33.0, 10.0, 11.0, 10.8);
  addShadows(bldg08);
  markLocation(bldg08, 'bldg-08', clickableMeshes);
  scene.add(bldg08);
  interactiveGroups.set('bldg-08', bldg08);

  // Shared Helper: Seated student in Traditional Thai Attire (ชุดไทย) & Study Table Sets (used by BLDG 06 & BLDG 09)
  const matLaptopBody = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.5 });
  const matLaptopScreen = new THREE.MeshStandardMaterial({
    color: 0xbfdbfe,
    emissive: new THREE.Color(0x60a5fa),
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const matNotebook = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.75 });
  const seatedSkinPalette = [0xf5cfa0, 0xf0c294, 0xe8b584, 0xf8d8b4];
  const seatedHairPalette = [0x1e1b18, 0x2c221e, 0x3b2a22];
  const seatedSabaiColors = [0xf472b6, 0xfbbf24, 0xa855f7, 0x10b981, 0x38bdf8, 0xf97316];
  const seatedPhaSinColors = [0x7e22ce, 0xbe123c, 0x1d4ed8, 0x047857, 0x9a3412, 0x86198f];
  const seatedRajTunicColors = [0xfffbeb, 0xfef3c7, 0xe0f2fe, 0xf3e8ff, 0xfce7f3];
  const seatedChongColors = [0x581c87, 0x991b1b, 0x1e3a8a, 0x065f46, 0x92400e];
  const seatedDarkShoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const seatedSockMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
  const seatedSabaiMats = seatedSabaiColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.16, flatShading: true })
  );
  const seatedPhaSinMats = seatedPhaSinColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.12, flatShading: true })
  );
  const seatedRajMats = seatedRajTunicColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.58, metalness: 0.08, flatShading: true })
  );
  const seatedChongMats = seatedChongColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1, flatShading: true })
  );
  disposables.push(
    matLaptopBody,
    matLaptopScreen,
    matNotebook,
    seatedDarkShoeMat,
    seatedSockMat,
    ...seatedSabaiMats,
    ...seatedPhaSinMats,
    ...seatedRajMats,
    ...seatedChongMats
  );

  const createSeatedStudent = (x: number, z: number, rotY: number, seed: number): THREE.Group => {
    const sg = new THREE.Group();
    sg.position.set(x, 0.2, z);
    sg.rotation.y = rotY;
    const isFemale = seed % 2 === 0;
    const skinMat = new THREE.MeshStandardMaterial({
      color: seatedSkinPalette[seed % seatedSkinPalette.length],
      roughness: 0.72,
      flatShading: true,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: seatedHairPalette[seed % seatedHairPalette.length],
      roughness: 0.85,
      flatShading: true,
    });
    disposables.push(skinMat, hairMat);

    const sabaiMat = seatedSabaiMats[seed % seatedSabaiMats.length];
    const phaSinMat = seatedPhaSinMats[(seed * 3) % seatedPhaSinMats.length];
    const rajMat = seatedRajMats[seed % seatedRajMats.length];
    const chongMat = seatedChongMats[(seed * 2) % seatedChongMats.length];

    if (isFemale) {
      // ชุดไทยห่มสไบ + ผ้าซิ่น + เข็มขัดทอง
      const upperBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.19), skinMat);
      upperBase.position.set(0, 0.69, 0.03);
      upperBase.rotation.x = 0.16;
      sg.add(upperBase);

      const sabaiWrap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.22), sabaiMat);
      sabaiWrap.position.set(0, 0.65, 0.035);
      sabaiWrap.rotation.x = 0.16;
      sg.add(sabaiWrap);

      const sabaiSash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.23), sabaiMat);
      sabaiSash.position.set(-0.04, 0.72, 0.03);
      sabaiSash.rotation.set(0.16, 0, 0.46);
      sg.add(sabaiSash);

      const sabaiTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.05), sabaiMat);
      sabaiTail.position.set(-0.09, 0.62, -0.11);
      sabaiTail.rotation.x = 0.28;
      sg.add(sabaiTail);

      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.06, 0.24), matGold);
      belt.position.set(0, 0.51, 0.04);
      sg.add(belt);
    } else {
      // ชุดไทยราชปะแตน / เสื้อพระราชทานคอตั้ง + ผ้าคาดเอว
      const tunic = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.41, 0.21), rajMat);
      tunic.position.set(0, 0.68, 0.03);
      tunic.rotation.x = 0.16;
      sg.add(tunic);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.08, 8), rajMat);
      collar.position.set(0, 0.9, 0.06);
      sg.add(collar);

      const buttons = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.03), matGold);
      buttons.position.set(0, 0.71, 0.14);
      buttons.rotation.x = 0.16;
      sg.add(buttons);

      const waistSash = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.24), sabaiMat);
      waistSash.position.set(0, 0.52, 0.04);
      sg.add(waistSash);
    }

    // Head & Hair tilted slightly down focusing on work
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.175, 1), skinMat);
    head.position.set(0, 1.04, 0.07);
    sg.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hair.position.set(0, 1.07, 0.06);
    hair.rotation.x = -0.1;
    sg.add(hair);

    if (isFemale) {
      const bun = new THREE.Mesh(new THREE.DodecahedronGeometry(0.105, 0), hairMat);
      bun.position.set(0, 1.06, -0.12);
      sg.add(bun);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), matGold);
      pin.position.set(0.08, 1.1, -0.1);
      sg.add(pin);
    }

    const hip = new THREE.Mesh(
      new THREE.BoxGeometry(isFemale ? 0.36 : 0.39, 0.18, 0.31),
      isFemale ? phaSinMat : chongMat
    );
    hip.position.set(0, 0.44, 0.06);
    sg.add(hip);

    if (isFemale) {
      const skirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.34, 0.16), phaSinMat);
      skirtFront.position.set(0, 0.24, 0.19);
      sg.add(skirtFront);
      const goldHem = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.065, 0.17), matGold);
      goldHem.position.set(0, 0.09, 0.19);
      sg.add(goldHem);
      for (const lx of [-0.09, 0.09]) {
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.15), matGold);
        shoe.position.set(lx, 0.035, 0.23);
        sg.add(shoe);
      }
    } else {
      for (const lx of [-0.09, 0.09]) {
        const sock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), seatedSockMat);
        sock.position.set(lx, 0.22, 0.2);
        sg.add(sock);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.16), seatedDarkShoeMat);
        shoe.position.set(lx, 0.04, 0.23);
        sg.add(shoe);
      }
    }

    for (const ax of [-0.21, 0.21]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.09), isFemale ? skinMat : rajMat);
      arm.position.set(ax, 0.72, 0.17);
      arm.rotation.x = -1.05;
      sg.add(arm);
    }

    return sg;
  };

  let seatedSeed = 0;
  const addStudyTableWithStudents = (
    parent: THREE.Group,
    tx: number,
    tz: number,
    sitters: Array<{ dx: number; side: 1 | -1; hasLaptop: boolean }>
  ) => {
    parent.add(createWoodTableSet(tx, tz, undefined, 0.2));

    sitters.forEach((s) => {
      const seatZ = tz + s.side * 0.66;
      const facing = s.side === 1 ? Math.PI : 0;
      parent.add(createSeatedStudent(tx + s.dx, seatZ, facing, seatedSeed++));

      const itemZ = tz + s.side * 0.22;
      if (s.hasLaptop) {
        const laptop = new THREE.Group();
        laptop.position.set(tx + s.dx, 0.94, itemZ);
        laptop.rotation.y = facing;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.22), matLaptopBody);
        laptop.add(base);
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.025), matLaptopScreen);
        screen.position.set(0, 0.1, 0.1);
        screen.rotation.x = -0.22;
        laptop.add(screen);
        parent.add(laptop);
      } else {
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.2), matNotebook);
        book.position.set(tx + s.dx, 0.945, itemZ);
        book.rotation.y = 0.2;
        parent.add(book);
      }
    });
  };

  // --- BLDG 06: อาคาร 6 อเนกประสงค์ 8 ชั้น ทรงตัว L (ชั้น 1 พื้นที่โล่ง ที่นั่ง 9 ชุด + นักศึกษานั่งทำงานและเดินใต้อาคาร!) ---
  const bldg06 = new THREE.Group();
  bldg06.position.set(-23.5, CAMPUS_Y, -14.5);

  // Open 1st-floor tiled L-shaped platform (non-overlapping Arm A + Arm B extension for zero Z-fighting!)
  const b6ArmABase = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.18, 9.8), matWalkway);
  b6ArmABase.position.set(1.0, 0.09, -3.4);
  b6ArmABase.receiveShadow = true;
  bldg06.add(b6ArmABase);

  const b6ArmBBase = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.18, 8.2), matWalkway);
  b6ArmBBase.position.set(-4.3, 0.09, 5.6);
  b6ArmBBase.receiveShadow = true;
  bldg06.add(b6ArmBBase);

  const b6ArmAInlay = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.04, 9.0), matPureWhite);
  b6ArmAInlay.position.set(1.0, 0.19, -3.4);
  b6ArmAInlay.receiveShadow = true;
  bldg06.add(b6ArmAInlay);

  const b6ArmBInlay = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.04, 8.2), matPureWhite);
  b6ArmBInlay.position.set(-4.3, 0.19, 5.2);
  b6ArmBInlay.receiveShadow = true;
  bldg06.add(b6ArmBInlay);

  // Perimeter structural white pilotis columns supporting Floors 2–8 (leaving the entire L-shaped 1st floor wide open!)
  const b6PilotisCoords: Array<[number, number]> = [
    // Arm A back edge
    [-8.2, -7.6],
    [-3.6, -7.6],
    [1.0, -7.6],
    [5.6, -7.6],
    [10.2, -7.6],
    // Arm A front edge (east of L-junction)
    [0.2, 0.8],
    [5.6, 0.8],
    [10.2, 0.8],
    // Arm B outer-left edge
    [-8.2, -3.4],
    [-8.2, 0.8],
    [-8.2, 4.8],
    [-8.2, 8.8],
    // Arm B inner-right edge
    [-0.1, 4.8],
    [-0.1, 8.8],
  ];
  b6PilotisCoords.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.86, 0.46), matPureWhite);
    col.position.set(cx, 1.62, cz);
    bldg06.add(col);
  });

  // White ground-floor ceiling soffits (non-overlapping L-shape) + warm recessed ceiling light strips + night PointLights
  const b6CeilingA = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.18, 9.2), matPureWhite);
  b6CeilingA.position.set(1.0, 3.04, -3.4);
  bldg06.add(b6CeilingA);

  const b6CeilingB = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 8.2), matPureWhite);
  b6CeilingB.position.set(-4.3, 3.04, 5.3);
  bldg06.add(b6CeilingB);

  for (const lx of [-4.2, 0.4, 4.8, 8.8]) {
    const stripA = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.24), matLampBulb);
    stripA.position.set(lx, 2.93, -3.4);
    bldg06.add(stripA);
  }
  for (const lz of [1.2, 4.4, 7.6]) {
    const stripB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.8), matLampBulb);
    stripB.position.set(-4.2, 2.93, lz);
    bldg06.add(stripB);
  }

  const b6LoungeLightA = new THREE.PointLight(0xffe4b5, 0, 22, 1.6);
  b6LoungeLightA.position.set(2.5, 2.6, -3.4);
  bldg06.add(b6LoungeLightA);
  nightPointLights.push(b6LoungeLightA);

  const b6LoungeLightB = new THREE.PointLight(0xffe4b5, 0, 18, 1.6);
  b6LoungeLightB.position.set(-4.2, 2.6, 4.2);
  bldg06.add(b6LoungeLightB);
  nightPointLights.push(b6LoungeLightB);

  // Exactly 9 Seating Table Sets under BLDG 06 (5 sets in Arm A + 4 sets in Arm B — wide L-shaped central aisle open!)
  const b6TableCoords: Array<[number, number, Array<{ dx: number; side: 1 | -1; hasLaptop: boolean }>]> = [
    // Arm A Back row (3 sets)
    [
      8.2,
      -6.0,
      [
        { dx: -0.34, side: 1, hasLaptop: true },
        { dx: 0.34, side: -1, hasLaptop: false },
      ],
    ],
    [
      3.6,
      -6.0,
      [
        { dx: -0.32, side: 1, hasLaptop: true },
        { dx: 0.32, side: 1, hasLaptop: true },
      ],
    ],
    [
      -1.2,
      -6.0,
      [
        { dx: 0.0, side: 1, hasLaptop: true },
        { dx: -0.34, side: -1, hasLaptop: false },
      ],
    ],
    // Arm A Front row (2 sets)
    [
      7.8,
      -0.8,
      [
        { dx: -0.34, side: -1, hasLaptop: true },
        { dx: 0.34, side: 1, hasLaptop: true },
      ],
    ],
    [
      3.2,
      -0.8,
      [
        { dx: 0.0, side: -1, hasLaptop: true },
        { dx: 0.34, side: 1, hasLaptop: false },
      ],
    ],
    // Arm B Outer-Left row (2 sets)
    [
      -6.7,
      2.0,
      [
        { dx: -0.32, side: 1, hasLaptop: true },
        { dx: 0.34, side: -1, hasLaptop: false },
      ],
    ],
    [
      -6.7,
      6.4,
      [
        { dx: -0.34, side: -1, hasLaptop: true },
        { dx: 0.32, side: 1, hasLaptop: true },
      ],
    ],
    // Arm B Courtyard-Facing row (2 sets)
    [
      -1.7,
      3.0,
      [
        { dx: 0.0, side: 1, hasLaptop: true },
        { dx: -0.34, side: -1, hasLaptop: true },
      ],
    ],
    [
      -1.7,
      7.0,
      [
        { dx: -0.34, side: 1, hasLaptop: false },
        { dx: 0.32, side: -1, hasLaptop: true },
      ],
    ],
  ];

  b6TableCoords.forEach(([tx, tz, sitters]) => {
    addStudyTableWithStudents(bldg06, tx, tz, sitters);
  });

  // Upper Building Volumes (Floors 2–8) raised cleanly above the open 1st-floor pilotis lounge!
  const b6ArmABody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 12.5, 9.0), matLightGrayWall);
  b6ArmABody.position.set(1.0, 9.35, -3.4);
  bldg06.add(b6ArmABody);

  const b6ArmBBody = new THREE.Mesh(new THREE.BoxGeometry(9.0, 12.5, 11.8), matLightGrayWall);
  b6ArmBBody.position.set(-4.3, 9.35, 3.4);
  bldg06.add(b6ArmBBody);

  // Floors 2–6: crisp light-gray projecting balconies + blue-tinted windows (from b61.jpg!)
  for (let f = 1; f < 6; f++) {
    const fy = 3.85 + (f - 1) * 1.7;
    const wm = f % 2 === 0 ? matWinBright : matWinWarm;
    const winA = new THREE.Mesh(new THREE.BoxGeometry(19.76, 0.78, 9.16), wm);
    winA.position.set(1.0, fy, -3.4);
    bldg06.add(winA);
    const balA = new THREE.Mesh(new THREE.BoxGeometry(20.1, 0.44, 9.5), matConcrete);
    balA.position.set(1.0, fy - 0.42, -3.4);
    bldg06.add(balA);

    const winB = new THREE.Mesh(new THREE.BoxGeometry(9.16, 0.78, 11.96), wm);
    winB.position.set(-4.3, fy, 3.4);
    bldg06.add(winB);
    const balB = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.44, 12.3), matConcrete);
    balB.position.set(-4.3, fy - 0.42, 3.4);
    bldg06.add(balB);
  }

  // Top 2 floors (floors 7–8): distinctive slate-gray louvered facade bands (exact detail from b61.jpg!)
  const b6TopLouverA = new THREE.Mesh(new THREE.BoxGeometry(19.72, 3.2, 9.16), matTrimSlate);
  b6TopLouverA.position.set(1.0, 13.7, -3.4);
  bldg06.add(b6TopLouverA);
  const b6TopLouverB = new THREE.Mesh(new THREE.BoxGeometry(9.16, 3.2, 11.96), matTrimSlate);
  b6TopLouverB.position.set(-4.3, 13.7, 3.4);
  bldg06.add(b6TopLouverB);

  // Signature BOLD DEEP-PURPLE vertical structural ribs & cantilevered roof brackets along outer L-perimeter!
  for (let rx = -7.2; rx <= 9.2; rx += 4.1) {
    for (const rz of [-8.05, 1.25]) {
      // Skip ribs that would drop inside the open L-junction corridor on Arm B
      if (rz > 0 && rx < 0.5) continue;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.46, 15.6, 0.55), matDeepPurple);
      rib.position.set(rx, 8.0, rz);
      bldg06.add(rib);
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 1.35), matDeepPurple);
      brk.position.set(rx, 15.6, rz + (rz > 0 ? 0.35 : -0.35));
      bldg06.add(brk);
    }
  }
  for (let rz = -1.5; rz <= 8.5; rz += 3.3) {
    for (const rx of [-9.0, 0.4]) {
      // Skip ribs on inner east face that would drop inside the open L-junction corridor of Arm A
      if (rx > -4 && rz < 1.2) continue;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.55, 15.6, 0.46), matDeepPurple);
      rib.position.set(rx, 8.0, rz);
      bldg06.add(rib);
      const brk = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 0.42), matDeepPurple);
      brk.position.set(rx + (rx < -4 ? -0.35 : 0.35), 15.6, rz);
      bldg06.add(brk);
    }
  }

  // Wide overhanging white roof slab & Full Solar Panel Arrays on BOTH arms of the L!
  const b6RoofOverA = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.55, 10.8), matPureWhite);
  b6RoofOverA.position.set(1.0, 16.05, -3.4);
  bldg06.add(b6RoofOverA);
  const b6SolarA = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.28, 8.6), matSolar);
  b6SolarA.position.set(1.0, 16.45, -3.4);
  bldg06.add(b6SolarA);

  const b6RoofOverB = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.55, 13.4), matPureWhite);
  b6RoofOverB.position.set(-4.3, 16.05, 3.4);
  bldg06.add(b6RoofOverB);
  const b6SolarB = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 11.2), matSolar);
  b6SolarB.position.set(-4.3, 16.45, 3.4);
  bldg06.add(b6SolarB);

  const b6Mech = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 3.2), matDeepPurple);
  b6Mech.position.set(-4.3, 17.15, -3.4);
  bldg06.add(b6Mech);

  addContactShadow(-22.5, -17.9, 21.0, 10.4);
  addContactShadow(-27.8, -11.1, 10.4, 13.0);
  addShadows(bldg06);
  markLocation(bldg06, 'bldg-06', clickableMeshes);
  scene.add(bldg06);
  interactiveGroups.set('bldg-06', bldg06);

  // --- BLDG 09: อาคาร 9 (Faithfully modeled on b9.jfif — Open Ground Floor Lounge with 7 Seating Sets + Working Students!) ---
  const bldg09 = new THREE.Group();
  bldg09.position.set(-19.0, CAMPUS_Y, 5.5);

  // Sleek low tiled ground-floor platform (open ใต้ถุนโล่ง on all sides!)
  const b9Base = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.18, 15.6), matWalkway);
  b9Base.position.y = 0.09;
  b9Base.receiveShadow = true;
  bldg09.add(b9Base);

  const b9FloorInlay = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 15.0), matPureWhite);
  b9FloorInlay.position.y = 0.19;
  b9FloorInlay.receiveShadow = true;
  bldg09.add(b9FloorInlay);

  // Perimeter structural white pilotis columns supporting upper floors (leaving entire 1st floor wide open!)
  for (const cx of [-4.55, 4.55]) {
    for (let pz = -6.8; pz <= 6.81; pz += 3.4) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.44, 2.7, 0.44), matPureWhite);
      col.position.set(cx, 1.53, pz);
      bldg09.add(col);
    }
  }

  // White ground-floor ceiling soffit + warm recessed ceiling light strips
  const b9Ceiling = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.18, 15.2), matPureWhite);
  b9Ceiling.position.y = 2.86;
  bldg09.add(b9Ceiling);
  for (let lz = -5.2; lz <= 5.21; lz += 2.6) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.24), matLampBulb);
    strip.position.set(0, 2.75, lz);
    bldg09.add(strip);
  }
  const b9LoungeLight = new THREE.PointLight(0xffe4b5, 0, 18, 1.7);
  b9LoungeLight.position.set(0, 2.45, 0);
  bldg09.add(b9LoungeLight);
  nightPointLights.push(b9LoungeLight);

  // Exactly 7 Seating Table Sets under BLDG 09 (4 on Left row, 3 on Right row — wide central walkway open!)
  const b9TableCoords: Array<[number, number, Array<{ dx: number; side: 1 | -1; hasLaptop: boolean }>]> = [
    // Left row (4 sets)
    [
      -2.45,
      -5.2,
      [
        { dx: -0.35, side: 1, hasLaptop: true },
        { dx: 0.35, side: -1, hasLaptop: false },
      ],
    ],
    [
      -2.45,
      -1.8,
      [
        { dx: 0.0, side: 1, hasLaptop: true },
        { dx: -0.32, side: -1, hasLaptop: true },
      ],
    ],
    [
      -2.45,
      1.6,
      [
        { dx: -0.34, side: 1, hasLaptop: false },
        { dx: 0.34, side: 1, hasLaptop: true },
      ],
    ],
    [
      -2.45,
      5.0,
      [{ dx: 0.0, side: -1, hasLaptop: true }],
    ],
    // Right / Lawn-facing row (3 sets)
    [
      2.45,
      -4.0,
      [
        { dx: -0.34, side: 1, hasLaptop: true },
        { dx: 0.32, side: -1, hasLaptop: true },
      ],
    ],
    [
      2.45,
      0.0,
      [
        { dx: -0.34, side: -1, hasLaptop: true },
        { dx: 0.34, side: 1, hasLaptop: false },
      ],
    ],
    [
      2.45,
      4.0,
      [
        { dx: 0.0, side: 1, hasLaptop: true },
        { dx: 0.32, side: -1, hasLaptop: true },
      ],
    ],
  ];

  b9TableCoords.forEach(([tx, tz, sitters]) => {
    addStudyTableWithStudents(bldg09, tx, tz, sitters);
  });

  // Signature Royal Purple ground-level horizontal motto beam (matching b9.jfif!)
  const b9PurpleFascia = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.88, 15.2), matPurpleSoft);
  b9PurpleFascia.position.y = 3.22;
  bldg09.add(b9PurpleFascia);

  // Recessed glazed core for the 8 upper grid floors (Floor 1 open lounge + Floors 2–9 = 9 stories total!)
  const b9UpperCore = new THREE.Mesh(new THREE.BoxGeometry(8.6, 13.2, 14.4), matWinWarm);
  b9UpperCore.position.y = 10.26;
  bldg09.add(b9UpperCore);

  // Horizontal balcony slabs (8 crisp upper waffle rows -> 9 stories total!)
  for (let f = 0; f <= 8; f++) {
    const fy = 3.66 + f * 1.65;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.34, 15.1), matCreamWall);
    slab.position.y = fy;
    bldg09.add(slab);
  }
  // Vertical concrete pilasters creating the signature deep rectangular grid bays facing the lawn!
  for (let pz = -7.3; pz <= 7.3; pz += 2.08) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(9.55, 13.3, 0.32), matCreamWall);
    fin.position.set(0, 10.26, pz);
    bldg09.add(fin);
  }
  // Solid warm cream end walls spanning floors 2–9
  for (const ez of [-7.4, 7.4]) {
    const endW = new THREE.Mesh(new THREE.BoxGeometry(9.6, 13.4, 0.45), matCreamWall);
    endW.position.set(0, 10.26, ez);
    bldg09.add(endW);
  }

  // Large framed celebratory vinyl banner centered on the 9-story blank front (+Z) wall of BLDG 09
  const b9BannerTex = new THREE.TextureLoader().load('/assets/aistudio/image_3f638eb7.png');
  b9BannerTex.colorSpace = THREE.SRGBColorSpace;
  b9BannerTex.anisotropy = Math.min(8, maxAnisotropy);

  const b9BannerFrameMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.35,
    metalness: 0.45,
  });
  const b9BannerMat = new THREE.MeshStandardMaterial({
    map: b9BannerTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: b9BannerTex,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    metalness: 0.04,
  });
  disposables.push(b9BannerTex, b9BannerFrameMat, b9BannerMat);

  const b9BannerBacking = new THREE.Mesh(new THREE.BoxGeometry(7.06, 9.26, 0.12), b9BannerFrameMat);
  b9BannerBacking.position.set(0, 10.25, 7.68);
  bldg09.add(b9BannerBacking);

  const b9BannerFace = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 9.0), b9BannerMat);
  b9BannerFace.position.set(0, 10.25, 7.76);
  bldg09.add(b9BannerFace);

  // Two small top accent lamps illuminating the BLDG 09 front banner
  for (const lx of [-2.1, 2.1]) {
    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.55), matTrimSlate);
    lampArm.position.set(lx, 15.02, 7.9);
    bldg09.add(lampArm);
    const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), matLampBulb);
    lampHead.position.set(lx, 14.96, 8.15);
    bldg09.add(lampHead);
  }

  // Clean flat rooftop deck + crisp perimeter parapet wall atop 9th floor
  const b9Parapet = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.72, 15.4), matCreamWall);
  b9Parapet.position.y = 17.24;
  bldg09.add(b9Parapet);
  const b9RoofDeck = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.16, 14.6), matConcrete);
  b9RoofDeck.position.y = 17.56;
  bldg09.add(b9RoofDeck);
  for (const hz of [-4.2, 0.4, 4.4]) {
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 1.5), matHvac);
    hvac.position.set(0, 17.96, hz);
    bldg09.add(hvac);
  }

  addContactShadow(-19.0, 5.5, 10.6, 16.0);
  addShadows(bldg09);
  markLocation(bldg09, 'bldg-09', clickableMeshes);
  scene.add(bldg09);
  interactiveGroups.set('bldg-09', bldg09);

  // --- ร้านกาแฟ (Cute Coffee Shop right in front of BLDG 09!) ---
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-19.0, CAMPUS_Y, 16.2);
  const cafeDeck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.26, 5.0), matTimber);
  cafeDeck.position.y = 0.13;
  coffeeGroup.add(cafeDeck);
  const cafeBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.85, 3.4), matWarmWall);
  cafeBody.position.set(-1.1, 1.68, -0.4);
  coffeeGroup.add(cafeBody);
  const cafeGlass = new THREE.Mesh(new THREE.BoxGeometry(5.76, 1.85, 2.5), matWinAmber);
  cafeGlass.position.set(-1.1, 1.55, -0.4);
  coffeeGroup.add(cafeGlass);
  const cafeRoof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, 4.2), matDarkWood);
  cafeRoof.position.set(-1.1, 3.3, -0.4);
  coffeeGroup.add(cafeRoof);
  const cafeAwning = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.25), matOrangeRoof);
  cafeAwning.rotation.x = 0.28;
  cafeAwning.position.set(-1.1, 2.65, 1.65);
  coffeeGroup.add(cafeAwning);
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.72, 10), matPureWhite);
  cupBody.position.set(-1.1, 3.88, 0.6);
  coffeeGroup.add(cupBody);
  const cupSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.4, 0.26, 10), matTimber);
  cupSleeve.position.set(-1.1, 3.86, 0.6);
  coffeeGroup.add(cupSleeve);
  coffeeGroup.add(createWoodTableSet(2.75, 0.65, 0xf59e0b, 0.24));
  coffeeGroup.add(createWoodTableSet(2.75, -1.15, 0x10b981, 0.24));

  addContactShadow(-19.0, 16.2, 9.0, 5.2);
  addShadows(coffeeGroup);
  markLocation(coffeeGroup, 'coffee-shop', clickableMeshes);
  scene.add(coffeeGroup);
  interactiveGroups.set('coffee-shop', coffeeGroup);

  // --- สนามหญ้ากลางมหาวิทยาลัย (Clean Green Lawn + 2-Sided Parking in front!) ---
  const lawnGroup = new THREE.Group();
  lawnGroup.position.set(-4.5, CAMPUS_Y, 6.7);
  const lawnBorder = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.08, 15.2), matWalkway);
  lawnBorder.position.y = 0.04;
  lawnBorder.receiveShadow = true;
  lawnGroup.add(lawnBorder);
  const lawnGrass = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 0.12, 14.0),
    new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.92, metalness: 0.0 })
  );
  lawnGrass.position.y = 0.08;
  lawnGrass.receiveShadow = true;
  lawnGroup.add(lawnGrass);

  for (let i = -5; i <= 5; i++) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.06, 8), matWalkway);
    stone.position.set(i * 1.2, 0.145, 5.2 + Math.sin(i * 0.55) * 0.45);
    stone.receiveShadow = true;
    lawnGroup.add(stone);
  }
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x2e8b43, roughness: 0.85, flatShading: true });
  const bloomColors = [0xfbbf24, 0xf472b6, 0xa855f7, 0xfb923c];
  (
    [
      [-5.8, -5.7],
      [5.8, -5.7],
      [-5.8, 5.7],
      [5.8, 5.7],
    ] as Array<[number, number]>
  ).forEach(([cx, cz], idx) => {
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), shrubMat);
    shrub.scale.set(1.25, 0.72, 1.25);
    shrub.position.set(cx, 0.5, cz);
    lawnGroup.add(shrub);
    const bloom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: bloomColors[idx % bloomColors.length], roughness: 0.7 })
    );
    bloom.position.set(cx + 0.55, 0.35, cz - 0.35);
    lawnGroup.add(bloom);
  });
  for (const [bx, bz] of [
    [-6.6, -2.5],
    [-6.6, 2.8],
    [6.6, -2.5],
    [6.6, 2.8],
  ]) {
    const bolPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.0, 6), matTrimSlate);
    bolPost.position.set(bx, 0.55, bz);
    lawnGroup.add(bolPost);
    const bolLight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.25, 6), matLampBulb);
    bolLight.position.set(bx, 1.12, bz);
    lawnGroup.add(bolLight);
  }

  addShadows(lawnGroup);
  markLocation(lawnGroup, 'lawn', clickableMeshes);
  scene.add(lawnGroup);
  interactiveGroups.set('lawn', lawnGroup);

  // --- ที่จอดรถ 2 ฝั่งถนน ด้านหน้าสนามหญ้า (ฝั่งติดสนามหญ้า & ฝั่งติดรั้วด้านหน้า) ---
  const frontParkingGroup = new THREE.Group();
  const parkCenterX = -4.8;
  const parkWidth = 14.2;

  // Row 1: ฝั่งติดสนามหญ้า (z = 15.1..18.6)
  const lawnParkPad = new THREE.Mesh(new THREE.BoxGeometry(parkWidth, 0.05, 3.5), matAsphalt);
  lawnParkPad.position.set(parkCenterX, roadY, 16.85);
  lawnParkPad.receiveShadow = true;
  frontParkingGroup.add(lawnParkPad);

  // Row 2: ฝั่งติดรั้วด้านหน้า (z = 22.4..24.95)
  const fenceParkPad = new THREE.Mesh(new THREE.BoxGeometry(parkWidth, 0.05, 2.55), matAsphalt);
  fenceParkPad.position.set(parkCenterX, roadY, 23.68);
  fenceParkPad.receiveShadow = true;
  frontParkingGroup.add(fenceParkPad);

  // Painted white stall divider lines & concrete wheel stops for both sides (6 bays each)
  for (let i = 0; i <= 6; i++) {
    const lx = -11.4 + i * 2.2;
    const lineLawn = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 2.95), dashMat);
    lineLawn.rotation.x = -Math.PI / 2;
    lineLawn.position.set(lx, roadY + 0.032, 16.95);
    frontParkingGroup.add(lineLawn);

    const lineFence = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 2.3), dashMat);
    lineFence.rotation.x = -Math.PI / 2;
    lineFence.position.set(lx, roadY + 0.032, 23.72);
    frontParkingGroup.add(lineFence);

    if (i < 6) {
      const bayCenterX = lx + 1.1;
      const stopLawn = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.2), matConcrete);
      stopLawn.position.set(bayCenterX, CAMPUS_Y + 0.09, 15.48);
      frontParkingGroup.add(stopLawn);

      const stopFence = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.2), matConcrete);
      stopFence.position.set(bayCenterX, CAMPUS_Y + 0.09, 24.78);
      frontParkingGroup.add(stopFence);
    }
  }

  // Parked cute low-poly cars on Lawn Side (5 cars, 1 open bay to show painted markings)
  const lawnSideCars: Array<[number, number, number]> = [
    [-10.3, Math.PI / 2, 0xffffff],
    [-8.1, -Math.PI / 2, 0x38bdf8],
    [-5.9, Math.PI / 2, 0xf43f5e],
    [-1.5, Math.PI / 2, 0xfacc15],
    [0.7, -Math.PI / 2, 0x34d399],
  ];
  lawnSideCars.forEach(([cx, rot, col]) => {
    frontParkingGroup.add(createParkedCar(cx, 16.95, rot, col));
  });

  // Parked cute low-poly cars on Front Fence Side (5 cars, 1 open bay)
  const fenceSideCars: Array<[number, number, number]> = [
    [-10.3, -Math.PI / 2, 0xfb923c],
    [-8.1, Math.PI / 2, 0xffffff],
    [-3.7, -Math.PI / 2, 0xa78bfa],
    [-1.5, -Math.PI / 2, 0x38bdf8],
    [0.7, Math.PI / 2, 0xf43f5e],
  ];
  fenceSideCars.forEach(([cx, rot, col]) => {
    frontParkingGroup.add(createParkedCar(cx, 23.72, rot, col));
  });

  // Small blue parking signs ("P") marking both rows
  const pSignMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 });
  for (const [sx, sz] of [
    [-12.1, 15.4],
    [-12.1, 24.5],
  ]) {
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 6), matChrome);
    pPole.position.set(sx, CAMPUS_Y + 0.92, sz);
    frontParkingGroup.add(pPole);
    const pBoard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.08), pSignMat);
    pBoard.position.set(sx, CAMPUS_Y + 1.85, sz);
    frontParkingGroup.add(pBoard);
    const pInner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.1), matPureWhite);
    pInner.position.set(sx, CAMPUS_Y + 1.85, sz);
    frontParkingGroup.add(pInner);
  }

  addShadows(frontParkingGroup);
  markLocation(frontParkingGroup, 'lawn', clickableMeshes);
  scene.add(frontParkingGroup);

  // =========================================================================
  // 4. CENTER ZONE: BLDG 04 (b4.jfif!) & BLDG 05 (อาคารจักรพงษ์.png!)
  // =========================================================================

  // --- BLDG 04: อาคาร 4 (4 ชั้น — Faithfully modeled on b4.jfif! Side trees & tables!) ---
  const bldg04 = new THREE.Group();
  bldg04.position.set(7.5, CAMPUS_Y, 9.0);
  const b4Base = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, 13.4), matConcrete);
  b4Base.position.y = 0.25;
  bldg04.add(b4Base);

  // Warm peach-cream recessed 4-story core (exact color & proportions from b4.jfif!)
  const b4Core = new THREE.Mesh(new THREE.BoxGeometry(6.2, 8.4, 11.4), matWinWarm);
  b4Core.position.y = 4.7;
  bldg04.add(b4Core);

  // 4 crisp horizontal balcony slabs & low railing bands with vertical spacer posts
  for (let f = 0; f <= 4; f++) {
    const fy = 0.8 + f * 2.02;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.52, 12.2), matPeachCream);
    slab.position.y = fy;
    bldg04.add(slab);
  }
  for (let pz = -4.2; pz <= 4.2; pz += 2.1) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(6.8, 8.4, 0.34), matPeachCream);
    col.position.set(0, 4.7, pz);
    bldg04.add(col);
  }

  // Signature taller flanking vertical end-wall stair towers (head & tail ends from b4.jfif!)
  for (const ez of [-6.05, 6.05]) {
    const endTower = new THREE.Mesh(new THREE.BoxGeometry(7.15, 9.8, 1.35), matPeachCream);
    endTower.position.set(0, 5.15, ez);
    bldg04.add(endTower);
  }

  // Large framed RMUTTO Admission 2570 banner mounted on the blank front (+Z) wall of BLDG 04
  const b4BannerTex = new THREE.TextureLoader().load('/assets/aistudio/admiss70_432db92b.jpg');
  b4BannerTex.colorSpace = THREE.SRGBColorSpace;
  b4BannerTex.anisotropy = Math.min(8, maxAnisotropy);

  const b4BannerFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.35,
    metalness: 0.4,
  });
  const b4BannerMat = new THREE.MeshStandardMaterial({
    map: b4BannerTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: b4BannerTex,
    emissiveIntensity: 0.26,
    roughness: 0.42,
    metalness: 0.04,
  });
  disposables.push(b4BannerTex, b4BannerFrameMat, b4BannerMat);

  const b4BannerBacking = new THREE.Mesh(new THREE.BoxGeometry(6.16, 6.16, 0.12), b4BannerFrameMat);
  b4BannerBacking.position.set(0, 5.75, 6.78);
  bldg04.add(b4BannerBacking);

  const b4BannerFace = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 5.9), b4BannerMat);
  b4BannerFace.position.set(0, 5.75, 6.86);
  bldg04.add(b4BannerFace);

  // Two top accent spotlights illuminating the BLDG 04 admission banner
  for (const lx of [-1.75, 1.75]) {
    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.55), matTrimSlate);
    lampArm.position.set(lx, 9.0, 6.98);
    bldg04.add(lampArm);
    const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), matLampBulb);
    lampHead.position.set(lx, 8.94, 7.22);
    bldg04.add(lampHead);
  }

  for (const hz of [-2.8, 0.5, 3.0]) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 1.3), matHvac);
    ac.position.set(0, 9.35, hz);
    bldg04.add(ac);
  }

  // Cute stepped metal viewing racks tucked right along the lawn-facing side of BLDG 04 (exact detail from b4.jfif!)
  for (let step = 0; step < 3; step++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32 + step * 0.32, 9.4), matChrome);
    rack.position.set(-3.75 - step * 0.38, (0.32 + step * 0.32) / 2 + 0.05, 0);
    bldg04.add(rack);
  }

  // Outdoor seating table sets right alongside BLDG 04 (under the side shade trees!)
  bldg04.add(createWoodTableSet(-4.8, -5.2, undefined, 0));
  bldg04.add(createWoodTableSet(-4.8, 5.4, undefined, 0));
  bldg04.add(createMarbleBenchSet(4.6, 2.2, 0));
  bldg04.add(createMarbleBenchSet(4.6, -2.8, 0));

  addContactShadow(7.5, 9.0, 7.6, 13.8);
  addShadows(bldg04);
  markLocation(bldg04, 'bldg-04', clickableMeshes);
  scene.add(bldg04);
  interactiveGroups.set('bldg-04', bldg04);

  // --- BLDG 05: อาคาร 5 จักรพงษ์ 10 ชั้น (อาคารจักรพงษ์.png!) ---
  const bldg05 = new THREE.Group();
  bldg05.position.set(1.5, CAMPUS_Y, -12.5);

  const b5Podium = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.65, 11.4), matConcrete);
  b5Podium.position.y = 0.325;
  bldg05.add(b5Podium);

  const b5GroundCore = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.6, 7.4), matTrimSlate);
  b5GroundCore.position.set(-0.2, 2.45, -1.0);
  bldg05.add(b5GroundCore);
  for (const colX of [-5.2, -1.8, 1.6, 5.0]) {
    const roundCol = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 3.85, 12), matCreamWall);
    roundCol.position.set(colX, 2.55, 4.35);
    bldg05.add(roundCol);
  }
  const b5PurpleBeam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.88, 1.2), matRoyalPurple);
  b5PurpleBeam.position.set(-0.2, 3.15, 2.95);
  bldg05.add(b5PurpleBeam);
  const b5PurpleCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 2.6), matPurpleSoft);
  b5PurpleCanopy.position.set(6.8, 3.2, 4.1);
  bldg05.add(b5PurpleCanopy);

  const b5MainCore = new THREE.Mesh(new THREE.BoxGeometry(11.8, 17.6, 9.2), matWinWarm);
  b5MainCore.position.set(-0.2, 13.25, 0.0);
  bldg05.add(b5MainCore);

  for (let f = 0; f <= 8; f++) {
    const fy = 4.5 + f * 2.18;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.44, 10.0), matPureWhite);
    slab.position.set(-0.2, fy, 0.0);
    bldg05.add(slab);
  }
  for (let b = 0; b <= 6; b++) {
    const px = -6.2 + b * 2.0;
    const frontPier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 17.8, 0.55), matPureWhite);
    frontPier.position.set(px, 13.3, 4.78);
    bldg05.add(frontPier);
    const backPier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 17.8, 0.55), matPureWhite);
    backPier.position.set(px, 13.3, -4.78);
    bldg05.add(backPier);
  }
  for (const sx of [-6.25, 5.85]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 17.8, 9.8), matPureWhite);
    sideWall.position.set(sx, 13.3, 0.0);
    bldg05.add(sideWall);
  }

  const b5TopPurple = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.96, 9.9), matPurpleSoft);
  b5TopPurple.position.set(-0.2, 22.46, 0.0);
  bldg05.add(b5TopPurple);

  // University title sign "มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก" along the top purple fascia band of BLDG 05
  const b5TopTitleTex = createBuildingSignTextTexture('มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก', maxAnisotropy, {
    width: 1600,
    height: 144,
    fontSize: 66,
    color: '#ffffff',
    shadow: true,
  });
  const b5TopTitleMat = new THREE.MeshStandardMaterial({
    map: b5TopTitleTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: b5TopTitleTex,
    emissiveIntensity: 0.42,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.35,
    metalness: 0.05,
  });
  disposables.push(b5TopTitleTex, b5TopTitleMat);
  const b5TopTitleSign = new THREE.Mesh(new THREE.PlaneGeometry(12.15, 0.88), b5TopTitleMat);
  b5TopTitleSign.position.set(-0.2, 22.46, 5.02);
  bldg05.add(b5TopTitleSign);

  const b5LeftTower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 22.6, 4.4), matPureWhite);
  b5LeftTower.position.set(-8.1, 11.95, 2.2);
  bldg05.add(b5LeftTower);
  for (let f = 0; f < 9; f++) {
    const fy = 2.6 + f * 2.15;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 4.55), matWinBright);
    tw.position.set(-8.1, fy, 2.2);
    bldg05.add(tw);
  }

  const b5RightWing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 21.8, 7.6), matPureWhite);
  b5RightWing.position.set(8.2, 11.55, -0.8);
  bldg05.add(b5RightWing);
  for (let f = 0; f < 8; f++) {
    const fy = 4.6 + f * 2.1;
    const rw = new THREE.Mesh(new THREE.BoxGeometry(4.96, 0.86, 6.2), matWinAmber);
    rw.position.set(8.2, fy, -0.8);
    bldg05.add(rw);
  }
  const b5Emblem = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.3), rmuttoLogoMat);
  b5Emblem.position.set(8.2, 20.5, 3.08);
  bldg05.add(b5Emblem);

  // Thai building title "อาคารจักรพงษ์" mounted directly below the RMUTTO logo on BLDG 05
  const b5NameTex = createBuildingSignTextTexture('อาคารจักรพงษ์', maxAnisotropy);
  const b5NameMat = new THREE.MeshStandardMaterial({
    map: b5NameTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.45,
    metalness: 0.1,
  });
  disposables.push(b5NameTex, b5NameMat);
  const b5NameSign = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 1.08), b5NameMat);
  b5NameSign.position.set(8.2, 18.18, 3.08);
  bldg05.add(b5NameSign);

  const b5SolarRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.35, 9.2), matSolar);
  b5SolarRoof.position.set(-0.2, 23.15, 0.0);
  b5SolarRoof.rotation.x = 0.12;
  bldg05.add(b5SolarRoof);
  const b5SolarWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 6.8), matSolar);
  b5SolarWing.position.set(8.2, 22.65, -0.8);
  bldg05.add(b5SolarWing);

  addContactShadow(1.5, -12.5, 19.0, 12.2);
  addShadows(bldg05);
  b5Emblem.castShadow = false;
  b5NameSign.castShadow = false;
  b5TopTitleSign.castShadow = false;
  markLocation(bldg05, 'bldg-05', clickableMeshes);
  scene.add(bldg05);
  interactiveGroups.set('bldg-05', bldg05);

  // =========================================================================
  // 5. RIGHT ZONE: CONNECTED U-SHAPE (BLDG 01 -> BLDG 03 <- BLDG 02 & SCD!) +
  //    ALIGNED FLAGPOLE + MONUMENT (เจ้าฟ้า1.png) + 5 DINING TABLES + BUS/VAN LOT
  // =========================================================================

  // --- Flagpole (เสาธงชาติ — right inside front fence & aligned on X = 30.4 with Monument!) ---
  const flagpoleGroup = new THREE.Group();
  flagpoleGroup.position.set(30.4, CAMPUS_Y, 23.75);
  for (let tier = 0; tier < 3; tier++) {
    const r = 1.25 - tier * 0.24;
    const step = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, 0.28, 12), matPureWhite);
    step.position.y = 0.14 + tier * 0.28;
    flagpoleGroup.add(step);
  }
  const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.145, 10.6, 10), matChrome);
  poleShaft.position.y = 0.84 + 5.3;
  flagpoleGroup.add(poleShaft);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), matGold);
  finial.position.y = 11.6;
  flagpoleGroup.add(finial);

  const flagGeo = new THREE.PlaneGeometry(3.2, 2.1, 14, 6);
  flagGeo.translate(1.6, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.05,
  });
  disposables.push(flagGeo, flagMat);
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.08, 10.3, 0);
  flagMesh.castShadow = true;
  flagpoleGroup.add(flagMesh);
  const flagBasePositions = new Float32Array((flagGeo.attributes.position.array as Float32Array).slice());

  addShadows(flagpoleGroup);
  markLocation(flagpoleGroup, 'flagpole', clickableMeshes);
  scene.add(flagpoleGroup);
  interactiveGroups.set('flagpole', flagpoleGroup);

  // --- BLDG 01: อาคาร 1 (Back end Z=-11.5 joins FLUSH into BLDG 03! Road on left!) ---
  const bldg01 = new THREE.Group();
  bldg01.position.set(21.8, CAMPUS_Y, 1.0); // Z span: -11.5 to +13.5 (length 25.0)
  const b1Base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.5, 25.0), matConcrete);
  b1Base.position.y = 0.25;
  bldg01.add(b1Base);
  const b1Core = new THREE.Mesh(new THREE.BoxGeometry(5.8, 8.6, 24.6), matPureWhite);
  b1Core.position.y = 4.8;
  bldg01.add(b1Core);

  for (let f = 0; f < 4; f++) {
    const fy = 1.45 + f * 2.1;
    const win = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.05, 24.4), matWinWarm);
    win.position.y = fy;
    bldg01.add(win);
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.52, 25.0), matPureWhite);
    balcony.position.y = fy - 0.55;
    bldg01.add(balcony);
    if (f > 0) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 24.7), matLouverBrown);
      louver.position.y = fy + 0.54;
      bldg01.add(louver);
    }
  }
  const b1RoofParapet = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.65, 25.1), matPureWhite);
  b1RoofParapet.position.y = 9.4;
  bldg01.add(b1RoofParapet);
  const b1RoofDeck = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 24.4), matDarkRoof);
  b1RoofDeck.position.y = 9.6;
  bldg01.add(b1RoofDeck);

  // White rooftop tower with golden emblem (from ภาพเจ้าฟ้า.jfif!)
  const b1Tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.9, 3.2), matPureWhite);
  b1Tower.position.set(0.6, 11.05, 4.0);
  bldg01.add(b1Tower);
  const b1TowerEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12), matGold);
  b1TowerEmblem.rotation.z = Math.PI / 2;
  b1TowerEmblem.position.set(1.94, 11.6, 4.0);
  bldg01.add(b1TowerEmblem);

  // Exterior white zig-zag open-air staircase facing the Monument courtyard (+X side!)
  const stairX = 3.55;
  for (let f = 0; f < 3; f++) {
    const yBottom = 0.8 + f * 2.1;
    const flight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 3.4), matPureWhite);
    flight.position.set(stairX, yBottom + 1.05, 3.6 + (f % 2 === 0 ? -0.45 : 0.45));
    flight.rotation.x = f % 2 === 0 ? -0.56 : 0.56;
    bldg01.add(flight);
    const landing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 1.3), matPureWhite);
    landing.position.set(stairX, yBottom + 1.95, f % 2 === 0 ? 2.1 : 5.1);
    bldg01.add(landing);
  }
  const b1Porch = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.32, 4.2), matRoyalPurple);
  b1Porch.position.set(-4.0, 2.4, 5.0);
  bldg01.add(b1Porch);

  addContactShadow(21.8, 1.0, 7.2, 25.2);
  addShadows(bldg01);
  markLocation(bldg01, 'bldg-01', clickableMeshes);
  scene.add(bldg01);
  interactiveGroups.set('bldg-01', bldg01);

  // --- BLDG 03: อาคาร 3 (Spans X=18.4..42.4, FLUSH with BLDG 01, BLDG 02 & SCD!) ---
  const bldg03 = new THREE.Group();
  bldg03.position.set(30.4, CAMPUS_Y, -14.2); // Z span: -11.5 to -16.9 (flush with BLDG 01, 02 & SCD!)
  const b3Base = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.5, 5.4), matConcrete);
  b3Base.position.y = 0.25;
  bldg03.add(b3Base);
  const b3Body = new THREE.Mesh(new THREE.BoxGeometry(23.6, 8.6, 5.0), matPureWhite);
  b3Body.position.y = 4.8;
  bldg03.add(b3Body);
  for (let f = 0; f < 4; f++) {
    const fy = 1.45 + f * 2.1;
    const win = new THREE.Mesh(new THREE.BoxGeometry(23.75, 1.0, 5.16), matWinBright);
    win.position.y = fy;
    bldg03.add(win);
    const bal = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.45, 5.42), matPureWhite);
    bal.position.y = fy - 0.54;
    bldg03.add(bal);
    if (f > 0) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(23.85, 0.34, 5.34), matLouverBrown);
      lv.position.y = fy + 0.54;
      bldg03.add(lv);
    }
  }
  const b3Roof = new THREE.Mesh(new THREE.BoxGeometry(24.1, 0.72, 5.5), matPureWhite);
  b3Roof.position.y = 9.42;
  bldg03.add(b3Roof);
  // Iconic white Satellite Dish centered on top of BLDG 03 (clearly visible in NEWS-R-39.jpg!)
  const dishPed = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.85, 8), matChrome);
  dishPed.position.set(0, 10.15, 0.4);
  bldg03.add(dishPed);
  const dishBowl = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    matPureWhite
  );
  dishBowl.rotation.x = Math.PI * 0.72;
  dishBowl.position.set(0, 10.85, 0.7);
  bldg03.add(dishBowl);

  addContactShadow(30.4, -14.2, 24.4, 5.8);
  addShadows(bldg03);
  markLocation(bldg03, 'bldg-03', clickableMeshes);
  scene.add(bldg03);
  interactiveGroups.set('bldg-03', bldg03);

  // --- BLDG 02: อาคาร 2 (Along Right Fence, back end Z=-11.5 joins FLUSH into BLDG 03!) ---
  const bldg02 = new THREE.Group();
  bldg02.position.set(39.0, CAMPUS_Y, 0.25); // Z span: -11.5 to +12.0 (length 23.5)
  const b2Base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.5, 23.5), matConcrete);
  b2Base.position.y = 0.25;
  bldg02.add(b2Base);
  const b2Body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 8.6, 23.1), matPureWhite);
  b2Body.position.y = 4.8;
  bldg02.add(b2Body);
  for (let f = 0; f < 4; f++) {
    const fy = 1.45 + f * 2.1;
    const win = new THREE.Mesh(new THREE.BoxGeometry(6.18, 1.0, 22.9), matWinWarm);
    win.position.y = fy;
    bldg02.add(win);
    const bal = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.48, 23.5), matPureWhite);
    bal.position.y = fy - 0.54;
    bldg02.add(bal);
    if (f > 0) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(6.58, 0.32, 23.2), matLouverBrown);
      lv.position.y = fy + 0.54;
      bldg02.add(lv);
    }
  }
  const b2Roof = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.65, 23.6), matPureWhite);
  b2Roof.position.y = 9.4;
  bldg02.add(b2Roof);
  const b2RoofTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 23.0), matDarkRoof);
  b2RoofTop.position.y = 9.6;
  bldg02.add(b2RoofTop);

  addContactShadow(39.0, 0.25, 7.2, 23.8);
  addShadows(bldg02);
  markLocation(bldg02, 'bldg-02', clickableMeshes);
  scene.add(bldg02);
  interactiveGroups.set('bldg-02', bldg02);

  // --- SCD โรงอาหาร (Nestled FLUSH against front of BLDG 03 & between BLDG 01 & BLDG 02! From NEWS-R-39.jpg!) ---
  const scdGroup = new THREE.Group();
  scdGroup.position.set(30.4, CAMPUS_Y, -6.75); // Z span: -2.0 to -11.5 (flush with BLDG 03!)
  const scdFloor = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.3, 9.5), matWalkway);
  scdFloor.position.y = 0.15;
  scdGroup.add(scdFloor);

  // Left section of SCD (red-terracotta sloped roof + 3 silver whirlybird vents + dark windows, from NEWS-R-39.jpg!)
  const scdLeftWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.8, 9.5), matWarmWall);
  scdLeftWall.position.set(-2.2, 2.05, 0);
  scdGroup.add(scdLeftWall);
  for (const wx of [-3.6, -1.0]) {
    const tallWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 0.22), matWinAmber);
    tallWin.position.set(wx, 2.65, 4.76);
    scdGroup.add(tallWin);
  }
  const scdLeftRoof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 9.8), matRedRoof);
  scdLeftRoof.position.set(-2.2, 4.45, 0);
  scdLeftRoof.rotation.x = 0.16;
  scdGroup.add(scdLeftRoof);
  // 3 iconic silver whirlybird roof vents!
  for (const vx of [-4.2, -2.2, -0.2]) {
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 8), matChrome);
    vent.position.set(vx, 4.85, 2.2);
    scdGroup.add(vent);
  }

  // Right slightly taller fluted-wall section of SCD (exact architectural step from NEWS-R-39.jpg!)
  const scdRightWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.85, 9.5), matCreamWall);
  scdRightWall.position.set(3.1, 2.58, 0);
  scdGroup.add(scdRightWall);
  // Subtle horizontal architectural grooves on the right wall
  for (let gy = 1.2; gy <= 3.8; gy += 0.65) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), matConcrete);
    groove.position.set(3.1, gy, 4.75);
    scdGroup.add(groove);
  }
  const scdRightRoof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 9.6), matRedRoof);
  scdRightRoof.position.set(3.1, 5.18, 0);
  scdRightRoof.rotation.x = 0.12;
  scdGroup.add(scdRightRoof);

  const scdLight = new THREE.PointLight(0xffbe6b, 0, 16, 1.8);
  scdLight.position.set(0, 3.6, 4.8);
  scdGroup.add(scdLight);
  nightPointLights.push(scdLight);

  addShadows(scdGroup);
  markLocation(scdGroup, 'scd', clickableMeshes);
  scene.add(scdGroup);
  interactiveGroups.set('scd', scdGroup);

  // --- พระอนุสาวรีย์เจ้าฟ้าจักรพงษ์ (Faithfully sculpted from เจ้าฟ้า1.png & NEWS-R-39.jpg!) ---
  const monumentGroup = new THREE.Group();
  monumentGroup.position.set(30.4, CAMPUS_Y, 8.2);

  // Lush bright green lawn framing the enclosed U-courtyard
  const monLawn = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.08, 18.8),
    new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.9 })
  );
  monLawn.position.set(0, 0.04, -0.8);
  monLawn.receiveShadow = true;
  monumentGroup.add(monLawn);

  // Octagonal stone plaza
  const octPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.55, 0.14, 8),
    new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.84 })
  );
  octPlaza.position.y = 0.12;
  octPlaza.receiveShadow = true;
  monumentGroup.add(octPlaza);

  // Square stone pedestal with ceremonial cloth wrap & lush white-and-pink flower wreath (from เจ้าฟ้า1.png!)
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 2.1), matConcrete);
  pedBase.position.y = 0.38;
  monumentGroup.add(pedBase);
  const pedShaft = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.9, 1.36), matWarmWall);
  pedShaft.position.y = 1.54;
  monumentGroup.add(pedShaft);
  const clothBand = new THREE.Mesh(
    new THREE.BoxGeometry(1.44, 0.34, 1.44),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.6 })
  );
  clothBand.position.y = 2.18;
  monumentGroup.add(clothBand);
  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.28, 1.62), matConcrete);
  pedCap.position.y = 2.6;
  monumentGroup.add(pedCap);

  // Lush white orchid & pink rose floral border crowning the pedestal (from เจ้าฟ้า1.png!)
  const wreathCols = [0xffffff, 0xfbcfe8, 0xfda4af, 0xfef3c7];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: wreathCols[i % wreathCols.length], roughness: 0.7 })
    );
    fl.position.set(Math.cos(a) * 0.72, 2.82, Math.sin(a) * 0.72);
    monumentGroup.add(fl);
  }

  // Offering table & incense urns in front
  const monOffer = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.55), matMarble);
  monOffer.position.set(0, 0.5, 1.78);
  monumentGroup.add(monOffer);
  const monUrn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.3, 8), matGold);
  monUrn.position.set(0, 0.94, 1.78);
  monumentGroup.add(monUrn);

  // Sculpted Glossy Black-Bronze Standing Statue of Prince Chakrabongse (Exact pose from เจ้าฟ้า1.png!)
  // Bareheaded, military uniform, right arm straight holding cap at side, left hand akimbo on sword hilt!
  const stLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.98, 8), matBlackBronze);
  stLegs.position.y = 3.25;
  monumentGroup.add(stLegs);
  const stTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.98, 8), matBlackBronze);
  stTorso.position.y = 4.2;
  monumentGroup.add(stTorso);
  // Right arm holding military cap at right side (-X in local facing +Z)
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.85, 6), matBlackBronze);
  rightArm.position.set(-0.37, 4.05, 0.02);
  monumentGroup.add(rightArm);
  const heldCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.24, 8), matBlackBronze);
  heldCap.rotation.z = 0.35;
  heldCap.position.set(-0.42, 3.55, 0.08);
  monumentGroup.add(heldCap);
  // Left arm bent akimbo on hip + ceremonial dress sword
  const leftArmUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.52, 6), matBlackBronze);
  leftArmUpper.position.set(0.42, 4.32, 0.0);
  leftArmUpper.rotation.z = 0.55;
  monumentGroup.add(leftArmUpper);
  const leftArmLower = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.45, 6), matBlackBronze);
  leftArmLower.position.set(0.44, 3.96, 0.04);
  leftArmLower.rotation.z = -0.65;
  monumentGroup.add(leftArmLower);
  const sword = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 1.1, 6), matBlackBronze);
  sword.position.set(0.32, 3.38, -0.02);
  sword.rotation.z = 0.12;
  monumentGroup.add(sword);
  // Bare head (no cap on head, matching เจ้าฟ้า1.png!)
  const stHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), matBlackBronze);
  stHead.position.y = 4.94;
  monumentGroup.add(stHead);

  // 4 classic quad-globe lamp posts glowing warmly around the Monument (matching NEWS-R-39.jpg!)
  const monPostMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 });
  for (const [lx, lz] of [
    [-2.8, 2.2],
    [2.8, 2.2],
    [-2.9, -2.1],
    [2.9, -2.1],
  ]) {
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.25, 6), monPostMat);
    lp.position.set(lx, 1.25, lz);
    monumentGroup.add(lp);
    // Cluster of 3 glowing globe lanterns atop each post!
    for (const [gx, gy, gz] of [
      [0, 2.48, 0],
      [-0.22, 2.32, 0],
      [0.22, 2.32, 0],
    ]) {
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), matLampBulb);
      lb.position.set(lx + gx, gy, lz + gz);
      monumentGroup.add(lb);
    }
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.position.set(lx, 2.45, lz);
    glow.scale.set(2.8, 2.8, 1);
    monumentGroup.add(glow);
    lampGlowSprites.push(glow);
  }

  // Trimmed hedges lining the back behind the Monument
  for (let hx = -4.2; hx <= 4.2; hx += 1.2) {
    const hedge = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.85, flatShading: true })
    );
    hedge.scale.set(1.0, 1.2, 0.85);
    hedge.position.set(hx, 0.58, -9.0);
    monumentGroup.add(hedge);
  }

  const monLight = new THREE.PointLight(0xffd584, 0, 16, 1.8);
  monLight.position.set(0, 4.4, 2.4);
  monumentGroup.add(monLight);
  nightPointLights.push(monLight);

  addShadows(monumentGroup);
  markLocation(monumentGroup, 'monument', clickableMeshes);
  scene.add(monumentGroup);
  interactiveGroups.set('monument', monumentGroup);

  // --- BEHIND BLDG 03: 5 DINING TABLES & BACK-RIGHT BUS + VAN PARKING LOT! ---
  const backZoneGroup = new THREE.Group();

  // Concrete dining patio strip right behind BLDG 03 (z = -18.2, x = 18.5..33.5)
  const diningPatio = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.08, 2.6), matWalkway);
  diningPatio.position.set(26.2, CAMPUS_Y + 0.04, -18.1);
  diningPatio.receiveShadow = true;
  backZoneGroup.add(diningPatio);

  // Exactly 5 outdoor dining table sets (โต๊ะสำหรับทานอาหาร 5 จุด) behind BLDG 03!
  const diningUmbrellas = [0xf97316, 0x0ea5e9, 0x10b981, 0xf59e0b, 0xec4899];
  const diningXs = [19.4, 22.8, 26.2, 29.6, 33.0];
  diningXs.forEach((dx, idx) => {
    backZoneGroup.add(createWoodTableSet(dx, -18.1, diningUmbrellas[idx], CAMPUS_Y + 0.06));
  });

  // Back-Right Corner Bus & Van Parking Lot (ติดรั้วด้านหลัง z=-25.2 และรั้วด้านข้างขวา x=45.2!)
  const parkingLot = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.06, 7.6), matAsphalt);
  parkingLot.position.set(39.4, CAMPUS_Y + 0.03, -21.0);
  parkingLot.receiveShadow = true;
  backZoneGroup.add(parkingLot);

  // Crisp white painted parking bay lines
  for (let lz = -24.2; lz <= -17.6; lz += 2.2) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.12), dashMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(41.4, CAMPUS_Y + 0.075, lz);
    backZoneGroup.add(line);
  }

  // 2 Cute Parked University Tour Buses (รถบัส) tucked cleanly against the back-right corner fence!
  backZoneGroup.add(createParkedBus(41.2, -23.1, 0));
  backZoneGroup.add(createParkedBus(41.2, -20.4, 0));
  // 3 Sleek Parked University Vans (รถตู้) neatly parked alongside!
  backZoneGroup.add(createParkedVan(36.2, -23.3, Math.PI / 2, 0x7e22ce));
  backZoneGroup.add(createParkedVan(38.2, -23.3, Math.PI / 2, 0x0284c7));
  backZoneGroup.add(createParkedVan(41.6, -18.2, 0, 0x10b981));

  addShadows(backZoneGroup);
  markLocation(backZoneGroup, 'bus-parking', clickableMeshes);
  scene.add(backZoneGroup);
  interactiveGroups.set('bus-parking', backZoneGroup);

  // --- BLDG 07: อาคาร 7 (Front-Right corner, facing Vibhavadi Rd & right against fence!) ---
  const bldg07 = new THREE.Group();
  bldg07.position.set(39.2, CAMPUS_Y, 18.2);
  const b7Base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 6.6), matConcrete);
  b7Base.position.y = 0.25;
  bldg07.add(b7Base);
  const b7Body = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.8, 5.8), matCreamWall);
  b7Body.position.y = 2.9;
  bldg07.add(b7Body);
  for (let f = 0; f < 2; f++) {
    const fy = 1.85 + f * 2.1;
    const win = new THREE.Mesh(new THREE.BoxGeometry(6.68, 0.88, 5.98), matWinAmber);
    win.position.y = fy;
    bldg07.add(win);
  }
  const b7Roof = new THREE.Mesh(new THREE.ConeGeometry(5.3, 2.5, 4), matRedRoof);
  b7Roof.rotation.y = Math.PI / 4;
  b7Roof.scale.set(1.04, 1.0, 0.94);
  b7Roof.position.y = 6.5;
  bldg07.add(b7Roof);
  addContactShadow(39.2, 18.2, 7.4, 6.8);
  addShadows(bldg07);
  markLocation(bldg07, 'bldg-07', clickableMeshes);
  scene.add(bldg07);
  interactiveGroups.set('bldg-07', bldg07);

  // =========================================================================
  // 6. INSTANCED CUTE LOW-POLY TREES (Beside BLDG 04, Front Fence, Perimeter)
  // =========================================================================
  const treePositions: Array<[number, number, number, boolean]> = [
    // Trees shading the SIDES of BLDG 04 & its seating tables!
    [2.2, 3.6, 1.15, false],
    [2.2, 9.0, 1.22, true],
    [3.1, 14.8, 1.12, false],
    [11.8, 12.8, 1.1, false],
    [11.8, 6.5, 1.15, true],
    [11.4, 17.2, 1.12, false],
    // Along Front Fence (framing front-fence parking, guardhouse, sign & flagpole!)
    [-37.0, 23.8, 1.18, false],
    [-33.0, 23.8, 1.1, true],
    [-25.2, 23.8, 1.2, false],
    [-19.5, 23.8, 1.15, false],
    [-13.5, 23.8, 1.18, true],
    [3.4, 23.8, 1.16, false],
    [6.6, 23.8, 1.12, true],
    [25.6, 23.8, 1.12, false],
    [35.4, 23.8, 1.1, false],
    // Along Right Perimeter Fence (beside BLDG 02 & BLDG 07 — stopping before back-right bus lot!)
    [43.8, 22.0, 1.05, false],
    [43.8, 13.5, 1.14, true],
    [43.8, 6.5, 1.1, false],
    [43.8, -1.0, 1.18, false],
    [43.8, -8.5, 1.08, true],
    // Along Left / North Fence & External Road (beside BLDG 08 & BLDG 06)
    [-39.8, 15.2, 1.12, false],
    [-39.8, 5.0, 1.15, true],
    [-39.8, -3.5, 1.18, false],
    [-39.8, -14.0, 1.2, false],
    [-39.8, -22.0, 1.12, true],
    // Back (East) border trees (stopping before bus/van lot)
    [-12.0, -23.8, 1.12, false],
    [-2.5, -23.8, 1.18, false],
    [13.0, -23.8, 1.15, true],
    [22.0, -23.8, 1.08, false],
    [30.5, -23.8, 1.1, false],
    // Monument courtyard corner trees (matching NEWS-R-39.jpg!)
    [26.2, 14.5, 0.92, true],
    [34.5, 14.5, 1.1, false],
    // Vibhavadi median trees
    [-42.0, 33.4, 0.85, false],
    [-24.0, 33.4, 0.9, false],
    [-6.0, 33.4, 0.85, true],
    [12.0, 33.4, 0.92, false],
    [30.0, 33.4, 0.88, false],
    [48.0, 33.4, 0.9, true],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.6, 6);
  trunkGeo.translate(0, 0.8, 0);
  const canopyBottomGeo = new THREE.DodecahedronGeometry(1.18, 0);
  canopyBottomGeo.translate(0, 2.2, 0);
  const canopyTopGeo = new THREE.DodecahedronGeometry(0.86, 0);
  canopyTopGeo.translate(0.22, 3.05, -0.1);
  disposables.push(trunkGeo, canopyBottomGeo, canopyTopGeo);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, matTimber, treePositions.length);
  const canopy1Mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true });
  const canopy2Mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, flatShading: true });
  disposables.push(canopy1Mat, canopy2Mat);
  const canopy1Inst = new THREE.InstancedMesh(canopyBottomGeo, canopy1Mat, treePositions.length);
  const canopy2Inst = new THREE.InstancedMesh(canopyTopGeo, canopy2Mat, treePositions.length);

  trunkInst.castShadow = true;
  canopy1Inst.castShadow = true;
  canopy1Inst.receiveShadow = true;
  canopy2Inst.castShadow = true;

  const greenPalette = [0x3da34d, 0x4db856, 0x2f8f46, 0x5cc45e];
  const pinkPalette = [0xf472b6, 0xf9a8d4];
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  treePositions.forEach(([tx, tz, scale, isFlowering], idx) => {
    const baseY = tz > 26 ? 0.15 : CAMPUS_Y;
    dummy.position.set(tx, baseY, tz);
    dummy.rotation.set(0, (idx * 1.37) % (Math.PI * 2), 0);
    const s = scale * (0.9 + ((idx * 7) % 5) * 0.05);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(idx, dummy.matrix);
    canopy1Inst.setMatrixAt(idx, dummy.matrix);
    canopy2Inst.setMatrixAt(idx, dummy.matrix);

    if (isFlowering) {
      colorTmp.setHex(pinkPalette[idx % pinkPalette.length]);
      canopy1Inst.setColorAt(idx, colorTmp);
      colorTmp.setHex(0xfbcfe8);
      canopy2Inst.setColorAt(idx, colorTmp);
    } else {
      colorTmp.setHex(greenPalette[idx % greenPalette.length]);
      canopy1Inst.setColorAt(idx, colorTmp);
      colorTmp.offsetHSL(0.01, 0.03, 0.06);
      canopy2Inst.setColorAt(idx, colorTmp);
    }
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  canopy1Inst.instanceMatrix.needsUpdate = true;
  canopy2Inst.instanceMatrix.needsUpdate = true;
  if (canopy1Inst.instanceColor) canopy1Inst.instanceColor.needsUpdate = true;
  if (canopy2Inst.instanceColor) canopy2Inst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopy1Inst.computeBoundingSphere();
  canopy2Inst.computeBoundingSphere();
  scene.add(trunkInst, canopy1Inst, canopy2Inst);

  // =========================================================================
  // 7. STREETLIGHTS & CAMPUS LAMP POSTS (Glow brightly at night!)
  // =========================================================================
  const lampPostCoords: Array<[number, number, number]> = [
    [-36, 26.8, 0],
    [-20, 26.8, 0],
    [-4, 26.8, 0],
    [11, 26.8, 0],
    [25, 26.8, 0],
    [38, 26.8, 0],
    [-32, 33.4, 0.2],
    [-14, 33.4, 0.2],
    [4, 33.4, 0.2],
    [22, 33.4, 0.2],
    [40, 33.4, 0.2],
    // Along Straight Internal Road (BLDG 07 -> North Exit)
    [32.6, 22.6, CAMPUS_Y],
    [25.5, 22.6, CAMPUS_Y],
    [6.2, 22.6, CAMPUS_Y],
    [2.6, 22.6, CAMPUS_Y],
    [-12.8, 22.6, CAMPUS_Y],
    [-18.0, 22.6, CAMPUS_Y],
    [-32.0, 22.6, CAMPUS_Y],
    // Along Gate 1 avenue & behind BLDG 03 dining/parking area
    [17.2, 14.0, CAMPUS_Y],
    [17.2, 3.0, CAMPUS_Y],
    [12.0, 10.0, CAMPUS_Y],
    [24.0, -23.0, CAMPUS_Y],
    [35.0, -23.0, CAMPUS_Y],
    // Along External North Road outside the fence
    [-43.2, 10.0, 0],
    [-43.2, -6.0, 0],
    [-43.2, -20.0, 0],
  ];

  const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
  const lampGroup = new THREE.Group();

  lampPostCoords.forEach(([lx, lz, baseY]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 6), lampPostMat);
    post.position.set(lx, baseY + 1.8, lz);
    lampGroup.add(post);

    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), matLampBulb);
    lantern.position.set(lx, baseY + 3.7, lz);
    lampGroup.add(lantern);

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 8), lampPostMat);
    hat.position.set(lx, baseY + 3.96, lz);
    lampGroup.add(hat);

    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glowSprite.position.set(lx, baseY + 3.7, lz);
    glowSprite.scale.set(3.8, 3.8, 1);
    lampGroup.add(glowSprite);
    lampGlowSprites.push(glowSprite);
  });
  scene.add(lampGroup);

  const extraLightPositions: Array<[number, number, number]> = [
    [18.5, 5.2, 23.5],
    [14.5, 5.0, 6.0],
    [-19.0, 4.5, 17.0],
    [30.0, 5.2, -20.5],
  ];
  extraLightPositions.forEach(([px, py, pz]) => {
    const pl = new THREE.PointLight(0xffcb77, 0, 26, 1.6);
    pl.position.set(px, py, pz);
    scene.add(pl);
    nightPointLights.push(pl);
  });

  // =========================================================================
  // 8. CUTE LOW-POLY ANIMATED CARS (Vibhavadi Rd, Tollway & External North Road)
  // =========================================================================
  const carPalette = [
    0xf43f5e,
    0xfacc15,
    0x38bdf8,
    0xffffff,
    0xfb923c,
    0x34d399,
    0xa78bfa,
  ];

  const carConfigs: Array<{
    x: number;
    y: number;
    z: number;
    axis: 'x' | 'z';
    dir: 1 | -1;
    speed: number;
    minPos: number;
    maxPos: number;
    isBus?: boolean;
  }> = [
    { x: -55, y: 0.05, z: 29.8, axis: 'x', dir: 1, speed: 6.5, minPos: -98, maxPos: 102 },
    { x: 10, y: 0.05, z: 29.8, axis: 'x', dir: 1, speed: 5.5, minPos: -98, maxPos: 102, isBus: true },
    { x: -70, y: 0.05, z: 36.2, axis: 'x', dir: 1, speed: 11.5, minPos: -98, maxPos: 102 },
    { x: -18, y: 0.05, z: 36.2, axis: 'x', dir: 1, speed: 10.2, minPos: -98, maxPos: 102 },
    { x: 40, y: 0.05, z: 38.8, axis: 'x', dir: 1, speed: 13.0, minPos: -98, maxPos: 102 },
    { x: 75, y: 0.05, z: 41.8, axis: 'x', dir: -1, speed: 12.0, minPos: -98, maxPos: 102 },
    { x: 15, y: 0.05, z: 41.8, axis: 'x', dir: -1, speed: 10.8, minPos: -98, maxPos: 102 },
    { x: -45, y: 0.05, z: 41.8, axis: 'x', dir: -1, speed: 12.5, minPos: -98, maxPos: 102 },
    { x: -60, y: 6.1, z: 43.3, axis: 'x', dir: 1, speed: 15.0, minPos: -98, maxPos: 102 },
    { x: 25, y: 6.1, z: 43.3, axis: 'x', dir: 1, speed: 14.2, minPos: -98, maxPos: 102 },
    { x: 65, y: 6.1, z: 45.9, axis: 'x', dir: -1, speed: 15.5, minPos: -98, maxPos: 102 },
    { x: -15, y: 6.1, z: 45.9, axis: 'x', dir: -1, speed: 13.8, minPos: -98, maxPos: 102 },
    { x: -45.4, y: 0.05, z: -20, axis: 'z', dir: 1, speed: 7.8, minPos: -68, maxPos: 26 },
    { x: -48.2, y: 0.05, z: 12, axis: 'z', dir: -1, speed: 8.4, minPos: -68, maxPos: 26 },
  ];

  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const windshieldMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.5 });

  carConfigs.forEach((cfg, idx) => {
    const cg = new THREE.Group();
    const len = cfg.isBus ? 4.4 : 2.3;
    const h = cfg.isBus ? 1.45 : 0.72;
    const w = cfg.isBus ? 1.35 : 1.15;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: cfg.isBus ? 0xf59e0b : carPalette[idx % carPalette.length],
      roughness: 0.35,
      metalness: 0.15,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(len, h, w), bodyMat);
    body.position.y = h / 2 + 0.25;
    cg.add(body);

    if (!cfg.isBus) {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(len * 0.55, 0.58, w * 0.88), windshieldMat);
      cabin.position.set(-0.1, h + 0.48, 0);
      cg.add(cabin);
    } else {
      const busWin = new THREE.Mesh(new THREE.BoxGeometry(len * 0.85, 0.52, w + 0.04), windshieldMat);
      busWin.position.set(0, h * 0.72 + 0.2, 0);
      cg.add(busWin);
    }

    for (const wx of [-len * 0.3, len * 0.3]) {
      for (const wz of [-w * 0.48, w * 0.48]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 8), wheelMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.24, wz);
        cg.add(wheel);
      }
    }

    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: new THREE.Color(0xfff3b0),
      emissiveIntensity: 0.1,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: new THREE.Color(0xff2a2a),
      emissiveIntensity: 0.15,
    });
    disposables.push(bodyMat, headlightMat, taillightMat);

    for (const lz of [-w * 0.3, w * 0.3]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.22), headlightMat);
      hl.position.set(len / 2 + 0.02, 0.52, lz);
      cg.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.22), taillightMat);
      tl.position.set(-len / 2 - 0.02, 0.52, lz);
      cg.add(tl);
    }

    cg.position.set(cfg.x, cfg.y, cfg.z);
    if (cfg.axis === 'x') {
      cg.rotation.y = cfg.dir === 1 ? 0 : Math.PI;
    } else {
      cg.rotation.y = cfg.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    }
    scene.add(cg);

    cars.push({
      group: cg,
      speed: cfg.speed,
      dir: cfg.dir,
      axis: cfg.axis,
      minPos: cfg.minPos,
      maxPos: cfg.maxPos,
      headlightMat,
      taillightMat,
    });
  });

  // =========================================================================
  // 8B. CUTE LOW-POLY WALKING STUDENTS IN TRADITIONAL THAI ATTIRE (นักศึกษาใส่ชุดไทยเดินไปมา)
  // =========================================================================
  const skinPalette = [0xf5cfa0, 0xf0c294, 0xe8b584, 0xf8d8b4];
  const hairPalette = [0x1e1b18, 0x2c221e, 0x3b2a22, 0x18181b];
  // Vivid Thai silk palettes: Sabai (สไบ), Pha Sin (ผ้าซิ่น), Raj Pattern tunic (เสื้อราชปะแตน), Chong Kraben (โจงกระเบน)
  const sabaiPalette = [0xf472b6, 0xfbbf24, 0xa855f7, 0x10b981, 0x38bdf8, 0xf97316, 0xe879f9];
  const phaSinPalette = [0x7e22ce, 0xbe123c, 0x1d4ed8, 0x047857, 0x9a3412, 0x86198f, 0x0f766e];
  const rajTunicPalette = [0xfffbeb, 0xfef3c7, 0xe0f2fe, 0xf3e8ff, 0xfce7f3, 0xecfdf5];
  const chongPalette = [0x581c87, 0x991b1b, 0x1e3a8a, 0x065f46, 0x92400e, 0x701a75];

  const stSkinMats = skinPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, flatShading: true })
  );
  const stHairMats = hairPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true })
  );
  const stSabaiMats = sabaiPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.44, metalness: 0.16, flatShading: true })
  );
  const stPhaSinMats = phaSinPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.54, metalness: 0.12, flatShading: true })
  );
  const stRajMats = rajTunicPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.58, metalness: 0.08, flatShading: true })
  );
  const stChongMats = chongPalette.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1, flatShading: true })
  );
  const stSockWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
  const stDressShoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

  const stHeadGeo = new THREE.DodecahedronGeometry(0.19, 1);
  const stHairCapGeo = new THREE.SphereGeometry(0.205, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const stHairBunGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const stHairPinGeo = new THREE.SphereGeometry(0.048, 6, 6);
  const stTorsoGeo = new THREE.BoxGeometry(0.36, 0.44, 0.22);
  const stFemaleTorsoGeo = new THREE.BoxGeometry(0.33, 0.42, 0.2);
  const stSabaiWrapGeo = new THREE.BoxGeometry(0.36, 0.3, 0.23);
  const stSabaiSashGeo = new THREE.BoxGeometry(0.15, 0.48, 0.24);
  const stSabaiTailGeo = new THREE.BoxGeometry(0.17, 0.56, 0.05);
  const stGoldBeltGeo = new THREE.BoxGeometry(0.38, 0.065, 0.25);
  const stCollarGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.085, 8);
  const stButtonsGeo = new THREE.BoxGeometry(0.038, 0.32, 0.035);
  const stWaistSashGeo = new THREE.BoxGeometry(0.4, 0.11, 0.26);
  const stPhaSinGeo = new THREE.CylinderGeometry(0.17, 0.22, 0.48, 8);
  const stPhaSinHemGeo = new THREE.CylinderGeometry(0.215, 0.225, 0.085, 8);
  const stChongHipGeo = new THREE.CylinderGeometry(0.2, 0.26, 0.26, 8);
  const stLegUpperGeo = new THREE.BoxGeometry(0.145, 0.21, 0.145);
  const stLegLowerGeo = new THREE.BoxGeometry(0.11, 0.23, 0.11);
  const stLegFullGeo = new THREE.BoxGeometry(0.115, 0.42, 0.115);
  const stShoeGeo = new THREE.BoxGeometry(0.13, 0.085, 0.18);
  const stArmGeo = new THREE.BoxGeometry(0.1, 0.38, 0.1);
  const stBangleGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.04, 8);

  disposables.push(
    ...stSkinMats,
    ...stHairMats,
    ...stSabaiMats,
    ...stPhaSinMats,
    ...stRajMats,
    ...stChongMats,
    stSockWhiteMat,
    stDressShoeMat,
    stHeadGeo,
    stHairCapGeo,
    stHairBunGeo,
    stHairPinGeo,
    stTorsoGeo,
    stFemaleTorsoGeo,
    stSabaiWrapGeo,
    stSabaiSashGeo,
    stSabaiTailGeo,
    stGoldBeltGeo,
    stCollarGeo,
    stButtonsGeo,
    stWaistSashGeo,
    stPhaSinGeo,
    stPhaSinHemGeo,
    stChongHipGeo,
    stLegUpperGeo,
    stLegLowerGeo,
    stLegFullGeo,
    stShoeGeo,
    stArmGeo,
    stBangleGeo
  );

  const studentRoutes: Array<{ waypoints: Array<[number, number]>; baseY: number; count: number }> = [
    // Route 1: Central Campus Loop (BLDG 09 / Cafe / Lawn / BLDG 05 / Gate 1 Avenue / Front Road)
    {
      waypoints: [
        [-13.1, 19.3],
        [-13.1, -2.2],
        [13.2, -2.2],
        [13.2, 19.3],
      ],
      baseY: CAMPUS_Y + 0.05,
      count: 6,
    },
    // Route 2: Gate 1 -> Monument & SCD Canteen Courtyard Loop
    {
      waypoints: [
        [15.8, 24.4],
        [15.8, 19.6],
        [28.2, 19.6],
        [28.2, 13.2],
        [26.4, 11.8],
        [26.4, 2.2],
        [34.2, 2.2],
        [34.2, 11.8],
        [32.4, 13.2],
        [32.4, 19.6],
        [15.8, 19.6],
      ],
      baseY: CAMPUS_Y + 0.05,
      count: 5,
    },
    // Route 3: Long Straight Internal Road (North Exit / BLDG 08 <-> Cafe <-> Parking <-> Gate 1 <-> BLDG 07)
    {
      waypoints: [
        [-38.0, 19.4],
        [32.8, 19.4],
        [32.8, 21.5],
        [-38.0, 21.5],
      ],
      baseY: CAMPUS_Y + 0.05,
      count: 6,
    },
    // Route 4: Back Campus Path (BLDG 06 <-> BLDG 05 <-> Behind BLDG 03 Dining Area)
    {
      waypoints: [
        [-24.0, -2.6],
        [14.5, -2.6],
        [14.5, -21.0],
        [32.5, -21.0],
        [14.5, -21.0],
        [14.5, -2.6],
      ],
      baseY: CAMPUS_Y + 0.05,
      count: 4,
    },
    // Route 5: Front Sidewalk along Vibhavadi Rangsit Road
    {
      waypoints: [
        [-36.0, 26.2],
        [36.0, 26.2],
        [36.0, 26.8],
        [-36.0, 26.8],
      ],
      baseY: 0.12,
      count: 3,
    },
    // Route 6: Green Lawn Scenic Stroll
    {
      waypoints: [
        [-9.2, 11.4],
        [0.2, 11.4],
        [0.2, 2.0],
        [-9.2, 2.0],
      ],
      baseY: CAMPUS_Y + 0.14,
      count: 2,
    },
    // Route 7: Walking underneath BLDG 09 open 1st-floor study lounge (central aisle between the 7 seating sets!)
    {
      waypoints: [
        [-19.55, -1.6],
        [-19.55, 12.2],
        [-18.45, 12.2],
        [-18.45, -1.6],
      ],
      baseY: CAMPUS_Y + 0.21,
      count: 4,
    },
    // Route 8: Walking in & out of BLDG 09 open ground floor to the Lawn / Cafe side walkway
    {
      waypoints: [
        [-18.8, -2.0],
        [-18.8, 11.2],
        [-13.3, 11.2],
        [-13.3, -2.0],
      ],
      baseY: CAMPUS_Y + 0.16,
      count: 2,
    },
    // Route 9: Walking underneath BLDG 06 open L-shaped 1st-floor study lounge (central aisle between the 9 seating sets!)
    {
      waypoints: [
        [-13.8, -17.45],
        [-27.25, -17.45],
        [-27.25, -5.6],
        [-28.15, -5.6],
        [-28.15, -18.35],
        [-13.8, -18.35],
      ],
      baseY: CAMPUS_Y + 0.21,
      count: 5,
    },
    // Route 10: Walking in & out of BLDG 06 open 1st floor to the courtyard walkway toward BLDG 05 & BLDG 09
    {
      waypoints: [
        [-27.7, -17.9],
        [-10.4, -17.9],
        [-10.4, -3.2],
        [-27.7, -3.2],
      ],
      baseY: CAMPUS_Y + 0.16,
      count: 3,
    },
  ];

  let studentSeed = 0;
  studentRoutes.forEach((route) => {
    const wpCount = route.waypoints.length;
    for (let s = 0; s < route.count; s++) {
      const idx = studentSeed++;
      const isFemale = idx % 2 === 0;
      const root = new THREE.Group();
      const bodyGroup = new THREE.Group();
      root.add(bodyGroup);

      const skinMat = stSkinMats[idx % stSkinMats.length];
      const hairMat = stHairMats[(idx * 3) % stHairMats.length];
      const sabaiMat = stSabaiMats[idx % stSabaiMats.length];
      const phaSinMat = stPhaSinMats[(idx * 2) % stPhaSinMats.length];
      const rajMat = stRajMats[idx % stRajMats.length];
      const chongMat = stChongMats[(idx * 3) % stChongMats.length];

      // Head + Hair
      const head = new THREE.Mesh(stHeadGeo, skinMat);
      head.position.y = 1.19;
      head.castShadow = true;
      bodyGroup.add(head);

      const hairCap = new THREE.Mesh(stHairCapGeo, hairMat);
      hairCap.position.y = 1.22;
      hairCap.rotation.x = -0.18;
      bodyGroup.add(hairCap);

      if (isFemale) {
        // Female Traditional Thai Attire: ชุดไทยห่มสไบเฉียง + เข็มขัดทอง + ผ้าซิ่นเชิงทอง + มวยผมปิ่นทอง
        const baseUpper = new THREE.Mesh(stFemaleTorsoGeo, skinMat);
        baseUpper.position.y = 0.78;
        baseUpper.castShadow = true;
        bodyGroup.add(baseUpper);

        const sabaiWrap = new THREE.Mesh(stSabaiWrapGeo, sabaiMat);
        sabaiWrap.position.y = 0.74;
        sabaiWrap.castShadow = true;
        bodyGroup.add(sabaiWrap);

        // Diagonal sabai draped over left shoulder
        const sabaiSash = new THREE.Mesh(stSabaiSashGeo, sabaiMat);
        sabaiSash.position.set(-0.04, 0.81, 0);
        sabaiSash.rotation.z = 0.45;
        sabaiSash.castShadow = true;
        bodyGroup.add(sabaiSash);

        // Flowing sabai tail down the back (-Z)
        const sabaiTail = new THREE.Mesh(stSabaiTailGeo, sabaiMat);
        sabaiTail.position.set(-0.1, 0.68, -0.14);
        sabaiTail.rotation.x = 0.14;
        sabaiTail.castShadow = true;
        bodyGroup.add(sabaiTail);

        // Golden waist belt (เข็มขัดทอง)
        const goldBelt = new THREE.Mesh(stGoldBeltGeo, matGold);
        goldBelt.position.y = 0.58;
        bodyGroup.add(goldBelt);

        // Long Pha Sin wrap skirt (ผ้าซิ่น) with golden hem border (เชิงทอง)
        const phaSin = new THREE.Mesh(stPhaSinGeo, phaSinMat);
        phaSin.position.y = 0.36;
        phaSin.castShadow = true;
        bodyGroup.add(phaSin);

        const phaSinHem = new THREE.Mesh(stPhaSinHemGeo, matGold);
        phaSinHem.position.y = 0.135;
        bodyGroup.add(phaSinHem);

        // Traditional Thai chignon bun (มวยผม) + gold hairpin (ปิ่นทอง)
        const bun = new THREE.Mesh(stHairBunGeo, hairMat);
        bun.position.set(0, 1.19, -0.18);
        bodyGroup.add(bun);

        const pin = new THREE.Mesh(stHairPinGeo, matGold);
        pin.position.set(0.08, 1.24, -0.16);
        bodyGroup.add(pin);
      } else {
        // Male Traditional Thai Attire: เสื้อราชปะแตน / เสื้อพระราชทานคอตั้ง + ผ้าคาดเอว + โจงกระเบน + ถุงเท้ายาว
        const torso = new THREE.Mesh(stTorsoGeo, rajMat);
        torso.position.y = 0.78;
        torso.castShadow = true;
        bodyGroup.add(torso);

        const collar = new THREE.Mesh(stCollarGeo, rajMat);
        collar.position.y = 1.02;
        bodyGroup.add(collar);

        // Gold front buttons
        const buttons = new THREE.Mesh(stButtonsGeo, matGold);
        buttons.position.set(0, 0.81, 0.115);
        bodyGroup.add(buttons);

        // Silk waist sash (ผ้าคาดเอว)
        const waistSash = new THREE.Mesh(stWaistSashGeo, sabaiMat);
        waistSash.position.y = 0.59;
        waistSash.castShadow = true;
        bodyGroup.add(waistSash);

        // Draped upper Chong Kraben volume at hips (โจงกระเบน)
        const chongHip = new THREE.Mesh(stChongHipGeo, chongMat);
        chongHip.position.y = 0.45;
        chongHip.castShadow = true;
        bodyGroup.add(chongHip);
      }

      // Articulated Left & Right Legs (pivoted at hip y = 0.46)
      const makeLeg = (lx: number): THREE.Group => {
        const pivot = new THREE.Group();
        pivot.position.set(lx, 0.46, 0);
        if (isFemale) {
          const legMesh = new THREE.Mesh(stLegFullGeo, skinMat);
          legMesh.position.y = -0.21;
          pivot.add(legMesh);
          const shoeMesh = new THREE.Mesh(stShoeGeo, matGold);
          shoeMesh.position.set(0, -0.42, 0.03);
          pivot.add(shoeMesh);
        } else {
          // Male: Chong Kraben upper thigh + white knee sock + dark traditional shoe
          const upper = new THREE.Mesh(stLegUpperGeo, chongMat);
          upper.position.y = -0.11;
          upper.castShadow = true;
          pivot.add(upper);
          const sock = new THREE.Mesh(stLegLowerGeo, stSockWhiteMat);
          sock.position.y = -0.31;
          sock.castShadow = true;
          pivot.add(sock);
          const shoeMesh = new THREE.Mesh(stShoeGeo, stDressShoeMat);
          shoeMesh.position.set(0, -0.42, 0.03);
          pivot.add(shoeMesh);
        }
        return pivot;
      };
      const leftLeg = makeLeg(-0.1);
      const rightLeg = makeLeg(0.1);
      bodyGroup.add(leftLeg, rightLeg);

      // Articulated Left & Right Arms (pivoted at shoulder y = 0.96)
      const makeArm = (ax: number): THREE.Group => {
        const pivot = new THREE.Group();
        pivot.position.set(ax, 0.96, 0);
        const armMesh = new THREE.Mesh(stArmGeo, isFemale ? skinMat : rajMat);
        armMesh.position.y = -0.16;
        armMesh.castShadow = true;
        pivot.add(armMesh);
        if (isFemale) {
          // Delicate golden wrist bangle (กำไลทอง)
          const bangle = new THREE.Mesh(stBangleGeo, matGold);
          bangle.position.y = -0.3;
          pivot.add(bangle);
        }
        return pivot;
      };
      const leftArm = makeArm(-0.24);
      const rightArm = makeArm(0.24);
      bodyGroup.add(leftArm, rightArm);

      // Slight natural height variation
      const scale = 0.96 + (idx % 4) * 0.045;
      root.scale.setScalar(scale);

      // Evenly spread starting points along the route
      const startSlot = (s / route.count) * wpCount;
      const segIdx = Math.floor(startSlot) % wpCount;
      const segProg = startSlot - Math.floor(startSlot);
      const [ax, az] = route.waypoints[segIdx];
      const [bx, bz] = route.waypoints[(segIdx + 1) % wpCount];
      root.position.set(
        ax + (bx - ax) * segProg,
        route.baseY,
        az + (bz - az) * segProg
      );
      root.rotation.y = Math.atan2(bx - ax, bz - az);

      scene.add(root);
      students.push({
        group: root,
        bodyGroup,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        waypoints: route.waypoints,
        segmentIndex: segIdx,
        segmentProgress: segProg,
        speed: 1.75 + (idx % 5) * 0.18,
        walkPhase: idx * 1.3,
        baseY: route.baseY,
      });
    }
  });

  // =========================================================================
  // 9. FLUFFY LOW-POLY CLOUDS & NIGHT STARFIELD
  // =========================================================================
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  });
  disposables.push(cloudMaterial);

  const cloudSeeds: Array<[number, number, number, number]> = [
    [-46, 38, -30, 1.3],
    [-10, 42, -42, 1.5],
    [32, 39, -34, 1.2],
    [54, 44, 6, 1.4],
    [-54, 40, 18, 1.15],
    [12, 45, 28, 1.1],
  ];
  cloudSeeds.forEach(([cx, cy, cz, sc], idx) => {
    const cg = new THREE.Group();
    const puffs: Array<[number, number, number, number]> = [
      [0, 0, 0, 3.0],
      [-2.5, -0.4, 0.4, 2.2],
      [2.6, -0.3, -0.2, 2.4],
      [0.8, 1.1, 0.5, 2.0],
    ];
    puffs.forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMaterial);
      puff.position.set(px, py, pz);
      puff.scale.set(1.2, 0.72, 0.95);
      cg.add(puff);
    });
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    scene.add(cg);
    clouds.push({
      group: cg,
      speed: 0.55 + (idx % 3) * 0.22,
      baseY: cy,
      phase: idx * 1.4,
    });
  });

  const starCount = 360;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const radius = 145 + Math.random() * 25;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) + 12;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: 0xfff8dc,
    size: 1.5,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  disposables.push(starGeo, starMaterial);
  const stars = new THREE.Points(starGeo, starMaterial);
  scene.add(stars);

  return {
    interactiveGroups,
    clickableMeshes,
    windowMaterials,
    lampBulbMaterials,
    lampGlowSprites,
    nightPointLights,
    signMaterial,
    flagMesh,
    flagBasePositions,
    cars,
    students,
    clouds,
    cloudMaterial,
    stars,
    starMaterial,
    disposables,
  };
}
