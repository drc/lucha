import * as THREE from "three";
import type { CharacterConfig } from "../state.svelte";
import { generateMaskCanvas } from "../mask/generate";

const material = (color: THREE.ColorRepresentation) =>
  new THREE.MeshStandardMaterial({ color, flatShading: true });

function mesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: THREE.Vector3,
  parent: THREE.Group,
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.copy(position);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

export function createCharacter(config: CharacterConfig) {
  const root = new THREE.Group();
  updateCharacter(root, config);
  return root;
}

export function updateCharacter(root: THREE.Group, config: CharacterConfig) {
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const item of materials) {
        if (item instanceof THREE.MeshStandardMaterial && item.map) item.map.dispose();
        item.dispose();
      }
    }
  });
  root.clear();
  const { body, mask: maskConfig } = config;
  const height = 0.82 + body.height * 0.36;
  const shoulders = 0.84 + body.shoulders * 0.34;
  const arm = 0.82 + body.armThickness * 0.36;
  const leg = 0.82 + body.legThickness * 0.36;
  const head = 0.86 + body.headSize * 0.28;
  const suit = material(0x167c80);
  const accent = material(maskConfig.secondary);
  const mask = material(0xffffff);
  const maskTexture = new THREE.CanvasTexture(generateMaskCanvas(maskConfig));
  maskTexture.colorSpace = THREE.SRGBColorSpace;
  mask.map = maskTexture;
  mask.transparent = true;
  const trunks = material(maskConfig.primary);
  const boots = material(0x29232a);

  const torsoY = 1.85 * height;
  mesh(
    new THREE.CapsuleGeometry(0.62 * shoulders, (0.88 + body.torso * 0.4) * height, 4, 8),
    suit,
    new THREE.Vector3(0, torsoY, 0),
    root,
  ).scale.set(shoulders, 1, 0.68);
  mesh(
    new THREE.BoxGeometry(1.18 * shoulders, 0.28, 0.58),
    trunks,
    new THREE.Vector3(0, 1.2 * height, 0),
    root,
  );

  const headObject = mesh(
    new THREE.IcosahedronGeometry(0.52 * head, 1),
    mask,
    new THREE.Vector3(0, 3.05 * height, 0),
    root,
  );
  headObject.scale.z = 0.88;
  for (const side of [-1, 1]) {
    mesh(
      new THREE.CapsuleGeometry(0.19 * arm, 0.75 * height, 3, 6),
      suit,
      new THREE.Vector3(side * 0.86 * shoulders, 1.85 * height, 0),
      root,
    ).rotation.z = side * -0.12;
    mesh(
      new THREE.CapsuleGeometry(0.23 * leg, 0.64 * height, 3, 6),
      trunks,
      new THREE.Vector3(side * 0.3, 0.62 * height, 0),
      root,
    );
    mesh(
      new THREE.BoxGeometry(0.42, 0.22, 0.72),
      boots,
      new THREE.Vector3(side * 0.3, 0.18, 0.08),
      root,
    );
    const eye = mesh(
      new THREE.SphereGeometry(0.1 * head, 6, 4),
      maskConfig.eyeCutout ? boots : accent,
      new THREE.Vector3(side * 0.18 * head, 3.13 * height, 0.45 * head),
      root,
    );
    eye.scale.set(1.4, 0.6, 0.25);
  }
  mesh(
    new THREE.TorusGeometry(0.43 * shoulders, 0.08, 6, 8),
    accent,
    new THREE.Vector3(0, 2.27 * height, 0),
    root,
  ).rotation.x = Math.PI / 2;

  mesh(
    new THREE.TorusGeometry(0.62 * shoulders, 0.08, 6, 8),
    accent,
    new THREE.Vector3(0, 1.39 * height, 0),
    root,
  ).rotation.x = Math.PI / 2;
}
