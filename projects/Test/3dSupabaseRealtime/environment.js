import { newBlock } from './blocks.js';
import { scene } from './main.js';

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
  0: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  ],
  1: [],
  2: [],
  3: [],
  4: [
    [2, 1]
  ],
  5: [],
  6: [],
}

