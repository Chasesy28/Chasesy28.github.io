import * as THREE from 'three';

export function makeInstance(x, y, z, geometry, color, scene) {
  /*const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.5,
  });*/
  const material = new THREE.MeshBasicMaterial({color});
  const instance = new THREE.Mesh(geometry, material);
  scene.add(instance);
  instance.position.x = x;
  instance.position.y = y;
  instance.position.z = z;

  return instance;
}

export function createCube(x, y, z, width, height, depth, color, scene) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  return makeInstance(x, y, z, geometry, color, scene);
}

export function fillArray(length, value) {
  return new Array(length).fill(value);
}
