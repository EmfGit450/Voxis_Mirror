//AI-Generated Test Code

import { Renderer } from "./webgpu/renderer";
import { World } from "./world";
import { MeshData } from "./objects";
import { type Color } from "./math";

const SIZE = 1024;

const faces = [
  // Neighbor offset, followed by the quad's four corners.
  { d: [ 1,  0,  0], p: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { d: [-1,  0,  0], p: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { d: [ 0,  1,  0], p: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] },
  { d: [ 0, -1,  0], p: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]] },
  { d: [ 0,  0,  1], p: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { d: [ 0,  0, -1], p: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
] as const;

const grass: Color = { r: 0.25, g: 0.72, b: 0.2, a: 1 };
const dirt: Color  = { r: 0.43, g: 0.27, b: 0.13, a: 1 };
const stone: Color = { r: 0.42, g: 0.44, b: 0.46, a: 1 };

function terrainHeight(x: number, z: number): number {
  const hills =
    Math.sin(x * 0.32) * 2 +
    Math.cos(z * 0.27) * 2 +
    Math.sin((x + z) * 0.18);

  return Math.max(2, Math.min(SIZE - 1, Math.floor(6 + hills)));
}

function createTerrainVertices(): Float32Array {
  const heights = Array.from({ length: SIZE }, (_, x) =>
    Array.from({ length: SIZE }, (_, z) => terrainHeight(x, z)),
  );

  const vertices: number[] = [];

  const isSolid = (x: number, y: number, z: number): boolean =>
    x >= 0 && x < SIZE &&
    z >= 0 && z < SIZE &&
    y >= 0 && y <= heights[x]![z]!;

  for (let x = 0; x < SIZE; x++) {
    for (let z = 0; z < SIZE; z++) {
      const top = heights[x]![z];

      for (let y = 0; y <= top!; y++) {
        const color = y === top ? grass : y >= top! - 3 ? dirt : stone;

        for (const face of faces) {
          const [dx, dy, dz] = face.d;

          // Skip faces touching another solid voxel.
          if (isSolid(x + dx, y + dy, z + dz)) continue;

          // Triangulate the quad: 0-1-2 and 0-2-3.
          const corners = [
            face.p[0], face.p[1], face.p[2],
            face.p[0], face.p[2], face.p[3],
          ];

          for (const [cx, cy, cz] of corners) {
            const worldX = x + cx - SIZE / 2;
            const worldY = y + cy - 8;
            const worldZ = -(z + cz) - 8;

            // Match the existing vertex layout: [0, x, y, z, r, g, b, a].
            vertices.push(0, worldX, worldY, worldZ, color.r, color.g, color.b, color.a);
          }
        }
      }
    }
  }

  return new Float32Array(vertices);
}

async function main() {
  const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

  const renderer = new Renderer(canvas);
  await renderer.init();

  const world = new World(renderer);
  const camera = world.camera;

  const terrainVertices = createTerrainVertices();
  const terrain = new MeshData(
    "terrain",
    terrainVertices.length / 8,
    world,
    terrainVertices,
  );

  terrain.updateWorldMatrix();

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
