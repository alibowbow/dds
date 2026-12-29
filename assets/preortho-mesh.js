const {sqrt}=Math;
// Parametric surfaces. Each vertex stores position, surface normal and local shade.
export function patch(rows, cols, ring, sample) {
  const stride = ring ? cols : cols+1, count=(rows+1)*stride;
  const points = new Float32Array(count*7), faces = new Uint16Array(6*rows*cols);
  let k=0;
  for (let j=0; j<=rows; j++) for (let i=0; i<stride; i++) {
    const n=j*stride+i, b=j*stride+(i+1)%stride;
    const [x,y,z,ao=1] = sample(i/cols,j/rows);
    points[7*n]=x; points[7*n+1]=y; points[7*n+2]=z; points[7*n+6]=ao;
    if (j<rows && i<cols) {
      faces[k++]=n; faces[k++]=b; faces[k++]=n+stride;
      faces[k++]=b; faces[k++]=b+stride; faces[k++]=n+stride;
    }
  }
  for (let j=0; j<=rows; j++) for (let i=0; i<stride; i++) {
    const n=(j*stride+i)*7, a=n-(i ? 7 : ring ? 7-stride*7 : 0);
    const b=n+(i+1<stride ? 7 : ring ? 7-stride*7 : 0);
    const c=j ? n-stride*7 : n, d=j<rows ? n+stride*7 : n;
    const u=points[b]-points[a],v=points[b+1]-points[a+1],w=points[b+2]-points[a+2];
    const l=points[d]-points[c],m=points[d+1]-points[c+1],h=points[d+2]-points[c+2];
    const x=v*h-w*m, y=w*l-u*h, z=u*m-v*l, inv=1/(sqrt(x*x+y*y+z*z)||1);
    points[n+3]=x*inv; points[n+4]=y*inv; points[n+5]=z*inv;
  }
  // Collapsed tip rings use the adjacent meridian at the last nonzero
  // radius. Keep the central cusp from turning into a black pixel.
  for(let i=0;i<stride;i++){
    const a=(rows*stride+i)*7;
    if(points[a+3]===0&&points[a+4]===0&&points[a+5]===0){
      const b=a-stride*7;
      points[a+3]=points[b+3];points[a+4]=points[b+4];points[a+5]=points[b+5];
    }
  }
  return {points,faces,rows,cols,ring};
}

// Lower tessellation for software rendering while dragging. The full mesh
// returns on release, and every frame keeps the same silhouette endpoints.
const quick=new WeakMap();
export function previewFaces(mesh){
  const {rows,cols,ring,faces}=mesh;
  if(!rows||cols%2||rows<22||cols<24)return faces;
  let f=quick.get(faces);
  if(f)return f;
  const stride=ring?cols:cols+1;
  const cap=faces.length-6*rows*cols;
  f=new Uint16Array(Math.ceil(rows/2)*cols*3+cap);
  let j=0;
  for(let v=0;v<rows;v+=2)for(let u=0;u<cols;u+=2){
    const next=(u+2)%stride,top=Math.min(rows,v+2)*stride;
    const a=v*stride+u,b=v*stride+next,c=top+u,d=top+next;
    f[j++]=a;f[j++]=b;f[j++]=c;f[j++]=b;f[j++]=d;f[j++]=c;
  }
  if(cap)f.set(faces.subarray(6*rows*cols),j);
  quick.set(faces,f);
  return f;
}


