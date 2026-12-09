import * as THREE from 'three'
import { CONFIG } from '../config.js'
import { LandscapeMesh, addPine, addBoulder, randomSource } from './Scenery.js'

// Geometry below is authored in metres at this lane width.
const MODEL_LANE_WIDTH=2.35
const LENGTH=24, SECTIONS=8, PERIOD=LENGTH*SECTIONS
const wave=(s,n)=>Math.sin(s*2*Math.PI*n/PERIOD)

function vergeY(x,s) {
  const side=Math.sign(x), w=Math.abs(x)
  if(w<5.3) return -.065
  const low=(side>0?-.33:.22)*(w-5.3)
  const shape=(wave(s+side*20,2)*.27+wave(s-side*7,6)*.16)
  return -.065+low+Math.min(8,w-5.3)*shape+Math.max(0,w-13)*.10*wave(s,3)
}

function grass(b,x,y,z,rng) {
  const shade=rng()>.58?'#b0a974':'#8c9670'
  const h=.14+rng()*.29
  for(let i=0;i<3;i++) {
    const dx=(i-1)*.04
    b.tri([x+dx-.022,y,z],[x+dx+.035,y,z+.01],[x+dx+(i-1)*h*.37,y+h*(.6+rng()*.4),z-.08],shade)
  }
}

function roof(b,x,y,z,w,d,h,tint) {
  // Two concave roof slopes, broken into strips so the silhouette turns up at the eaves.
  const cuts=[-1,-.87,-.62,0,.62,.87,1]
  for(const side of [-1,1]) {
    for(let k=0;k<cuts.length-1;k++) {
      const tile=(frac,t)=>{
        const flare=Math.pow(Math.abs(frac),4)
        const sweep=(1-t)*.25+t*t*.66
        return [x+frac*(w*.5)*(1+.07*t), y+h*(1-t)+h*flare*sweep, z+side*d*.5*t]
      }
      for(let j=0;j<3;j++) {
        const t=j/3,u=(j+1)/3,a=cuts[k],c=cuts[k+1]
        b.quad(tile(a,t),tile(c,t),tile(c,u),tile(a,u),tint,(side>0?1.03:.8)+j*.055)
      }
      const lip1=tile(cuts[k],1), lip2=tile(cuts[k+1],1)
      const low1=[lip1[0],lip1[1]-.1,lip1[2]],low2=[lip2[0],lip2[1]-.1,lip2[2]]
      b.quad(lip1,lip2,low2,low1,'#b49b6e')
    }
  }
  b.box(x,y+h-.04,z,w*.91,.13,.12,'#586b5d')
}

function gate(b,z) {
  for(const x of [-4.1,4.1]) {
    b.box(x,-.04,z,.87,.27,.86,'#9d9d85')
    b.box(x,.21,z,.68,.35,.68,'#c7bd9d')
    b.column(x,.55,z,.27,.245,4.38,8,'#854f3a',.3927)
    b.column(x,.56,z,.28,.28,.22,8,'#554f41',.3927)
    for(const side of [-1,1]) {
      b.box(x+side*.34,3.96,z,.61,.16,.42,'#8c543e')
      b.box(x+side*.54,4.13,z,.68,.17,.46,'#86513c')
    }
    b.box(x,4.32,z,1.92,.19,.57,'#634a3c')
    b.box(x,4.65,z,2.2,.22,.78,'#a16b47')
    const xx=x*.85
    b.box(xx,2.11,z+.31,.49,1.71,.035,'#a84932')
    b.box(xx,3.66,z+.34,.51,.075,.05,'#d2af74')
    b.box(xx,2.17,z+.35,.51,.06,.045,'#d2af74')
    b.box(xx,2.57,z+.348,.052,.65,.035,'#d8b77d')
    b.box(xx,2.82,z+.35,.22,.04,.038,'#d8b77d')
    b.tri([xx-.245,2.12,z+.332],[xx-.035,1.92,z+.332],[xx+.015,2.12,z+.332],'#a84932')
    b.tri([xx+.015,2.12,z+.332],[xx+.20,1.91,z+.332],[xx+.245,2.12,z+.332],'#a84932')
  }
  b.box(0,3.88,z,8.9,.24,.48,'#8b533b')
  b.box(0,4.14,z,9.35,.27,.56,'#754735')
  b.box(0,4.39,z,9.8,.18,.54,'#a27248')
  b.box(0,4.57,z,10.06,.26,.70,'#654737')
  roof(b,0,4.83,z,10.34,1.74,.55,'#405e57')
  // A small bronze 山 seal is legible even when system CJK fonts are absent.
  b.box(0,3.80,z+.33,1.67,.69,.13,'#b38c5d')
  b.box(0,3.86,z+.415,1.55,.56,.06,'#34574e')
  b.box(0,3.98,z+.457,.56,.05,.021,'#e5ce93')
  for(const [xx,hh] of [[-.25,.21],[0,.31],[.25,.21]]) b.box(xx,4.0,z+.457,.047,hh,.021,'#e5ce93')
}

