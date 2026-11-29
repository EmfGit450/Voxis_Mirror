import { App } from "./declarations";

import { Chunk } from "./objects"
import { Renderer } from "./webgpu/renderer";
import { Camera } from "./camera";

export class World {
  chunks: Chunk[] = [];

  renderer: Renderer;

  camera: Camera;

  constructor(renderer: Renderer) {
    this.renderer = renderer;

    this.camera = new Camera(this, { x: 0, y: 0, z: 0 });

    renderer.world = this;

    renderer.device.queue.writeBuffer(renderer.cameraMatrixBuffer, 0, this.camera.cameraMatrix);
    renderer.device.queue.writeBuffer(renderer.projectionMatrixBuffer, 0, this.camera.projectionMatrix);
  }

  addChunk(chunk: Chunk) {
    this.chunks.push(chunk);
    App.Log(`Added a chunk to world`);
  }

  addChunk()

}
