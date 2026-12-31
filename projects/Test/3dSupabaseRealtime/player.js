import * as THREE from 'three';
import { createCube } from './library.js';

export class Player {
  constructor() {
    this.id = crypto.randomUUID();
    this.cube = null;
    this.moveSpeed = 0.1;
    this.jumpForce = 0.75;
    this.activeUpForce = 0;
    this.activeDownForce = 0;
    this.grounded = true;
  }

  createPlayerCube(scene) {
    this.cube = createCube(0, 1, 0, 1, 1, 1, 0xff0000, scene);
  }

  move(controller, camera) {
    if (!this.cube) return;
    let speed = controller["`"].pressed ? this.moveSpeed * 2 : this.moveSpeed;
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3();
    right.crossVectors(forward, camera.up).normalize();

    if (controller.A.pressed || controller.a.pressed) {
      this.cube.position.addScaledVector(right, -speed);
    }
    if (controller.D.pressed || controller.d.pressed) {
      this.cube.position.addScaledVector(right, speed);
    }
    if (controller.W.pressed || controller.w.pressed) {
      this.cube.position.addScaledVector(forward, speed);
    }
    if (controller.S.pressed || controller.s.pressed) {
      this.cube.position.addScaledVector(forward, -speed);
    }
  }

  jump(controller) {
    if (!this.cube) return;
    if (controller[" "].pressed && this.grounded) {
      this.activeUpForce += this.jumpForce;
      this.grounded = false;
    }
  }

  update() {
    if (!this.cube) return;
    this.cube.position.y += this.activeUpForce;
    this.activeUpForce *= 0.9;
    if (this.cube.position.y > 0) {
      this.activeDownForce == 0 ? this.activeDownForce = 0.01 : this.activeDownForce *= 1.2;
      this.activeDownForce = Math.min(this.activeDownForce, 0.5);
    }
    this.cube.position.y -= this.activeDownForce;
    /*if (this.cube.position.y < 0) {
      this.cube.position.y = 0;
      this.activeUpForce = 0;
      this.activeDownForce = 0;
      this.grounded = true;
    }*/
  }
}
