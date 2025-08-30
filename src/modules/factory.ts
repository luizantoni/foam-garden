import {
  engine,
  GltfContainer,
  Transform,
  PointerEvents,
  PointerEventType,
  InputAction,
  Entity,
  MeshCollider,
  AudioSource,
  ColliderLayer
} from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { FlowerPickupComponent, FlowerType, getFlowerData, BaseFlowerCollider, WindAnimationComponent } from '../definitions'
import { syncEntity } from '@dcl/sdk/network'

export enum SyncEntityIDs {
  FLOWER1 = 1, FLOWER2 = 2, FLOWER3 = 3, FLOWER4 = 4, FLOWER5 = 5,
  FLOWER6 = 6, FLOWER7 = 7, FLOWER8 = 8, FLOWER9 = 9, FLOWER10 = 10,
  FLOWER11 = 11, FLOWER12 = 12, FLOWER13 = 13, FLOWER14 = 14, FLOWER15 = 15,
  FLOWER16 = 16, FLOWER17 = 17, FLOWER18 = 18, FLOWER19 = 19, FLOWER20 = 20,
  FLOWER21 = 21, FLOWER22 = 22, FLOWER23 = 23, FLOWER24 = 24, FLOWER25 = 25,
  FLOWER26 = 26, FLOWER27 = 27, FLOWER28 = 28, FLOWER29 = 29, FLOWER30 = 30,
  FLOWER31 = 31, FLOWER32 = 32, FLOWER33 = 33, FLOWER34 = 34, FLOWER35 = 35,
  FLOWER36 = 36, FLOWER37 = 37, FLOWER38 = 38, FLOWER39 = 39, FLOWER40 = 40,
  FLOWER41 = 41, FLOWER42 = 42, FLOWER43 = 43, FLOWER44 = 44, FLOWER45 = 45,
  FLOWER46 = 46, FLOWER47 = 47, FLOWER48 = 48, FLOWER49 = 49, FLOWER50 = 50,
  FLOWER51 = 51, FLOWER52 = 52, FLOWER53 = 53, FLOWER54 = 54, FLOWER55 = 55,
  FLOWER56 = 56, FLOWER57 = 57, FLOWER58 = 58, FLOWER59 = 59, FLOWER60 = 60,
  FLOWER61 = 61, FLOWER62 = 62, FLOWER63 = 63, FLOWER64 = 64, FLOWER65 = 65,
  FLOWER66 = 66, FLOWER67 = 67, FLOWER68 = 68, FLOWER69 = 69, FLOWER70 = 70,
  FLOWER71 = 71, FLOWER72 = 72, FLOWER73 = 73, FLOWER74 = 74, FLOWER75 = 75,
  FLOWER76 = 76, FLOWER77 = 77, FLOWER78 = 78, FLOWER79 = 79, FLOWER80 = 80,
  BASE_COLLIDER = 100
}

export function createFlower(flowerType: FlowerType, position: Vector3, id: SyncEntityIDs, addWindAnimation: boolean = false) {
  const flowerEntity = engine.addEntity()
  const flowerData = getFlowerData(flowerType)

  GltfContainer.create(flowerEntity, {
    src: flowerData.model,
    visibleMeshesCollisionMask: ColliderLayer.CL_POINTER,
    invisibleMeshesCollisionMask: undefined
  })

  Transform.create(flowerEntity, { position })

  FlowerPickupComponent.create(flowerEntity, {
    flowerType: flowerType,
    isPickedUp: false
  })

  // Add wind animation if requested
  if (addWindAnimation) {
    WindAnimationComponent.create(flowerEntity, {
      time: Math.random() * Math.PI * 2, // Random starting time
      amplitude: 8 + Math.random() * 7, // Varying wind strength (8-15)
      frequency: 0.6 + Math.random() * 0.4, // Varying wind speed (0.6-1.0)
      phase: Math.random() * Math.PI * 2 // Random starting phase
    })
  }

  PointerEvents.create(flowerEntity, {
    pointerEvents: [
      {
        eventType: PointerEventType.PET_DOWN,
        eventInfo: {
          hoverText: 'Pick up flower',
          maxDistance: 8,
          button: InputAction.IA_PRIMARY
        }
      }
    ]
  })

  syncEntity(
    flowerEntity,
    [Transform.componentId, FlowerPickupComponent.componentId, AudioSource.componentId],
    id
  )

  return flowerEntity
}

export function createBaseFlowerCollider(position: Vector3, id: SyncEntityIDs) {
  const baseEntity = engine.addEntity()

  GltfContainer.create(baseEntity, {
    src: 'assets/scene/baseflowerCollider.glb', // SOLID base collider file - this should NEVER move
    visibleMeshesCollisionMask: ColliderLayer.CL_POINTER | ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: undefined
  })

  Transform.create(baseEntity, { position })

  BaseFlowerCollider.create(baseEntity, {
    hasFlower: false
  })

  PointerEvents.create(baseEntity, {
    pointerEvents: [
      {
        eventType: PointerEventType.PET_DOWN,
        eventInfo: {
          hoverText: '', // Empty initially, will be updated by system
          maxDistance: 8,
          button: InputAction.IA_PRIMARY
        }
      }
    ]
  })

  syncEntity(
    baseEntity,
    [Transform.componentId, BaseFlowerCollider.componentId],
    id
  )

  return baseEntity
}

export function playSound(audio: string, loop: boolean = false, entity: Entity) {
  AudioSource.createOrReplace(entity, {
    audioClipUrl: audio,
    loop,
    playing: true
  })

  return entity
}
