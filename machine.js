// Magnum-PSI • cm, Z up, +X towards the source. Azimuth runs from +Y towards +Z.
// S2 tables I & III and fig. 1 constrain the magnet. S3 fig. 1 sets beam order.
// Other profiles, thicknesses, supports, hardware and offsets are drawing assumptions.
(function(root){
  const D={
    magnet:{half:123.5,r:120,bore:62.5,skin:2,plane:62.5,port:8.7}, // S2 except skin
    coils:[[-90,30,10.5],[-40,15,6.8],[0,62,2.5],[40,15,6.8],[90,30,10.5]], // rounded centres and outer widths S2, radial builds illustrative
    former:{r:70,ri:68,flange:1.5,half:120},
    plasma:{from:74.1,to:-71,r:2.8}, // S3 offset to first lip 13.1 cm
    chambers:[[-188,-26.6,45],[-25.4,48.4,50],[49.6,188,50]],
    port:{bore:8.7,neck:9.4,face:135,r:13,t:1.6,bc:11.2,holes:12,gasket:.2},
    bolt:{r:.5,len:5,head:.7,af:1.7},
    rail:{left:-444,right:382,z:-159},teac:{x:-278,r:58}
  };
  function build(THREE, paint) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const DEG = Math.PI / 180;
    const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
    const rootGroup = new THREE.Group();
    const pieces = [];

    // A basis (columns x, y, z must be right-handed, or faces turn inside out) placed at `o`.
    const basis = (x, y, z, o) => new THREE.Matrix4().makeBasis(x, y, z).setPosition(o);
    const at = (g, m) => g.applyMatrix4(m);
    // Position and normal only, indexed or not, merged into one indexed geometry.
    function merge(list) {
      const pos = [], nor = [], idx = [];
      for (const g of list) {
        const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3;
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
        else for (let i = 0; i < p.count; i++) idx.push(base + i);
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      out.setIndex(idx);
      out.computeBoundingBox(); out.computeBoundingSphere();
      return out;
    }
    // A closed ring (annulus with optional extra holes) extruded `depth` along local z from z = 0: flanges, tubes,
    // gaskets, coils. Closed solids keep their winding outward, so a back face seen on screen is a cut.
    function ring(rIn, rOut, depth, holes = [], seg = 48) {
      const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
      const bore = new THREE.Path(); bore.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(bore);
      for (const h of holes) { const p = new THREE.Path(); p.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true); s.holes.push(p); }
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg });
      g.deleteAttribute('uv');
      return g;
    }
    function hexNut(af, h, r) {
      const R = af / Math.sqrt(3), s = new THREE.Shape();
      for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI * 2; k ? s.lineTo(R * Math.cos(a), R * Math.sin(a)) : s.moveTo(R, 0); }
      const bore = new THREE.Path(); bore.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(bore); // bored, so a bolt fits
      const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 });
      g.deleteAttribute('uv');
      return g;
    }
    // A bolt along local y: head from y = 0 to `head`, shank down to -len.
    function bolt(b) {
      const head = new THREE.CylinderGeometry(b.af / Math.sqrt(3), b.af / Math.sqrt(3), b.head, 6).translate(0, b.head / 2, 0);
      const shank = new THREE.CylinderGeometry(b.r, b.r, b.len, 12).translate(0, -b.len / 2, 0);
      head.deleteAttribute('uv'); shank.deleteAttribute('uv');
      return merge([head, shank]);
    }
    function piece(part, parent, o = {}) {
      const g = new THREE.Group();
      Object.assign(g.userData, { part, label: o.label || null, apart: o.apart || V(0, 0, 0), detach: o.detach || V(0, 0, 0) });
      parent.add(g);
      pieces.push(g);
      return g;
    }
    function tag(pc, m, o) { m.userData.sub = o.sub; m.userData.ex = (o.ex || V(0, 0, 0)).clone(); pc.add(m); return m; }
    const add = (pc, geometry, tone, o) => tag(pc, paint(geometry, tone, { part: pc.userData.part }), o);
    const addInst = (pc, geometry, tone, matrices, o) => tag(pc, paint.instanced(geometry, tone, matrices, { part: pc.userData.part }), o);


    const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
    const shift=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
    const box=(x,y,z,X=0,Y=0,Z=0)=>new THREE.BoxGeometry(x,y,z).translate(X,Y,Z);
    // A solid ring segment, capped at both ends. Profile is a counterclockwise R,Z polygon.
    function arc(profile,start,length,steps=Math.max(2,Math.ceil(length/3))){
      const p=profile.map(([x,z])=>new THREE.Vector2(x,z)),n=p.length;
      const pos=[],ix=[],point=(v,a)=>pos.push(v.x*Math.cos(a*DEG),v.x*Math.sin(a*DEG),v.y);
      for(let j=0;j<n;j++){
        const base=pos.length/3;
        for(let k=0;k<=steps;k++){
          const a=start+length*k/steps,b=base+2*k;
          point(p[j],a);point(p[(j+1)%n],a);
          if(k<steps)ix.push(b,b+2,b+1,b+1,b+2,b+3);
        }
      }
      if(length<360)for(const end of [0,1]){
        const base=pos.length/3;p.forEach(v=>point(v,start+length*end));
        for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(p,[]))ix.push(base+a,base+(end?c:b),base+(end?b:c));
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setIndex(ix);g.computeVertexNormals();return g;
    }

    const {magnet:M,former:F,port:P,plasma:B,rail:R,teac:T}=D;
    function component(part,label,dx,dy=0,dz=0,x=0,angle=0){
      const parent=new THREE.Group();parent.position.x=x;parent.rotation.x=angle*DEG;rootGroup.add(parent);
      return piece(part,parent,{label,apart:V(dx,dy,dz),detach:V(0,0,9)});
    }
    function solid(pc,g,tone,sub,ex,front=false){
      const mesh=add(pc,Array.isArray(g)?merge(g):g,tone,{sub,ex});
      if(front)mesh.userData.mode='front';
      return mesh;
    }
    const cylinder=(r,h,segments=56)=>new THREE.CylinderGeometry(r,r,h,segments);
    const alongX=(r,a,b)=>cylinder(r,b-a).rotateZ(-Math.PI/2).translate((a+b)/2,0,0);
    const upright=(r,z,h,x=0,y=0)=>cylinder(r,h).rotateX(Math.PI/2).translate(x,y,z+h/2);
    const tube=(ri,r,a,b)=>ring(ri,r,b-a,[],28).rotateY(Math.PI/2).translate(a,0,0);
    const radialTube=(ri,r,a,b,x=0)=>ring(ri,r,b-a,[],24).rotateX(-Math.PI/2).translate(x,a,0);
    const profile=(a,b,ri,r)=>[[ri,a],[r,a],[r,b],[ri,b]];
    const revolve=(p,start,len)=>at(arc(p,start,len),basis(Y,Z,X,V(0,0,0)));
    // Two capped sections per shell. The upper/front section disappears in Cutaway.
    function shell(pc,profiles,tone,sub){
      for(const [start,len] of [[-22.5,135],[112.5,225]])
        solid(pc,profiles.map(p=>revolve(p,start,len)),tone,sub,null,start>0);
    }
    // Mesh a cylindrical panel around a circular radial opening. The inner and outer
    // walls share axial/tangential hole coordinates, giving a straight optical path.
    function panel(ri,ro,hole,halfWidth,span=22.5){
      const pos=[],ix=[],N=48;
      for(let k=0;k<=N;k++){
        const a=k*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a),q=Math.max(Math.abs(c),Math.abs(s));
        for(const r of [ro,ri]){
          const phi=span*DEG*s/q;
          pos.push(halfWidth*c/q,r*Math.cos(phi),r*Math.sin(phi));
          pos.push(hole*c,Math.sqrt(r*r-hole*hole*s*s),hole*s);
        }
        if(k<N){
          const j=k*4;
          ix.push(j,j+1,j+4,j+1,j+5,j+4,j+2,j+6,j+3,j+3,j+6,j+7);
          const base=4*(N+1)+k*2;
          ix.push(base,base+1,base+2,base+1,base+3,base+2);
        }
      }
      for(let j=0;j<=N;j++)pos.push(...pos.slice(j*12+3,j*12+6),...pos.slice(j*12+9,j*12+12));
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setIndex(ix);g.computeVertexNormals();return g;
    }
    function perforated(pc,lo,hi,ri,r,sub,tone,hole,planes=[-M.plane,M.plane],outlet=null){
      let left=lo;const profiles=[],w=hole+3;
      for(const x of planes){profiles.push(profile(left,x-w,ri,r));left=x+w}
      profiles.push(profile(left,hi,ri,r));
      if(outlet){
        // Insert one drilled band for the pump without closing its mouth.
        const {x,bore,angle}=outlet, half=bore+2;
        const j=profiles.findIndex(p=>p[0][1]<x&&p[2][1]>x),p=profiles[j];
        profiles.splice(j,1,profile(p[0][1],x-half,ri,r),profile(x+half,p[2][1],ri,r));
        const cut=profile(x-half,x+half,ri,r);
        solid(pc,panel(ri,r,bore,half,22.5).rotateX(angle*DEG).translate(x,0,0),tone,sub);
        solid(pc,revolve(cut,-22.5,angle),tone,sub);
        if(angle<90)solid(pc,revolve(cut,angle+22.5,90-angle),tone,sub);
        solid(pc,revolve(cut,112.5,225),tone,sub,null,true);
      }
      shell(pc,profiles,tone,sub);
      if(!planes.length)return;
      const patch=panel(ri,r,hole,w);
      for(const front of [true,false]){
        const cells=[];
        for(const x of planes)for(let k=0;k<8;k++)if((k>=3)===front)cells.push(patch.clone().rotateX(k*45*DEG).translate(x,0,0));
        solid(pc,cells,tone,sub,null,front);
      }
    }
    const jacket=component('cryostat','Magnet enclosure',-310,0,175);
    perforated(jacket,-M.half,M.half,M.r-M.skin,M.r,'Outer jacket','steel2',P.neck);
    perforated(jacket,-M.half+2,M.half-2,M.bore,M.bore+1.4,'Warm bore','blue',P.neck);
    for(const sign of [-1,1]){
      const x=sign*(M.half-1);
      shell(jacket,[profile(x-1,x+1,M.bore,118),profile(sign*99-3,sign*99+3,120,125),profile(x-1,x+1,120,122)],'steel','Outer jacket');
      shell(jacket,[profile(x-.9,x+.9,122,123),profile(sign*89-1,sign*89+1,120,120.8)],'graphite','Outer jacket');
      for(const front of [true,false]){
        const bolts=[];
        for(let k=0;k<48;k++)if((k>=15&&k<45)===front)
          bolts.push(cylinder(1.35,1.3,6).rotateZ(Math.PI/2).translate(sign*(M.half+.65),113,0).rotateX(k*7.5*DEG));
        solid(jacket,bolts,'bolt','Outer jacket',null,front);
      }
    }
    const former=component('former','Common former',235,0,145);
    perforated(former,-F.half,F.half,F.ri,F.r,'Support cylinder','blue',P.neck);
    D.coils.forEach(([x,w,h],j)=>{
      const pc=component('coils',['Target end','Target trim','Centre','Source trim','Source end'][j],(j-2)*100,0,48);
      const lo=x-w/2,hi=x+w/2;
      shell(pc,[profile(lo,hi,F.r,F.r+h)],'copper','Winding pack');
      shell(pc,seq(Math.floor(w/3),i=>profile(lo+1+3*i,lo+1.4+3*i,F.r+h,F.r+h+.15)),'bronze','Winding pack');
      if(j!==2)shell(former,[profile(lo-F.flange,lo,F.r,83),profile(hi,hi+F.flange,F.r,83)],'steel','Winding flanges');
    });
    const cool=component('cooling','Magnet crown',0,0,218);
    solid(cool,[upright(28,117,6),upright(25,123,48),upright(27,171,4),upright(24,175,2)],'steel','Helium turret');
    for(const x of [-11,11]){
      solid(cool,[upright(9,177,3,x),upright(7,180,12,x),upright(8,192,3,x)],'teal','Helium turret');
      solid(cool,[upright(4,195,5,x),upright(6,200,2,x)],'bronze','Helium turret');
    }
    solid(cool,[upright(16,119,4),upright(13,123,30),upright(15,153,4)].map(g=>g.rotateX(.72)),'blue','Shield cooler');
    solid(cool,upright(9,157,12).rotateX(.72),'copper','Shield cooler');

    // Window kit. Local Y points outwards. Keep the glass bonded to the carrier.
    const holes=seq(P.holes,i=>({x:P.bc*Math.cos(i*Math.PI/6),y:P.bc*Math.sin(i*Math.PI/6),r:.55}));
    const flange=ring(P.bore,P.r,P.t,holes,12).rotateX(-Math.PI/2);
    const face=P.face,top=face+P.gasket+P.t;
    const flangeA=flange.clone().translate(0,face-P.t,0),flangeB=flange.clone().translate(0,face+P.gasket,0);
    const necks=[45,50].map(r=>radialTube(P.bore,P.neck,r+1.5,face-P.t));
    const seal=radialTube(9,10.1,face,face+P.gasket),windowDisk=cylinder(P.bore,.8).translate(0,top-.4,0);
    const bolts=bolt(D.bolt),nuts=hexNut(D.bolt.af,.8,.51).rotateX(-Math.PI/2);
    for(const x of [-M.plane,M.plane])for(let i=0;i<8;i++){
      const pc=component('ports',(x<0?'Target':'Source')+' · '+i*45+'°',Math.sign(x)*65,105,0,x,i*45);
      pc.userData.front=i>=3;
      solid(pc,necks[x<0?0:1],'blue','Access tube');solid(pc,flangeA,'steel','Access tube');
      solid(pc,seal,'copper','Gasket',V(0,13,0));
      solid(pc,flangeB,'steel2','Window and flange',V(0,27,0));
      solid(pc,windowDisk,'glass','Window and flange',V(0,27,0));
      addInst(pc,bolts,'bolt',holes.map(h=>shift(h.x,top,-h.y)),{sub:'12 bolts',ex:V(0,46,0)});
      addInst(pc,nuts,'bolt',holes.map(h=>shift(h.x,face-P.t-.8,-h.y)),{sub:'12 nuts',ex:V(0,-8,0)});
    }

    const outlets=[{x:-159,bore:14,angle:90},{x:12,bore:3,angle:22.5},{x:160,bore:14,angle:90}];
    const labels=['Target chamber','Beam dump chamber','Source chamber'];
    D.chambers.forEach(([lo,hi,r],i)=>{
      const pc=component('vessel',labels[i],(i-1)*144,0,-103);
      perforated(pc,lo,hi,r,r+1.5,'Chamber wall','blue',P.bore,i===1?[]:[i===0?-M.plane:M.plane],outlets[i]);
      shell(pc,[profile(lo,lo+2,r+1.5,r+3.5),profile(hi-2,hi,r+1.5,r+3.5)],'steel','End rings');
      if(i!==1){
        const s=i-1, end=188*s;
        shell(pc,[profile(end-1,end+1,19,r),profile(end-1,end+1,r+3.5,r+3.9)],'steel2','End rings');
        shell(pc,[profile(end-3,end+3,17,19)],'teal','End rings');
      }
    });
    const first=component('skimmers','Source side',33,0,-30);
    const second=component('skimmers','Target side',-33,0,-30);
    shell(first,[[[3.5,60],[15,48.4],[54,48.4],[54,49.6],[15.6,49.6],[4.4,61]]],'teal','Aperture plate');
    shell(second,[profile(-26.6,-25.4,4.5,54)],'teal','Aperture plate');
    const dump=component('dump','Parked above axis',0,-93,0);
    solid(dump,[box(4,28,30),box(5,3,31,0,14.5),box(5,3,31,0,-14.5)].map(g=>g.rotateY(-.68).translate(7,0,24)),'graphite','Interceptor');
    solid(dump,box(.8,28,30,2.4).rotateY(-.68).translate(7,0,24),'bronze','Interceptor');
    const source=component('source','Upstream end',370);
    solid(source,[tube(.6,6,B.from,77),tube(.6,10,77,80),tube(.6,9,80,89)],'copper','Source head');
    solid(source,[tube(8,13,89,320),tube(13,16,90,94),tube(13,16,98,101),tube(13,16,184,199),tube(13,17,300,305)],'steel','Source tube');
    solid(source,[tube(13,16,200,245),tube(13,16,246,285),tube(10,18,320,327)],'bronze','Source tube');
    solid(source,[tube(7,12,327,353),tube(7,14,353,358)],'blue','Source tube');
    const plasma=component('plasma','Between source and sample',0);
    solid(plasma,alongX(B.r,B.to,B.from),'plasma','Hydrogen column');
    const target=component('target','Exposure position',-195);
    solid(target,box(1,12,12,B.to-.5),'tungsten','Test sample',V(45,0,0));
    solid(target,[box(6,16,16,B.to-4),alongX(10,-82,B.to-7)],'copper','Cooling block',V(22,0,0));
    solid(target,[alongX(7,-240,-82),alongX(12,-96,-85),alongX(10,-102,-96),alongX(10,-214,-190)],'steel','Manipulator');
    solid(target,[tube(7,9,-174,-105),tube(7,10,-84,-82)],'teal','Manipulator');
    // Cropped pump risers outside the bore. The centre take-off uses the rear clearance.
    function elbow(radius,r,frame){
      return [r,r-1].map((rad,i)=>{
        const g=at(new THREE.TorusGeometry(radius,rad,32,32,Math.PI/2),frame);
        if(i){const ix=g.index.array;for(let k=0;k<ix.length;k+=3)[ix[k],ix[k+1]]=[ix[k+1],ix[k]];g.computeVertexNormals()}
        return g;
      });
    }
    for(const i of [0,1,2]){
      const pc=component('pumps',labels[i]+' outlet',(i-1)*150,142,50);
      const mid=i===1, x=mid?221:outlets[i].x, r=outlets[i].bore+1;
      const theta=outlets[1].angle*DEG,y=mid?58*Math.cos(theta):0,z=58*Math.sin(theta);
      const start=mid?z+10:D.chambers[i][2]+1.5;
      if(mid){
        // The narrow pipe runs between radial sight lines in the warm bore.
        const arcIn=elbow(6.5,r,basis(V(-1,0,0),Y,V(0,0,-1),V(18.5,51.5,0)));
        const arcOut=elbow(10,r,basis(V(0,0,-1),X,V(0,-1,0),V(x-10,y,start)));
        solid(pc,[...arcIn.map(g=>g.rotateX(theta)),tube(3,4,18.5,x-10).translate(0,y,z),...arcOut],'steel2','Exhaust duct');
      }
      solid(pc,[ring(r-1,r,143-start,[],24).translate(x,y,start),ring(r,r+3,4,[],24).translate(x,y,126),ring(r,r+3,4,[],24).translate(x,y,139)],'steel2','Exhaust duct');
      solid(pc,[radialTube(r-1,r,y+24,y+98,x).translate(0,0,167),radialTube(r,r+3,y+94,y+98,x).translate(0,0,167)],'blue','Exhaust duct');
      solid(pc,elbow(24,r,basis(V(0,-1,0),Z,V(-1,0,0),V(x,y+24,143))),'steel','Exhaust duct');
    }
    const teac=component('teac','Analysis station',-420);
    for(let i=0;i<8;i++){
      const g=panel(T.r-2,T.r,[2,6].includes(i)?13:9,28);
      solid(teac,g.rotateY(-Math.PI/2).rotateZ(i*Math.PI/4).translate(T.x,0,0),'steel2','Analysis chamber');
    }
    solid(teac,[upright(61,28,5,T.x),upright(61,-34,6,T.x),
      new THREE.SphereGeometry(55,56,20,0,Math.PI*2,0,Math.PI/2).scale(1,.48,1).rotateX(Math.PI/2).translate(T.x,0,33)],'steel2','Analysis chamber');
    solid(teac,[upright(18,57,6,T.x),upright(14,63,7,T.x),upright(17,70,3,T.x)],'steel','Analysis chamber');
    for(let i=0;i<8;i++){
      if(i===2||i===6)continue;
      const a=i*Math.PI/4;
      solid(teac,[radialTube(9,11,58,63),radialTube(9,14,63,66)].map(g=>g.rotateZ(a).translate(T.x,0,0)),'steel','Analysis chamber');
      solid(teac,cylinder(9,1).translate(0,64,0).rotateZ(a).translate(T.x,0,0),'glass','Analysis chamber');
    }
    solid(teac,[tube(10,14,-437,-336),tube(14,18,-430,-426),tube(14,18,-341,-336),tube(12,16,-220,-191)],'blue','Transfer bellows');
    solid(teac,seq(32,i=>tube(14,16,-425+i*2.6,-424+i*2.6)),'steel','Transfer bellows');
    const bed=component('rails','Magnet trolley',0,0,-164);
    const inner=component('rails','Vessel track',0,0,-210);
    for(const s of [-1,1]){
      const y=s*94;
      solid(bed,[box(410,13,12,0,y,R.z+10),box(410,8,4,0,y,R.z+18),box(244,16,12,0,y,R.z+26)],'blue','Rail bed');
      for(const x of [-99,99]){
        solid(bed,[box(18,15,40,x,y,-107),box(20,25,5,x,y,-125),...(s===1?[box(14,170,10,x,0,-126)]:[])],'steel2','Rail bed');
        solid(bed,box(13,18,4,x,y,-143),'bronze','Rail bed');
      }
      // Only slender rails pass through the warm bore, between the lower port tubes.
      solid(inner,box(268,4,3,0,s*19,-55),'graphite','Rail bed');
      for(const [a,b] of [[R.left,-134],[134,R.right]]){
        const len=b-a,c=(a+b)/2;
        solid(inner,[box(len,8,10,c,s*33,-67),box(len,5,4,c,s*33,-60)],'graphite','Rail bed');
        solid(inner,box(len,4,3,c,s*33,-56.5),'copper','Rail bed');
        solid(inner,box(6,43,4,Math.sign(c)*137,s*19,-57),'blue','Rail bed');
      }
      for(const x of [-424,-339,-247,-155,155,245,342]){
        solid(inner,[box(8,8,82,x,s*33,-113),box(20,18,5,x,s*33,-156.5),
         box(6,6,95).rotateX(s*.54).translate(x,s*9,-113)],'blue','Rail bed');
      }
    }
    for(const x of [-424,-339,-247,-155,155,245,342]){
      const z=x<-361?-16:x<-210?-34:x>210?-16:x>0?-50:-45;
      solid(inner,[box(10,80,5,x,0,-53),box(10,20,z+51,x,0,(z-51)/2)],'steel2','Rail bed');
    }
    // Drop degenerate triangles at closed paths, once per shared buffer.
    const cleaned=new Set(),a0=new THREE.Vector3(),a1=a0.clone(),a2=a0.clone();
    rootGroup.traverse(m=>{
      if(!m.isMesh||cleaned.has(m.geometry))return;
      const g=m.geometry,p=g.attributes.position,ix=g.index?.array,out=[];
      cleaned.add(g);
      for(let j=0;j<(ix?.length??p.count);j+=3){
        const x=ix?ix[j]:j,y=ix?ix[j+1]:j+1,z=ix?ix[j+2]:j+2;
        a0.fromBufferAttribute(p,x);a1.fromBufferAttribute(p,y).sub(a0);a2.fromBufferAttribute(p,z).sub(a0);
        const area=a1.lengthSq()*a2.lengthSq();
        if(area-a1.dot(a2)**2>area*1e-9)out.push(x,y,z);
      }
      if(out.length!==(ix?.length??p.count))g.setIndex(out);
    });
    return {root:rootGroup,pieces};
  }
  root.MachineGeometry={build,D};
})(globalThis);
