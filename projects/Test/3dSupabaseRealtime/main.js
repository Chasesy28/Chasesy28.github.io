import * as THREE from 'three';
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { Player } from './player.js';
import { createCube } from './library.js';

const SUPABASE_URL = "https://yjxxckovsoyosbzdfxyp.supabase.co";
const SUPABASE_KEY = "sb_publishable__WLTJ9oaxErRvSAwjUVfZg_F6j90iJm";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const player = new Player();

const myChannel = supabase.channel("3dGame", {
  config: {
    presence: {
      key: player.id,
    }
  }
});

// Set up the scene, camera, and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
player.createPlayerCube(scene);
renderer.domElement.addEventListener("click", () => { renderer.domElement.requestPointerLock(); });

const mouseSensitivity = 0.002;

let cameraYaw = 0;
let cameraPitch = 0;

camera.rotation.order = "YXZ";
camera.rotation.set(cameraPitch, cameraYaw, 0);

window.document.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== renderer.domElement) return;

  cameraYaw -= e.movementX * mouseSensitivity;
  cameraPitch -= e.movementY * mouseSensitivity;

  const maxPitch = Math.PI / 2 - 0.01;
  if (cameraPitch > maxPitch) cameraPitch = maxPitch;
  if (cameraPitch < -maxPitch) cameraPitch = -maxPitch;
});

const cube = createCube(0, 0, 0, 1, 1, 1, 0x00ff00, scene);

const controller = {
  W: { pressed: false },
  w: { pressed: false },
  A: { pressed: false },
  a: { pressed: false },
  S: { pressed: false },
  s: { pressed: false },
  D: { pressed: false },
  d: { pressed: false },
  "`": { pressed: false },
  " ": { pressed: false },
}

function draw() {
  camera.rotation.set(cameraPitch, cameraYaw, 0);
  player.move(controller, camera);
  player.jump(controller);
  player.update();
  camera.position.copy(player.cube.position);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  requestAnimationFrame(draw);
}

draw();

window.document.addEventListener("keydown", function (e) {
  if (controller[e.key]) {
    controller[e.key].pressed = true;
  }
});

window.document.addEventListener("keyup", function (e) {
  if (controller[e.key]) {
    controller[e.key].pressed = false;
  }
});
