import { Vector3 } from '@dcl/sdk/math'
import { engine, Schemas } from '@dcl/sdk/ecs'
/**
 * Types
 */

export enum FlowerType {
  FLOWER1 = 'flower.glb'
}

export const FlowerPickupComponent = engine.defineComponent('FlowerPickupComponent', {
  flowerType: Schemas.EnumString(FlowerType, FlowerType.FLOWER1),
  isPickedUp: Schemas.Boolean
})

export const PickedUp = engine.defineComponent('PickedUp', {
  avatarId: Schemas.String
})

export const BaseFlowerCollider = engine.defineComponent('BaseFlowerCollider', {
  hasFlower: Schemas.Boolean
})

export const WindAnimationComponent = engine.defineComponent('WindAnimationComponent', {
  time: Schemas.Number,
  amplitude: Schemas.Number,
  frequency: Schemas.Number,
  phase: Schemas.Number
})

export function getFlowerData(flowerType: FlowerType) {
  return {
    model: `assets/scene/${flowerType}`,
    name: flowerType.replace('.glb', '')
  }
}
