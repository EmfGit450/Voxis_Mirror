export const chunkShader = `
  @group(0) @binding(0) var<uniform> currWorldPos: vec3f;

  @group(1) @binding(0) var<uniform> cameraMat: mat4x4<f32>;
  @group(1) @binding(1) var<uniform> projectionMat: mat4x4<f32>;

  struct VSOutput {
    @builtin(position) pos: vec4f,
    @location(0) normal: vec3f,
    @location(1) @interpolate(flat) typeId: u32, //not to be interpolated
    @location(2) w_color: f32
  };

  const NORMALS: array<vec3f, 6> = array<vec3f, 6>(
    vec3f(1, 0, 0),
    vec3f(0, 1, 0),
    vec3f(0, 0, 1),
    vec3f(-1, 0, 0),
    vec3f(0, -1, 0),
    vec3f(0, 0, -1)
  );

  @vertex
  fn vs(@location(0) packed: u32) -> VSOutput {
    var vsOut: VSOutput;

    let x = f32(packed & 63u) - 0.5;
    let y = f32((packed >> 6u) & 63u) - 0.5;
    let z = f32((packed >> 12u) & 63u) - 0.5;
    let normal = (packed >> 18u) & 7u;
    let typeId = packed >> 21u;

    let worldPos = vec4f(x, y, z, 1.0) + vec4f(currWorldPos, 0.0);
    let cameraPos = cameraMat * worldPos;
    vsOut.pos = projectionMat * cameraPos;

    vsOut.normal = NORMALS[normal];
    vsOut.typeId = typeId;

    //Added fake lighting for sight help
    if (normal == 4) {
      vsOut.w_color = 0.1;
    }
    else if (normal == 1) {
      vsOut.w_color = 1;
    }
    else {
      vsOut.w_color = 0.7;
    }

    return vsOut;
  }

  @fragment
  fn fs(vsOut: VSOutput) -> @location(0) vec4f {
    return vec4f(vec3f(1.0) * vsOut.w_color, 1.0);
  }
`;
