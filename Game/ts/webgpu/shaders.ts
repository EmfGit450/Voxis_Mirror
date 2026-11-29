export const basicShader = `
  @group(0) @binding(0) var<uniform> currWorldMat: mat4x4<f32>;

  @group(1) @binding(0) var<uniform> cameraMat: mat4x4<f32>;
  @group(1) @binding(1) var<uniform> projectionMat: mat4x4<f32>;

  struct Vertex {
    @location(0) pos: vec3f,
    @location(1) color: vec4f
  }

  struct VSOutput {
    @builtin(position) pos: vec4f,
    @location(0) color: vec4f
  }

  @vertex
  fn vs(vert: Vertex) -> VSOutput {
    var vsOut: VSOutput;

    let worldPos = currWorldMat * vec4f(vert.pos, 1.0);
    let cameraPos = cameraMat * worldPos;
    vsOut.pos = projectionMat * cameraPos;

    vsOut.color = vert.color;
    return vsOut;
  }

  @fragment
  fn fs(vsOut: VSOutput) -> @location(0) vec4f {
    return vsOut.color;
  }
`;
