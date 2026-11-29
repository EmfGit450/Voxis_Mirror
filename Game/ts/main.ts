//AI-Generated Test Code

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



  renderer.startRenderLoop((dt) => {
    console.log(`${dt} ms`);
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
