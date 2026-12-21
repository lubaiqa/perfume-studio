// Import the stylesheet and the Three.js library
import "./style.css";
import * as THREE from "three";
// OrbitControls lets the user rotate, zoom and pan the camera with the mouse
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// RoomEnvironment gives the glass and gold realistic reflections
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Get the 3D area and the small hover label from the page
const app = document.getElementById("app");
const hint = document.getElementById("hint");

// Create the scene and set the background color
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8dcd5);

// Create the camera and place it in front of the bottle
const camera = new THREE.PerspectiveCamera(
  45,
  Math.max(app.clientWidth, 1) / Math.max(app.clientHeight, 1),
  0.1,
  100,
);
camera.position.set(0, 2, 8);

// Create the renderer that draws the scene inside the 3D area
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(app.clientWidth, app.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
app.appendChild(renderer.domElement);
renderer.domElement.style.cursor = "grab";

// Add an environment map so shiny materials show reflections
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

// Mouse camera controls (orbit, zoom, pan) with smooth movement
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.5, 0);

// Light 1: soft ambient light that brightens the whole scene
scene.add(new THREE.AmbientLight(0xffffff, 0.25));
// Light 2: directional light from the top right, like sunlight
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(5, 8, 5);
scene.add(sun);
// Light 3: pink point light from the left to add a soft glow
const fill = new THREE.PointLight(0xffd6e7, 15, 20);
fill.position.set(-4, 3, 4);
scene.add(fill);

// A group holds all bottle parts, so they rotate, scale and move together
const bottle = new THREE.Group();
scene.add(bottle);

// Glass material: transparent and shiny
const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.35,
  roughness: 0.05,
  metalness: 0,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
});

// Liquid material: emissive is used for the hover glow
const liquidMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4537e,
  roughness: 0.3,
  emissive: 0xffffff,
  emissiveIntensity: 0,
});

// Cap material: fully metallic for a gold look with specular reflection
const capMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4af37,
  metalness: 1,
  roughness: 0.2,
  emissive: 0xffffff,
  emissiveIntensity: 0,
});

// Return the glass body shape (round cylinder or square box)
function bodyGeometry(shape) {
  if (shape === "square") {
    return new THREE.BoxGeometry(1.9, 2, 1.9);
  }
  return new THREE.CylinderGeometry(1, 1, 2, 48);
}

// Return the liquid shape, slightly smaller than the glass body
function liquidGeometry(shape) {
  if (shape === "square") {
    return new THREE.BoxGeometry(1.7, 1.5, 1.7);
  }
  return new THREE.CylinderGeometry(0.9, 0.9, 1.5, 48);
}

// Glass body of the bottle
const body = new THREE.Mesh(bodyGeometry("round"), glassMaterial);
body.position.y = 1;
bottle.add(body);

// Liquid inside the bottle
const liquid = new THREE.Mesh(liquidGeometry("round"), liquidMaterial);
liquid.position.y = 0.85;
bottle.add(liquid);

// Neck of the bottle
const neck = new THREE.Mesh(
  new THREE.CylinderGeometry(0.3, 0.3, 0.4, 32),
  glassMaterial,
);
neck.position.y = 2.2;
bottle.add(neck);

// Cap on top of the neck
const cap = new THREE.Mesh(
  new THREE.CylinderGeometry(0.4, 0.4, 0.6, 32),
  capMaterial,
);
cap.position.y = 2.7;
bottle.add(cap);

// Change the bottle shape by swapping the geometry of the body and the liquid
function setShape(shape) {
  body.geometry.dispose();
  body.geometry = bodyGeometry(shape);
  liquid.geometry.dispose();
  liquid.geometry = liquidGeometry(shape);
}

// Target colors: the real colors slowly move towards these for smooth changes
const liquidTarget = new THREE.Color(0xd4537e);
const capTarget = new THREE.Color(0xd4af37);

// Camera presets used by the Front, Top and Close-up buttons
const presets = {
  front: { position: [0, 2, 8], target: [0, 1.5, 0] },
  top: { position: [0, 9, 0.01], target: [0, 1.2, 0] },
  close: { position: [0, 3.2, 3.6], target: [0, 2.5, 0] },
};

// Stores where the camera is flying to, and whether it is flying now
const flight = {
  position: new THREE.Vector3(),
  target: new THREE.Vector3(),
  active: false,
};

// Start a smooth camera move to the chosen preset
function flyTo(name) {
  const preset = presets[name];
  flight.position.set(...preset.position);
  flight.target.set(...preset.target);
  flight.active = true;
}

// Camera buttons: highlight the clicked one and fly to its view
const cameraButtons = document.querySelectorAll(".camera-btn");