// Clip the actual moving crowns, tissue and roots in world coordinates.
// Each side of the gingival arch has its own section loop.
const extents=new WeakMap();
function localBounds(mesh){
  if(extents.has(mesh))return extents.get(mesh);
  const q=mesh.points,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<q.length;i+=7)for(let k=0;k<3;k++){
    lo[k]=Math.min(lo[k],q[i+k]);hi[k]=Math.max(hi[k],q[i+k]);
  }
  const box={lo,hi};
  extents.set(mesh,box);
  return box;
}
// Build concentric lighting bands on the same slicing plane. Loop entries
// are unordered segment pairs from the original triangles. Joining adjacent
// entries as though they were a sorted polygon would cross the cut face.
function sectionRings(points,faces,start,loop,cx,cy,z,bands) {
  const n=loop.length;
  let w=.01,h=.01;
  for(const [x,y] of loop){w=Math.max(w,Math.abs(x-cx));h=Math.max(h,Math.abs(y-cy))}
  points.push(cx,cy,z,0,0,1,bands[0][2]);
  let last=start;
  for(const [rx,ry,shade,bend] of bands){
    const next=last===start?start+1:last+n;
    for(const [x,y] of loop){
      const u=(x-cx)/w,v=(y-cy)/h;
      const L=1/Math.sqrt(1+bend*bend*(u*u+v*v));
      points.push(cx+(x-cx)*rx,cy+(y-cy)*ry,z,bend*u*L,bend*v*L,L,
        shade*(1+.028*v-.017*u));
    }
    for(let k=0;k<n;k+=2){
      const a=last+k,b=next+k;
      if(last===start)faces.push(start,b,b+1);
      else faces.push(a,b,b+1,a,b+1,a+1);
    }
    last=next;
  }
}
export function buccolingual(parts,plane) {
  const result=[];
  const {sin,cos,min,max}=Math;
  for(const part of parts){
    const {mesh:{points:q,faces:f},x=0,y=0,z=0,yaw=0,pitch=0,mirror=1,flip=1,material}=part;
    const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
    if(material==='enamel'||material==='root'){
      const {lo,hi}=localBounds(part.mesh);
      const normal=[-b*mirror,a*d*flip,a*c];
      let start=z,stop=z;
      for(let j=0;j<3;j++){
        start+=min(lo[j]*normal[j],hi[j]*normal[j]);
        stop+=max(lo[j]*normal[j],hi[j]*normal[j]);
      }
      if(start>plane)continue;
      if(stop<=plane){result.push(part);continue}
    }
    let near=-Infinity,far=Infinity;
    const v=new Float32Array(q.length);
    for(let i=0;i<q.length;i+=7) {
      for(const j of [i,i+3]){
        const A=mirror*q[j],B=flip*q[j+1],C=q[j+2],D=d*B+c*C;
        v[j]=a*A+b*D+(j===i?x:0);
        v[j+1]=c*B-d*C+(j===i?y:0);
        v[j+2]=-b*A+a*D+(j===i?z:0);
      }
      near=max(near,v[i+2]);far=min(far,v[i+2]);v[i+6]=q[i+6];
    }
    if(far>plane)continue;
    if(near<=plane){result.push(part);continue}
    // A slice adds relatively few vertices. Keep the transformed surface
    // in a typed array and collect only the new intersections and cap.
    const original=v.length/7,pts=[],idx=[],outline=[[],[]];
    const tone=part.mesh.tone,extras=[];
    for(let k=0;k<f.length;k+=3) {
      const A=f[k],B=f[k+1],C=f[k+2];
      const count=Number(v[A*7+2]<=plane)+Number(v[B*7+2]<=plane)+Number(v[C*7+2]<=plane);
      if(!count)continue;
      if(count===3){idx.push(A,B,C);continue}
      const face=[],edge=[];
      let prev=C;
      for(const cur of [A,B,C]){
        const m=prev*7,n=cur*7,inside=v[n+2]<=plane;
        if((v[m+2]<=plane)!==inside){
          const t=(plane-v[m+2])/(v[n+2]-v[m+2]);
          const start=pts.length;
          face.push(original+start/7);
          for(let j=0;j<7;j++)pts.push(v[m+j]+(v[n+j]-v[m+j])*t);
          if(tone)extras.push(tone[prev]+(tone[cur]-tone[prev])*t);
          edge.push([pts[start],pts[start+1]]);
        }
        if(inside)face.push(cur);
        prev=cur;
      }
      idx.push(...face.slice(0,3));
      if(face.length===4)idx.push(face[0],face[2],face[3]);
      outline[material==='gingiva'&&edge[0][0]<0?1:0].push(...edge);
    }
    for(const loop of outline)if(loop.length){
      const center=original+pts.length/7;
      let sx=0,sy=0;
      for(const [u,v] of loop){sx+=u;sy+=v}
      // Keep the tooth sections just ahead of the gingival cut face.
      const capZ=plane+(material==='enamel'?.008:material==='root'?.004:0);
      const cx=sx/loop.length,cy=sy/loop.length;
      sectionRings(pts,idx,center,loop,cx,cy,capZ,material==='enamel'?
        [[.754,.73,.86,.02],[.825,.80,1,.08],[.931,.93,1.037,.13],
          [.981,.98,1.07,.24],[1,1,.83,.58]]:
        [[.48,.48,1.05,.06],[.81,.81,.965,.16],[.935,.935,.84,.22],
          [.97,.97,1.03,.35],[1,1,.785,.58]]);
      if(material==='enamel'){
        // This inset shows material contrast, not measured dentin thickness.
        const inner=[],edges=[];
        sectionRings(inner,edges,0,loop,cx,cy,capZ+.006,[
          [.23,.21,.936,.02],[.49,.48,1.058,.09],[.66,.64,1,.13],
          [.742,.71,.915,.21],[.774,.75,.78,.29]]);
        result.push({material:'dentin',mesh:{points:new Float32Array(inner),faces:new Uint16Array(edges)}});
      }
    }
    const points=new Float32Array(v.length+pts.length);
    points.set(v);
    points.set(pts,v.length);
    const mesh={points,faces:new Uint16Array(idx)};
    if(tone){
      mesh.tone=new Float32Array(points.length/7).fill(.46);
      mesh.tone.set(tone);mesh.tone.set(extras,original);
    }
    result.push({material,mesh});
  }
  return result;
}
