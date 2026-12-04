/* Le Palais de la mémoire vivante · La Nuit de l’Info 2026 */
(function () {
  'use strict';

  var THREE = null, OrbitControls = null, RoomEnvironment = null, mergeGeometries = null;
  var S = null;               // état de la scène (null tant qu'elle n'est pas construite)
  var running = false;
  var raf = 0;
  var libsPromise = null;

  var GOLD = 0xf5c451, CYAN = 0x38bdf8, IVORY = 0xf2ede3, NIGHT = 0x070a1f;
  var ROMAN = ['I', 'II', 'III', 'IV'];
  var $ = function (s) { return document.querySelector(s); };
  function api() { return window.Musee; }

  /* ------------------------------------------------------------------
     Chargement des bibliothèques (une seule fois)
     ------------------------------------------------------------------ */

  function loadLibs() {
    if (THREE) return Promise.resolve();
    if (libsPromise) return libsPromise;
    libsPromise = Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
      import('three/addons/environments/RoomEnvironment.js'),
      import('three/addons/utils/BufferGeometryUtils.js')
    ]).then(function (m) {
      THREE = m[0];
      OrbitControls = m[1].OrbitControls;
      RoomEnvironment = m[2].RoomEnvironment;
      mergeGeometries = m[3].mergeGeometries;
    }).catch(function (e) {
      libsPromise = null;
      throw e;
    });
    return libsPromise;
  }

  var webglChecked = null;
  function webglOK() {
    if (webglChecked !== null) return webglChecked;
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl');
      webglChecked = !!gl;
      var lose = gl && gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    } catch (e) { webglChecked = false; }
    return webglChecked;
  }

  /* ------------------------------------------------------------------
     Aléatoire déterministe
     ------------------------------------------------------------------ */

  function rng(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6d2b79f5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Parts() { this.p = { gold: [], ivory: [], glow: [], dark: [] }; }

  Parts.prototype.add = function (geo, key, pos, rot, scl) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    if (g.getAttribute('uv1')) g.deleteAttribute('uv1');
    var s = scl === undefined ? 1 : scl;
    var sv = Array.isArray(s) ? new THREE.Vector3(s[0], s[1], s[2]) : new THREE.Vector3(s, s, s);
    var m = new THREE.Matrix4().compose(
      pos ? new THREE.Vector3(pos[0], pos[1], pos[2]) : new THREE.Vector3(),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0)),
      sv
    );
    g.applyMatrix4(m);
    this.p[key].push(g);
  };

  Parts.prototype.addMatrix = function (geo, key, matrix) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    g.applyMatrix4(matrix);
    this.p[key].push(g);
  };

  Parts.prototype.rod = function (a, b, r, key) {
    var dir = new THREE.Vector3().subVectors(b, a);
    var len = dir.length();
    if (len < 1e-5) return;
    var geo = new THREE.CylinderGeometry(r, r, len, 8, 1);
    var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    var mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    this.addMatrix(geo, key, new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)));
  };

  function V(x, y, z) { return new THREE.Vector3(x, y, z); }

  var BUILDERS = {
    turbine: function(P){
      P.add(new THREE.CylinderGeometry(.22,.36,2.3,24),'ivory');
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7;
        P.add(new THREE.SphereGeometry(1,16,8),'gold',[Math.cos(a)*.64,0,Math.sin(a)*.64],[.4,-a,.2],[.7,.09,.24]);
      }
      for(let i=0;i<9;i++) P.add(new THREE.IcosahedronGeometry(.045,0),'glow',[.4*Math.sin(i),1.15,.5*Math.cos(i)]);
      for(let i=0;i<6;i++) P.add(new THREE.BoxGeometry(.09,.04,.7),'ivory',[(i-2.5)*.15,1,0]);
      for(let i=0;i<5;i++) P.add(new THREE.TorusGeometry(.7+i*.12,.025,8,48),'glow',[0,i*.3-.7,0],[1.36,0,.1*i]);
    },
    helix: function (P) {
      for(const x of [-.34,.34]) P.add(new THREE.TorusGeometry(.27,.07,8,24),'gold',[x,.2,.8]);
      for (var k = 0; k < 2; k++) {
        var pts = [];
        for (var i = 0; i <= 60; i++) {
          var t = (i / 60) * Math.PI * 4 + k * Math.PI;
          pts.push(V(Math.cos(t) * 0.6, (i / 60) * 3 - 1.5, Math.sin(t) * 0.6));
        }
        P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.08, 8, false), 'gold');
      }
      for (var j = 1; j < 15; j++) {
        var t2 = (j / 15) * Math.PI * 4, y = (j / 15) * 3 - 1.5;
        P.rod(V(Math.cos(t2) * 0.6, y, Math.sin(t2) * 0.6), V(Math.cos(t2 + Math.PI) * 0.6, y, Math.sin(t2 + Math.PI) * 0.6), 0.04, j % 4 === 0 ? 'glow' : 'ivory');
      }
    },
    hex: function (P) {
      var size = 0.34;
      for (var q = -2; q <= 2; q++) {
        for (var r = -2; r <= 2; r++) {
          var s = -q - r, ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
          if (ring < 1 || ring > 2) continue;
          var x = size * Math.sqrt(3) * (q + r / 2), y = size * 1.5 * r;
          var dz = -(x * x + y * y) * 0.06;
          P.add(new THREE.CylinderGeometry(size * 0.95, size * 0.95, 0.06, 6), 'gold', [x, y, dz], [Math.PI / 2, Math.PI / 6, 0]);
        }
      }
      P.add(new THREE.SphereGeometry(0.1, 12, 8), 'glow', [0, 0, 1.4]);
      P.rod(V(0, 0, 1.4), V(-0.9, -0.6, 0), 0.025, 'ivory');
      P.rod(V(0, 0, 1.4), V(0.9, -0.6, 0), 0.025, 'ivory');
      P.rod(V(0, 0, 1.4), V(0, 1.1, 0), 0.025, 'ivory');
      for (var l = 0; l < 5; l++) {
        P.add(new THREE.BoxGeometry(2.6 - l * 0.15, 0.015, 1.6 - l * 0.1), 'ivory', [0, -1.35 - l * 0.08, -0.4], [0, Math.PI / 4, 0]);
      }
    },
    target: function (P) {
      for(let half=0;half<2;half++) P.add(new THREE.SphereGeometry(1.06,10,5,0,Math.PI*2,half*Math.PI/2,Math.PI/2),'ivory');
      const shell=new THREE.IcosahedronGeometry(1.1,0),pts=shell.attributes.position;
      for(let i=0;i<pts.count;i+=3){for(let j=0;j<3;j++) P.rod(V(0,0,0).fromBufferAttribute(pts,i+j),V(0,0,0).fromBufferAttribute(pts,i+(j+1)%3),.025,'ivory');}shell.dispose();
      const ribbon=Array.from({length:42},(_,i)=>V(Math.cos(i*.4)*.48,i*.037-.76,Math.sin(i*.4)*.48));
      P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbon),64,.075,8,false),'glow');
      for(let i=0;i<3;i++) P.add(new THREE.OctahedronGeometry(.27),'gold',[Math.cos(i*2.1)*1.25,.2,Math.sin(i*2.1)*1.25],null,[1,1.4,.45]);
    },
    drops: function (P) {
      P.add(new THREE.CylinderGeometry(.87,.65,.13,32),'gold',[0,-1.58,0]);
      P.add(new THREE.BoxGeometry(1.9,.06,1.3),'gold',[0,1.2,0],[.18,0,0]);
      var nodes = [];
      for (var x = 0; x < 3; x++) for (var y = 0; y < 2; y++) for (var z = 0; z < 3; z++) nodes.push(V(x * 0.6 - 0.6, y * 0.6 + 0.2, z * 0.6 - 0.6));
      nodes.forEach(function (a, i) {
        P.add(new THREE.SphereGeometry(0.1, 12, 8), 'gold', [a.x, a.y, a.z]);
        nodes.forEach(function (b, j) { if (j > i && a.distanceTo(b) < 0.61) P.rod(a, b, 0.03, 'ivory'); });
      });
      [[-0.5, -0.9, 0], [0, -1.25, 0.25], [0.5, -0.95, -0.1]].forEach(function (p) {
        P.add(new THREE.SphereGeometry(0.17, 16, 12), 'glow', p, null, [1, 1.35, 1]);
        P.add(new THREE.ConeGeometry(0.12, 0.25, 12), 'glow', [p[0], p[1] + 0.28, p[2]]);
      });
      P.add(new THREE.SphereGeometry(0.3, 20, 14), 'gold', [1.3, 1.3, 0]);
      P.add(new THREE.TorusGeometry(0.45, 0.02, 6, 40), 'gold', [1.3, 1.3, 0]);
    },
    basalt: function (P, r) {
      for(let i=0;i<3;i++) P.rod(V(i*.43-.45,1.9,0),V(i*.43-.45,.95,.1),.014,'ivory');
      P.add(new THREE.TorusGeometry(.75,.055,8,36),'ivory',[0,1.95,0],[Math.PI/2,0,0]);
      var spots = [[0, 0], [0.62, 0], [-0.62, 0], [0.31, 0.54], [-0.31, 0.54], [0.31, -0.54], [-0.31, -0.54]];
      spots.forEach(function (s) {
        var h = 0.9 + r() * 1.3;
        P.add(new THREE.CylinderGeometry(0.3, 0.3, h, 6), 'dark', [s[0], h / 2 - 1, s[1]]);
        P.add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6), 'gold', [s[0], h - 1 + 0.03, s[1]]);
        P.add(new THREE.OctahedronGeometry(0.1), 'glow', [s[0] + (r() - 0.5) * 0.2, -0.6 + r() * h * 0.6, s[1] + 0.31]);
      });
      for (var b = 0; b < 5; b++) P.add(new THREE.SphereGeometry(0.06 + r() * 0.05, 10, 8), 'ivory', [(r() - 0.5) * 1.4, 1.2 + r() * 0.6, (r() - 0.5) * 1.4]);
    },
    triangle: function (P) {
      var v = [0, 1, 2].map(function (i) { var a = (i / 3) * Math.PI * 2 + Math.PI / 2; return V(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0); });
      v.forEach(function (p) {
        P.add(new THREE.CylinderGeometry(0.27, 0.27, 0.18, 3), 'gold', [p.x, p.y, p.z], [Math.PI / 2, 0, 0]);
        P.add(new THREE.BoxGeometry(0.7, 0.02, 0.22), 'ivory', [p.x, p.y, p.z - 0.1]);
      });
      for (var i = 0; i < 3; i++) {
        var a = v[i], b = v[(i + 1) % 3];
        P.rod(a, b, 0.018, 'glow');
        P.rod(V(a.x, a.y, 0.08), V(b.x, b.y, 0.08), 0.012, 'glow');
      }
      for(let line=0;line<8;line++){
        const x=(line-3.5)*.42, row=[];
        for(let j=0;j<=12;j++){const z=(j-6)*.24;row.push(V(x,-1.65+.12*Math.cos(4*Math.hypot(x,z)),z));}
        P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(row),14,.012,4,false),'ivory');
        P.rod(V(-1.6,-1.68,x),V(1.6,-1.68,x),.01,'ivory');
      }
      var pts = [];
      for (var k = 0; k <= 50; k++) pts.push(V(-2 + k * 0.08, Math.sin(k * 0.5) * 0.18 * Math.exp(-Math.pow((k - 25) / 16, 2)), -0.4));
      P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, 0.02, 6, false), 'gold');
    },
    tokamak: function (P) {
      P.add(new THREE.TorusGeometry(1, 0.2, 20, 80), 'glow', null, [Math.PI / 2, 0, 0]);
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        P.add(new THREE.TorusGeometry(0.46, 0.06, 8, 28), 'gold', [Math.cos(a), 0, Math.sin(a)], [0, -a, 0], [1, 1.25, 1]);
      }
      for(let j=0;j<6;j++) P.add(new THREE.CylinderGeometry(1.45,1.45,.38,12,1,true,j*Math.PI/3,.92),'ivory',[0,-.45,0]);
      P.add(new THREE.CylinderGeometry(1.7, 1.7, 0.08, 48), 'dark', [0, -0.85, 0]);
    },
    chip: function (P, r) {
      for(let j=0;j<3;j++) P.add(new THREE.BoxGeometry(1.8-j*.07,.09,1.8-j*.07),'dark',[0,-j*.13,0]);
      for (var i = 0; i < 7; i++) {
        var o = -0.75 + i * 0.25;
        P.add(new THREE.BoxGeometry(0.06, 0.04, 0.3), 'gold', [o, -0.02, 1.02]);
        P.add(new THREE.BoxGeometry(0.06, 0.04, 0.3), 'gold', [o, -0.02, -1.02]);
        P.add(new THREE.BoxGeometry(0.3, 0.04, 0.06), 'gold', [1.02, -0.02, o]);
        P.add(new THREE.BoxGeometry(0.3, 0.04, 0.06), 'gold', [-1.02, -0.02, o]);
      }
      P.add(new THREE.BoxGeometry(0.9, 0.08, 0.9), 'gold', [0, 0.13, 0]);
      for (var k = 0; k < 9; k++) {
        var h = 0.15 + r() * 0.9;
        P.add(new THREE.BoxGeometry(0.05, h, 0.05), 'glow', [-0.36 + k * 0.09, 0.17 + h / 2, 0]);
      }
    },
    bottle: function (P) {
      P.add(new THREE.TorusKnotGeometry(.77,.13,80,8,2,3),'ivory');
      for(let j=0;j<5;j++) P.add(new THREE.TorusGeometry(1.25,.065,8,14,1.05),j%2?'glow':'gold',null,[.5,.3,j*1.257]);
      for(let i=0;i<16;i++) P.add(new THREE.IcosahedronGeometry(.05+i*.003,1),'glow',[Math.sin(i*2.4)*.45,-.25-i*.08,Math.cos(i*2.4)*.45]);
    },
    artha: function (P) {
      for(const x of [-.54,.54]){P.add(new THREE.TorusGeometry(.46,.065,8,32),'gold',[x,.4,0],null,[1,.65,1]);P.rod(V(x*1.8,.4,0),V(x*1.8,.2,-.9),.045,'ivory');}
      P.add(new THREE.CylinderGeometry(.11,.11,.14,12),'dark',[.88,.52,.09],[Math.PI/2,0,0]);
      P.rod(V(-.13,.43,0),V(.13,.43,0),.045,'ivory');
      for(let i=0;i<3;i++) P.add(new THREE.TorusGeometry(.13+i*.08,.025,6,32),'glow',[0,.2-i*.28,.1+i*.25],[1,0,0]);
      for(let i=0;i<15;i++) P.add(new THREE.IcosahedronGeometry(.065),'gold',[(i%5-2)*.22,-.87,Math.floor(i/5)*.22]);
    },
    barcode: function (P) {
      P.add(new THREE.OctahedronGeometry(.85),'ivory');
      for(let i=0;i<3;i++) P.add(new THREE.TorusGeometry(1+i*.13,.03,8,64),['gold','glow','ivory'][i],[0,i*.28-.28,0],[1.22,0,.15*i]);
      for(let i=0;i<9;i++){const a=i*2.4,p=V(Math.cos(a)*1.45,Math.sin(a*2)*.8,Math.sin(a)*1.45);P.rod(V(0,0,0),p,.018,'ivory');P.add(new THREE.IcosahedronGeometry(.11),'gold',p.toArray());}
    },
    monolith: function (P) {
      P.add(new THREE.BoxGeometry(0.6, 2, 0.2), 'dark');
      P.add(new THREE.BoxGeometry(0.42, 1.6, 0.02), 'glow', [0, 0, 0.11]);
      P.add(new THREE.OctahedronGeometry(0.16), 'gold', [0, 1.35, 0]);
      P.add(new THREE.TorusGeometry(0.42, 0.015, 6, 40), 'gold', [0, 1.35, 0], [Math.PI / 2, 0, 0]);
    }
  };


  const TAU = Math.PI * 2;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const smooth = (rate, seconds) => 1 - Math.exp(-rate * seconds);
  const roomNames = ['Génie & invention', 'Le vivant', 'Les collectifs', 'Les hasards heureux'];
  const shortTitles = {jwst:'Les miroirs de Webb', artha:'Voir avec le dos', lisa:'Écouter l’espace', ocean:'Le fleuve filtré', eau:'Boire l’air', basalte:'Le souffle du basalte', off:'La table citoyenne', vaccin:'Un vaccin sur mesure', ia:'La puce frugale', crispr:'Les ciseaux du vivant', petase:'La seconde vie du plastique', fusion:'Le feu captif'};
  const inspectRadius = 3.95, hintRadius = 4.1, returnRadius = 4.9;
  // Une seule nef, symétrique par rapport à x = 0 : chaque côté repose sur la même colonnade.
  const nave = { inner: 8.9, outer: 11.65, capital: 7.45, foot: 7.91 };
  const vault = { spring: 7.36, crown: 13.56, span: nave.inner,
    firstBay: 16, bayPitch: 6.2, bays: 10, domeZ: 12, domeRadius: 12.8, domeBase: 6.8, domeRise: 8.32 };
  const stationOrder = ['jwst','artha','ocean','off','crispr','petase','fusion','ia','vaccin','basalte','eau','lisa'];
  const sign = a => a.future || a.visitor ? 1 : -1;
  const titleOf = a => shortTitles[a.id] || a.p.titre;
  const metallic = (color, metalness=.45, roughness=.38) => new THREE.MeshStandardMaterial({color,metalness,roughness});
  const unlit = color => new THREE.MeshBasicMaterial({color});
  const vector = () => new THREE.Vector3();
  function texture(width,height,paint){
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    paint(canvas.getContext('2d'),width,height);
    const result=new THREE.CanvasTexture(canvas);
    result.colorSpace=THREE.SRGBColorSpace;
    return result;
  }
  function marble(){
    const random=rng('obsidienne');
    return texture(512,512,(g,w,h)=>{
      g.fillStyle='#383d3b';g.fillRect(0,0,w,h);
      for(let i=0;i<16500;i++){
        g.fillStyle=random()>.48?'rgba(190,177,150,.16)':'rgba(0,0,0,.24)';
        g.fillRect(random()*w,random()*h,random()*2.4+.5,random()*2+.4);
      }
      for(let i=0;i<30;i++){
        let x=random()*w*1.8-w*.4,y=0;g.beginPath();g.moveTo(x,y);
        while(y<h){x+=(random()-.25)*22;y+=random()*15+5;g.lineTo(x,y);}
        g.lineWidth=random()*1.4+.3;g.strokeStyle='rgba(205,194,162,'+(.06+random()*.22)+')';g.stroke();
      }
      g.lineWidth=2;g.strokeStyle='#77705a';g.strokeRect(0,0,w,h);
    });
  }
  function inscription(parent,str,width,pos,color='#e8d4a6',floor=false){
    const tex=texture(1024,128,(g,w,h)=>{
      g.font='500 76px Georgia,serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(str,w/2,h/2,w-16);
    });
    const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide});
    const obj=new THREE.Mesh(new THREE.PlaneGeometry(width,width/8),m);obj.position.copy(pos);
    if(floor)obj.rotation.x=-Math.PI/2;
    parent.add(obj);return obj;
  }
  function put(parent,geo,mat,x,y,z){
    const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o;
  }
  function box(group,mat,x,y,z,w,h,d){return put(group,new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
  function cylinder(group,mat,x,y,z,top,bottom,height,sides=32){
    return put(group,new THREE.CylinderGeometry(top,bottom,height,sides),mat,x,y,z);
  }
  // Le décor immobile est regroupé par matériau une fois après sa construction.
  function bake(group, includeTransparent=false){
    const batches=new Map();
    for(const o of [...group.children]){
      if(!o.isMesh || (o.material.transparent && !includeTransparent)) continue;
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      o.updateMatrix();g.applyMatrix4(o.matrix);
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(g);group.remove(o);o.geometry.dispose();
    }
    for(const [material,geometries] of batches){
      group.add(new THREE.Mesh(mergeGeometries(geometries),material));
      geometries.forEach(g=>g.dispose());
    }
  }
  function palette(){
    const floor=metallic(0xaba894,.55,.32);
    floor.map=marble();floor.map.wrapS=floor.map.wrapT=THREE.RepeatWrapping;
    floor.map.repeat.set(8,25);
    return {floor,stone:metallic(0x555448,.18,.65),black:metallic(0x192021,.53,.32),
      brass:metallic(0xc1985d,.84,.28),rim:unlit(0xe7b574),ice:unlit(0x79d8d0),
      shadow:metallic(0x303a37,.38,.57)};
  }
  function sky(scene){
    const random=rng('nuit du palais'), points=[];
    for(let i=0;i<1000;i++)points.push((random()-.5)*180,random()*57+3,-random()*140+30);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xc4d5cc,size:.055,fog:false})));
    const moonTex=texture(512,256,(c,w,h)=>{
      c.fillStyle='#ebddbe';c.fillRect(0,0,w,h);
      for(let i=0;i<1500;i++){c.fillStyle='rgba(96,95,82,'+random()*.18+')';c.beginPath();c.arc(random()*w,random()*h,.4+random()**4*14,0,TAU);c.fill();}
    });
    put(scene,new THREE.SphereGeometry(3.9,48,32),new THREE.MeshBasicMaterial({map:moonTex,fog:false}),4,19,-53);
  }
  // Une gravure, plusieurs canaux PBR : les reflets et le relief suivent le même trait.
  function vaultTextures(){
    function rosette(g,ground,secondary,metal,highlight){
      g.fillStyle=ground;g.fillRect(0,0,1024,1024);
      g.translate(512,512);
      function border(d,inset,width,color){
        const k=d-inset;
        g.strokeStyle=color;g.lineWidth=width;g.beginPath();
        [[-k,-d],[k,-d],[d,-k],[d,k],[k,d],[-k,d],[-d,k],[-d,-k]].forEach(([x,y],i)=>{
          if(i)g.lineTo(x,y);else g.moveTo(x,y);
        });
        g.closePath();g.stroke();
      }
      border(480,72,20,secondary);border(461,64,5,highlight);
      border(432,58,12,metal);border(407,48,3,highlight);
      for(let corner=0;corner<4;corner++){
        g.save();g.rotate(corner*Math.PI/2);
        for(let j=0;j<5;j++){
          const k=j*19;
          g.strokeStyle=j%2?highlight:metal;g.lineWidth=j%2?3:6;
          g.beginPath();g.moveTo(-383+k,-220);g.lineTo(-383+k,-383+k);g.lineTo(-220,-383+k);g.stroke();
        }
        g.restore();
      }
      for(let i=0;i<32;i++){
        g.save();g.rotate(TAU*i/32);
        const long=i%4===0?365:i%2===0?278:222;
        g.fillStyle=i%2?secondary:metal;g.beginPath();g.moveTo(-10,-124);
        g.lineTo(0,-long);g.lineTo(12,-124);g.closePath();g.fill();
        g.strokeStyle=highlight;g.lineWidth=3;g.beginPath();g.moveTo(0,-154);g.lineTo(0,-long);g.stroke();
        g.restore();
      }
      for(const r of [165,151,113,97,46]){
        g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=r%2?metal:highlight;g.lineWidth=r===151?10:4;g.stroke();
      }
      for(let i=0;i<12;i++){
        g.save();g.rotate(TAU*i/12);g.strokeStyle=highlight;g.lineWidth=5;g.beginPath();
        g.moveTo(0,-24);g.quadraticCurveTo(-43,-73,0,-127);g.quadraticCurveTo(38,-72,0,-24);g.stroke();g.restore();
      }
      g.fillStyle=metal;g.beginPath();g.arc(0,0,24,0,TAU);g.fill();
    }
    function tile(colors,data=false){
      const t=texture(1024,1024,g=>rosette(g,...colors));
      if(data)t.colorSpace=THREE.NoColorSpace;
      t.anisotropy=Math.min(4,S.renderer.capabilities.getMaxAnisotropy());
      return t;
    }
    const enamel=tile(['#252c31','#535044','#af8851','#f2d49a']);
    const relief=tile(['#617e29','#889c59','#ac64df','#d84cf8'],true);
    const engraving=tile(['#020406','#21190b','#795325','#d7b175']);
    function trace(g,panes,iron,nodes){
      g.fillStyle=panes;g.fillRect(0,0,1024,1024);
      g.strokeStyle=iron;g.lineWidth=10;g.strokeRect(5,5,1014,1014);
      g.lineWidth=3;g.strokeRect(22,22,980,980);
      g.translate(512,512);
      for(let corner=0;corner<4;corner++){
        g.save();g.rotate(corner*Math.PI/2);
        // Écoinçons en éventail, trois arcs de compas et une étoile à leur intersection.
        for(const r of [232,252,332]){
          g.beginPath();g.arc(-480,-480,r,0,Math.PI/2);g.lineWidth=r===252?6:3;g.stroke();
        }
        for(let i=1;i<6;i++){
          const t=Math.PI*i/12;g.beginPath();g.moveTo(-480+70*Math.cos(t),-480+70*Math.sin(t));
          g.lineTo(-480+249*Math.cos(t),-480+249*Math.sin(t));g.lineWidth=3;g.stroke();
        }
        g.beginPath();g.moveTo(-452,0);g.bezierCurveTo(-301,-11,-195,-133,0,-270);g.lineWidth=5;g.stroke();
        g.restore();
      }
      g.beginPath();g.ellipse(0,0,154,92,-.46,0,TAU);g.stroke();
      const stars=[[-253,81],[-139,-11],[-31,23],[68,-84],[172,-37],[236,-133]];
      g.lineWidth=2.5;g.beginPath();stars.forEach(([x,y],i)=>{if(i)g.lineTo(x,y);else g.moveTo(x,y);});g.stroke();
      g.fillStyle=nodes;
      for(const [x,y] of stars){g.beginPath();g.arc(x,y,7,0,TAU);g.fill();}
    }
    const lead=texture(1024,1024,g=>trace(g,'#475a70','#d5ae78','#ffe4a5'));
    const mask=texture(1024,1024,g=>trace(g,'#202020','#eeeeee','#ffffff'));
    mask.colorSpace=THREE.NoColorSpace;
    const shaft=texture(64,128,(g,w,h)=>{
      const gradient=g.createLinearGradient(0,0,0,h);
      for(const [at,color] of [[0,'#000'],[.12,'#353535'],[.3,'#aaa'],[.76,'#444'],[1,'#000']])gradient.addColorStop(at,color);
      g.fillStyle=gradient;g.fillRect(0,0,w,h);
    });
    shaft.colorSpace=THREE.NoColorSpace;
    return {enamel,relief,engraving,lead,mask,shaft};
  }

  function astralRoof(){
    const frame=new THREE.Group(), crown=new THREE.Group(), maps=vaultTextures();
    S.scene.add(frame,crown);
    const bronze=metallic(0x655142,.76,.37), gold=metallic(0xceac74,.79,.32);
    gold.emissive.setHex(0x956427);gold.emissiveIntensity=.39;
    const stone=metallic(0x252a2b,.46,.42), opal=metallic(0xf3dda8,.2,.32);
    opal.emissive.setHex(0xffcd84);opal.emissiveIntensity=.92;
    const coffer=new THREE.MeshStandardMaterial({map:maps.enamel,bumpMap:maps.relief,bumpScale:.039,
      roughnessMap:maps.relief,metalnessMap:maps.relief,metalness:.89,roughness:.85,
      emissive:0xf5bd80,emissiveMap:maps.engraving,emissiveIntensity:.35,side:THREE.DoubleSide});
    const glass=new THREE.MeshStandardMaterial({map:maps.lead,alphaMap:maps.mask,metalnessMap:maps.mask,
      emissiveMap:maps.lead,emissive:0xa18e75,emissiveIntensity:.42,roughness:.37,metalness:.8,
      transparent:true,depthWrite:false,side:THREE.DoubleSide});
    glass.forceSinglePass=true;
    bronze.side=THREE.DoubleSide;
    const future=roomNames.map(()=>{
      const mat=coffer.clone();
      mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;
      // Le masque de relief réserve le laiton gravé lorsque l’émail se dématérialise.
      mat.userData.memory={value:0};
      mat.onBeforeCompile=shader=>{
        shader.uniforms.memory=mat.userData.memory;
        // Le métal projeté prend sa teinte dans le spectre cyan avant la dorure finale.
        shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nfloat etching = texture2D(emissiveMap,vEmissiveMapUv).r;\n totalEmissiveRadiance = mix(vec3(.26,.84,.90)*etching, totalEmissiveRadiance, memory);');
        shader.fragmentShader='uniform float memory;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',
          '#include <alphamap_fragment>\nfloat gilding = smoothstep(.28,.72,texture2D(metalnessMap,vMetalnessMapUv).b);\n diffuseColor.a *= mix(.065 + .85*gilding,1.,memory);');
      };
      return mat;
    });
    const fasteners=[];
    function rod(from,to,r,mat,parent=frame){
      const axis=to.clone().sub(from);
      const obj=new THREE.Mesh(new THREE.CylinderGeometry(r,r,axis.length(),6),mat);
      obj.position.addVectors(from,to).multiplyScalar(.5);
      obj.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());parent.add(obj);
    }
    function hoop(parent,center,r,tube,mat,segments=48){
      const obj=put(parent,new THREE.TorusGeometry(r,tube,6,segments),mat,center.x,center.y,center.z);
      obj.rotation.x=Math.PI/2;return obj;
    }
    function point(side,t,z,rise=0){
      const foot=nave.foot, span=vault.span;
      return V(side*(span+.48*rise)*Math.cos(t),foot+(vault.crown-foot+rise)*Math.sin(t),z);
    }
    const halfPi=Math.PI/2;
    const bays=[20.5];
    for(let i=0;i<=vault.bays;i++)bays.push(vault.firstBay-i*vault.bayPitch);
    bays.push(-50.5);
    // Each curved sheet has its own unwrapped tile and inward-facing normals.
    function sheet(parent,side,lo,hi,front,back,rise,mat){
      const xyz=[],uv=[],indices=[],steps=6;
      for(let i=0;i<=steps;i++){
        const t=lo+(hi-lo)*i/steps;
        for(const [u,z] of [[0,front],[1,back]]){
          const v=point(side,t,z,rise);xyz.push(v.x,v.y,v.z);uv.push(u,i/steps);
        }
        if(i===steps)continue;
        const k=i*2;
        if(side<0)indices.push(k,k+1,k+2,k+1,k+3,k+2);
        else indices.push(k,k+2,k+1,k+1,k+2,k+3);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
      parent.add(new THREE.Mesh(geo,mat));
    }
    // Profil en biseau : chaque caisson possède quatre joues entre sa lèvre et son fond.
    function reveal(side,lo,hi,front,back){
      const positions=[],uv=[],indices=[];
      const corners=[[lo,front],[lo,back],[hi,back],[hi,front]];
      corners.forEach(([t,z],i)=>{
        const insetT=t===lo?t+.023:t-.023, insetZ=z===front?z-.12:z+.12;
        const lip=point(side,t,z,.20), recess=point(side,insetT,insetZ,.54);
        for(const v of [lip,recess])positions.push(v.x,v.y,v.z);
        uv.push(0,0,1,1);
        const a=i*2,b=((i+1)%4)*2;
        indices.push(a,b,a+1,b,b+1,a+1);
        if(i===0 || i===2)fasteners.push(point(side,t,z,.15));
      });
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();frame.add(new THREE.Mesh(g,bronze));
    }
    // Entablement et treillis en zigzag posés sur les chapiteaux des deux colonnades, de chaque côté.
    for(const side of [-1,1])for(const x of [side*nave.outer,side*nave.inner]){
      const y=nave.capital, mid=-15, length=71;
      box(frame,bronze,x,y+.03,mid,1.15,.14,length);
      box(frame,stone,x,y+.23,mid,1.03,.34,length);
      box(frame,gold,x,y+.42,mid,1.3,.09,length);
      box(frame,stone,x,y+.51,mid,1.45,.13,length);
      box(frame,gold,x,y+.60,mid,1.38,.047,length);
      for(let z=-49.9;z<20.4;z+=.79){
        const face=x-Math.sign(x)*.524;
        rod(V(face,y+.1,z-.29),V(face,y+.35,z),.023,gold);
        rod(V(face,y+.35,z),V(face,y+.1,z+.29),.023,gold);
      }
    }
    for(const side of [-1,1])box(frame,stone,side*(nave.inner+nave.outer)/2,nave.capital+.54,-15,nave.outer-nave.inner+.1,.2,71);
    function bracket(side,z){
      const x=side*nave.inner,y=nave.capital;
      cylinder(frame,gold,x,y+.29,z,.77,.45,.56,8);
      box(frame,bronze,x,y+.58,z,1.4,.16,1.15);
      cylinder(frame,gold,x,y+.73,z,.52,.68,.24,8);
    }
    const crossing=5, centerZ=(bays[crossing]+bays[crossing+1])/2;
    for(let bay=0;bay<bays.length;bay++){
      const z=bays[bay],back=bays[bay+1],central=bay===crossing;
      for(const side of [-1,1]){
        bracket(side,z);
        for(let k=0;k<10;k++){
          const t=k*halfPi/10, end=(k+1)*halfPi/10;
          const inner=point(side,t,z,.02),next=point(side,end,z,.02);
          rod(inner,next,.106,bronze);
          rod(point(side,t,z,.48),point(side,end,z,.48),.077,gold);
          rod(inner,point(side,end,z,.48),.036,gold);
          if(k%2===0)rod(inner,point(side,t,z,.48),.05,bronze);
        }
        if(back===undefined)continue;
        const sideMat=side<0?coffer:future[clamp(Math.round(-(z+back)/24),0,future.length-1)];
        // Each recessed field sits behind raised rails, with a separate bevel at its lip.
        for(let row=0;row<2;row++){
          const lo=row*.365,hi=lo+.365;
          for(let col=0;col<2;col++){
            const front=z+(back-z)*col/2,end=z+(back-z)*(col+1)/2;
            reveal(side,lo,hi,front,end);
            sheet(frame,side,lo+.023,hi-.023,front-.12,end+.12,.54,sideMat);
            for(const t of [lo,hi]){
              rod(point(side,t,front,.24),point(side,t,end,.24),.089,bronze);
              rod(point(side,t,front,.19),point(side,t,end,.19),.028,gold);
            }
            if(col===1)rod(point(side,lo,front,.28),point(side,hi,front,.28),.081,bronze);
          }
        }
        for(const t of [.73,1.14,halfPi]){
          if(side>0 && t===halfPi)continue;
          if(central && t===halfPi)continue;
          rod(point(side,t,z,.39),point(side,t,back,.39),t===halfPi?.14:.077,gold);
        }
        // A central clear opening is framed by the armillary’s gilded octagon.
        sheet(crown,side,.73,1.14,z,back,.45,glass);
        sheet(crown,side,1.14,central?1.315:halfPi,z,back,.45,glass);
      }
      cylinder(frame,bronze,0,vault.crown+.11,z,.49,.37,.38,8);
      cylinder(frame,gold,0,vault.crown-.12,z,.39,.25,.16,12);
      hoop(frame,V(0,vault.crown-.2,z),.29,.04,gold,16);
      for(let petal=0;petal<8;petal++){
        const a=petal*TAU/8;
        fasteners.push(V(.21*Math.cos(a),vault.crown-.21,z+.21*Math.sin(a)));
      }
      if(bay%2===0 && Math.abs(z-centerZ)>3.2){
        const y=vault.crown-2.2;
        rod(V(0,vault.crown,z),V(0,y+.48,z),.045,bronze);
        cylinder(frame,gold,0,y+.46,z,.22,.55,.23,8);
        cylinder(frame,opal,0,y+.07,z,.47,.29,.60,8);
        cylinder(frame,bronze,0,y-.29,z,.31,.18,.17,8);
        cylinder(frame,gold,0,y-.47,z,.19,.035,.25,8);
        for(let j=0;j<8;j++){
          const a=j*TAU/8;
          rod(V(.47*Math.cos(a),y+.36,z+.47*Math.sin(a)),V(.29*Math.cos(a),y-.23,z+.29*Math.sin(a)),.021,bronze);
        }
      }
    }
    // Connect the two centre keystones to the oculus; the armature hangs from its bridge.
    const socket=V(0,vault.crown+.27,centerZ);
    hoop(frame,socket,2.54,.115,bronze,8);
    hoop(frame,socket,2.36,.045,gold,64);
    for(const z of [bays[crossing],bays[crossing+1]])rod(V(0,vault.crown+.22,z),socket,.071,bronze);
    rod(socket,V(0,vault.crown-1.86,centerZ),.042,gold);
    const rotors=[];
    for(let axis=0;axis<2;axis++){
      const mount=new THREE.Group(),wheel=new THREE.Group();mount.position.set(0,vault.crown-1.86,centerZ);
      mount.rotation.z=axis?-.69:.54;mount.rotation.x=axis?.41:-.32;
      S.scene.add(mount);mount.add(wheel);
      const r=axis?1.35:1.68;
      hoop(wheel,V(0,0,0),r,.063,gold,72);
      hoop(wheel,V(0,.09,0),r-.09,.022,bronze,72);
      for(let i=0;i<48;i++){
        const a=i*TAU/48,long=i%4===0;
        rod(V(r*Math.cos(a),0,r*Math.sin(a)),V((r-(long?.18:.09))*Math.cos(a),.06,(r-(long?.18:.09))*Math.sin(a)),.015,gold,wheel);
        if(i%12===0)put(wheel,new THREE.IcosahedronGeometry(.092),opal,r*Math.cos(a),0,r*Math.sin(a));
      }
      bake(wheel);rotors.push(wheel);
    }
    const orb=put(frame,new THREE.IcosahedronGeometry(.31,1),opal,0,vault.crown-1.86,centerZ);
    hoop(frame,orb.position,.62,.047,bronze).rotation.x=.58;
    // The entrance rotunda retains its own glass lantern beyond the end of the nave.
    const domeMat=new THREE.MeshBasicMaterial({color:0x54667d,transparent:true,opacity:.085,side:THREE.BackSide,depthWrite:false});
    const dome=put(S.scene,new THREE.SphereGeometry(vault.domeRadius,48,12,0,TAU,0,halfPi),domeMat,0,vault.domeBase,vault.domeZ);
    dome.scale.y=vault.domeRise/vault.domeRadius;
    for(const latitude of [0,.61,1.34]){
      hoop(frame,V(0,vault.domeBase+vault.domeRise*Math.sin(latitude),vault.domeZ),vault.domeRadius*Math.cos(latitude),.054,gold);
    }
    for(let spoke=0;spoke<20;spoke++){
      const a=spoke*TAU/20,points=[];
      for(let k=0;k<=8;k++){
        const lat=k*1.34/8,r=vault.domeRadius*Math.cos(lat);
        points.push(V(r*Math.cos(a),vault.domeBase+vault.domeRise*Math.sin(lat),vault.domeZ+r*Math.sin(a)));
      }
      frame.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,.047,5,false),bronze));
    }
    bake(frame,true);bake(crown,true);
    const rivets=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.064,0),gold,fasteners.length);
    const transform=new THREE.Matrix4();
    fasteners.forEach((v,i)=>rivets.setMatrixAt(i,transform.makeTranslation(v.x,v.y,v.z)));
    rivets.instanceMatrix.needsUpdate=true;frame.add(rivets);
    const beamMat=new THREE.MeshBasicMaterial({color:0xe1c690,alphaMap:maps.shaft,transparent:true,opacity:.058,
      depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide});
    const beams=[vault.domeZ,centerZ,-35].map((z,i)=>{
      const beam=put(S.scene,new THREE.CylinderGeometry(.92,2.65,9.8,20,1,true),beamMat,1,8.6,z);
      beam.rotation.z=.14+i*.035;return beam;
    });
    S.roof={frame,crown,rivets,rotors,beams,beamMat,domeMat,future,glass,visibility:1,
      opaque:[bronze,gold,stone,opal,coffer],cyan:new THREE.Color(0x64abb9),warm:new THREE.Color(0xffddaa)};
  }
  function updateRoof(dt,still){
    const roof=S.roof,visible=1-THREE.MathUtils.smoothstep(S.camera.position.y,vault.spring-1.8,vault.crown-1.05);
    roof.visibility+=(visible-roof.visibility)*(still?1:smooth(9,dt));
    const opacity=roof.visibility;
    for(const mat of roof.opaque){
      mat.transparent=opacity<.999;mat.depthWrite=!mat.transparent;mat.opacity=opacity;
    }
    roof.frame.visible=roof.crown.visible=opacity>.002;
    roof.glass.opacity=opacity;roof.domeMat.opacity=.085*opacity;roof.beamMat.opacity=.058*opacity;
    roof.future.forEach((material,hall)=>{
      const works=roof.halls[hall];
      let sum=0;
      for(const work of works)sum+=clamp(work.coherence,0,1);
      const memory=works.length?sum/works.length:0;
      material.userData.memory.value=memory;
      material.color.copy(roof.cyan).lerp(roof.warm,memory);
      material.emissive.copy(material.color);
      material.emissiveIntensity=.72+(still?0:.08*Math.sin(S.time*.68+hall))*(1-memory);
      material.opacity=opacity;
    });
    if(!still){
      roof.rotors[0].rotation.y+=dt*.062;roof.rotors[1].rotation.y-=dt*.091;
      roof.beams.forEach((mesh,i)=>mesh.rotation.z=.14+i*.035+.017*Math.sin(S.time*.21+i));
    }
  }
  function updateFutureWing(){
    const roof=S.roof;
    S.futureWing.forEach((material,hall)=>{
      const works=roof.halls?.[hall]||[];
      let sum=0;
      for(const work of works)sum+=clamp(work.coherence,0,1);
      const memory=works.length?sum/works.length:0;
      material.emissive.copy(roof.cyan).lerp(roof.warm,memory);
      material.emissiveIntensity=.6+1.4*memory;
    });
  }
  function architecture(){
    const group=new THREE.Group(), m=S.m;
    S.scene.add(group);
    for(const side of [-1,1])box(group,m.floor,side*6.1,-.3,-15,12.2,.6,71).receiveShadow=true;
    cylinder(group,m.black,0,-.22,13,13.6,13.6,.4,72);
    for(const radius of [10,12.8]){
      const inlay=put(group,new THREE.TorusGeometry(radius,.027,6,90),m.brass,0,.007,13);inlay.rotation.x=-Math.PI/2;
    }
    // Les deux côtés de la nef sont massifs : même mur, même colonnade.
    for(const side of [-1,1])box(group,m.stone,side*12.2,4.8,-15,.65,9.6,70);
    for(let i=0;i<=vault.bays;i++){
      const z=vault.firstBay-i*vault.bayPitch;
      for(const side of [-1,1])for(const x of [side*nave.outer,side*nave.inner]){
        box(group,m.black,x,.28,z,1.24,.56,1.24);
        cylinder(group,m.brass,x,.65,z,.58,.64,.18);
        cylinder(group,m.stone,x,3.8,z,.4,.54,6.2,20);
        for(let k=0;k<10;k++){
          const angle=TAU*k/10;
          cylinder(group,m.brass,x+.425*Math.cos(angle),3.87,z+.425*Math.sin(angle),.024,.033,5.9,5);
        }
        cylinder(group,m.brass,x,7.02,z,.68,.47,.36);
        box(group,m.stone,x,7.32,z,1.5,.28,1.5);
      }
      for(const side of [-1,1]){
        box(group,m.brass,side*12,1.22,z,.45,.14,6.3);
        box(group,m.brass,side*11.95,6.77,z,.4,.1,6.3);
      }
    }
    // Aile du futur : deux filets lumineux par salle, qui passent du bleu à l’or à mesure qu’on archive ses souvenirs.
    S.futureWing=[0,1,2,3].map(hall=>{
      const material=new THREE.MeshStandardMaterial({color:0x10181a,emissive:0x64abb9,emissiveIntensity:.6,roughness:.45,metalness:.1});
      for(const y of [2.1,5.9])box(S.scene,material,11.83,y,-hall*12,.06,.14,11.2);
      return material;
    });
    astralRoof();
    for(let j=0;j<20;j++){
      const a=j*TAU/20,x=12.7*Math.cos(a),z=12+12.7*Math.sin(a);
      if(z<6 && Math.abs(x)<9)continue;
      cylinder(group,m.stone,x,3.35,z,.32,.44,6.7);
      cylinder(group,m.brass,x,6.67,z,.59,.5,.22);
    }
    for(let i=0;i<4;i++){
      const z=-i*12;
      inscription(S.scene,'SALLE '+ROMAN[i]+'  ·  '+roomNames[i].toLocaleUpperCase('fr'),6.8,V(-7.9,6.2,z-4.2));
    }
    for(const x of [-.15,.15])box(group,x<0?m.rim:m.ice,x,.035,-16,.065,.045,65);
    inscription(S.scene,'2026 — FRACTURE TEMPORELLE',8.4,V(0,.11,6),'#ffe9bd',true);
    inscription(S.scene,'2006  /  LE PASSÉ DOCUMENTÉ',7,V(-7,.12,8),'#e8cda2',true);
    inscription(S.scene,'2046  /  LES SOUVENIRS DU FUTUR',7,V(6,.12,8),'#a0e8de',true);
    bake(group);sky(S.scene);
  }
  function positionFor(p){
    const hall=api().salles.findIndex(s=>s.id===p.salle);
    const peers=api().pieces.filter(q=>q.salle===p.salle && q.kind===p.kind);
    const offset=(peers.findIndex(q=>q.id===p.id)-(peers.length-1)/2)*5.6;
    return V(p.kind==='permanent'?-5.6:5.6,2.6,-hall*12+offset);
  }
  function sculpture(p,pos,visitor=false){
    const random=rng(p.id),parts=new Parts();
    BUILDERS[p.bp](parts,random);
    const bounds=new THREE.Box3();
    for(const list of Object.values(parts.p))for(const geometry of list){geometry.computeBoundingBox();bounds.union(geometry.boundingBox);}
    const extent=bounds.getSize(vector()), center=bounds.getCenter(vector());
    const scale=2.8/Math.max(extent.x,extent.y,extent.z);
    const root=new THREE.Group(),spin=new THREE.Group();
    root.position.copy(pos);root.add(spin);S.scene.add(root);
    const colors={gold:metallic(0xeabf6f,.83,.23),ivory:metallic(0xe0d9c7,.62,.35),dark:metallic(0x282e2f,.66,.37),glow:metallic(0xffdf9b,.26,.28)};
    colors.glow.emissive.set(['turbine','drops','chip'].includes(p.bp)?0x368780:0x88602d);
    if(['barcode','bottle','target','turbine'].includes(p.bp)){
      colors.ivory.transparent=true;colors.ivory.opacity=.46;colors.ivory.depthWrite=false;
    }
    const wire=new THREE.MeshBasicMaterial({wireframe:true,color:0x87e5db,transparent:true,opacity:.68});
    const components=[];
    for(const [material,geometries] of Object.entries(parts.p)){
      geometries.forEach((geo,j)=>{
        const c=geo.boundingBox.getCenter(vector());
        geo.translate(-c.x,-c.y,-c.z);geo.scale(scale,scale,scale);
        const mesh=new THREE.Mesh(geo,colors[material]);mesh.name=p.bp+'-'+material+'-'+(j+1);
        const origin=c.sub(center).multiplyScalar(scale);
        const dir=origin.clone().normalize();
        const axis=Math.abs(dir.x)>Math.abs(dir.y)?(Math.abs(dir.x)>Math.abs(dir.z)?'x':'z'):(Math.abs(dir.y)>Math.abs(dir.z)?'y':'z');
        const separated=origin.clone();separated[axis]+=(Math.sign(dir[axis])||1)*(.58+Math.abs(origin[axis])*.48);
        Object.assign(mesh.userData,{assembledPos:origin,explodedPos:separated,
          scatteredPos:origin.clone().add(V((random()-.5)*1.28,(random()-.5)*1.3,(random()-.5)*1.28)),
          rotationOffset:V(random()-.5,random()-.5,random()-.5),phase:random()*TAU,material:colors[material],key:material,part:j});
        mesh.position.copy(origin);components.push(mesh);spin.add(mesh);
      });
    }
    const lineGeo=new THREE.BufferGeometry();
    lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(components.length*6),3).setUsage(THREE.DynamicDrawUsage));
    const leaders=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:p.kind==='ephemere'?0x81eadc:0xe7bd74,transparent:true,opacity:.78}));
    leaders.frustumCulled=false;spin.add(leaders);leaders.visible=false;
    const future=p.kind==='ephemere', archived=!future || api().isArchived(p.id);
    const stand=new THREE.Group();stand.position.set(pos.x,0,pos.z);S.scene.add(stand);
    const base=metallic(0x252b29,.53,.29),trim=metallic(archived?0xcfa86d:0x6baaa5,.85,.27);
    cylinder(stand,base,0,.17,0,1.81,1.98,.34,48);
    cylinder(stand,base,0,.73,0,1.52,1.64,1,48);
    cylinder(stand,trim,0,1.26,0,1.57,1.58,.085,48);
    trim.emissive.setHex(0xffbf70);
    colors.gold.emissive.setHex(0xffc47f);
    colors.ivory.emissive.setHex(0xffdfaa);
    const slab=cylinder(stand,base,0,1.32,0,1.62,1.59,.07,48);
    inscription(stand,(p.annee||'2046')+'   /   '+(visitor?'GRAVURE':future?'ÉPHÉMÈRE':'PERMANENTE'),2.55,V(0,.73,1.58));
    const pulseMat=new THREE.MeshBasicMaterial({color:0xffdc86,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
    const pulse=put(stand,new THREE.RingGeometry(.95,1.04,48),pulseMat,0,1.38,0);
    pulse.rotation.x=-Math.PI/2;pulse.visible=false;
    const hit=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,4.6,12),S.hitMaterial);
    hit.position.copy(pos).y=2.2;hit.userData.id=p.id;S.scene.add(hit);
    // Le modèle distant tient dans quatre lots. Les composants restent disponibles pour l’inspection.
    const lod=new THREE.Group();root.add(lod);
    for(const mat of Object.values(colors)){
      const gs=components.filter(c=>c.material===mat).map(c=>{
        const g=c.geometry.clone(),pt=c.userData.assembledPos;
        return g.translate(pt.x,pt.y,pt.z);
      });
      if(gs.length){lod.add(new THREE.Mesh(mergeGeometries(gs),future&&!archived?wire:mat));gs.forEach(g=>g.dispose());}
    }
    const a={id:p.id,p,root,spin,stand,components,colors,wire,lod,leaders,hit,slab,trim,base,pulse,
      visitor,future,archived,coherence:archived?1:0,velocity:0,spread:0,explode:false,pulseAge:3,hot:0};
    S.works.push(a);return a;
  }
  function pose(a,time,dt,still){
    const goal=a.archived?1:0;
    if(still){a.coherence=goal;a.velocity=0;a.spread=+a.explode;}
    else{
      // Ressort amorti, intégré en sous-pas pour le rendu logiciel ou les écrans à faible cadence.
      let left=dt;
      while(left>1e-6){const h=Math.min(left,1/120);a.velocity+=((goal-a.coherence)*122-a.velocity*14)*h;a.coherence+=a.velocity*h;left-=h;}
      a.spread+=((a.explode?1:0)-a.spread)*smooth(8,dt);
    }
    a.pulseAge+=dt;
    const c=clamp(a.coherence,0,1),pulse=a.pulseAge;
    a.pulse.visible=!still && pulse<1.35;
    if(a.pulse.visible){a.pulse.scale.setScalar(1+pulse*3);a.pulse.material.opacity=(1-pulse/1.35)*.78;}
    if(a.future){a.trim.color.setRGB(.19+.5*c,.54+.08*c,.53-.29*c);a.base.color.setRGB(.025+.22*c,.055+.09*c,.052+.013*c);}
    a.trim.emissiveIntensity=.025+S.dawnLight*.8;
    a.colors.gold.emissiveIntensity=S.dawnLight*.36;
    a.colors.ivory.emissiveIntensity=S.dawnLight*.16;
    const near=a.root.position.distanceToSquared(S.camera.position)<260 || S.focus===a || a.pulse.visible;
    a.spin.visible=near;a.lod.visible=!near;
    const hologram=a.future && c<.62;
    if(a.lastHolo!==hologram){
      for(const part of a.components)part.material=hologram?a.wire:part.userData.material;
      const keys=Object.keys(a.colors).filter(k=>a.components.some(o=>o.userData.key===k));
      a.lod.children.forEach((o,i)=>o.material=hologram?a.wire:a.colors[keys[i]]);
      a.lastHolo=hologram;
    }
    if(!near)return;
    a.hot+=((a===S.hover || a===S.focus?1:0)-a.hot)*smooth(5,dt);
    if(!still)a.spin.rotation.y+=dt*(.07+(a.p.bp==='turbine'?a.hot*1.8:a.hot*.04));
    a.lod.rotation.copy(a.spin.rotation);
    a.wire.opacity=still?.73:.69+.08*Math.sin(time*4.8);
    const coords=a.leaders.geometry.attributes.position;
    a.leaders.visible=a.spread>.012;
    for(let i=0;i<a.components.length;i++){
      const o=a.components[i],d=o.userData,drift=(1-a.coherence)*(1-a.spread);
      o.position.copy(d.assembledPos).lerp(d.scatteredPos,drift).lerp(d.explodedPos,a.spread);
      if(!still){
        o.position.y+=Math.sin(time*1.2+d.phase)*.095*drift;
        if(a.id==='eau' && d.key==='glow')o.position.y-=a.hot*.18*(.5+.5*Math.sin(time*2.6+d.phase));
      }
      o.rotation.set(d.rotationOffset.x*drift,d.rotationOffset.y*drift,d.rotationOffset.z*drift);
      if(!still && a.id==='jwst' && d.key==='gold' && d.part<18)o.rotation.y+=a.hot*S.pointer.x*.12;
      if(a.leaders.visible){
        coords.setXYZ(i*2,d.assembledPos.x,d.assembledPos.y,d.assembledPos.z);
        coords.setXYZ(i*2+1,o.position.x,o.position.y,o.position.z);
      }
    }
    if(a.leaders.visible)coords.needsUpdate=true;
  }

  function buildRail(){
    // La rotonde est vue depuis l’axe de la nef : les deux colonnades se répondent.
    const positions=[V(0,3.1,16.7)],aims=[V(0,3.6,-8)];
    S.works.forEach(a=>{
      const p=a.root.position,s=sign(a);
      positions.push(V(s*1.3,2.55,p.z+4.6));
      aims.push(V(p.x,p.y-.14,p.z));
    });
    S.rail=new THREE.CatmullRomCurve3(positions,false,'centripetal');
    S.sights=new THREE.CatmullRomCurve3(aims,false,'centripetal');
    S.progress=clamp(S.progress,0,S.works.length);S.goal=clamp(S.goal,0,S.works.length);
  }
  function element(tag,content){
    const node=document.createElement(tag);
    if(content!==undefined)node.textContent=content;
    return node;
  }
  function button(label,action,aria){
    const b=element('button',label);b.type='button';
    if(aria)b.setAttribute('aria-label',aria);
    b.addEventListener('click',action);
    return b;
  }
  function openDialog(id){
    const dlg=$(id);if(!dlg.open){window.MuseeAudio.stop();dlg.showModal();}
  }
  function indexOf(a){return S.works.indexOf(a)+1;}
  function currentWork(){return S.works[Math.max(0,Math.round(S.goal)-1)];}
  function stationButton(a,label){
    const b=button(label,()=>{
      if($('#plan-dialog').open)$('#plan-dialog').close();
      moveTo(indexOf(a));$('#space-canvas').focus({preventScroll:true});
    },a.p.titre+' ('+a.p.annee+')');
    b.dataset.station=a.id;
    b.title=a.p.titre;
    if(a.future)b.classList.add('souvenir');
    return b;
  }
  function buildNavigation(){
    const stations=$('#stations'),map=$('#palace-map'),rooms=$('#hud-rooms');
    stations.replaceChildren();map.replaceChildren();rooms.replaceChildren();
    for(const title of ['Salle','2006–2026','2026–2046'])map.append(element('strong',title));
    api().salles.forEach((room,i)=>{
      const first=S.works.find(a=>a.p.salle===room.id);
      rooms.append(button(ROMAN[i],()=>moveTo(indexOf(first)),'Salle '+ROMAN[i]+' — '+room.nom));
      map.append(element('span',ROMAN[i]+' · '+roomNames[i]));
      for(const future of [false,true]){
        const cell=element('div');
        S.works.filter(a=>a.p.salle===room.id && a.future===future).forEach(a=>cell.append(stationButton(a,titleOf(a))));
        map.append(cell);
      }
    });
    S.works.forEach((a,i)=>{
      if(i<12)stations.append(stationButton(a,String(i+1).padStart(2,'0')));
      else {
        map.append(element('span','Tribune'), element('span',''),stationButton(a,titleOf(a)));
      }
    });
    const routes=$('#guided-routes');routes.replaceChildren();
    api().routes.forEach((route,i)=>{
      const b=button(route.nom,()=>{
        $('#guide-dialog').close();startTour(i);
      });
      b.append(element('small',route.desc));routes.append(b);
    });
    S.labelIndex=-1;S.arrivedAt=undefined;updateHeading();
  }
  function updateHeading(){
    // La destination fait foi : la progression s'affiche dès le clic.
    const i=Math.round(S.goal);
    if(S.labelIndex===i)return;
    S.labelIndex=i;
    updateProgress(i);
    const head=document.querySelector('.palais-heading');
    head.classList.remove('is-changing');
    if(api().motionOK()){void head.offsetWidth;head.classList.add('is-changing');}
    const a=i?S.works[i-1]:null;
    $('#space').classList.toggle('in-entry',!a);
    const title=$('#rail-title');
    if(a){
      $('#rail-meta').textContent=(a.visitor?'Tribune des visiteurs':'Salle '+ROMAN[api().salles.findIndex(s=>s.id===a.p.salle)])+'   /   '+a.p.annee;
      title.textContent=titleOf(a);
      $('#rail-caption').textContent=a.visitor?'Souvenir gravé dans ce navigateur.':api().voix[a.id]||a.p.accroche;
    }else{
      $('#rail-meta').textContent='Rotonde d’entrée   /   2006–2046';
      title.replaceChildren('Le Palais de la ',element('em','mémoire vivante'));
      $('#rail-caption').textContent='Avancez d’un geste. À gauche, les archives de pierre. À droite, un avenir qui s’éclaire à mesure que vous l’archivez.';
    }
    $('#hud-status').textContent='Stabilité de 2046 · '+$('#mem-pill-value').textContent;
    for(const b of document.querySelectorAll('[data-station]')){
      if(a && b.dataset.station===a.id)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    }
    $('#prev').disabled=i===0;$('#next').disabled=i===S.works.length;
  }
  function roomOf(a){return a.visitor?'Tribune des visiteurs':'Salle '+ROMAN[api().salles.findIndex(s=>s.id===a.p.salle)];}
  function updateProgress(i){
    const a=i?S.works[i-1]:null,next=S.works[i];
    $('#rail-count').textContent=a?i+' sur '+S.works.length:'Rotonde';
    $('#rail-where').textContent=a?roomOf(a)+' · '+titleOf(a)+' · '+a.p.annee+' · '+(a.visitor?'Gravure':a.future?'Projection':'Documenté'):'Entrée';
    $('#rail-upcoming').textContent=next?'Ensuite : '+titleOf(next):'Fin du parcours';
  }
  /* Appelé une seule fois par destination, quand la caméra s'est posée. */
  function arrive(){
    const i=Math.round(S.goal);
    if(S.arrivedAt===i || Math.abs(S.progress-S.goal)>.02)return;
    const first=S.arrivedAt===undefined;
    S.arrivedAt=i;
    const a=i?S.works[i-1]:null;
    if(!a){S.room=null;if(!first)api().announce('Retour à la rotonde.');return;}
    const room=roomOf(a),changed=S.room!==room;S.room=room;
    if(api().motionOK())a.pulseAge=0;
    const dock=document.querySelector('.rail-progress');
    dock.classList.toggle('is-new-room',changed);
    api().announce((changed?'Vous entrez : '+room+'. ':'')+a.p.titre+', '+a.p.annee+'. '+i+' sur '+S.works.length+'.');
  }
  function stopTour(){
    S.tour=null;window.MuseeAudio.release($('#t3d-audio'));$('#t3d').hidden=true;$('#space').classList.remove('is-guided');
  }
  function moveTo(index,manual=true){
    if(manual)stopTour();
    if(S.focus)leaveInspection(false);
    const goal=clamp(index,0,S.works.length);
    S.glide={from:S.progress,elapsed:0,duration:.55+Math.min(1.35,Math.abs(goal-S.progress)*.15)};
    S.goal=goal;
    updateHeading();
  }
  // Un pas à la fois : un clic répété pendant le trajet ne saute aucune œuvre.
  function moving(){return Math.abs(S.progress-S.goal)>.12;}
  function step(delta){if(!moving())moveTo(Math.round(S.goal)+delta);}
  function inspectStep(delta){
    if(!S.focus)return;
    const i=indexOf(S.focus)+delta;
    if(i<1 || i>S.works.length)return;
    const focused=document.activeElement?.id;
    inspect(S.works[i-1]);
    const same=focused && document.getElementById(focused);
    if(same && /^tele-(prev|next)$/.test(focused) && !same.disabled)same.focus({preventScroll:true});
    const a=S.works[i-1];
    api().announce(a.p.titre+', '+a.p.annee+'. '+i+' sur '+S.works.length+'.');
  }
  function startTour(index){
    const route=api().routes[index];
    S.tour={route,i:0,paused:false,arrived:0};
    $('#guide-pause').textContent='Suspendre';$('#t3d').hidden=false;$('#space').classList.add('is-guided');tourStep(0);
  }
  function tourStep(i){
    const t=S.tour;if(!t)return;
    if(i>=t.route.ids.length){stopTour();api().announce('Fin de la visite guidée.');return;}
    t.i=i;t.arrived=0;
    const a=S.works.find(item=>item.id===t.route.ids[i]);
    moveTo(indexOf(a),false);
    $('#t3d-steps').textContent='Mnémo · '+(i+1)+' / '+t.route.ids.length;
    $('#t3d-title').textContent=titleOf(a);
    $('#t3d-status').textContent=api().statusLabel(a.p);
    $('#t3d-status').classList.toggle('is-future',a.future);
    $('#t3d-text').textContent=api().guideText(a.p);
    window.MuseeAudio.mount($('#t3d-audio'),a.id,{title:titleOf(a), tour:true, transcript:api().guideText(a.p)});
    api().announce('Étape '+(i+1)+' sur '+t.route.ids.length+'. '+a.p.titre+'. '+api().guideText(a.p));
    $('#t3d-next').textContent=i===t.route.ids.length-1?'Terminer':'Étape suivante';
  }
  function panel(a){
    $('#tele-code').textContent=(a.visitor?'Tribune':a.p.code)+'   /   '+a.p.annee+'   /   '+(a.visitor?'Gravure':a.future?'Éphémère':'Permanente');
    $('#tele-title').textContent=a.p.titre;
    $('#tele-art').innerHTML=api().blueprint(a.p.bp);
    $('#tele-story').textContent=a.p.accroche;
    $('#tele-why').textContent=a.p.texte;
    // Les gravures de visiteurs n'ont pas de narration.
    if(a.visitor)window.MuseeAudio.release($('#tele-audio'));
    else window.MuseeAudio.mount($('#tele-audio'),a.id+'-complet',{title:a.p.titre,transcript:api().fullTranscript(a.p)});
    const status=$('#tele-status');
    status.textContent=a.visitor?'Souvenir de visiteur · fiction':api().statusLabel(a.p);
    status.classList.toggle('is-future',a.future);
    $('#tele-why-title').textContent=a.future?'Souvenir imaginé (fiction, 2046)':'Pourquoi c’est décisif';
    // Textes issus du catalogue uniquement : les gravures n'ont ni faits ni sources.
    const facts=a.visitor?'':(a.future?'<h3>Ce qui reste imaginé</h3><p>'+a.p.imagine+'</p>':'')+
      '<h3>'+(a.future?'Établi en 2026':'Faits documentés')+'</h3><ul>'+a.p.faits.map(f=>'<li>'+f+'</li>').join('')+'</ul>';
    $('#tele-facts').innerHTML=facts;
    $('#tele-sources').innerHTML=a.visitor?'':'<h3>Sources</h3>'+api().sourcesHtml(a.p);
    const at=indexOf(a);
    $('#tele-count').textContent=at+' sur '+S.works.length;
    $('#tele-prev').disabled=at===1;$('#tele-next').disabled=at===S.works.length;
    $('#tele-nuance').textContent=a.p.nuance||'';
    $('#tele-build').textContent=a.p.bati;
    $('#snap').hidden=!a.future;
    $('#snap').disabled=false;
    $('#snap').textContent=a.archived?'Annuler la stabilisation':'Stabiliser ce souvenir';
    $('#explode').setAttribute('aria-pressed',String(a.explode));
  }
  function zoomCue(progress){
    if(progress===S.zoomProgress)return;
    S.zoomProgress=progress;
    S.zoomHint.hidden=progress===0;
    S.zoomHint.style.setProperty('--zoom-progress',String(progress));
    $('#tele').style.setProperty('--plaque-opacity',String(1-progress*.16));
  }
  function orbitChanged(){
    if(!S.focus || S.docking || !S.controls.enabled)return;
    const radius=S.controls.getDistance();
    const delta=radius-S.orbitRadius;
    if(Math.abs(delta)<.0001)return; // Une rotation seule ne change pas la distance.
    S.orbitRadius=radius;
    if(!S.controls.enableZoom)return;
    if(delta>0 && radius>=returnRadius){
      S.wheelQuietUntil=performance.now()+240;
      leaveInspection();
      api().announce('Retour à la galerie.');
    }else zoomCue(delta>0?clamp((radius-hintRadius)/(returnRadius-hintRadius),0,1):0);
  }
  function safeOrbitHeight(){
    const pos=S.camera.position, target=S.controls.target;
    const y=clamp(pos.y,.6,vault.crown-1.05);
    if(y===pos.y)return;
    // Préserver le rayon orbital : la limite verticale ne doit jamais imiter un zoom.
    const offset=S.nextPos.copy(pos).sub(target), radius=offset.length();
    offset.y=0;
    offset.setLength(Math.sqrt(Math.max(0,radius*radius-(y-target.y)**2)));
    pos.copy(target).add(offset);pos.y=y;
    S.camera.lookAt(target);
  }
  function inspect(a){
    if(!a)return;
    stopTour();
    if(S.focus)S.focus.explode=false;
    // Fermer le cartel ramène devant l'œuvre que l'on vient de regarder.
    S.glide=null;S.bookmark=S.goal=S.progress=S.arrivedAt=indexOf(a);
    updateHeading();
    S.focus=a;S.docking=true;S.drag=null;
    S.zoomReadyAt=performance.now()+700;
    S.controls.enableZoom=false;
    zoomCue(0);
    S.inspectFrom.copy(a.root.position).add(V(-sign(a)*2.7,1,5.8).setLength(inspectRadius));
    $('#tele').hidden=false;$('#space').classList.add('is-inspecting');
    panel(a);$('.inspection-story').scrollTop=0;$('#tele-title').focus({preventScroll:true});
    S.controls.enabled=false;
    resize();
  }
  function leaveInspection(restore=true){
    if(!S.focus)return;
    zoomCue(0);S.controls.enableZoom=false;S.drag=null;
    S.focus.explode=false;S.focus=null;S.docking=false;window.MuseeAudio.release($('#tele-audio'));
    S.controls.enabled=false;$('#tele').hidden=true;$('#space').classList.remove('is-inspecting');
    if(restore){S.goal=S.progress=S.bookmark;$('#inspect').focus({preventScroll:true});}
    resize();
  }
  function change(event){
    if(!S)return;
    if(event.detail.type==='wall'){
      syncVisitors();
      const a=S.works.find(w=>w.id==='mur-'+event.detail.id);
      if(running && a){moveTo(indexOf(a));api().announce('Votre socle a rejoint l’aile du futur.');}
    }else if(event.detail.type==='archive'){
      for(const a of S.works.filter(w=>w.future)){
        const next=api().isArchived(a.id);
        if(next && !a.archived){a.pulseAge=0;a.explode=false;}
        a.archived=next;
        if(a===S.focus)panel(a);
      }
    }
  }
  function release(root,keep=new Set()){
    const meshes=new Set(),materials=new Set(),textures=new Set();
    root.traverse(o=>{
      if(o.geometry)meshes.add(o.geometry);
      for(const m of [].concat(o.material||[])){
        if(keep.has(m))continue;
        materials.add(m);
        for(const value of Object.values(m))if(value && value.isTexture)textures.add(value);
      }
    });
    meshes.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());
  }
  function removeWork(a){
    if(S.focus===a)leaveInspection();
    for(const obj of [a.root,a.stand,a.hit]){S.scene.remove(obj);release(obj,new Set([S.hitMaterial]));}
    Object.values(a.colors).forEach(m=>m.dispose());a.wire.dispose();
    S.works.splice(S.works.indexOf(a),1);
  }
  function syncVisitors(){
    const wall=api().wall().slice().reverse(), ids=new Set(wall.map(w=>'mur-'+w.id));
    S.works.filter(a=>a.visitor&&!ids.has(a.id)).forEach(removeWork);
    wall.forEach((w,i)=>{
      const id='mur-'+w.id;
      let a=S.works.find(item=>item.id===id);
      const pos=V(6+(i%2)*3,2.6,11+Math.floor(i/2)*6);
      if(!a){
        const bp=['barcode','drops','chip','helix','triangle'][Math.floor(rng(id)()*5)];
        a=sculpture({id,bp,titre:w.text,annee:w.year,accroche:'Gravé par '+(w.name||'une personne de passage')+'.',
          texte:'Cette contribution prolonge la collection des souvenirs rapportés de 2046.',bati:'Décrivez un premier essai réalisable cette année et partagez-en les résultats.'},pos,true);
      }
      a.root.position.copy(pos);a.stand.position.set(pos.x,0,pos.z);a.hit.position.set(pos.x,2.2,pos.z);
    });
    buildRail();buildNavigation();
  }
  function pick(x,y){
    const bounds=S.canvas.getBoundingClientRect();
    S.pointer.set((x-bounds.left)*2/bounds.width-1,1-(y-bounds.top)*2/bounds.height);
    S.ray.setFromCamera(S.pointer,S.camera);
    const hit=S.ray.intersectObjects(S.works.map(a=>a.hit),false)[0];
    return hit?S.works.find(a=>a.id===hit.object.userData.id):null;
  }
  function bind(){
    const signal=S.abort.signal;
    const on=(target,type,fn,options={})=>(typeof target==='string'?$(target):target).addEventListener(type,fn,{...options,signal});
    on('#next','click',()=>step(1));on('#prev','click',()=>step(-1));
    on('#tele-next','click',()=>inspectStep(1));on('#tele-prev','click',()=>inspectStep(-1));
    on('#inspect','click',()=>inspect(currentWork()));
    on('#explode','click',()=>{
      if(!S.focus)return;
      S.focus.explode=!S.focus.explode;panel(S.focus);
      api().announce(S.focus.explode?'Vue éclatée activée.':'Assemblage rétabli.');
    });
    on('#snap','click',()=>{
      const a=S.focus;
      if(!a?.future)return;
      if(a.archived)api().unstabilize(a.id);else api().stabilize(a.id);
    });
    on('#tele-close','click',()=>leaveInspection());on('#return-rail','click',()=>leaveInspection());
    on('#plan-open','click',()=>openDialog('#plan-dialog'));
    on('#home-rail','click',()=>{$('#plan-dialog').close();moveTo(0);});
    on('#hud-tour','click',()=>openDialog('#guide-dialog'));
    on('#hud-engrave','click',e=>api().openEngrave(e.currentTarget));
    on('#t3d-quit','click',()=>{stopTour();$('#hud-tour').focus();});
    on('#t3d-next','click',()=>tourStep(S.tour.i+1));
    on('#guide-pause','click',e=>{S.tour.paused=!S.tour.paused;if(S.tour.paused)window.MuseeAudio.pause();else window.MuseeAudio.resumeTour();e.currentTarget.textContent=S.tour.paused?'Reprendre':'Suspendre';});
    S.controls.addEventListener('change',orbitChanged);
    // Écarter les doigts recule la caméra. La molette conserve son sens usuel.
    on(S.canvas,'pointerdown',e=>{S.controls.zoomSpeed=e.pointerType==='touch'?-1:1;},{capture:true});
    on(S.canvas,'wheel',()=>{S.controls.zoomSpeed=1;},{capture:true});
    on(S.canvas,'wheel',e=>{
      if(performance.now()<S.wheelQuietUntil){
        e.preventDefault();S.wheelQuietUntil=performance.now()+240;return;
      }
      if(S.focus)return;e.preventDefault();moveTo(S.goal+clamp(e.deltaY*(e.deltaMode===1?16:1)/430,-1.4,1.4));
    },{passive:false});
    on(S.canvas,'pointerdown',e=>{
      if(S.focus || !e.isPrimary)return;
      S.drag={id:e.pointerId,x:e.clientX,y:e.clientY,progress:S.goal,moved:false};
      S.canvas.setPointerCapture(e.pointerId);
    });
    on(S.canvas,'pointermove',e=>{
      S.hover=pick(e.clientX,e.clientY);
      if(!S.drag || e.pointerId!==S.drag.id || S.focus)return;
      const dx=e.clientX-S.drag.x,dy=e.clientY-S.drag.y;
      if(Math.hypot(dx,dy)>6)S.drag.moved=true;
      if(S.drag.moved)moveTo(S.drag.progress+(Math.abs(dx)>Math.abs(dy)?-dx:-dy)/175);
    });
    on(S.canvas,'pointercancel',()=>{S.drag=null;});
    on(S.canvas,'pointerup',e=>{
      if(!S.drag)return;
      if(!S.focus && !S.drag.moved){const a=pick(e.clientX,e.clientY);if(a)inspect(a);}
      S.drag=null;
    });
    on(S.canvas,'pointerleave',()=>{S.hover=null;});
    on(document,'keydown',e=>{
      if(!running || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey)return;
      if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
      if(e.key==='Escape'){if(S.focus)leaveInspection();else if(S.tour)stopTour();else moveTo(0);return;}
      if(S.focus){
        if(e.key==='ArrowRight' || e.key==='ArrowLeft'){e.preventDefault();inspectStep(e.key==='ArrowRight'?1:-1);}
        return;
      }
      // Un contenu défilable garde ses flèches haut et bas.
      if(e.target.closest?.('.guide-note') && (e.key==='ArrowUp'||e.key==='ArrowDown'))return;
      if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(e.key)){
        e.preventDefault();step(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
      }else if(e.key==='Enter' && (e.target===S.canvas || e.target===document.body)){e.preventDefault();inspect(currentWork());}
    });
    on(S.canvas,'webglcontextlost',e=>{
      e.preventDefault();dispose();api().leave3D('Le contexte graphique a été interrompu. L’archive garde votre progression.');
    });
    on(document,'musee:change',change);
    on(document,'visibilitychange',()=>{
      if(document.hidden){cancelAnimationFrame(raf);raf=0;}
      else if(running && !raf){S.last=performance.now();raf=requestAnimationFrame(frame);}
    });
  }
  function resize(){
    if(!S)return;
    const w=S.canvas.clientWidth,h=S.canvas.clientHeight;if(!w||!h)return;
    S.renderer.setSize(w,h,false);S.camera.aspect=w/h;
    S.camera.fov=w<768?61:49;
    // Garder le cadrage initial malgré la distance de mise en orbite plus courte.
    S.camera.zoom=S.focus?inspectRadius/Math.hypot(2.7,1,5.8):1;
    S.camera.clearViewOffset();
    if(S.focus){
      // Le centre optique reste dans la partie de la verrière que le cartel laisse libre.
      if(w<768)S.camera.setViewOffset(w,h,0,h*.21,w,h);
      else S.camera.setViewOffset(w,h,Math.min(390,w*.32)*.5,0,w,h);
    }
    S.camera.updateProjectionMatrix();
  }
  function lighting(){
    S.scene.add(new THREE.HemisphereLight(0xd9ddd0,0x302c23,1.65));
    const key=new THREE.DirectionalLight(0xffd79b,2.7);
    key.position.set(-12,17,10);S.scene.add(key);
    const rim=new THREE.DirectionalLight(0x76b8c1,1.1);rim.position.set(12,5,-20);S.scene.add(rim);
    S.lamp=new THREE.SpotLight(0xffca79,85,16,.52,.72,2);
    S.scene.add(S.lamp,S.lamp.target);
    S.rim=rim;
    S.atmosphere={past:new THREE.Color(0x28252a),future:new THREE.Color(0x123944),dawn:new THREE.Color(0xd6a778),brass:new THREE.Color(0xf4c38b),ice:new THREE.Color(0x86dddf)};
    const seeds=rng('poussieres'), positions=[];
    for(let i=0;i<96;i++)positions.push((seeds()-.5)*16,seeds()*7+.5,7-seeds()*52);
    const dustGeo=new THREE.BufferGeometry();
    dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    S.dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xe7bd7d,size:.035,transparent:true,opacity:.45,depthWrite:false}));
    S.scene.add(S.dust);
    const map=texture(128,128,(g,w,h)=>{
      const grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,224,174,.27)');
      grad.addColorStop(.47,'rgba(244,200,144,.11)');grad.addColorStop(1,'rgba(234,197,119,0)');g.fillStyle=grad;g.fillRect(0,0,w,h);
    });
    const pool=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
    const dark=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(64,64,(g)=>{
      const d=g.createRadialGradient(32,32,3,32,32,32);d.addColorStop(0,'rgba(0,0,0,.92)');d.addColorStop(1,'transparent');g.fillStyle=d;g.fillRect(0,0,64,64);
    })});
    S.works.forEach(a=>{
      const p=a.root.position;
      const glow=put(S.scene,new THREE.PlaneGeometry(8.5,8.5),pool,p.x,.047,p.z);glow.rotation.x=-Math.PI/2;
      const contact=put(S.scene,new THREE.PlaneGeometry(4.8,4.8),dark,p.x,.054,p.z);contact.rotation.x=-Math.PI/2;
    });
  }
  // Résolution adaptative : sur un appareil modeste, le palais perd un peu de netteté plutôt que sa fluidité.
  function setRatio(ratio){S.ratio=ratio;S.renderer.setPixelRatio(ratio);resize();}
  function adaptResolution(ms){
    const cap=document.documentElement.dataset.eco==='on'?1:S.maxRatio;
    if(S.ratio>cap){setRatio(cap);return;}
    // Une pause (onglet masqué, chargement) ne dit rien de la puissance de l’appareil.
    if(ms>1000)return;
    S.frameMs+=(Math.min(ms,100)-S.frameMs)*.05;
    S.slowFor=S.frameMs>24?S.slowFor+ms:0;
    S.fastFor=S.frameMs<13?S.fastFor+ms:0;
    if(S.slowFor>1500 && S.ratio>1){setRatio(Math.max(1,S.ratio-.25));S.slowFor=0;}
    else if(S.fastFor>4000 && S.ratio<cap){setRatio(Math.min(cap,S.ratio+.25));S.fastFor=0;}
  }
  function frame(now){
    raf=0;if(!running || !S || document.hidden)return;
    const elapsed=now-S.last,dt=clamp(elapsed/1000,0,.08);S.last=now;S.time+=dt;
    adaptResolution(elapsed);
    const still=!api().motionOK();
    if(!S.focus){
      if(S.glide){
        const glide=S.glide;
        glide.elapsed+=dt;
        const u=still?1:Math.min(1,glide.elapsed/glide.duration);
        S.progress=glide.from+(S.goal-glide.from)*u*u*(3-2*u);
        if(u===1)S.glide=null;
      }else S.progress=S.goal;
      if(Math.abs(S.progress-S.goal)<.001)S.progress=S.goal;
      const t=S.progress/S.works.length;
      S.rail.getPoint(t,S.nextPos);S.sights.getPoint(t,S.nextAim);
      S.camera.position.lerp(S.nextPos,still?1:smooth(9,dt));S.controls.target.lerp(S.nextAim,still?1:smooth(9,dt));
      S.camera.lookAt(S.controls.target);
      arrive();
      if(S.tour && !S.tour.paused && !window.MuseeAudio.busy() && Math.abs(S.progress-S.goal)<.035 && !document.querySelector('dialog[open]')){
        S.tour.arrived+=Math.min((now-S.tourLast)/1000,.5);
        if(S.tour.arrived>=(S.tour.route.key==='guide'?39:13))tourStep(S.tour.i+1);
      }
      updateHeading();
    }else if(S.docking){
      const factor=still?1:smooth(6,dt);
      S.camera.position.lerp(S.inspectFrom,factor);S.controls.target.lerp(S.focus.root.position,factor);
      S.camera.lookAt(S.controls.target);
      if(S.camera.position.distanceToSquared(S.inspectFrom)<.002 && S.controls.target.distanceToSquared(S.focus.root.position)<.002){
        S.docking=false;S.orbitRadius=S.controls.getDistance();S.controls.enabled=true;S.controls.update();
      }
    }else{
      S.controls.enableZoom=now>=S.zoomReadyAt;
      S.controls.update();
    }
    if(S.focus)safeOrbitHeight();
    S.tourLast=now;
    const dawn=document.documentElement.classList.contains('is-dawn');
    S.dawnLight+=((dawn?1:0)-S.dawnLight)*(still?1:smooth(1.4,dt));
    for(const a of S.works)pose(a,S.time,dt,still);
    updateRoof(dt,still);
    updateFutureWing();
    const lit=S.hover||S.focus||currentWork();
    const atmosphere=S.atmosphere, blend=still?1:smooth(1.1,dt);
    const era=S.focus || S.works[Math.max(0,Math.round(S.progress)-1)];
    S.scene.fog.color.lerp(dawn?atmosphere.dawn:era.future?atmosphere.future:atmosphere.past,blend);
    S.scene.background.copy(S.scene.fog.color);
    S.rim.color.lerp(!dawn && era.future?atmosphere.ice:atmosphere.brass,blend);
    S.dust.visible=!still;
    if(!still)S.dust.position.y=Math.sin(S.time*.19)*.24;
    S.nextAim.copy(lit.root.position);S.nextAim.x+=S.pointer.x*.48;S.nextAim.y+=S.pointer.y*.3;
    S.lamp.target.position.lerp(S.nextAim,still?1:smooth(7,dt));
    S.lamp.position.copy(S.lamp.target.position).add(S.lightOffset);
    S.renderer.render(S.scene,S.camera);raf=requestAnimationFrame(frame);
  }
  function build(){
    const canvas=$('#space-canvas');
    const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(49,1,.1,180);
    // Les écrans tactiles très denses n’ont pas besoin de plus de 1,5 pixel par point pour rester nets.
    const maxRatio=Math.min(window.devicePixelRatio||1,matchMedia('(pointer: coarse)').matches?1.5:1.75);
    renderer.setPixelRatio(maxRatio);renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;scene.background=new THREE.Color(0x101d23);scene.fog=new THREE.FogExp2(0x18292b,.017);
    const env=new RoomEnvironment(),generator=new THREE.PMREMGenerator(renderer),environment=generator.fromScene(env,.05);
    scene.environment=environment.texture;scene.environmentIntensity=.55;generator.dispose();env.dispose();
    const controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableZoom=false;controls.enabled=false;
    controls.minDistance=2.15;controls.maxDistance=returnRadius+.25;
    controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.87;controls.enableDamping=false;
    S={canvas,camera,controls,renderer,scene,environment,m:palette(),dawnLight:0,works:[],fields:[],abort:new AbortController(),
      nextPos:vector(),nextAim:vector(),
      inspectFrom:vector(),pointer:new THREE.Vector2(),ray:new THREE.Raycaster(),lightOffset:V(-2,5,2.5),
      maxRatio,ratio:maxRatio,frameMs:16,slowFor:0,fastFor:0,
      hitMaterial:new THREE.MeshBasicMaterial({visible:false}),progress:0,goal:0,labelIndex:-1,focus:null,hover:null,drag:null,tour:null,time:0};
    S.zoomHint=element('div','Continuez à dézoomer pour revenir à la galerie');
    S.zoomHint.className='orbit-return-hint';
    S.zoomHint.setAttribute('role','status');
    S.zoomHint.hidden=true;
    $('#space').appendChild(S.zoomHint);
    S.wheelQuietUntil=0;
    architecture();
    stationOrder.forEach(id=>{const p=api().pieces.find(q=>q.id===id);sculpture(p,positionFor(p));});
    S.roof.halls=api().salles.map(salle=>S.works.filter(work=>work.future && work.p.salle===salle.id));
    lighting();syncVisitors();
    camera.position.copy(S.rail.getPoint(0));controls.target.copy(S.sights.getPoint(0));camera.lookAt(controls.target);
    S.resize=new ResizeObserver(resize);S.resize.observe(canvas);bind();resize();
  }
  async function start(){
    if(running)return;
    if(!webglOK())throw new Error('webgl');
    $('#space-loading').hidden=false;
    try{
      await loadLibs();
      if(document.documentElement.dataset.view!=='3d')return;
      if(!S)build();
      else {syncVisitors();change({detail:{type:'archive'}});resize();}
      running=true;S.last=S.tourLast=performance.now();frame(S.last);
    }catch(error){dispose();throw error;}
    finally{$('#space-loading').hidden=true;}
  }
  function stop(){
    running=false;cancelAnimationFrame(raf);raf=0;window.MuseeAudio.stop();
    if(S){stopTour();if(S.focus)leaveInspection();S.drag=null;S.hover=null;}
  }
  function dispose(){
    stop();if(!S)return;
    S.abort.abort();S.resize?.disconnect();S.controls.removeEventListener('change',orbitChanged);S.controls.dispose();
    S.zoomHint?.remove();
    release(S.scene);for(const a of S.works){Object.values(a.colors).forEach(m=>m.dispose());a.wire.dispose();}
    S.roof?.rivets.dispose();
    S.environment.dispose();S.renderer.dispose();S.renderer.forceContextLoss();
    S.canvas.replaceWith(S.canvas.cloneNode(false));S=null;
  }
  window.Museum3D={start,stop,dispose,isRunning:()=>running};
})();
