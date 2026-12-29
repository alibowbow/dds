import {previewFaces} from './preortho-mesh.js?v=6';
import {studio,materialId,size,transform,grain,grainSize,horizon} from './preortho-light.js?v=6';

// WebGL 2 renders to one shared surface. A 2D canvas keeps the projected
// labels, arrows and both sides of the comparison independent of the GPU.
const geometryVS=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float shade;
layout(location=3) in float enamelTone;
uniform mat4x3 model;
uniform vec4 viewport;
uniform float reveal;
out vec3 n;
out vec3 detail;
out vec2 surfaceUV;
void main(){
  vec3 p=model*vec4(position,1.);
  n=model*vec4(normal,0.);
  detail=vec3(shade,p.z,reveal>0.?clamp((14.7-position.z)/5.9,0.,1.):enamelTone);
  surfaceUV=vec2(position.x+.69*position.z+.14*position.y,
                 position.y-.41*position.z-.19*position.x)*(11.8/float(${grainSize}));
  gl_Position=vec4(viewport.zw+p.xy*viewport.xy,-p.z/96.,1.);
}`;

const geometryFS=`#version 300 es
precision highp float;
uniform highp sampler2D studioMap,noiseMap;
uniform float textureGain;
in vec2 surfaceUV;
uniform int material;
uniform float alpha,reveal;
in vec3 n;
in vec3 detail;
out vec4 pixel;
void main(){
  bool plastic=material>=5&&material<=10;
  float bump=material==1?.038:material==2?.029:material==3?.015:
             material==0?.008:material==4?.011:0.;
  float grainGain=material>=1&&material<=3?.094:material==0?.031:
                  material==4?.036:material>=11?.064:0.;
  vec3 grain=(texture(noiseMap,surfaceUV).rgb*255.-128.)*(textureGain/128.);
  vec3 N=n.z<0.?-n:n;
  N.xy+=bump*grain.xy;
  N*=inversesqrt(max(.0000001,dot(N,N)));
  vec2 uv=.5+.5*N.xy*inversesqrt(1.+N.z);
  vec2 tile=vec2(float(material%4),float(material/4));
  vec2 st=(tile+(.5+uv*float(${size-1}))/float(${size}))*.25;
  vec4 paint=texture(studioMap,st);
  float intensity=detail.x*min(1.012,.926+.0052*detail.y)*(1.+grain.b*grainGain);
  float spec=paint.a*255.*intensity;
  vec3 rgb=paint.rgb*318.75*intensity+spec*vec3(.966,1.,1.035);
  if(material==0){
    float cervical=max(0.,1.-1.85*detail.z);
    float band=smoothstep(.74,1.,detail.z);
    float halo=max(0.,1.-abs(detail.z-.985)*55.);
    rgb+=vec3(7.,-5.,-22.)*cervical+vec3(-10.,-3.,9.)*band+vec3(6.,5.,2.)*halo;
  }
  vec3 tail=max(rgb-224.,vec3(0.));
  rgb=(min(rgb,vec3(224.))+tail/(1.+tail/39.))/255.;
  float glaze=min(.63,spec*(material==0?.0053:plastic?.0014:.0024));
  rgb=mix(rgb,vec3(1.),glaze);
  float rim=1.-N.z;
  float coverage=reveal>0.?1.-reveal*detail.z:min(1.,alpha*(1.+1.93*rim*rim+(plastic?spec*.0062:0.)));
  pixel=vec4(rgb,coverage);
}`;

const screenVS=`#version 300 es
void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`;

const screenFS=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D colour,depth;
uniform float zoom;
uniform int quality;
out vec4 pixel;
float relief(ivec2 at,ivec2 offset,float z){
  float a=(z-texelFetch(depth,at+offset,0).r)*192.;
  float b=(z-texelFetch(depth,at-offset,0).r)*192.;
  float d=max(1.,length(vec2(offset)))/zoom;
  float limit=d*4.+4.;
  float ha=a/(d+abs(a))*max(0.,1.-a*a/(limit*limit));
  float hb=b/(d+abs(b))*max(0.,1.-b*b/(limit*limit));
  return clamp(ha+hb-.048,0.,1.);
}
const vec2 spiral[${horizon.length}]=vec2[](${horizon.map(([x,y])=>'vec2('+x.toFixed(7)+','+y.toFixed(7)+')').join(',')});
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);
  vec4 raw=texelFetch(colour,at,0);
  if(raw.a<=.001)discard;
  float s=0.;
  if(quality>0){
    float z=texelFetch(depth,at,0).r;
    ivec2 extent=textureSize(depth,0);
    int edge=min(min(at.x,at.y),min(extent.x-at.x,extent.y-at.y)-1);
    for(int j=0;j<${horizon.length};j++){
      if(quality==1&&j==4)break;
      ivec2 offset=ivec2(round(spiral[j]*zoom));
      int r=max(1,max(abs(offset.x),abs(offset.y)));
      if(edge>r)s+=relief(at,offset,z)*min(1.,float(edge-r)/float(r));
    }
  }
  float ao=s*(quality>1?.05:.089);
  pixel=vec4(raw.rgb*raw.a*(1.-ao*vec3(.88,1.,1.04)),raw.a);
}`;

