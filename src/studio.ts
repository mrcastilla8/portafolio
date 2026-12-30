import {
  ShaderChunk,
  ShaderMaterial,
  WebGLRenderTarget,
  HalfFloatType,
  DepthTexture,
  DataTexture,
  LinearFilter,
  Vector2,
  type Material,
  type WebGLRenderer,
  type PerspectiveCamera,
  type Scene,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// PCSS para la cámara ortográfica de la luz principal.
const shadow = ShaderChunk.shadowmap_pars_fragment.replace(
  "shadow = step( shadowCoord.z, depth );",
  `
float gap=max(0.,shadowCoord.z-depth), count=step(.00001,gap);
vec2 dir=vec2(1.,0.);
mat2 turn=mat2(-.737,.676,-.676,-.737);
for(int i=1;i<=8;i++){
 dir=turn*dir;
 float dz=shadowCoord.z-textureLod(shadowMap,shadowCoord.xy+dir*sqrt(float(i))*.004,0.).r;
 gap+=max(dz,0.); count+=step(.00001,dz);
}
float radius=clamp(.19*gap/max(1.,count),.001,.024);
shadow=0.;
for(int i=1;i<=20;i++){
 dir=turn*dir;
 float d=textureLod(shadowMap,shadowCoord.xy+dir*radius*sqrt(float(i)/20.),0.).r;
 shadow+=.05*smoothstep(-.001,.001,d-shadowCoord.z);
}`,
);

export function studioMaterial(mat: Material) {
  const previous = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "studio-" + mat.type + mat.name;
  mat.onBeforeCompile = (shader, renderer) => {
    previous.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <shadowmap_pars_fragment>",
      shadow,
    );
    if (mat.name === "ivory")
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 // Dispersión cálida aproximada en bordes del marfil.
 float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
 outgoingLight+=diffuseColor.rgb*vec3(.065,.043,.029)*edge*edge;
 #include <opaque_fragment>`,
      );
  };
}

const fragmentShader = `
varying vec2 uv0;
uniform sampler2D beauty, zBuffer, grade;
uniform vec2 pixel, clipRange, frustum;
uniform float entrance;
vec3 positionAt(vec2 p){
 float z=texture2D(zBuffer,p).r;
 float d=clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,z);
 return vec3((p*2.-1.)*frustum*d,-d);
}
// Aproximación de oclusión por horizontes en dos planos y sombra corta hacia la ventana.
float visibility(vec3 p,vec3 n){
 float occ=0.,contact=0.;
 for(int k=0;k<4;k++){
   float a=float(k)*1.5707963+.36;
   vec2 axis=vec2(cos(a),sin(a));
   float horizon=0.;
   for(int i=1;i<=4;i++){
     float t=float(i*i);
     vec3 v=positionAt(uv0+axis*pixel*t)-p;
     float len=max(.0001,length(v));
     horizon=max(horizon,(dot(n,v)/len-.08)*(1.-smoothstep(.03,.29,len)));
   }
   occ+=horizon;
   float stepSize=.025*float(k+1);
   vec3 ray=p+normalize(vec3(-5.,6.,4.2))*stepSize;
   float dz=positionAt(.5-.5*ray.xy/(frustum*ray.z)).z-ray.z;
   contact=max(contact,smoothstep(.009,.025,dz)*(1.-smoothstep(.05,.14,dz)));
 }
 return 1.-.115*occ-.14*contact;
}
void main(){
 vec3 p=positionAt(uv0);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 vec4 c=texture2D(beauty,uv0);
 if(c.a<.001){gl_FragColor=vec4(0.);return;}
 if(-p.z<clipRange.y*.98){
   float blur=entrance*smoothstep(.25,1.65,abs(p.z+9.));
   vec3 halo=vec3(0.),soft=vec3(0.);
   float weight=0.;
   for(int i=0;i<8;i++){
     float a=float(i)*.785398;
     vec2 offset=pixel*vec2(cos(a),sin(a))*3.;
     vec4 b=texture2D(beauty,uv0+offset);
     halo+=max(b.rgb-vec3(1.1),vec3(0.));
     soft+=b.rgb;weight+=b.a;
   }
   c.rgb=mix(c.rgb,soft*c.a/max(.01,weight),blur*.8)*visibility(p,n)+halo*.008*c.a;
 }
 gl_FragColor=vec4(c.rgb/c.a,c.a);
 #include <tonemapping_fragment>
 vec3 rgb=gl_FragColor.rgb;
 rgb=vec3(texture2D(grade,vec2(rgb.r,.5)).r,texture2D(grade,vec2(rgb.g,.5)).g,texture2D(grade,vec2(rgb.b,.5)).b);
 gl_FragColor.rgb=rgb*(1.-.13*dot(uv0-.5,uv0-.5));
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 gl_FragColor.rgb=(gl_FragColor.rgb+grain*.009)*c.a;
}`;

export function studioPass(gl: WebGLRenderer) {
  const data = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    data.set(
      [
        i + Math.round(9 * t * (1 - t)),
        i,
        Math.round(i * 0.98 + 3 * (1 - t)),
        255,
      ],
      i * 4,
    );
  }
  const grade = new DataTexture(data, 256, 1);
  grade.magFilter = grade.minFilter = LinearFilter;
  grade.needsUpdate = true;
  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
    samples: Math.min(4, gl.capabilities.maxSamples),
  });
  const size = new Vector2();
  const uniforms = {
    beauty: { value: target.texture },
    zBuffer: { value: target.depthTexture },
    grade: { value: grade },
    pixel: { value: new Vector2() },
    clipRange: { value: new Vector2() },
    frustum: { value: new Vector2() },
    entrance: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader,
  });
  const quad = new FullScreenQuad(material);
  return {
    draw(scene: Scene, camera: PerspectiveCamera, entry: number) {
      gl.getDrawingBufferSize(size);
      target.setSize(size.x, size.y);
      uniforms.pixel.value.set(1 / size.x, 1 / size.y);
      uniforms.clipRange.value.set(camera.near, camera.far);
      uniforms.frustum.value.set(
        1 / camera.projectionMatrix.elements[0],
        1 / camera.projectionMatrix.elements[5],
      );
      uniforms.entrance.value = entry;
      gl.setRenderTarget(target);
      try {
        gl.render(scene, camera);
      } finally {
        gl.setRenderTarget(null);
      }
      quad.render(gl);
    },
    dispose() {
      grade.dispose();
      target.dispose();
      material.dispose();
      quad.dispose();
    },
  };
}
