// Vertex shaders

var vper = `
attribute vec4 position;
uniform mat4 u_matrix;
uniform float mode;
attribute vec4 nrm;
attribute vec4 iuv;
varying vec4 v_norm;
varying vec4 v_uv;
varying float v_mode;

void main() {
  v_mode = mode;
  if (mode <= 1.0){
    gl_Position = u_matrix * position;
    gl_Position.w = 10.0-gl_Position.z;

    v_norm = nrm;
    v_uv = iuv;
  } else {
    gl_Position = vec4(vec2(1000.0)*position.xy,1.0,1.0);

    v_norm = nrm;
    v_uv = iuv;
  }

}`;


// Fragment shaders

var fmain = `
precision mediump float;

varying vec4 v_norm;
varying vec4 v_uv;
varying float v_mode;
uniform vec3 lightDir;

uniform sampler2D u_image;
uniform sampler2D u_imagenorm;

vec3 rota(vec3 p, vec3 r){

  vec3 np = vec3(0.0);

  np.x = p.x *  cos(r.z) + p.y * sin(r.z);
  np.y = p.x * -sin(r.z) + p.y * cos(r.z);

  p = np;

  np.y = p.y * cos(r.x) + p.z * -sin(r.x);
  np.z = p.y * sin(r.x) + p.z *  cos(r.x);

  p = np;

  np.x = p.x *  cos(r.y) + p.z * sin(r.y);
  np.z = p.x * -sin(r.y) + p.z * cos(r.y);

  p = np;

  return p;
}

vec4 gettex(vec3 norm){
        return texture2D(u_image, fract(norm.xy));
      }
vec4 gettexn(vec3 norm){
        return texture2D(u_imagenorm, fract(norm.xy));
      }

vec3 ramp(float p, vec3 c1, vec3 c2){
return c2 * (1.0 - p) + c1 * p;

}

void main() {
  if (v_mode <= 0.1){
  gl_FragColor = vec4(gettex(v_norm.xyz));
  if (v_mode == 0.1){

  gl_FragColor = vec4(1.0,1.0,0.7,1.0);
  } else{
  float fct = dot(rota(vec3(0.5)-gettexn(v_norm.xyz).rgb,normalize(v_uv.xyz))+normalize(v_uv.xyz),vec3(normalize(lightDir)));
  fct = fct*0.6+fct*max(fct-max(min(fct,0.8),0.1),0.0);
  fct = max(min(fct,1.0),0.0);
  gl_FragColor.rgb *= ramp(fct,  ramp(fct*fct*fct,vec3(1.02,1.02,0.9),vec3(0.8)), vec3(0.2,0.2,0.7));
  fct = (min(gl_FragCoord.z*50.0,1.0))+(min(gl_FragCoord.z*200.0,1.0));
  fct = max(min(fct,1.0),0.0);
  fct = sqrt(fct);
  gl_FragColor.rgb = ramp(fct, gl_FragColor.rgb, vec3(0.01,0.3,0.5));
  gl_FragColor.a = 1.0;
  }
    } else {
        vec3 asp = 1.0/vec3(256,192,1.0);
        vec4 self = vec4(gettex(gl_FragCoord.xyz*asp));
        vec4 avg = vec4(0.0);

        vec2 p = (0.5-(1.0-(gl_FragCoord.xy*asp.xy)));
        vec2 p2 = p;

        for (float i = -20.0; i < 20.0; i++){

            vec4 ths = vec4(0.0);

            if (abs(i) < 10.0){
            p2 = (0.5-(1.0-(gl_FragCoord.xy*asp.xy)))*(i/5.0)*(i/5.0)*sign(i)+0.5;

            ths = vec4(gettex(vec3(p2,0.0)));

            ths.a = length(vec3(1.0,0.9,0.7)*ths.rgb);

            if (length(p2-0.5) >1.0 || ths.a < 1.0){
                ths.a = 0.0;
            } else{
            ths.a -= 1.0;
            }


            float weight = length(vec2(0.5) - p2) / length(vec2(0.5));
            weight = pow(1.0 - weight, 10.0);

            ths.r *= abs(1.0-(sin(i)*0.5*i*i));
            ths.g *= abs(1.0-(sin(i*1.1)*0.5*i*i));
            ths.b *= abs(1.0-(sin(i*1.3)*0.5*i*i));


            ths = (ths*(ths.a*ths.a*ths.a*10.0))*weight;

            }

        for (float j = 0.0; j < 20.0; j++){
            p2 = ((gl_FragCoord.xyz+vec3(sin(i+sin(j*1.1))*(j*1.1),cos(i+sin(j*1.1))*(j*1.1),0.0))*asp).xy;
            vec4 ths2 = vec4(gettex(vec3(p2,0.0)));

            ths2.r += ths2.g *0.1+ths2.b *0.1;
            ths2.g += ths2.r *0.2+ths2.b *0.1;
            ths2.b += ths2.r *0.1+ths2.g *0.2;

            ths2.a = (ths2.r+ths2.g+ths2.b)*0.8;

            if (p2.x <0.0 || ths2.a < 1.0){
                ths2.a = 0.0;
            }if (p2.y <0.0){
                ths2.a = 0.0;
            }
            if (p2.x >1.0){
                ths2.a = 0.0;
            }if (p2.y >1.0){
                ths2.a = 0.0;
            }

            ths2 =ths2*(ths2.a*ths2.a*1.0);

            avg += ths+ths2;

        }
        }
        avg *= 0.002;
        if (length(avg) < 0.0){
            avg = vec4(0.0);
        }
        gl_FragColor = (self*2.0)+avg;

        //gl_FragColor = self;
        gl_FragColor.a = 1.0;
    }
}`;

