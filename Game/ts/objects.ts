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
  // leave the first value of each vertex arbitrary, that is set up by the renderer
  vertices: Float32Array;

  worldMatrix: Float32Array<ArrayBuffer>;

  translation: Vector3 = { x: 0, y: 0, z: 0 };
  scaling: Vector3 = { x: 1, y: 1, z: 1 };
  rotation: Vector3 = { x: 0, y: 0, z: 0 };

  world: World;

  meshIndex!: number;
  vertexBufferByteOffset!: number;

  /*
    for rotation, x is the roll,
                  y is the yaw,
                  z is the pitch
  */

  constructor(name: string, vertexCount: number, world: World, vertices: Float32Array) {
    this.name = name;

    this.vertexCount = vertexCount;
    if (vertices && vertices.length != vertexCount * 8) {
      App.Error("vertices in vertex array does not match vertex count");
    }
    this.vertices = vertices; //1 uint32 and 7 floats per vertex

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

    this.world.renderer.updateMeshWorldMatrixBuffer(this.meshIndex * 64, this.worldMatrix);
  }

}





const CHUNK_EXTENT = 32; //32 in all dimensions

class Chunk {
  data: Uint16Array;

  vertices: Float32Array;

  worldPos: Vector3;
  minPos: Vector3;
  maxPos: Vector3;

  constructor(worldPos: Vector3, data: Uint16Array) {
    this.worldPos = worldPos;
    this.minPos = subtract(worldPos, fillVec3(CHUNK_EXTENT / 2));
    this.maxPos = add(worldPos, fillVec3(CHUNK_EXTENT / 2));

    if (data.length != CHUNK_EXTENT ** 3) {
      App.Error(`length of data array provided for chunk constructor is not equal to ${CHUNK_EXTENT ** 3}`);
    }

    this.data = data;

    const im: number[] = [];

    for (let i = 0; i < CHUNK_EXTENT ** 3; i++) {
      im.push(

      )
    }

    this.vertices = new Float32Array(im);
  }
}
