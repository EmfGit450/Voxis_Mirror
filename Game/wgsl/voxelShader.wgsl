@group(1) @binding(0) var<uniform> frameBufferSize: vec2u;
@group(1) @binding(1) var<uniform> pixelToRay: mat4x4<f32>;

struct VoxelData {
  min: vec3f,
  max: vec3f,
  data: array<u32>
}

@group(0) @binding(0) var<storage, read> voxelData: VoxelData;

@vertex
fn vs(@builtin(vertex_index) vertexIndex : u32) -> @builtin(position) vec4f {
   let pos = array(
     vec2f(-1.0, -1.0),
     vec2f(1.0, -1.0),
     vec2f(1.0, 1.0),
     vec2f(1.0, 1.0),
     vec2f(-1.0, 1.0),
     vec2f(-1.0, -1.0)
   );

  return vec4f(pos[vertexIndex], 0.0, 1.0);
}


fn intersection(origin: vec3f, dir: vec3f, aabb: )

@fragment
fn fs(@builtin(position) fragCoord: vec4f) -> @location(0) vec4f {
  let origin: vec3f = pixelToRay[3].xyz;
  let dir = (pixelToRay * vec4(fragCoord.xy, 1.0, 0.0)).xyz;


  if (all(origin >= voxelData.min) ||
      all(origin <= voxelData.max)) {
     //first voxel found
     
  }
}
