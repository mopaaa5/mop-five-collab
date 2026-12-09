import * as THREE from 'three'

// Each landscape layer or road section is one static, vertex-coloured mesh.
// The shared geometry builder keeps the foliage, cliffs and buildings inexpensive.
const swatches = new Map()
function color(value) {
  if (!swatches.has(value)) swatches.set(value, new THREE.Color(value))
  return swatches.get(value)
}

export class LandscapeMesh {
  constructor() {
    this.points = []
    this.colors = []
  }
  tri(a, b, c, tint, shade = 1) {
    const rgb = color(tint)
    this.points.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) this.colors.push(rgb.r * shade, rgb.g * shade, rgb.b * shade)
  }
  quad(a, b, c, d, tint, shade = 1) {
    this.tri(a, b, c, tint, shade)
    this.tri(a, c, d, tint, shade)
  }
  box(x, y, z, w, h, d, tint) {
    const x0 = x-w/2, x1 = x+w/2, z0 = z-d/2, z1 = z+d/2, top = y+h
    this.quad([x0,y,z1],[x1,y,z1],[x1,top,z1],[x0,top,z1],tint,.86)
    this.quad([x1,y,z1],[x1,y,z0],[x1,top,z0],[x1,top,z1],tint,1.03)
    this.quad([x0,y,z0],[x0,y,z1],[x0,top,z1],[x0,top,z0],tint,.64)
    this.quad([x1,y,z0],[x0,y,z0],[x0,top,z0],[x1,top,z0],tint,.74)
    this.quad([x0,top,z0],[x0,top,z1],[x1,top,z1],[x1,top,z0],tint,1.18)
  }
  column(x,y,z,r1,r2,h,n,tint,phase=0) {
    const point = (i,r,yy) => [x+r*Math.cos(phase+i*2*Math.PI/n),yy,z+r*Math.sin(phase+i*2*Math.PI/n)]
    for (let i=0;i<n;i++) {
      const a = point(i,r1,y), b = point(i+1,r1,y), c = point(i+1,r2,y+h), d = point(i,r2,y+h)
      this.quad(a,b,c,d,tint,.83+.18*Math.cos((i+.5)*2*Math.PI/n+phase+.3))
      if (r2>0) this.tri(d,c,[x,y+h,z],tint,1.1)
    }
  }
  finish(name, fog = true) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.points,3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors,3))
    g.computeBoundingSphere()
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog}))
    mesh.name = name
    this.points = this.colors = null
    return mesh
  }
}

export function randomSource(seed) {
  let value = seed >>> 0
  return () => ((value = (Math.imul(value,1664525)+1013904223) >>> 0) / 4294967296)
}

export function addPine(b,x,y,z,height,rng,far=false) {
  const radius = height*(.17+rng()*.045)
  const trunk = far ? '#627d70' : '#6f6752'
  const palette = far ? ['#708d7d','#789382','#839b89'] : ['#355e51','#436b58','#587962']
  b.column(x,y,z,height*.039,height*.017,height*.78,5,trunk,.2)
  // Irregular branch skirts overlap, leaving a little of the central trunk exposed.
  const lean=(rng()-.5)*radius*.55, phase=rng()*6.28
  for(let level=0;level<4;level++) {
    const bottom=.19+level*.15, top=Math.min(1,bottom+.36)
    const r=radius*(1-level*.195)
    const cx=x+lean*(bottom-.19), tip=[x+lean*top,y+height*(level===3?1:top),z]
    const ring=[]
    for(let i=0;i<7;i++) {
      const a=i*Math.PI*2/7+phase+level*.39, rr=r*(.82+.26*rng())
      ring.push([cx+rr*Math.cos(a),y+height*(bottom+.045*rng()),z+rr*Math.sin(a)])
    }
    for(let i=0;i<7;i++) {
      const j=(i+1)%7
      const shade=.89+.19*Math.cos((i+.5)*6.28/7+phase+level*.39)
      b.tri(ring[i],ring[j],tip,palette[Math.min(2,Math.floor(level*.75))],shade)
      b.tri(ring[j],ring[i],[cx,y+height*(bottom+.035),z],palette[0],.7)
    }
  }
}

