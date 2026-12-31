import * as THREE from 'three';
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { Player } from './player.js';
import { OtherPlayer } from './otherPlayers.js';
import { block, semiSolidBlock } from './blocks.js';
import { convertToObjects } from './environment.js';
import { createCube } from './library.js';

const SUPABASE_URL = "https://yjxxckovsoyosbzdfxyp.supabase.co";
const SUPABASE_KEY = "sb_publishable__WLTJ9oaxErRvSAwjUVfZg_F6j90iJm";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const player = new Player();

export const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
/*const pointLight1 = new THREE.PointLight(0xffffff, 0.25);
pointLight1.position.set(10, 10, 10);
scene.add(pointLight1);
const pointLight2 = new THREE.PointLight(0xffffff, 0.25);
pointLight2.position.set(10, 10, 10);
scene.add(pointLight2);
const pointLight3 = new THREE.PointLight(0xffffff, 0.25);
pointLight3.position.set(10, 10, 10);
scene.add(pointLight3);
const pointLight4 = new THREE.PointLight(0xffffff, 0.25);
pointLight4.position.set(10, 10, 10);
scene.add(pointLight4);
const pointLight5 = new THREE.PointLight(0xffffff, 0.5);
pointLight5.position.set(10, 10, 10);
scene.add(pointLight5);
const pointLight6 = new THREE.PointLight(0xffffff, 0.5);
pointLight6.position.set(10, 10, 10);
scene.add(pointLight6);*/

const renderer = new THREE.WebGLRenderer();
document.body.appendChild(renderer.domElement);
renderer.domElement.addEventListener("click", () => {
  renderer.domElement.requestPointerLock();
});

function resizeCanvas() {
  const width = Math.max(
    1,
    window.visualViewport?.width || window.innerWidth,
  );
  const height = Math.max(
    1,
    window.visualViewport?.height || window.innerHeight,
  );

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);

  renderer.domElement.style.width = "100dvw";
  renderer.domElement.style.height = "100dvh";

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", resizeCanvas);
}

window.addEventListener("orientationchange", resizeCanvas);

player.createPlayerCube(scene);

const channel = supabase.channel("3dGame", {
  config: {
    presence: {
      key: player.id,
    }
  }
});

const otherPlayers = new Map();

channel
  .on("presence", { event: "sync" }, () => {
    const presences = channel.presenceState();

    for (const id of Object.keys(presences)) {
      if (id !== player.id && !otherPlayers.has(id)) {
        addOtherPlayer(id);
      }
    }

    for (const id of otherPlayers.keys()) {
      if (!presences[id]) removeOtherPlayer(id);
    }
  })
  .on("presence", { event: "join" }, ({ key }) => {
    if (key !== player.id) addOtherPlayer(key);
  })
  .on("presence", { event: "leave" }, ({ key }) => {
    removeOtherPlayer(key);
  })
  .on("broadcast", { event: "update" }, ({ payload: { id, position } }) => {
    otherPlayers.get(id)?.updatePosition(position);
  })
  .subscribe(async (status) => {
    if (status === "SUBSCRIBED") {
      await channel.track({
        position: {
          x: player.cube.position.x,
          y: player.cube.position.y,
          z: player.cube.position.z,
        },
      });
    }
  });

function addOtherPlayer(id) {
  if (otherPlayers.has(id)) return;

  const otherPlayer = new OtherPlayer(id);
  otherPlayer.createOtherPlayerCube(scene);
  otherPlayers.set(id, otherPlayer);
}

function removeOtherPlayer(id) {
  const otherPlayer = otherPlayers.get(id);
  if (!otherPlayer) return;

  if (otherPlayer.cube) scene.remove(otherPlayer.cube);
  otherPlayers.delete(id);
}

setInterval(async () => {
  await channel.send({
    type: "broadcast",
    event: "update",
    payload: {
      id: player.id,
      position: {
        x: player.cube.position.x,
        y: player.cube.position.y,
        z: player.cube.position.z,
      },
    },
  });
}, 50);

function isMobileDevice() {
  let details = navigator.userAgent;
  let regexp = /android|iphone|kindle|ipad/i;
  return regexp.test(details);
}

const mouseSensitivity = 0.002;

let cameraYaw = 0;
let cameraPitch = 0;

camera.rotation.order = "YXZ";
camera.rotation.set(cameraPitch, cameraYaw, 0);

/*if (isMobileDevice()) {
  alert("You are using a Mobile Device");
} else {
  alert("You are using Desktop");
}*/

window.document.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== renderer.domElement) return;

  cameraYaw -= e.movementX * mouseSensitivity;
  cameraPitch -= e.movementY * mouseSensitivity;

  const maxPitch = Math.PI / 2 - 0.01;
  if (cameraPitch > maxPitch) cameraPitch = maxPitch;
  if (cameraPitch < -maxPitch) cameraPitch = -maxPitch;
});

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
  g: { pressed: false },
}

const environment = convertToObjects();

function draw() {
  camera.rotation.set(cameraPitch, cameraYaw, 0);
  player.move(controller, camera);
  const previousY = player.cube.position.y;
  player.update();

  player.grounded = false;
  for (const block of environment) {
    block.collision(player, previousY);
  }
  player.jump(controller);
  /*pointLight1.position.copy(player.cube.position).add(new THREE.Vector3(1, 1, 1));
  pointLight2.position.copy(player.cube.position).add(new THREE.Vector3(1, 1, -1));
  pointLight3.position.copy(player.cube.position).add(new THREE.Vector3(-1, 1, -1));
  pointLight4.position.copy(player.cube.position).add(new THREE.Vector3(-1, 1, 1));
  pointLight5.position.copy(player.cube.position).add(new THREE.Vector3(0, 1, 0));
  pointLight6.position.copy(player.cube.position).add(new THREE.Vector3(0, 0, 0));*/
  camera.position.copy(player.cube.position);
  camera.position.addScaledVector(new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation), -4);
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
