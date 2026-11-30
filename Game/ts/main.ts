//AI-Assisted Test Code

import { Renderer } from "./webgpu/renderer";
import { World } from "./world";
import { Chunk, MeshData } from "./objects";
import { type Color } from "./math";


async function main() {
  const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

  const renderer = new Renderer(canvas);
  await renderer.init();

  const world = new World(renderer);
  const camera = world.camera;

  const SIZE = 32;
const voxels = new Uint16Array(SIZE ** 3);

for (let z = 0; z < SIZE; z++) {
  for (let x = 0; x < SIZE; x++) {
    // Smooth hills, kept well within the chunk's vertical range
    const height = Math.floor(
      9 +
      2.5 * Math.sin(x * 0.23) +
      2.0 * Math.cos(z * 0.20) +
      1.5 * Math.sin((x + z) * 0.12)
    );

    for (let y = 0; y <= height; y++) {
      // Layout: x changes fastest, then z, then y
      const index = x + SIZE * (z + SIZE * y);
      voxels[index] = 1;
    }
  }
}

console.log(voxels.length); // 32768

  const test = new Chunk({ x: 0, y: -100, z: -100 }, voxels, world);

  camera.lookAt({x: 0, y: 0, z: 0});

  renderer.startRenderLoop((dt) => {
    //
  });

  // @ts-ignore
  window.r = renderer;
  // @ts-ignore
  window.w = world;
  // @ts-ignore
  window.c = camera;

  console.log(renderer.device, renderer.adapter);
}

main();