export function addBoulder(b,x,y,z,size,rng,palette=['#8f9480','#a7a997','#b9baa7']) {
  const n=6, a0=rng()*2, ring=[],upper=[]
  for(let i=0;i<n;i++) {
    const a=a0+i*2*Math.PI/n, r=(.79+rng()*.32)*size
    ring.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r*.74])
    upper.push([x+Math.cos(a+.16)*r*(.48+rng()*.15),y+size*(.5+rng()*.21),z+Math.sin(a+.16)*r*.46])
  }
  for(let i=0;i<n;i++) {
    const j=(i+1)%n
    b.quad(ring[i],ring[j],upper[j],upper[i],palette[i%2],.89+.12*Math.cos(a0+i))
    b.tri(upper[i],upper[j],[x+.11*size,y+size*.76,z],palette[2],.96+.07*rng())
  }
}

function silhouette(x, profile) {
  let i=1
  while(i<profile.length && x>profile[i][0]) i++
  if(i===profile.length) return profile[i-1][1]
  if(i===0) return profile[0][1]
  const [a,h]=profile[i-1],[b,k]=profile[i]
  return h+(k-h)*Math.max(0,Math.min(1,(x-a)/(b-a)))
}

function mountainLayer(z,profile,tints,seed,name) {
  const rng=randomSource(seed), b=new LandscapeMesh(), crest=[],spine=[],feet=[]
  // Preserve the distinct summits while introducing small chipped edges along each ridge.
  for(let i=1;i<profile.length;i++) {
    const [x0,y0]=profile[i-1], [x1,y1]=profile[i], pieces=Math.max(1,Math.ceil((x1-x0)/5))
    for(let j=0;j<pieces;j++) {
      const t=j/pieces, x=x0+(x1-x0)*t, h=y0+(y1-y0)*t+(j?(rng()-.5)*2.4:0)
      crest.push([x,h*.80,z-rng()*2])
      spine.push([x+(rng()-.5)*5, h*(.33+rng()*.20)-1,z+4+rng()*7])
      feet.push([x+(rng()-.5)*3,-16,z+13+rng()*5])
    }
  }
  const [x,h]=profile[profile.length-1]
  crest.push([x,h*.80,z]);spine.push([x,h*.44,z+8]);feet.push([x,-16,z+16])
  for(let i=0;i<crest.length-1;i++) {
    const high=crest[i+1][1]>crest[i][1]
    const side=high?tints[2]:tints[0], inner=high?tints[1]:tints[2]
    b.tri(crest[i],crest[i+1],spine[i+1],side,.98+rng()*.04)
    b.tri(crest[i],spine[i+1],spine[i],inner,.985+rng()*.03)
    b.quad(spine[i],spine[i+1],feet[i+1],feet[i],tints[3],.98+rng()*.04)
  }
  return b.finish(name,false)
}

function addCloud(b,x,y,z,w,h) {
  const top=[[0,.18],[.13,.21],[.17,.43],[.29,.40],[.36,.77],[.45,.82],[.49,1],[.63,.95],[.69,.73],[.78,.72],[.83,.46],[.92,.42],[1,.23]]
  const bot=[[0,.18],[.13,.08],[.17,.05],[.29,.05],[.36,0],[.45,.04],[.49,.02],[.63,.03],[.69,.12],[.78,.11],[.83,.17],[.92,.17],[1,.23]]
  const p=([a,v])=>[x+(a-.5)*w,y+v*h,z]
  for(let i=0;i<top.length-1;i++) b.quad(p(top[i]),p(top[i+1]),p(bot[i+1]),p(bot[i]),'#fcf1d8')
}