cameraButtons.forEach((button) => {
  button.addEventListener("click", () => {
    cameraButtons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    flyTo(button.dataset.view);
  });
});

// When the user drags the camera by hand, stop the preset movement
controls.addEventListener("start", () => {
  flight.active = false;
  cameraButtons.forEach((b) => b.classList.remove("active"));
});

// Helper: in a group of buttons, mark the clicked one as active and run an action
function bindGroup(selector, handler) {
  const buttons = document.querySelectorAll(selector);
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      handler(button);
    });
  });
}

// Connect the liquid color, cap style and bottle shape buttons
bindGroup(".swatch", (button) => liquidTarget.set(button.dataset.color));
bindGroup(".cap-option", (button) => capTarget.set(button.dataset.color));
bindGroup(".shape-option", (button) => setShape(button.dataset.shape));

// Get the sliders and the labels that show their values
const rotateInput = document.getElementById("rotate");
const sizeInput = document.getElementById("size");
const moveInput = document.getElementById("move");
const rotateValue = document.getElementById("rotate-value");
const sizeValue = document.getElementById("size-value");
const moveValue = document.getElementById("move-value");

// Current values and target values for rotation, scale and position
const motion = { rotation: 0, scale: 1, x: 0 };
const motionTarget = { rotation: 0, scale: 1, x: 0 };

// Rotate slider: set the target rotation (degrees converted to radians)
rotateInput.addEventListener("input", () => {
  motionTarget.rotation = THREE.MathUtils.degToRad(Number(rotateInput.value));
  rotateValue.textContent = `${rotateInput.value}°`;
});

// Size slider: set the target scale (percent converted to a factor)
sizeInput.addEventListener("input", () => {
  motionTarget.scale = Number(sizeInput.value) / 100;
  sizeValue.textContent = `${sizeInput.value}%`;
});

// Move slider: set the target left and right position
moveInput.addEventListener("input", () => {
  motionTarget.x = Number(moveInput.value) / 100;
  moveValue.textContent = (Number(moveInput.value) / 100).toFixed(1);
});

// Reset button: put all sliders back to their starting values
document.getElementById("reset-btn").addEventListener("click", () => {
  [rotateInput, sizeInput, moveInput].forEach((input) => {
    input.value = input.defaultValue;
    input.dispatchEvent(new Event("input"));
  });
});

// Parts that glow when the mouse is over them
const hoverables = [
  { mesh: cap, material: capMaterial, label: "Cap", level: 0, strength: 0.4 },
  {
    mesh: liquid,
    material: liquidMaterial,
    label: "Liquid",
    level: 0,
    strength: 0.3,
  },
];

// Raycaster finds which 3D object is under the mouse
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;

// On mouse move: find the part under the mouse, show its label and change the cursor
renderer.domElement.addEventListener("pointermove", (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hoverables.map((h) => h.mesh));
  hovered = hits.length
    ? hoverables.find((h) => h.mesh === hits[0].object)
    : null;
  renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
  hint.textContent = hovered ? hovered.label : "";
});

// When the mouse leaves the 3D area, remove the hover effect
renderer.domElement.addEventListener("pointerleave", () => {
  hovered = null;
  hint.textContent = "";
});

// Keep the 3D view correct when the area changes size
const resizeObserver = new ResizeObserver(() => {
  const width = Math.max(app.clientWidth, 1);
  const height = Math.max(app.clientHeight, 1);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});
resizeObserver.observe(app);

// Animation loop: runs every frame and updates everything smoothly
function animate() {
  requestAnimationFrame(animate);

  // Move the camera step by step towards the chosen preset
  if (flight.active) {
    camera.position.lerp(flight.position, 0.08);
    controls.target.lerp(flight.target, 0.08);
    if (camera.position.distanceTo(flight.position) < 0.01) {
      flight.active = false;
    }
  }

  // Blend the liquid and cap colors smoothly towards the selected colors
  liquidMaterial.color.lerp(liquidTarget, 0.1);
  capMaterial.color.lerp(capTarget, 0.1);

  // Smoothly apply rotation, scale and position (transformations) to the bottle
  motion.rotation += (motionTarget.rotation - motion.rotation) * 0.15;
  motion.scale += (motionTarget.scale - motion.scale) * 0.15;
  motion.x += (motionTarget.x - motion.x) * 0.15;
  bottle.rotation.y = motion.rotation;
  bottle.scale.setScalar(motion.scale);
  bottle.position.x = motion.x;

  // Fade the hover glow in on the hovered part and out on the others
  hoverables.forEach((item) => {
    const goal = item === hovered ? item.strength : 0;
    item.level += (goal - item.level) * 0.15;
    item.material.emissiveIntensity = item.level;
  });

  // Update the camera controls and draw the frame
  controls.update();
  renderer.render(scene, camera);
}
animate();
