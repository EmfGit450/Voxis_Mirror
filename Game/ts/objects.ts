import { App } from "./declarations";
import {
  type Vector3,
  fillVec3,
  add,
  subtract,
  translationMatrix,
  scalingMatrix,
  pitchMatrix,
  yawMatrix,
  rollMatrix,
  matmul4x4
} from "./math";
import { World } from "./world";

export class MeshData {
  name: string;

  vertexCount: number;
  vertices: Float32Array;

  worldMatrix: Float32Array<ArrayBuffer>;

  translation: Vector3 = { x: 0, y: 0, z: 0 };
  scaling: Vector3 = { x: 1, y: 1, z: 1 };
  rotation: Vector3 = { x: 0, y: 0, z: 0 };

  world: World;

  vertexBuffer!: GPUBuffer;
  worldMatBuffer!: GPUBuffer;

  /*
    for rotation, x is the roll,
                  y is the yaw,
                  z is the pitch
  */

  constructor(name: string, vertexCount: number, world: World, vertices: Float32Array) {
    this.name = name;

    this.vertexCount = vertexCount;
    if (vertices && vertices.length != vertexCount * 7) {
      App.Error("vertices in vertex array does not match vertex count");
    }
    this.vertices = vertices; //7 floats per vertex

    this.worldMatrix = new Float32Array(16);
    this.worldMatrix[0] = 1;
    this.worldMatrix[5] = 1;
    this.worldMatrix[10] = 1;
    this.worldMatrix[15] = 1;

    this.world = world;
    world.addMesh(this);
  }

  updateWorldMatrix() {
    const pitchMat = pitchMatrix(this.rotation.z);
    const yawMat = yawMatrix(this.rotation.y);
    const rollMat = rollMatrix(this.rotation.x);

    const rotationMat = matmul4x4(pitchMat, matmul4x4(yawMat, rollMat));

    const scaleMat = scalingMatrix(this.scaling);
    const transMat = translationMatrix(this.translation);

    this.worldMatrix = matmul4x4(transMat, matmul4x4(rotationMat, scaleMat));


  }

}





const CHUNK_EXTENT = 32; //32 in all dimensions
const BLOCKS_PER_CHUNK = CHUNK_EXTENT ** 3;

enum Normal {
  PosX, PosY, PosZ,
  NegX, NegY, NegZ,
}

function packVertex(x: number, y: number, z: number,
                    normal: Normal, typeId: number = 1) {
  return (
    ((x + 0.5) & 0x3f) |
    (((y + 0.5) & 0x3f) << 6) |
    (((z + 0.5) & 0x3f) << 12) |
    ((normal & 0x7) << 18) |
    ((typeId & 0x7ff) << 21)
  ) >>> 0;

  //6 bits for x, 6 for y, 6 for z,
  //3 for normal, 11 for typeId
}

function normalToDelta(normal: Normal) {
  switch (normal) {
    case Normal.PosX:
      return 1;
    case Normal.PosY:
      return CHUNK_EXTENT;
    case Normal.PosZ:
      return CHUNK_EXTENT ** 2;
    case Normal.NegX:
      return -1;
    case Normal.NegY:
      return -CHUNK_EXTENT;
    case Normal.NegZ:
      return -(CHUNK_EXTENT ** 2);
  }
}

