import { Renderer } from "./webgpu/renderer"
import { World } from "./world";
import { MeshData, VoxelData } from "./objects";
import { type Vector3, type Color, Colors } from "./math";

function randUInt(max: number) {
  return Math.floor(Math.random() * max);
}

function randU32Array(dims: Vector3) {
  const size = dims.x * dims.y * dims.z;
  const array = new Uint32Array(size);
  for (let i = 0; i < size; i++) {
    array[i] = randUInt(3);
  }
  console.log(array);
  return array;
}

function cubeVertices(c: Color) {
  return new Float32Array([
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, 0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5,  0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5, -0.5,   c.r, c.g, c.b, c.a,
    0, 0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a,
    0, -0.5, -0.5,  0.5,   c.r, c.g, c.b, c.a
  ]);
}

function test() {
  return new VoxelData({
    x: 100,
    y: 100,
    z: 100
  }, randU32Array({
    x: 100,
    y: 100,
    z: 100
  }));
}

async function main() {
  const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

  const renderer = new Renderer(canvas);
  await renderer.init();
  const world = new World(renderer);

  const camera = world.camera;

  const mesh1 = new MeshData("test", 36, world, cubeVertices(Colors.Red()));

  mesh1.translation = { x: -1.5, y: 0, z: -4 };
  mesh1.updateWorldMatrix();

  const mesh2 = new MeshData("test2", 36, world, cubeVertices(Colors.Blue()));

  mesh2.translation = { x: 0, y: 0, z: -4 };
  mesh2.updateWorldMatrix();

  const mesh3 = new MeshData("test3", 36, world, cubeVertices({r: 1, g: 0.9, b: 0.4, a: 0.5}));

  mesh3.translation = { x: 1.5, y: 0, z: -4 };
  mesh3.updateWorldMatrix();

  renderer.startRenderLoop((dt) => {
    mesh1.rotation.x += 0.0001 * dt;
    mesh1.rotation.y += 0.0003 * dt;
    mesh1.rotation.z += 0.0005 * dt;

    mesh1.updateWorldMatrix();

    mesh2.rotation.x += 0.001 * dt;

    mesh2.updateWorldMatrix();

    mesh3.rotation.y += 0.001 * dt;
    mesh3.rotation.z += 0.001 * dt;

    mesh3.updateWorldMatrix();
  });

  //@ts-ignore
  window.r = renderer;
  //@ts-ignore
  window.w = world;
  //@ts-ignore
  window.c = camera;

  console.log(renderer.device, renderer.adapter);


  //Voxel Tests
  test();
}
main();