function lantern(b,x,z) {
  const y=-.03
  b.box(x,y,z,.67,.12,.65,'#99977e')
  b.box(x,y+.12,z,.44,.15,.43,'#b4b098')
  b.column(x,y+.25,z,.14,.12,.65,6,'#8a927c')
  b.box(x,y+.9,z,.53,.12,.51,'#a4a58b')
  b.box(x,y+1.02,z,.31,.32,.30,'#f7d083')
  for(const xx of [-.17,.17]) for(const zz of [-.16,.16]) b.box(x+xx,y+1.01,z+zz,.045,.37,.045,'#687364')
  b.box(x,y+1.37,z,.47,.08,.45,'#6a7969')
  roof(b,x,y+1.46,z,.74,.63,.20,'#65786b')
  b.column(x,y+1.66,z,.055,0,.14,6,'#697768')
}

function flags(b,x,z,rng) {
  const dir=Math.sign(x),h=2.1+rng()*.46
  b.column(x,-.04,z,.043,.031,h,5,'#867456')
  b.box(x+dir*.25,h-.12,z,.59,.043,.05,'#77674e')
  const xx=x+dir*.32, p=z+.025, w=.37
  b.quad([xx-w*.5,h-.1,p],[xx+w*.5,h-.1,p],[xx+w*.62,h-.98,p+.09],[xx-w*.32,h-.89,p+.09],'#b66545')
  b.tri([xx-w*.32,h-.89,p+.09],[xx+w*.62,h-.98,p+.09],[xx+w*.25,h-1.12,p+.13],'#af5a3e')
  b.box(xx,h-.59,p+.085,.05,.27,.015,'#ebc58a')
}

function floorPatch(b,x,z,y,w,h,tint,rng) {
  const pts=[[-.55,-.15],[-.35,-.52],[.26,-.5],[.55,-.13],[.42,.37],[-.31,.50]]
  const k=(rng()-.5)*.16
  const edges=pts.map(([a,v])=>[x+a*w+v*k,y,z+v*h])
  for(let i=0;i<6;i++) b.tri([x,y,z],edges[i],edges[(i+1)%6],tint)
}

function terrain(b,index,rng) {
  const origin=index*LENGTH, banks={}
  for(const side of [-1,1]) {
    const widths=[3.83,4.57,5.32,7.0,10.1,15.0,22,34,65]
    const moss=['#b5ac86','#a2a17c','#8f9a76','#839772','#809675','#849b7b','#849c80','#8caa8c']
    const vertices=[]
    for(let j=0;j<=8;j++) {
      const s=origin+j*3
      vertices.push(widths.map((w,k)=>{
        const variation=k===0?0:(k<3?.18:Math.min((w-4)*.12,1.6))
        const x=side*(w+variation*(.55*wave(s+side*k*11,9)+.45*wave(s+k*4,19)))
        return [x,vergeY(x,s),-j*3]
      }))
    }
    banks[side]=vertices
    for(let j=0;j<8;j++) for(let k=0;k<widths.length-1;k++) {
      const a=vertices[j][k],v=vertices[j][k+1],c=vertices[j+1][k+1],d=vertices[j+1][k]
      const s=.966+.052*rng()
      b.tri(a,v,c,moss[k],s);b.tri(c,d,a,moss[k],s+.012)
    }
  }
  // Sample the actual triangular banks for tree roots and their painted shadows.
  return (x,z)=>{
    if(Math.abs(x)<3.83) return -.012
    const grid=banks[Math.sign(x)], progress=Math.max(0,Math.min(7.9999,-z/3))
    const j=Math.floor(progress), t=progress-j, row=grid[j], next=grid[j+1]
    const edge=k=>row[k][0]*(1-t)+next[k][0]*t
    let k=0
    while(k<row.length-2 && Math.abs(x)>Math.abs(edge(k+1))) k++
    const a=row[k],v=row[k+1],d=next[k],c=next[k+1]
    // Interpolate on either side of the diagonal from a to c.
    const diag=a[0]*(1-t)+c[0]*t, center=a[1]*(1-t)+c[1]*t
    const right=Math.abs(x)>Math.abs(diag), bound=right?k+1:k
    const denom=edge(bound)-diag
    const u=Math.abs(denom)<.0001?0:(x-diag)/denom
    const boundY=(right?v[1]:a[1])*(1-t)+(right?c[1]:d[1])*t
    return center+(boundY-center)*u
  }
}