var tfmain = `
precision mediump float;

varying vec4 v_norm;
varying vec4 v_uv;
varying float v_mode;
uniform vec3 lightDir;

uniform sampler2D u_image;
uniform sampler2D u_imagenorm;

vec3 rota(vec3 p, vec3 r){

  vec3 np = vec3(0.0);

  np.y = p.y * cos(r.x) + p.z * -sin(r.x);
  np.z = p.y * sin(r.x) + p.z *  cos(r.x);

  p = np;

  np.x = p.x *  cos(r.y) + p.z * sin(r.y);
  np.z = p.x * -sin(r.y) + p.z * cos(r.y);

  p = np;

  p.z *= -r.z;
  p.x*=-1.0;

  return p;
}

vec4 gettex(vec3 norm){
        return texture2D(u_image, fract(norm.xy));
      }
vec4 gettexn(vec3 norm){
        return texture2D(u_imagenorm, fract(norm.xy));
      }

vec3 ramp(float p, vec3 c1, vec3 c2){
return c2 * (1.0 - p) + c1 * p;

}

void main() {
  if (v_mode <= 0.1){
  gl_FragColor = vec4(gettex(v_norm.xyz));
  gl_FragColor.rgb = normalize(v_uv.xyz);
  gl_FragColor.rgb = rota(vec3(0.5)-gettexn(v_norm.xyz).rgb,normalize(v_uv.xyz));
  gl_FragColor.a = 1.0;
    } else {
        vec3 asp = 1.0/vec3(256,192,1.0);
        vec4 self = vec4(gettex(gl_FragCoord.xyz*asp));
        vec4 avg = vec4(0.0);

        vec2 p = (0.5-(1.0-(gl_FragCoord.xy*asp.xy)));
        vec2 p2 = p;

        for (float i = -20.0; i < 20.0; i++){

            vec4 ths = vec4(0.0);

            if (abs(i) < 10.0){
            p2 = (0.5-(1.0-(gl_FragCoord.xy*asp.xy)))*(i/5.0)*(i/5.0)*sign(i)+0.5;

            ths = vec4(gettex(vec3(p2,0.0)));

            ths.a = length(vec3(1.0,0.9,0.7)*ths.rgb);

            if (length(p2-0.5) >1.0 || ths.a < 1.0){
                ths.a = 0.0;
            } else{
            ths.a -= 1.0;
            }


            float weight = length(vec2(0.5) - p2) / length(vec2(0.5));
            weight = pow(1.0 - weight, 10.0);

            ths.r *= abs(1.0-(sin(i)*0.5*i*i));
            ths.g *= abs(1.0-(sin(i*1.1)*0.5*i*i));
            ths.b *= abs(1.0-(sin(i*1.3)*0.5*i*i));


            ths = (ths*(ths.a*ths.a*ths.a*10.0))*weight;

            }

        for (float j = 0.0; j < 20.0; j++){
            p2 = ((gl_FragCoord.xyz+vec3(sin(i+sin(j*1.1))*(j*1.1),cos(i+sin(j*1.1))*(j*1.1),0.0))*asp).xy;
            vec4 ths2 = vec4(gettex(vec3(p2,0.0)));

            ths2.r += ths2.g *0.1+ths2.b *0.1;
            ths2.g += ths2.r *0.2+ths2.b *0.1;
            ths2.b += ths2.r *0.1+ths2.g *0.2;

            ths2.a = (ths2.r+ths2.g+ths2.b)*0.8;

            if (p2.x <0.0 || ths2.a < 1.0){
                ths2.a = 0.0;
            }if (p2.y <0.0){
                ths2.a = 0.0;
            }
            if (p2.x >1.0){
                ths2.a = 0.0;
            }if (p2.y >1.0){
                ths2.a = 0.0;
            }

            ths2 =ths2*(ths2.a*ths2.a*1.0);

            avg += ths+ths2;

        }
        }
        avg *= 0.002;
        if (length(avg) < 0.0){
            avg = vec4(0.0);
        }
        gl_FragColor = (self*2.0)+avg;

        //gl_FragColor = self;
        gl_FragColor.a = 1.0;
    }
}`;