function skyDome() {
  const geometry = new THREE.SphereGeometry(300,24,14)
  const material = new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{
      horizon:{value:new THREE.Color('#f2dfbc')}, middle:{value:new THREE.Color('#ede6cc')},
      zenith:{value:new THREE.Color('#9cc3be')}, sunColor:{value:new THREE.Color('#ffe99e')},
      glow:{value:new THREE.Color('#f6bc7d')}
    },
    vertexShader:`varying vec3 skyRay;
      void main(){skyRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 skyRay;
      uniform vec3 horizon,middle,zenith,sunColor,glow;
      void main(){
        vec3 dir=normalize(skyRay);
        vec3 sky=mix(horizon,middle,smoothstep(-.06,.14,dir.y));
        sky=mix(sky,zenith,smoothstep(.03,.53,dir.y));
        float r=distance(dir,normalize(vec3(.143,.168,-1.)));
        sky=mix(sky,glow,.27*exp(-r*r*53.));
        sky=mix(sky,sunColor,1.-smoothstep(.047,.049,r));
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name='晨光与日轮'
  mesh.renderOrder=-10
  mesh.frustumCulled=false
  return mesh
}

export function createScenery() {
  const group=new THREE.Group()
  group.name='青崖群峰'
  group.add(skyDome())
  const cloud=new LandscapeMesh()
  for(const c of [[-102,50,-217,59,5],[-56,36,-215,35,3],[54,50,-220,51,5],[91,35,-200,38,2.5],[142,44,-210,36,4],[-7,57,-221,27,2.8],[-139,38,-195,36,2]]) addCloud(cloud,...c)
  group.add(cloud.finish('高空流云',false))
  const far=[[-250,26],[-155,32],[-119,52],[-97,37],[-79,62],[-66,44],[-56,51],[-33,35],[-21,40],[-1,18],[13,24],[32,17],[57,41],[72,37],[91,57],[100,47],[113,55],[151,28],[250,37]]
  const mid=[[-190,21],[-98,33],[-74,26],[-61,47],[-50,36],[-43,40],[-40,37],[-36,41],[-31,30],[-25,27],[-21,20],[-15,23],[-5,11],[2,8],[10,13],[23,10],[35,23],[39,30],[45,28],[52,41],[55,39],[59,44],[66,32],[77,28],[85,37],[101,28],[190,23]]
  const near=[[-170,16],[-87,25],[-66,20],[-51,32],[-46,28],[-40,27],[-33,21],[-27,22],[-22,15],[-16,14],[-9,5],[5,2],[14,3],[22,9],[29,8],[34,15],[43,20],[47,17],[55,22],[74,17],[94,26],[170,16]]
  group.add(mountainLayer(-190,far,['#a5b9ae','#bec8b5','#b4c3b3','#c5cdb9'],12,'远峰'))
  group.add(mountainLayer(-125,mid,['#819e94','#adbdab','#98aea0','#abbca6'],34,'层峦'))
  group.add(mountainLayer(-92,near,['#688d83','#9baf97','#809f91','#9caf96'],77,'山腰'))
  const distantWood=new LandscapeMesh(), rng=randomSource(81)
  for(let i=0;i<128;i++) {
    const x=rng()*158-79
    if(Math.abs(x)<12) continue
    const h=silhouette(x,near)
    addPine(distantWood,x,h*.45-1,-83+rng()*2,1.4+rng()*3.2,rng,true)
  }
  group.add(distantWood.finish('远山林线',false))
  const birds=new LandscapeMesh()
  for(const [x,y,z,s] of [[-10,15,-69,.72],[-8.7,15.5,-71,.60],[-7.6,14.7,-71,.42],[19,19,-74,.48],[20.2,18.5,-75,.35]]) {
    birds.tri([x-s,y+s*.19,z],[x-s*.3,y+s*.25,z],[x,y,z],'#71877c')
    birds.tri([x,y,z],[x+s*.33,y+s*.34,z],[x+s*.88,y+s*.43,z],'#71877c')
  }
  group.add(birds.finish('归鸟',false))
  return group
}
