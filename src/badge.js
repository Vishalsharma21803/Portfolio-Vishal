import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TorusGeometry,
  VideoTexture,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Draw the badge once at print resolution. Both faces share the same rounded outline.
function art(draw, width = 720, height = 1000) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function faceGeometry(w, h, r) {
  const x = w / 2,
    y = h / 2;
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  const geometry = new ShapeGeometry(shape);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return geometry;
}

export async function createBadge(button, video, reduced) {
  const photo = button.querySelector("img");
  await Promise.all([photo.decode(), document.fonts.ready]);
  const renderer = new WebGLRenderer({ alpha: true, antialias: false });
  const scene = new Scene();
  const camera = new OrthographicCamera(-3, 3, 4, -4, 0.1, 40);
  camera.position.z = 10;
  const pivot = new Group();
  const card = new Group();
  scene.add(pivot);
  pivot.add(card);
  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const metal = new MeshStandardMaterial({
    color: 0xd9dbd8,
    roughness: 0.22,
    metalness: 0.45,
  });
  const plastic = new MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.4 });
  const light = new DirectionalLight(0xffefdb, 3);
  light.position.set(3, 6, 4);
  scene.add(new AmbientLight(0xfff8ee, 1.45), light);
  const basic = (map) => new MeshBasicMaterial({ map });
  const strap = art(
    (ctx) => {
      ctx.fillStyle = "#f46222";
      ctx.fillRect(0, 0, 112, 1024);
      ctx.translate(36, 0);
      ctx.rotate(Math.PI / 2);
      ctx.font = '900 52px "DM Sans Variable"';
      ctx.fillStyle = "#151515";
      ctx.fillText("VISHAL  ✦  SHARMA  ✦  VISHAL  ✦", 0, 0);
    },
    112,
    1024,
  );
  put(pivot, new PlaneGeometry(0.42, 3.84), basic(strap), 0, 3.03);
  put(pivot, new RoundedBoxGeometry(0.45, 0.34, 0.17, 3, 0.05), metal, 0, 1.16);
  put(pivot, new TorusGeometry(0.19, 0.046, 12, 40), metal, 0, 0.88);
  put(card, new RoundedBoxGeometry(3.22, 4.46, 0.12, 6, 0.065), plastic);
  const front = art((c) => {
    c.fillStyle = "#fffaf3";
    c.fillRect(0, 0, 720, 1000);
    c.fillStyle = "#181715";
    c.font = '950 58px "DM Sans Variable"';
    c.fillText("VS.", 46, 96);
    c.font = '650 28px "DM Sans Variable"';
    c.fillText("INDIA   /   IN", 504, 88);
    c.save();
    c.beginPath();
    c.roundRect(46, 142, 628, 586, 24);
    c.clip();
    c.drawImage(photo, 46, 121, 628, 628);
    c.restore();
    c.font = '750 76px "DM Sans Variable"';
    c.letterSpacing = "-4px";
    c.fillText("Vishal Sharma", 46, 828);
    c.font = '550 39px "DM Sans Variable"';
    c.letterSpacing = "-1px";
    c.fillText("Software Engineer", 48, 890);
    c.fillStyle = "#fc6a29";
    c.fillRect(0, 948, 720, 52);
  });
  const back = art((c) => {
    c.fillStyle = "#fffaf3";
    c.fillRect(0, 0, 720, 1000);
    c.fillStyle = "#181715";
    c.font = '700 48px "DM Sans Variable"';
    c.textAlign = "center";
    c.fillText("Behind the avatar", 360, 920);
    c.drawImage(photo, 46, 138, 628, 690);
  });
  const face = faceGeometry(3.14, 4.38, 0.06);
  put(card, face, basic(front), 0, 0, 0.061);
  put(card, face, basic(back), 0, 0, -0.061).rotation.y = Math.PI;
  const texture = new VideoTexture(video);
  texture.colorSpace = SRGBColorSpace;
  const screen = put(
    card,
    faceGeometry(2.76, 3.04, 0.07),
    basic(texture),
    0,
    0.075,
    -0.063,
  );
  screen.rotation.y = Math.PI;
  const slot = new MeshBasicMaterial({ color: 0x181715 });
  put(card, new RoundedBoxGeometry(0.58, 0.105, 0.14, 3, 0.05), slot, 0, 1.99);
  put(card, new RoundedBoxGeometry(0.26, 0.42, 0.18, 4, 0.05), metal, 0, 2.18);

  // The strap and card swing together. A separate spring rotates the card on its clip.
  let rest = 0,
    target = 0,
    spin = 0,
    velocity = 0,
    swing = 0,
    pull = 0;
  let lastTime = 0,
    elapsed = 0,
    request = 0,
    active = false;
  function schedule() {
    if (active && !request && !document.hidden)
      request = requestAnimationFrame(draw);
  }
  function draw(now) {
    request = 0;
    if (!active) return;
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    elapsed += dt;
    lastTime = now;
    const still = reduced.matches;
    velocity += ((target - spin) * 135 - velocity * 19) * dt;
    spin += velocity * dt;
    swing += (pull - swing) * (1 - Math.exp(-dt * 8));
    if (still) {
      spin = target;
      swing = velocity = 0;
    }
    pivot.rotation.z = still
      ? 0
      : -0.085 + Math.sin(elapsed * 1.6) * 0.055 + swing;
    card.rotation.y = spin + (still ? 0 : Math.sin(elapsed * 1.3) * 0.16);
    screen.visible = video.readyState >= 2 && Math.cos(spin) < 0;
    renderer.render(scene, camera);
    if (!still || (rest !== 0 && !video.paused)) schedule();
  }
  function resize() {
    const w = button.clientWidth,
      h = button.clientHeight;
    if (!w || !h) return;
    const ratio = w / h;
    camera.left = -4 * ratio;
    camera.right = 4 * ratio;
    camera.updateProjectionMatrix();
    const scale = Math.min(1, ratio * 1.9);
    pivot.scale.setScalar(scale);
    pivot.position.y = 1.65 * scale;
    card.position.y = -1.47;
    // Keep the canvas pixel budget bounded on high-density screens.
    renderer.setPixelRatio(
      Math.min(2, Math.max(1.1, devicePixelRatio), Math.sqrt(740000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    schedule();
  }
  new ResizeObserver(resize).observe(button);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    schedule();
  }).observe(button);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  video.addEventListener("playing", schedule);
  renderer.domElement.addEventListener("webglcontextlost", () =>
    button.classList.remove("ready"),
  );
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    button.classList.add("ready");
    schedule();
  });
  button.append(renderer.domElement);
  button.classList.add("ready");
  resize();
  return {
    flip(flipped) {
      rest = flipped ? Math.PI : 0;
      // Take the shorter path from the current drag angle.
      spin -= Math.round((spin - rest) / (2 * Math.PI)) * 2 * Math.PI;
      target = rest;
      pull = 0;
      schedule();
    },
    drag(distance) {
      pull = Math.max(-0.34, Math.min(0.34, distance));
      target = rest + Math.max(-1, Math.min(1, distance * 2.5)) * Math.PI;
      schedule();
    },
  };
}