function program(gl,vs,fs,names) {
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    throw Error(gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(program));
  }
  const result={program};
  for(const name of names.split(' '))result[name]=gl.getUniformLocation(program,name);
  return result;
}

function setup(gl,canvas){
  const shape=program(gl,geometryVS,geometryFS,'model viewport studioMap noiseMap textureGain material alpha reveal');
  const post=program(gl,screenVS,screenFS,'colour depth zoom quality');
  const buffer=gl.createFramebuffer(),slots=[];
  const texture=(unit,filter)=>{
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  };
  texture(0,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,size*4,size*4,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(studio().buffer));
  texture(3,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,grainSize,grainSize,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(grain().buffer));
  const colour=texture(1,gl.NEAREST),depth=texture(2,gl.NEAREST);
  gl.useProgram(shape.program);gl.uniform1i(shape.studioMap,0);gl.uniform1i(shape.noiseMap,3);
  gl.useProgram(post.program);gl.uniform1i(post.colour,1);gl.uniform1i(post.depth,2);
  let width=0,height=0;
  function resize(w,h){
    if(width===w&&height===h)return;
    canvas.width=width=w;canvas.height=height=h;
    gl.viewport(0,0,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,colour,0);
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
      throw Error('3D framebuffer unavailable');
  }
  // Each slot follows a part in the display list. Never retain an unlimited
  // number of GPU buffers when the gums and tongue deform on every frame.
  function bind(mesh,faces,i){
    let slot=slots[i];
    if(!slot){
      slot=slots[i]={vao:gl.createVertexArray(),vertices:gl.createBuffer(),indices:gl.createBuffer(),tone:gl.createBuffer()};
      gl.bindVertexArray(slot.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,slot.vertices);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,slot.indices);
      for(let j=0;j<3;j++){
        gl.enableVertexAttribArray(j);
        gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12);
      }
    }else gl.bindVertexArray(slot.vao);
    if(slot.faces!==faces){
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.DYNAMIC_DRAW);
      slot.faces=faces;
    }
    if(slot.mesh===mesh)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,slot.vertices);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.points,gl.DYNAMIC_DRAW);
    if(mesh.tone){
      gl.bindBuffer(gl.ARRAY_BUFFER,slot.tone);
      if(slot.mesh?.tone!==mesh.tone)gl.bufferData(gl.ARRAY_BUFFER,mesh.tone,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3,1,gl.FLOAT,false,4,0);
    }else gl.disableVertexAttribArray(3);
    slot.mesh=mesh;
  }
  const layer=p=>p.alpha<1?(p.reveal?3:p.part==='shield'?2:1):0;
  return (ctx,parts,view,w,h)=>{
    if(gl.isContextLost())return false;
    resize(w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const z=view.zoom;
    let i=0;
    // Opaque anatomy, inner resin, outer shield and optional tongue reveal
    // retain a common depth buffer. Composite only the closest face per layer.
    while(i<parts.length){
      const k=layer(parts[i]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT|(i===0?gl.DEPTH_BUFFER_BIT:0));
      gl.useProgram(shape.program);
      gl.uniform1f(shape.textureGain,view.fast?0:Math.min(1,z/16));
      gl.uniform4f(shape.viewport,2*z/w,2*z/h,2*view.cx/w-1,1-2*view.cy/h);
      do{
        const part=parts[i],mesh=part.mesh;
        const faces=view.fast?previewFaces(mesh):mesh.faces;
        bind(mesh,faces,i++);
        gl.uniformMatrix4x3fv(shape.model,false,transform(part,view));
        gl.uniform1i(shape.material,materialId[part.material]);
        gl.uniform1f(shape.alpha,part.alpha??1);
        gl.uniform1f(shape.reveal,part.reveal||0);
        gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
      }while(i<parts.length&&layer(parts[i])===k);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(post.program);
      gl.uniform1f(post.zoom,z);
      gl.uniform1i(post.quality,k===0?(view.fast?1:2):0);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    if(gl.isContextLost())return false;
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(canvas,0,0);
    return true;
  };
}

let draw;
export function accelerated(ctx,parts,view,w,h){
  if(draw===false||typeof document==='undefined'||w<180)return false;
  try {
    if(!draw){
      const canvas=document.createElement('canvas');
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true});
      if(!gl){draw=false;return false}
      canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
      canvas.addEventListener('webglcontextrestored',()=>{draw=setup(gl,canvas)});
      draw=setup(gl,canvas);
    }
    return draw(ctx,parts,view,w,h);
  }catch(error){
    draw=false;
    console.warn('3D software rendering enabled',error);
    return false;
  }
}
