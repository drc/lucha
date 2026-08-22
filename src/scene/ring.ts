import * as THREE from "three";

function box(
  group: THREE.Group,
  size: THREE.Vector3,
  position: THREE.Vector3,
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), material);
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

export function createRing() {
  const ring = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xc93435, flatShading: true });
  const blue = new THREE.MeshStandardMaterial({ color: 0x2364aa, flatShading: true });
  const canvas = new THREE.MeshStandardMaterial({ color: 0xd8b27e, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: 0x29232a, flatShading: true });
  ring.position.z = -0.7;

  box(ring, new THREE.Vector3(4.9, 0.18, 4.1), new THREE.Vector3(0, 0.03, 0), canvas);
  box(ring, new THREE.Vector3(5.5, 0.22, 4.7), new THREE.Vector3(0, -0.16, 0), dark);

  for (const x of [-2.2, 2.2]) {
    for (const z of [-1.8, 1.8])
      box(ring, new THREE.Vector3(0.22, 3.1, 0.22), new THREE.Vector3(x, 1.45, z), red);
  }

  for (const y of [1.05, 1.65, 2.25]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.4, 8), blue);
    rope.rotation.z = Math.PI / 2;
    rope.position.set(0, y, -1.8);
    ring.add(rope);
    const side = rope.clone();
    side.rotation.x = Math.PI / 2;
    side.rotation.z = 0;
    side.scale.y = 0.82;
    side.position.set(-2.2, y, 0);
    ring.add(side);
    const otherSide = side.clone();
    otherSide.position.x = 2.2;
    ring.add(otherSide);
    const far = rope.clone();
    far.position.z = 1.8;
    ring.add(far);
  }
  return ring;
}
