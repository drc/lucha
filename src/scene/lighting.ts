import * as THREE from "three";

export function createLighting() {
  const lights = new THREE.Group();
  lights.add(new THREE.AmbientLight(0xffe8cf, 2.1));

  const key = new THREE.DirectionalLight(0xffffff, 3.8);
  key.position.set(4, 8, 6);
  key.castShadow = true;
  lights.add(key);

  const rim = new THREE.DirectionalLight(0x7dbdff, 1.2);
  rim.position.set(-5, 4, -4);
  lights.add(rim);
  return lights;
}