function treeShadow(b,x,z,h,ground) {
  const levels=[[0,.035],[.17,.035],[.23,.18],[.48,.075],[.47,.135],[.67,.048],[.66,.095],[.82,.028],[.81,.056],[1,0]]
  const point=(t,w)=>{
    const xx=x+h*(-.36*t+w), zz=z+h*(.52*t+w*.16)
    return [xx,ground(xx,zz)+.022,zz]
  }
  for(let i=1;i<levels.length;i++) {
    const [lo,lw]=levels[i-1],[hi,hw]=levels[i]
    b.quad(point(lo,-lw),point(lo,lw),point(hi,hw),point(hi,-hw),'#263b34')
  }
}

function makeSection(index) {
  const b=new LandscapeMesh(),shadows=new LandscapeMesh(),rng=randomSource(1823+index*1709)
  const ground=terrain(b,index,rng)
  b.quad([-3.86,-.013,0],[3.86,-.013,0],[3.86,-.013,-LENGTH],[-3.86,-.013,-LENGTH],'#ceb891')
  for(const side of [-1,1]) {
    // A continuous worn shoulder and overlapping cut stones support the track.
    b.quad([side*3.45,-.008,0],[side*3.86,-.008,0],[side*3.86,-.008,-LENGTH],[side*3.45,-.008,-LENGTH],'#c2ad88')
    for(let j=0;j<8;j++) {
      const z=-(j+.5)*3
      if(rng()>.26) b.box(side*(3.77+rng()*.045),-.072,z,.20+rng()*.10,.11+rng()*.07,1.9+rng()*.81,'#b6ac8f')
    }
  }
  for(let j=0;j<8;j++) for(const x of [-MODEL_LANE_WIDTH/2,MODEL_LANE_WIDTH/2]) {
    const z=-j*3-.92, w=.036
    b.quad([x-w,.002,z],[x+w,.002,z],[x+w*.75,.002,z-1.08],[x-w*.75,.002,z-1.05],'#e4cdaa')
  }
  for(let j=0;j<23;j++) {
    const atEdge=j<10, x=atEdge?(rng()<.5?-1:1)*(2.85+rng()*.80):(rng()-.5)*6.9
    floorPatch(b,x,-.45-rng()*(LENGTH-.9),-.003,.12+rng()*(atEdge?.61:.42),.12+rng()*.24,rng()<.4?'#c6b08a':'#d7c39e',rng)
  }
  for(const side of [-1,1]) {
    for(let j=0;j<36;j++) {
      const x=side*(4.15+rng()*10),zz=.4+rng()*23.2,y=ground(x,-zz)
      grass(b,x,y-.018,-zz,rng)
    }
    for(let j=0;j<8;j++) {
      const zz=1+rng()*22,x=side*(4.3+rng()*7),size=.18+rng()*(Math.abs(x)>5.6?1.2:.35)
      addBoulder(b,x,ground(x,-zz)-size*.12,-zz,size,rng)
    }
    for(let j=0;j<11;j++) {
      const zz=rng()*24,x=side*(7.65+rng()*24)
      const h=3.4+rng()*(Math.abs(x)>14?6.6:2.7)
      addPine(b,x,ground(x,-zz)-.05,-zz,h,rng)
      treeShadow(shadows,x,-zz,h,ground)
    }
  }
  if(index===0) {
    gate(b,-17)
    shadows.quad([-5.7,.009,-14.1],[3.20,.009,-14.1],[3.04,.009,-13.2],[-5.86,.009,-13.2],'#554531')
    for(const x of [-4.1,4.1]) shadows.quad([x-.19,.010,-17],[x+.19,.010,-17],[x-1.50,.010,-13.45],[x-1.86,.010,-13.45],'#554531')
    lantern(b,-4.32,-12.8);lantern(b,4.32,-12.8)
    flags(b,5.45,-19.4,rng)
  } else if(index===4) {
    lantern(b,4.55,-9); lantern(b,-4.55,-9)
    flags(b,-4.88,-17.0,rng);flags(b,-5.0,-19.5,rng)
  } else if(index===2 || index===6) {
    lantern(b,index===2?-4.4:4.4,-5.6)
    flags(b,index===2?4.9:-4.9,-14.8,rng)
  }
  const mesh=b.finish('山道 '+(index+1)), shade=shadows.finish('树影')
  shade.material.transparent=true
  shade.material.opacity=.19
  shade.material.depthWrite=false
  shade.renderOrder=1
  mesh.add(shade)
  return mesh
}

export function createRoad() {
  const group=new THREE.Group()
  group.name='三道拾薪古道'
  group.scale.x=CONFIG.laneWidth/MODEL_LANE_WIDTH
  const sections=Array.from({length:SECTIONS},(_,i)=>makeSection(i))
  group.add(...sections)
  function update(distance) {
    const d=((distance%PERIOD)+PERIOD)%PERIOD
    for(let i=0;i<sections.length;i++) {
      let z=d-i*LENGTH
      if(z>=LENGTH+10) z-=PERIOD
      if(z<10+LENGTH-PERIOD) z+=PERIOD
      sections[i].position.z=z
    }
  }
  update(0)
  return {group,update}
}
