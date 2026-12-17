import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {BattleRenderer} from './engine.mjs';
import {characterAsset} from './characters.mjs';
import {researchZoom,worldPoint,cameraSpec} from '../production-render-09935.mjs';
assert.equal(THREE.REVISION,'170');assert.equal(typeof GLTFLoader,'function');assert.equal(typeof clone,'function');assert.equal(typeof BattleRenderer,'function');
const t=50*Math.PI/180,world={minX:-21,maxZ:83};let tested=0;
for(const [width,height] of [[540,1169],[1200,960],[540,960]])for(const mode of [0,1,2]){
 const z=researchZoom(height,5,mode), c={x:125,y:400,z}, s=cameraSpec(c,world,width,height,5), cam=new THREE.OrthographicCamera(s.left,s.right,s.top,s.bottom,.1,150);
 cam.position.set(s.x,30*Math.sin(t),s.z-30*Math.cos(t));cam.lookAt(s.x,0,s.z);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 for(const [x,y,h] of [[125,400,0],[130,405,0],[115,390,12],[150,420,25]]){
  const p=worldPoint({x,y},world,5),v=new THREE.Vector3(p.x,h/5,p.z).project(cam),sx=(1-v.x)*width/2,sy=(1-v.y)*height/2;
  assert.ok(Math.abs(sx-(width/2+(x-c.x)*z))<1e-7);assert.ok(Math.abs(sy-(height*.49+(y-c.y)*z*Math.sin(t)-h*z*Math.cos(t)))<1e-7);tested++;
 }
}
console.log('Three.js r'+THREE.REVISION+' imported, GLTFLoader/SkeletonUtils/BattleRenderer imported, '+tested+' 2D/3D projection points aligned. No GPU rendering.');
