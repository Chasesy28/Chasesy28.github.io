import { newBlock } from './blocks.js';
import { scene } from './main.js';
import { fillArray } from './library.js';
import * as THREE from 'three';

export function convertToObjects() {
  let objects = [];
  for (const layer in layers) {
    for (const [z, row] of layers[layer].entries()) {
      for (const [x, block] of row.entries()) {
        objects.push(newBlock(x, Number(layer), z, 1, 1, 1, 0x00ff00, scene, block));
      }
    }
  }
  return objects;
}

const layers = {
  0: fillArray(10, fillArray(10, 1)),
  1: [
    fillArray(10, 1),
    [1],
    [1],
    [1],
    [1],
    [1],
    [1],
    [1],
    [1],
    [1],
  ],
  2: [],
  3: [],
  4: [
    [2, 1]
  ],
  5: [],
  6: [],
}

