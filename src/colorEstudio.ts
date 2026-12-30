import { DataTexture, LinearFilter } from "three";

// Percentiles 2, 10, 25, 50, 75, 90 y 98 de las seis obras, con igual peso.
// Canales sRGB por familia, primero terracota y luego tonos marfil.
const cycles = [
  [110, 133, 158, 178, 194, 203, 212],
  [43, 57, 73, 91, 108, 121, 142],
  [10, 21, 34, 51, 70, 86, 112],
  [122, 147, 174, 192, 204, 210, 216],
  [106, 130, 159, 181, 194, 202, 208],
  [92, 116, 144, 168, 183, 192, 199],
];
const hdr = [
  [105, 123, 155, 179, 198, 211, 222],
  [40, 56, 84, 104, 125, 140, 155],
  [16, 29, 54, 72, 92, 106, 121],
  [122, 142, 163, 194, 211, 221, 225],
  [103, 125, 146, 178, 197, 209, 212],
  [86, 109, 129, 161, 181, 195, 199],
];
const direct = [
  [105, 121, 150, 172, 192, 206, 220],
  [41, 54, 78, 98, 118, 135, 150],
  [17, 28, 49, 66, 86, 102, 117],
  [124, 143, 164, 188, 205, 218, 225],
  [106, 126, 147, 172, 190, 205, 213],
  [89, 110, 129, 154, 172, 189, 200],
];

export function colorLut(full: boolean) {
  const data = new Uint8Array(256 * 2 * 4).fill(255);
  (full ? hdr : direct).forEach((channel, index) => {
    const src = [0, ...channel, 255],
      dst = [0, ...cycles[index], 255];
    let j = 1;
    for (let i = 0; i < 256; i++) {
      if (i > src[j]) j++;
      const w = (i - src[j - 1]) / (src[j] - src[j - 1]);
      data[(Math.floor(index / 3) * 256 + i) * 4 + (index % 3)] = Math.round(
        dst[j - 1] * (1 - w) + dst[j] * w,
      );
    }
  });
  const lut = new DataTexture(data, 256, 2);
  lut.magFilter = lut.minFilter = LinearFilter;
  lut.needsUpdate = true;
  return lut;
}

// Las dos filas se interpolan en los bordes suavizados de los materiales.
export const calibrate = `
 vec3 code=gl_FragColor.rgb;
 float warm=smoothstep(.16,.31,(code.r-code.g)/max(.05,code.r));
 float row=.75-.5*warm;
 vec3 coord=(clamp(code,0.,1.)*255.+.5)/256.;
 vec3 matched=vec3(texture2D(grade,vec2(coord.r,row)).r,texture2D(grade,vec2(coord.g,row)).g,texture2D(grade,vec2(coord.b,row)).b);
 gl_FragColor.rgb=mix(code,matched,smoothstep(.05,.32,code.r)*smoothstep(.6,1.,gl_FragColor.a));
`;
