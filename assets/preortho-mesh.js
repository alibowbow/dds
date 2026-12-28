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
  return {points,faces};
}


// Clip the actual moving crowns, tissue and roots in world coordinates.
// Each side of the gingival arch has its own section loop.
export function buccolingual(parts,plane) {
  const result=[];
  const {sin,cos,min,max}=Math;
  for(const part of parts){
    const {mesh:{points:q,faces:f},x=0,y=0,z=0,yaw=0,pitch=0,mirror=1,flip=1,material}=part;
    const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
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
    const pts=Array.from(v),idx=[],outline=[[],[]];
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
          face.push(start/7);
          for(let j=0;j<7;j++)pts.push(v[m+j]+(v[n+j]-v[m+j])*t);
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
      const center=pts.length/7;
      let sx=0,sy=0;
      for(const [u,v] of loop){sx+=u;sy+=v}
      pts.push(sx/loop.length,sy/loop.length,plane,0,0,1,1.03);
      for(const [u,v] of loop)pts.push(u,v,plane,0,0,1,.91);
      for(let i=1;i<loop.length;i+=2)idx.push(center,center+i,center+i+1);
    }
    result.push({material,mesh:{points:new Float32Array(pts),faces:new Uint16Array(idx)}});
  }
  return result;
}
