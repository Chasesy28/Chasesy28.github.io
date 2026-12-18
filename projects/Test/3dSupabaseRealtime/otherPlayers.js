import * as THREE from 'three';
import { createCube } from './library.js';

export class OtherPlayer {
  constructor(id) {
    this.id = id;
    this.cube = null;
  }

  createOtherPlayerCube(scene) {
    this.cube = createCube(0, 0, 0, 1, 1, 1, 0x0000ff, scene);
  }

  updatePosition(position) {
    if (!this.cube) return;
    this.cube.position.set(position.x, position.y, position.z);
  }
}
