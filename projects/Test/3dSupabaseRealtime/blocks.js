import * as THREE from 'three';
import { createCube } from './library.js';

function getCollisionBounds(player, cube, previousY) {
  const playerBounds = new THREE.Box3().setFromObject(player.cube);
  const blockBounds = new THREE.Box3().setFromObject(cube);
  const yOffset = previousY - player.cube.position.y;

  return {
    playerBounds,
    blockBounds,
    previousBottom: playerBounds.min.y + yOffset,
    previousTop: playerBounds.max.y + yOffset,
    halfHeight: (playerBounds.max.y - playerBounds.min.y) / 2,
  };
}

function overlapsHorizontally(playerBounds, blockBounds) {
  return playerBounds.max.x > blockBounds.min.x
    && playerBounds.min.x < blockBounds.max.x
    && playerBounds.max.z > blockBounds.min.z
    && playerBounds.min.z < blockBounds.max.z;
}

export function newBlock(x, y, z, width, height = width, depth = width, color, scene, type = 0) {
  switch (type) {
    case 1:
      return new block(x, y, z, width, height, depth, color, scene);
    case 2:
      return new semiSolidBlock(x, y, z, width, height, depth, color, scene);
    default:
      return new empty(scene);
  }
}

export class block {
  constructor(x, y, z, width, height = width, depth = width, color, scene) {
    this.cube = createCube(x, y, z, width, height, depth, color, scene);
    this.solid = true;
  }

  collision(player, previousY = player.cube?.position.y) {
    if (!this.cube || !player.cube) return;
    if (!this.solid || previousY === undefined) return;

    const {
      playerBounds,
      blockBounds,
      previousBottom,
      previousTop,
      halfHeight,
    } = getCollisionBounds(player, this.cube, previousY);

    if (!overlapsHorizontally(playerBounds, blockBounds)) return;

    const playerMovingDown = player.cube.position.y < previousY;
    const playerMovingUp = player.cube.position.y > previousY;

    if (playerMovingDown && previousBottom >= blockBounds.max.y && playerBounds.min.y <= blockBounds.max.y) {
      player.grounded = true;
      player.activeDownForce = 0;
      player.activeUpForce = 0;
      player.cube.position.y = blockBounds.max.y + halfHeight;
    }
    if (playerMovingUp && previousTop <= blockBounds.min.y && playerBounds.max.y >= blockBounds.min.y) {
      player.activeUpForce = 0;
      player.cube.position.y = blockBounds.min.y - halfHeight;
    }
  }
}

export class empty extends block {
  constructor(scene) {
    super(0, 0, 0, 0, 0, 0, 0x000000, scene);
    this.solid = false;
  }
}

export class semiSolidBlock extends block {
  constructor(x, y, z, width, height = width, depth = width, color, scene) {
    super(x, y, z, width, height, depth, color, scene);
    this.solid = true;
  }

  collision(player, previousY = player.cube?.position.y) {
    if (!this.cube || !player.cube) return;
    if (previousY === undefined) return;

    const { playerBounds, blockBounds, previousBottom, halfHeight } =
      getCollisionBounds(player, this.cube, previousY);
    const playerMovingDown = player.cube.position.y < previousY;

    if (
      overlapsHorizontally(playerBounds, blockBounds)
      && playerMovingDown
      && previousBottom >= blockBounds.max.y
      && playerBounds.min.y <= blockBounds.max.y
    ) {
      player.grounded = true;
      player.activeDownForce = 0;
      player.activeUpForce = 0;
      player.cube.position.y = blockBounds.max.y + halfHeight;
    }
  }
}
