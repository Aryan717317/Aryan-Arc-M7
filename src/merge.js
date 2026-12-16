import {BufferGeometry, BufferAttribute, Mesh, Matrix3, Vector3} from '../vendor/three.module.min.js'
// Keep vertex sharing on the torus windings. Allocate a single indexed
// batch per material on each independently moving assembly.
export function merge(group){
 const batches=new Map()
 for(const item of [...group.children]){
  if(!item.isMesh) continue
  item.updateMatrix()
  const geo=item.geometry
  if(!batches.has(item.material))batches.set(item.material,{meshes:[],vertices:0,indices:0})
  const batch=batches.get(item.material)
  batch.meshes.push(item)
  batch.vertices+=geo.attributes.position.count
  batch.indices+=geo.index?.count??geo.attributes.position.count
  group.remove(item)
 }
 const temp=new Vector3(), normals=new Matrix3()
 for(const [material,{meshes,vertices,indices}] of batches){
  const geo=new BufferGeometry()
  const positions=new Float32Array(vertices*3), ns=new Float32Array(vertices*3)
  const ids=vertices<65535?new Uint16Array(indices):new Uint32Array(indices)
  let base=0,offset=0
  for (const {geometry,matrix} of meshes){
   const {position,normal}=geometry.attributes
   normals.getNormalMatrix(matrix)
   for(let j=0;j<position.count;j++){
    temp.fromBufferAttribute(position,j).applyMatrix4(matrix).toArray(positions,(base+j)*3)
    temp.fromBufferAttribute(normal,j).applyNormalMatrix(normals).toArray(ns,(base+j)*3)
   }
   const index=geometry.index
   if(index)for(let j=0;j<index.count;j++)ids[offset++]=base+index.getX(j)
   else for(let j=0;j<position.count;j++)ids[offset++]=base+j
   base+=position.count
  }
  geo.setIndex(new BufferAttribute(ids,1))
  geo.setAttribute('position',new BufferAttribute(positions,3))
  geo.setAttribute('normal',new BufferAttribute(ns,3))
  group.add(new Mesh(geo,material))
 }
}
