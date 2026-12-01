import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMPUS_LOCATIONS, OVERVIEW_CAMERA } from '../data/campusData';
import { buildCampusScene, CampusBuildResult } from './campusBuilder';

// Pre-allocated math helpers (zero GC inside animation loop)
const _projVec = new THREE.Vector3();
const _skyDay = new THREE.Color('#8cd6f7');
const _skyDawn = new THREE.Color('#f7b58d');
const _skySunset = new THREE.Color('#f08a65');
const _skyNight = new THREE.Color('#0c1428');
const _skyOut = new THREE.Color();

const _sunDay = new THREE.Color('#fff6e0');
const _sunGolden = new THREE.Color('#ffaa5e');
const _moonNight = new THREE.Color('#8bb4f8');
const _sunOut = new THREE.Color();

const _hemiSkyDay = new THREE.Color('#b8e4ff');
const _hemiGroundDay = new THREE.Color('#6ea366');
const _hemiSkyNight = new THREE.Color('#273a6e');
const _hemiGroundNight = new THREE.Color('#131b2e');
const _hemiSkyOut = new THREE.Color();
const _hemiGroundOut = new THREE.Color();

const _cloudDay = new THREE.Color('#ffffff');
const _cloudSunset = new THREE.Color('#ffd3b6');
const _cloudNight = new THREE.Color('#243354');
const _cloudOut = new THREE.Color();

export interface CampusSceneCallbacks {
  onSelectLocation: (locationId: string | null) => void;
  onContextLost?: () => void;
}

