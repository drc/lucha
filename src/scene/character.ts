import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { CharacterConfig, SkinSlot } from "@/state.svelte";

export type SkinTextures = Partial<Record<SkinSlot, THREE.Texture>>;

const SUIT_MATERIAL_NAME = "SD_Luchador";

let modelPromise: Promise<THREE.Object3D> | undefined;

export function createCharacter(): THREE.Group {
  return new THREE.Group();
}

export function loadCharacterModel(): Promise<THREE.Object3D> {
  if (!modelPromise) {
    modelPromise = new GLTFLoader()
      .loadAsync("/models/luchador.glb")
      .then((gltf) => prepareModel(gltf.scene))
      .catch((error: unknown) => {
        modelPromise = undefined;
        throw error;
      });
  }
  return modelPromise;
}

function prepareModel(scene: THREE.Object3D): THREE.Object3D {
  // The GLB bundles a Sketchfab ring environment that would clash with the app's own backdrop.
  const stripped: THREE.Object3D[] = [];
  scene.traverse((object) => {
    if (object.name.startsWith("ring:")) stripped.push(object);
  });
  for (const object of stripped) object.parent?.remove(object);

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      // Skinned-mesh bounds lag behind posed joints; never let them cull the render.
      object.frustumCulled = false;
    }
  });

  const wrapper = new THREE.Group();
  wrapper.add(scene);
  const box = new THREE.Box3().setFromObject(wrapper);
  const size = box.getSize(new THREE.Vector3());
  wrapper.scale.setScalar(3.6 / Math.max(size.y, Number.EPSILON));
  box.setFromObject(wrapper);
  const center = box.getCenter(new THREE.Vector3());
  wrapper.position.set(-center.x, -box.min.y, -center.z);
  return wrapper;
}

function thickness(value: number) {
  return 0.8 + value * 0.4;
}

// Rig names carry numeric suffixes (e.g. mixamorig:Spine1_03); anchors keep
// HeadTop_End out of the head pattern and Spine1 distinct from Spine2.
function shapeBone(bone: THREE.Bone, body: CharacterConfig["body"]) {
  const name = bone.name;
  let scale: [number, number, number] | undefined;
  if (/^mixamorig:(Spine|Spine1)_\d+$/.test(name)) {
    const value = thickness(body.torso);
    scale = [value, 1, value];
  } else if (/^mixamorig:Spine2_\d+$/.test(name)) {
    scale = [thickness(body.shoulders), 1, 1];
  } else if (/^mixamorig:(Left|Right)(Arm|ForeArm)_\d+$/.test(name)) {
    const value = thickness(body.armThickness);
    scale = [value, 1, value];
  } else if (/^mixamorig:(Left|Right)(UpLeg|Leg)_\d+$/.test(name)) {
    const value = thickness(body.legThickness);
    scale = [value, 1, value];
  } else if (/^mixamorig:Head_\d+$/.test(name)) {
    const value = thickness(body.headSize);
    scale = [value, value, value];
  }
  if (scale) bone.scale.set(scale[0], scale[1], scale[2]);
}

const tintColorCache = new WeakMap<THREE.Texture, THREE.Color>();

function averageTextureColor(texture: THREE.Texture): THREE.Color | undefined {
  const cached = tintColorCache.get(texture);
  if (cached) return cached;
  const image = texture.image;
  if (!image || !(image.width > 0)) return undefined;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return undefined;
    context.drawImage(image, 0, 0, 16, 16);
    const data = context.getImageData(0, 0, 16, 16).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;
    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] < 128) continue;
      r += data[index];
      g += data[index + 1];
      b += data[index + 2];
      count++;
    }
    if (!count) return undefined;
    const color = new THREE.Color(r / count / 255, g / count / 255, b / count / 255);
    const hsl = { h: 0, s: 0, l: 0 };
    color.getHSL(hsl);
    // Lift lightness so multiplying over the baked texture keeps it readable.
    color.setHSL(hsl.h, hsl.s, Math.max(hsl.l, 0.62));
    tintColorCache.set(texture, color);
    return color;
  } catch {
    return undefined;
  }
}

function combinedTint(skins: SkinTextures): THREE.Color {
  const combined = new THREE.Color(0, 0, 0);
  let count = 0;
  for (const slot of Object.keys(skins) as SkinSlot[]) {
    const texture = skins[slot];
    const color = texture ? averageTextureColor(texture) : undefined;
    if (!color) continue;
    combined.add(color);
    count++;
  }
  if (count > 0) combined.multiplyScalar(1 / count);
  else combined.setRGB(1, 1, 1);
  return combined;
}

export function updateCharacter(
  root: THREE.Group,
  config: CharacterConfig,
  skins: SkinTextures = {},
) {
  // The loaded GLB persists across updates; nothing here may dispose its geometry or materials.
  root.scale.setScalar(0.8 + config.body.height * 0.4);
  root.traverse((object) => {
    if (object instanceof THREE.Bone) shapeBone(object, config.body);
  });
  const tint = combinedTint(skins);
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (material.name === SUIT_MATERIAL_NAME) material.color.copy(tint);
    }
  });
}
