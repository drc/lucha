import * as THREE from "three";

export function createCamera(aspect = 1) {
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 100);
  camera.position.set(4.6, 2.8, 7.4);
  camera.lookAt(0, 1.7, 0);
  return camera;
}

export function resizeCamera(camera: THREE.PerspectiveCamera, aspect: number) {
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