export class CampusSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.Fog;
  private campus: CampusBuildResult;
  private envRT: THREE.WebGLRenderTarget;

  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private elapsed = 0;

  // Camera flight target state
  private isFlying = false;
  private desiredCamPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
  private desiredTarget = new THREE.Vector3(...OVERVIEW_CAMERA.target);

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  // DOM floating labels registry (updated directly via transform for 60fps zero-rerender)
  private labelElements = new Map<string, HTMLElement>();
  private labelsVisible = true;
  private selectedId: string | null = null;
  private callbacks: CampusSceneCallbacks;

  // Bound listeners for cleanup
  private handleResizeBound: () => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerUpBound: (e: PointerEvent) => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handleContextLostBound: (e: Event) => void;

  constructor(container: HTMLElement, callbacks: CampusSceneCallbacks, initialHour = 10.5) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = _skyDay.clone();
    this.fog = new THREE.Fog(_skyDay.getHex(), 115, 235);
    this.scene.fog = this.fog;

    // Procedural Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 420);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    // OrbitControls (smooth 360 orbit, zoom, pan)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 148;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = Math.PI / 2.12;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.95;
    this.controls.panSpeed = 0.85;
    this.controls.update();

    // Cancel scripted flight immediately if user interacts manually
    this.controls.addEventListener('start', () => {
      this.isFlying = false;
    });

    // 3-Point Warm/Cool Outdoor Lighting Rig (1 Shadow Caster)
    this.hemiLight = new THREE.HemisphereLight(0xb8e4ff, 0x6ea366, 0.85);
    this.hemiLight.position.set(0, 80, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff6e0, 1.85);
    this.keyLight.position.set(-38, 62, 42);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 190;
    const d = 58;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.03;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0x9bc7ff, 0.45);
    this.fillLight.position.set(45, 28, -38);
    this.scene.add(this.fillLight);

    // Build entire Low-Poly Campus Diorama
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.campus = buildCampusScene(this.scene, maxAniso);

    // Apply initial Time of Day
    this.setTimeOfDay(initialHour);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.handleResizeBound = this.handleResize.bind(this);
    this.handlePointerDownBound = this.handlePointerDown.bind(this);
    this.handlePointerUpBound = this.handlePointerUp.bind(this);
    this.handlePointerMoveBound = this.handlePointerMove.bind(this);
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };

    window.addEventListener('resize', this.handleResizeBound);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDownBound);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUpBound);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMoveBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound);

    this.clock.start();
    this.tick();
  }

  public registerLabelElement(id: string, el: HTMLElement | null) {
    if (el) {
      this.labelElements.set(id, el);
    } else {
      this.labelElements.delete(id);
    }
  }

  public setLabelsVisible(visible: boolean) {
    this.labelsVisible = visible;
    if (!visible) {
      this.labelElements.forEach((el) => {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      });
    }
  }

  public setSelectedLocationId(id: string | null) {
    this.selectedId = id;
  }

  public focusLocation(locationId: string) {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    this.selectedId = locationId;
    this.desiredCamPos.set(...loc.cameraPosition);
    this.desiredTarget.set(...loc.cameraTarget);
    this.isFlying = true;
  }

  public resetOverview() {
    this.selectedId = null;
    this.desiredCamPos.set(...OVERVIEW_CAMERA.position);
    this.desiredTarget.set(...OVERVIEW_CAMERA.target);
    this.isFlying = true;
  }

  public zoomBy(factor: number) {
    this.isFlying = false;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const nextLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    offset.setLength(nextLen);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  /** Smoothly updates lighting, sky, shadows, building windows, streetlights, car lights & stars */
  public setTimeOfDay(rawHour: number) {
    const h = ((rawHour % 24) + 24) % 24;

    // Night factor: 0 = full bright day, 1 = full night
    let nightFactor = 0;
    if (h < 5.0 || h >= 19.6) {
      nightFactor = 1;
    } else if (h >= 5.0 && h < 7.6) {
      nightFactor = 1 - THREE.MathUtils.smoothstep(h, 5.0, 7.6);
    } else if (h >= 16.8 && h < 19.6) {
      nightFactor = THREE.MathUtils.smoothstep(h, 16.8, 19.6);
    }

    // Golden-hour factor for dawn & sunset warmth
    const dawnGlow =
      h >= 5.0 && h <= 8.2
        ? Math.sin(THREE.MathUtils.clamp((h - 5.0) / 3.2, 0, 1) * Math.PI)
        : 0;
    const sunsetGlow =
      h >= 16.2 && h <= 19.4
        ? Math.sin(THREE.MathUtils.clamp((h - 16.2) / 3.2, 0, 1) * Math.PI)
        : 0;
    const goldenFactor = Math.max(dawnGlow, sunsetGlow);

    // Sky & Fog color blend
    _skyOut.copy(_skyDay).lerp(_skyNight, nightFactor);
    if (dawnGlow > 0) _skyOut.lerp(_skyDawn, dawnGlow * 0.72);
    if (sunsetGlow > 0) _skyOut.lerp(_skySunset, sunsetGlow * 0.78);
    (this.scene.background as THREE.Color).copy(_skyOut);
    this.fog.color.copy(_skyOut);

    // Sun & Moon arc across the campus (East -Z to West +Z)
    if (nightFactor < 0.85) {
      const sunT = THREE.MathUtils.clamp((h - 5.5) / 13.5, 0, 1);
      const angle = sunT * Math.PI;
      const sunY = Math.max(12, Math.sin(angle) * 72);
      const sunZ = -Math.cos(angle) * 65;
      const sunX = -28 + Math.sin(angle) * 14;
      this.keyLight.position.set(sunX, sunY, sunZ);
      _sunOut.copy(_sunDay).lerp(_sunGolden, goldenFactor * 0.85);
      this.keyLight.color.copy(_sunOut);
      this.keyLight.intensity = THREE.MathUtils.lerp(1.95, 0.35, nightFactor);
    } else {
      // Cool silvery moonlight position
      this.keyLight.position.set(28, 56, -34);
      this.keyLight.color.copy(_moonNight);
      this.keyLight.intensity = 0.42;
    }

    // Hemisphere & Fill Light
    _hemiSkyOut.copy(_hemiSkyDay).lerp(_hemiSkyNight, nightFactor);
    _hemiGroundOut.copy(_hemiGroundDay).lerp(_hemiGroundNight, nightFactor);
    this.hemiLight.color.copy(_hemiSkyOut);
    this.hemiLight.groundColor.copy(_hemiGroundOut);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.36, nightFactor);
    this.fillLight.intensity = THREE.MathUtils.lerp(0.45, 0.22, nightFactor);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.58, 0.16, nightFactor);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.08, 0.94, nightFactor);

    // Building Window Glow (turns on warmly at dusk & shines brightly at night!)
    const lightsOn = THREE.MathUtils.smoothstep(nightFactor, 0.22, 0.85);
    this.campus.windowMaterials.forEach((mat, idx) => {
      const variation = 0.88 + (idx % 3) * 0.16;
      mat.emissiveIntensity = 0.04 + lightsOn * 1.45 * variation;
    });

    // University Entrance Sign illumination
    this.campus.signMaterial.emissiveIntensity = 0.1 + lightsOn * 1.35;

    // Streetlight & Floodlight Bulbs + Glow Halos + PointLights
    this.campus.lampBulbMaterials.forEach((mat) => {
      mat.emissiveIntensity = 0.08 + lightsOn * 2.4;
    });
    this.campus.lampGlowSprites.forEach((sprite) => {
      (sprite.material as THREE.SpriteMaterial).opacity = lightsOn * 0.82;
    });
    this.campus.nightPointLights.forEach((pl, idx) => {
      // Monument & SCD lights slightly warmer & brighter
      const boost = idx < 2 ? 18 : 24;
      pl.intensity = lightsOn * boost;
    });

    // Car headlights & taillights
    this.campus.cars.forEach((car) => {
      car.headlightMat.emissiveIntensity = 0.12 + lightsOn * 2.5;
      car.taillightMat.emissiveIntensity = 0.2 + lightsOn * 2.0;
    });

    // Clouds tint & Stars fade
    _cloudOut.copy(_cloudDay).lerp(_cloudNight, nightFactor);
    if (goldenFactor > 0) _cloudOut.lerp(_cloudSunset, goldenFactor * 0.65);
    this.campus.cloudMaterial.color.copy(_cloudOut);
    this.campus.cloudMaterial.opacity = THREE.MathUtils.lerp(0.92, 0.35, nightFactor);
    this.campus.starMaterial.opacity = THREE.MathUtils.smoothstep(nightFactor, 0.52, 0.95);
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private updatePointer(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerDown(e: PointerEvent) {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  }

  private handlePointerUp(e: PointerEvent) {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // Was a drag/orbit, not a click

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.campus.clickableMeshes, false);
    if (hits.length > 0) {
      const locationId = hits[0].object.userData.locationId as string | undefined;
      if (locationId) {
        this.focusLocation(locationId);
        this.callbacks.onSelectLocation(locationId);
      }
    }
  }

  private handlePointerMove(e: PointerEvent) {
    const now = performance.now();
    if (now - this.lastHoverCheck < 75) return;
    this.lastHoverCheck = now;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.campus.clickableMeshes, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  }

  private updateFloatingLabels() {
    if (!this.labelsVisible) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    for (let i = 0; i < CAMPUS_LOCATIONS.length; i++) {
      const loc = CAMPUS_LOCATIONS[i];
      const el = this.labelElements.get(loc.id);
      if (!el) continue;

      _projVec.set(loc.labelPosition[0], loc.labelPosition[1], loc.labelPosition[2]);
      const dist = this.camera.position.distanceTo(_projVec);
      _projVec.project(this.camera);

      // Hide if behind camera or outside viewport bounds
      const behind = _projVec.z > 1 || _projVec.z < -1;
      const sx = (_projVec.x * 0.5 + 0.5) * width;
      const sy = (-_projVec.y * 0.5 + 0.5) * height;
      const outOfBounds = sx < -80 || sx > width + 80 || sy < -40 || sy > height + 40;

      if (behind || outOfBounds) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const isSelected = loc.id === this.selectedId;
      const scale = isSelected
        ? 1.08
        : THREE.MathUtils.clamp(1.06 - (dist - 35) * 0.0032, 0.76, 1.02);

      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = isSelected ? '30' : String(Math.max(5, Math.round(25 - dist * 0.12)));
    }
  }

  private animateWorld(delta: number) {
    this.elapsed += delta;

    // 1. Gently animate Thai flag waving in the breeze
    const posAttr = this.campus.flagMesh.geometry.attributes.position as THREE.BufferAttribute;
    const base = this.campus.flagBasePositions;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const waveFactor = bx / 3.2; // pinned at x=0 (pole), free at x=3.2
      const zWave =
        Math.sin(bx * 2.2 - this.elapsed * 4.5 + by * 0.6) * 0.24 * waveFactor;
      posAttr.setZ(i, zWave);
    }
    posAttr.needsUpdate = true;

    // 2. Smoothly glide cars along Vibhavadi Rangsit Road, Tollway & External North Road
    for (let i = 0; i < this.campus.cars.length; i++) {
      const car = this.campus.cars[i];
      if (car.axis === 'x') {
        car.group.position.x += car.speed * car.dir * delta;
        if (car.dir === 1 && car.group.position.x > car.maxPos) {
          car.group.position.x = car.minPos;
        } else if (car.dir === -1 && car.group.position.x < car.minPos) {
          car.group.position.x = car.maxPos;
        }
      } else {
        car.group.position.z += car.speed * car.dir * delta;
        if (car.dir === 1 && car.group.position.z > car.maxPos) {
          car.group.position.z = car.minPos;
        } else if (car.dir === -1 && car.group.position.z < car.minPos) {
          car.group.position.z = car.maxPos;
        }
      }
    }

    // 2B. Animate walking university students along campus paths (legs, arms, gentle step bounce & smooth turn)
    for (let i = 0; i < this.campus.students.length; i++) {
      const st = this.campus.students[i];
      const wps = st.waypoints;
      const wpLen = wps.length;
      const a = wps[st.segmentIndex];
      const b = wps[(st.segmentIndex + 1) % wpLen];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const segLen = Math.hypot(dx, dz) || 0.001;

      st.segmentProgress += (st.speed * delta) / segLen;
      if (st.segmentProgress >= 1) {
        st.segmentProgress -= 1;
        st.segmentIndex = (st.segmentIndex + 1) % wpLen;
      }

      const curA = wps[st.segmentIndex];
      const curB = wps[(st.segmentIndex + 1) % wpLen];
      const curDx = curB[0] - curA[0];
      const curDz = curB[1] - curA[1];
      st.group.position.x = curA[0] + curDx * st.segmentProgress;
      st.group.position.z = curA[1] + curDz * st.segmentProgress;
      st.group.position.y = st.baseY;

      // Smooth shortest-angle yaw interpolation
      const targetYaw = Math.atan2(curDx, curDz);
      let yawDiff = targetYaw - st.group.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      st.group.rotation.y += yawDiff * Math.min(1, delta * 9);

      // Articulated walk cycle
      st.walkPhase += delta * st.speed * 4.4;
      const swing = Math.sin(st.walkPhase);
      st.leftLeg.rotation.x = swing * 0.56;
      st.rightLeg.rotation.x = -swing * 0.56;
      st.leftArm.rotation.x = -swing * 0.44;
      st.rightArm.rotation.x = swing * 0.44;
      st.bodyGroup.position.y = Math.abs(swing) * 0.055;
    }

    // 3. Lazy drifting clouds
    for (let i = 0; i < this.campus.clouds.length; i++) {
      const cloud = this.campus.clouds[i];
      cloud.group.position.x += cloud.speed * delta;
      if (cloud.group.position.x > 88) cloud.group.position.x = -88;
      cloud.group.position.y = cloud.baseY + Math.sin(this.elapsed * 0.6 + cloud.phase) * 0.55;
    }

    // 4. Smooth exponential camera flight damping
    if (this.isFlying) {
      const lambda = 5.2;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, lambda, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, lambda, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, lambda, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.desiredTarget.x, lambda, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.desiredTarget.y, lambda, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.desiredTarget.z, lambda, delta);

      const posDist = this.camera.position.distanceTo(this.desiredCamPos);
      const tgtDist = this.controls.target.distanceTo(this.desiredTarget);
      if (posDist < 0.08 && tgtDist < 0.08) {
        this.camera.position.copy(this.desiredCamPos);
        this.controls.target.copy(this.desiredTarget);
        this.isFlying = false;
      }
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    this.animateWorld(delta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.updateFloatingLabels();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResizeBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDownBound);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUpBound);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMoveBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);

    this.controls.dispose();
    this.envRT.dispose();
    this.campus.disposables.forEach((d) => d.dispose());
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