function pushFace(out: number[], start: Vector3, normal: Normal): number[] {
  const { x, y, z } = start;

  switch (normal) {
    case Normal.PosX:
      out.push(
        packVertex(x + 0.5, y + 0.5, z - 0.5, Normal.PosX),
        packVertex(x + 0.5, y + 0.5, z + 0.5, Normal.PosX),
        packVertex(x + 0.5, y - 0.5, z + 0.5, Normal.PosX),
        packVertex(x + 0.5, y - 0.5, z + 0.5, Normal.PosX),
        packVertex(x + 0.5, y - 0.5, z - 0.5, Normal.PosX),
        packVertex(x + 0.5, y + 0.5, z - 0.5, Normal.PosX)
      );
      break;

    case Normal.NegX:
       out.push(
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegX),
        packVertex(x - 0.5, y - 0.5, z + 0.5, Normal.NegX),
        packVertex(x - 0.5, y + 0.5, z + 0.5, Normal.NegX),
        packVertex(x - 0.5, y + 0.5, z + 0.5, Normal.NegX),
        packVertex(x - 0.5, y + 0.5, z - 0.5, Normal.NegX),
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegX)
      );
      break;

    case Normal.PosY:
       out.push(
        packVertex(x - 0.5, y + 0.5, z - 0.5, Normal.PosY),
        packVertex(x - 0.5, y + 0.5, z + 0.5, Normal.PosY),
        packVertex(x + 0.5, y + 0.5, z + 0.5, Normal.PosY),
        packVertex(x + 0.5, y + 0.5, z + 0.5, Normal.PosY),
        packVertex(x + 0.5, y + 0.5, z - 0.5, Normal.PosY),
        packVertex(x - 0.5, y + 0.5, z - 0.5, Normal.PosY)
      );
      break;

    case Normal.NegY:
       out.push(
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegY),
        packVertex(x + 0.5, y - 0.5, z - 0.5, Normal.NegY),
        packVertex(x + 0.5, y - 0.5, z + 0.5, Normal.NegY),
        packVertex(x + 0.5, y - 0.5, z + 0.5, Normal.NegY),
        packVertex(x - 0.5, y - 0.5, z + 0.5, Normal.NegY),
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegY)
      );
      break;

    case Normal.PosZ:
      out.push(
        packVertex(x - 0.5, y - 0.5, z + 0.5, Normal.PosZ),
        packVertex(x + 0.5, y - 0.5, z + 0.5, Normal.PosZ),
        packVertex(x + 0.5, y + 0.5, z + 0.5, Normal.PosZ),
        packVertex(x + 0.5, y + 0.5, z + 0.5, Normal.PosZ),
        packVertex(x - 0.5, y + 0.5, z + 0.5, Normal.PosZ),
        packVertex(x - 0.5, y - 0.5, z + 0.5, Normal.PosZ)
      );
      break;

    case Normal.NegZ:
      out.push(
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegZ),
        packVertex(x - 0.5, y + 0.5, z - 0.5, Normal.NegZ),
        packVertex(x + 0.5, y + 0.5, z - 0.5, Normal.NegZ),
        packVertex(x + 0.5, y + 0.5, z - 0.5, Normal.NegZ),
        packVertex(x + 0.5, y - 0.5, z - 0.5, Normal.NegZ),
        packVertex(x - 0.5, y - 0.5, z - 0.5, Normal.NegZ)
      );
      break;
  }
}

export class Chunk {
  world: World;

  data: Uint16Array;

  vertices: Float32Array;

  worldPos: Vector3;
  minPos: Vector3;
  maxPos: Vector3;

  vertexBuffer: GPUBuffer;
  worldPosBuffer: GPUBuffer;

  bindGroup: GPUBindGroup;

  constructor(worldPos: Vector3, data: Uint16Array, world: World) {
    this.world = world;

    this.worldPos = worldPos;
    this.minPos = subtract(worldPos, fillVec3(CHUNK_EXTENT / 2));
    this.maxPos = add(worldPos, fillVec3(CHUNK_EXTENT / 2));

    if (data.length != CHUNK_EXTENT ** 3) {
      App.Error(`length of data array provided for chunk constructor is not equal to ${CHUNK_EXTENT ** 3}`);
    }

    this.data = data;

    const vertices: number[] = [];

    for (let i = 0; i < BLOCKS_PER_CHUNK; i++) {
      if (data[i] === 0) continue;

      const x = i % CHUNK_EXTENT;
      const y = Math.floor(i / CHUNK_EXTENT) % CHUNK_EXTENT;
      const z = Math.floor(i / (CHUNK_EXTENT * CHUNK_EXTENT));

      const cx = this.minPos.x + x + 0.5;
      const cy = this.minPos.y + y + 0.5;
      const cz = this.minPos.z + z + 0.5;

      for (let f = 0; f < 6; f++) {
        const step = i + normalToDelta(f as Normal);

        const x2 = step % CHUNK_EXTENT;
        const z2 = Math.floor(step / (CHUNK_EXTENT * CHUNK_EXTENT));
        const y2 = Math.floor(step / CHUNK_EXTENT) % CHUNK_EXTENT;

        if (f > 2) {
          if (f == 3 && x2 == x - 1) continue;
          else if (f == 4 && y2 == y - 1) continue;
          else if (f == 5 && z2 == z - 1) continue;
        }
        else {
          if (f == 0 && x2 == x + 1) continue;
          else if (f == 1 && y2 == y + 1) continue;
          else if (f == 2 && z2 == z + 1) continue;
        }

        pushFace(vertices, { x: cx, y: cy, z: cz }, f as Normal);
      }
    }

    this.vertices = new Float32Array(vertices);

    const renderer = this.world.renderer;

    this.vertexBuffer = renderer.device.createBuffer({
      size: 2359296,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
    });

    renderer.device.queue.writeBuffer(this.vertexBuffer, 0, this.vertices as Float32Array<ArrayBuffer>);

    this.worldPosBuffer = renderer.device.createBuffer({
      size: 3 * 4,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });

    renderer.device.queue.writeBuffer(this.worldPosBuffer, 0,
      new Float32Array([this.minPos.x, this.minPos.y, this.minPos.z]));

    this.bindGroup = renderer.device.createBindGroup({
      layout: renderer.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: this.worldPosBuffer }
      ]
    });

    this.world.addChunk(this);
  }
}
