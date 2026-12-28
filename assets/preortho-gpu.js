import {studio,materialId,size,transform} from './preortho-light.js?v=4';

// WebGL 2 renders to one shared surface. A 2D canvas keeps the projected
// labels, arrows and both sides of the comparison independent of the GPU.
const geometryVS=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float shade;
uniform mat4x3 model;
uniform vec4 viewport;
uniform float reveal;
out vec3 n;
out vec3 detail;
void main(){
  vec3 p=model*vec4(position,1.);
  n=model*vec4(normal,0.);
  detail=vec3(shade,p.z,reveal>0.?clamp((14.7-position.z)/5.9,0.,1.):min(1.,abs(position.y)*.123));
  gl_Position=vec4(viewport.zw+p.xy*viewport.xy,-p.z/96.,1.);
}`;

const geometryFS=`#version 300 es
precision highp float;
uniform sampler2D studioMap;
uniform int material;
uniform float alpha,reveal;
in vec3 n;
in vec3 detail;
out vec4 pixel;
void main(){
  vec3 N=n*inversesqrt(max(.0000001,dot(n,n)));
  if(N.z<0.)N=-N;
  vec2 uv=.5+.5*N.xy*inversesqrt(1.+N.z);
  vec2 tile=vec2(float(material%4),float(material/4));
  vec2 st=(tile+(.5+uv*float(${size-1}))/float(${size}))*.25;
  vec3 rgb=texture(studioMap,st).rgb*1.25*detail.x*min(1.01,.929+.0053*detail.y);
  if(material==0){
    float edge=max(0.,detail.z*3.1-2.1);
    rgb+=(vec3(6.,-7.,-18.)+vec3(-7.,8.,22.)*detail.z+vec3(-10.,-3.,6.)*edge)/255.;
  }
  float rim=1.-N.z;
  float coverage=reveal>0.?1.-reveal*detail.z:min(1.,alpha*(1.+1.72*rim*rim));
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
float relief(ivec2 at,ivec2 offset,float z,float limit,float scale){
  float a=(z-texelFetch(depth,at+offset,0).r)*192.;
  float b=(z-texelFetch(depth,at-offset,0).r)*192.;
  a=abs(a)>limit?0.:a;
  b=abs(b)>limit?0.:b;
  float nearZ=max(a,b);
  return clamp((nearZ+min(0.,min(a,b))-.04)*scale,0.,1.)*(1.-max(0.,nearZ)/limit);
}
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);
  vec4 raw=texelFetch(colour,at,0);
  if(raw.a<=.001)discard;
  float s=0.;
  if(quality>0){
    float z=texelFetch(depth,at,0).r;
    ivec2 extent=textureSize(depth,0);
    int edge=min(min(at.x,at.y),min(extent.x-at.x,extent.y-at.y)-1);
    int r=max(1,int(zoom*.33+.5));
    int f=max(2,int(zoom*.92+.5));
    if(edge>=f){
      s+=relief(at,ivec2(r,0),z,4.,3.)+relief(at,ivec2(0,r),z,4.,3.);
      s+=relief(at,ivec2(r,r),z,4.,3.)+relief(at,ivec2(r,-r),z,4.,3.);
      if(quality>1){
        s+=relief(at,ivec2(f,0),z,9.,1.8)+relief(at,ivec2(0,f),z,9.,1.8);
        s+=relief(at,ivec2(f,f),z,9.,1.8)+relief(at,ivec2(f,-f),z,9.,1.8);
      }
    }
  }
  pixel=vec4(raw.rgb*raw.a*(1.-s*(quality>1?.053:.08)),raw.a);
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
  const shape=program(gl,geometryVS,geometryFS,'model viewport studioMap material alpha reveal');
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
  const colour=texture(1,gl.NEAREST),depth=texture(2,gl.NEAREST);
  gl.useProgram(shape.program);gl.uniform1i(shape.studioMap,0);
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
  function bind(mesh,i){
    let slot=slots[i];
    if(!slot){
      slot=slots[i]={vao:gl.createVertexArray(),vertices:gl.createBuffer(),indices:gl.createBuffer()};
      gl.bindVertexArray(slot.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,slot.vertices);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,slot.indices);
      for(let j=0;j<3;j++){
        gl.enableVertexAttribArray(j);
        gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12);
      }
    }else gl.bindVertexArray(slot.vao);
    if(slot.mesh===mesh)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,slot.vertices);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.points,gl.DYNAMIC_DRAW);
    if(slot.mesh?.faces!==mesh.faces)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.faces,gl.DYNAMIC_DRAW);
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
      gl.uniform4f(shape.viewport,2*z/w,2*z/h,2*view.cx/w-1,1-2*view.cy/h);
      do{
        const part=parts[i],mesh=part.mesh;
        bind(mesh,i++);
        gl.uniformMatrix4x3fv(shape.model,false,transform(part,view));
        gl.uniform1i(shape.material,materialId[part.material]);
        gl.uniform1f(shape.alpha,part.alpha??1);
        gl.uniform1f(shape.reveal,part.reveal||0);
        gl.drawElements(gl.TRIANGLES,mesh.faces.length,gl.UNSIGNED_SHORT,0);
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
