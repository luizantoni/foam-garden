import {
  engine,
  Transform,
  GltfContainer,
  AudioSource,
  ColliderLayer,
  PointerEvents,
  PointerEventType,
  InputAction
} from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { FlowerType, WindAnimationComponent, BaseFlowerCollider } from './definitions'
import { flowerPickupSystem } from './modules/flowerPickup'
import { updateBaseColliderUISystem } from './modules/baseColliderUI'
import { createFlower, SyncEntityIDs } from './modules/factory'
import { getPlayerID } from './modules/helpers'
import { windAnimationSystem } from './modules/windAnimation'
import { syncEntity } from '@dcl/sdk/network'

export function main() {
  // get player ID
  getPlayerID()

  // Remove/hide any existing tables and beer dispenser from the scene
  const tableEntity = engine.getEntityOrNullByName("tables")
  if (tableEntity) {
    engine.removeEntity(tableEntity)
  }

  const dispenserEntity = engine.getEntityOrNullByName("dispenser")
  if (dispenserEntity) {
    engine.removeEntity(dispenserEntity)
  }

  const beerDispenserEntity = engine.getEntityOrNullByName("beerDispenser")
  if (beerDispenserEntity) {
    engine.removeEntity(beerDispenserEntity)
  }

  const baseDarkEntity = engine.getEntityOrNullByName("baseDark")
  if (baseDarkEntity) {
    engine.removeEntity(baseDarkEntity)
  }

  const baseDarkColliderEntity = engine.getEntityOrNullByName("baseDarkCollider")
  if (baseDarkColliderEntity) {
    engine.removeEntity(baseDarkColliderEntity)
  }

  const baseDarkWithColliderEntity = engine.getEntityOrNullByName("baseDarkWithCollider")
  if (baseDarkWithColliderEntity) {
    engine.removeEntity(baseDarkWithColliderEntity)
  }

  const floorEntity = engine.getEntityOrNullByName("floor")
  if (floorEntity) {
    engine.removeEntity(floorEntity)
  }

  // Camera control is now free - no forced view restrictions

  // Create STATIC base flower collider (NO WIND ANIMATION - should stay completely still)
  const baseColliderEntity = engine.addEntity()
  GltfContainer.create(baseColliderEntity, {
    src: 'assets/scene/baseflowerCollider.glb', // SOLID base collider - NEVER moves
    visibleMeshesCollisionMask: ColliderLayer.CL_POINTER | ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: undefined
  })
  Transform.create(baseColliderEntity, {
    position: Vector3.create(16, 0.1, 16), // Ground level
    scale: Vector3.create(1, 1, 1)
  })
  
  // Add the base collider component to this STATIC entity
  BaseFlowerCollider.create(baseColliderEntity, {
    hasFlower: false
  })
  
  // Add pointer events for flower placement to the STATIC collider
  PointerEvents.create(baseColliderEntity, {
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
  
  // Sync the STATIC base collider entity
  syncEntity(
    baseColliderEntity,
    [Transform.componentId, BaseFlowerCollider.componentId],
    SyncEntityIDs.BASE_COLLIDER
  )
  
  // Create SEPARATE decorative leaves entity (WITH WIND ANIMATION - only this moves)
  const baseflowerLeavesEntity = engine.addEntity()
  GltfContainer.create(baseflowerLeavesEntity, {
    src: 'assets/scene/baseFlowerleaves.glb' // DECORATIVE leaves only - this will move
  })
  Transform.create(baseflowerLeavesEntity, {
    position: Vector3.create(16, 0.2, 16), // Slightly above the base collider
    scale: Vector3.create(1, 1, 1)
  })
  
  // Add wind animation component ONLY to the leaves (NOT the collider)
  WindAnimationComponent.create(baseflowerLeavesEntity, {
    time: 0,
    amplitude: 15, // Wind strength (subtle)
    frequency: 0.8, // Wind speed
    phase: Math.random() * Math.PI * 2 // Random starting phase for natural variation
  })
  
  console.log('Created STATIC base collider:', baseColliderEntity)
  console.log('Created ANIMATED leaves:', baseflowerLeavesEntity)

  // Load skybox cube around the base flower collider
  const skyboxEntity = engine.addEntity()
  GltfContainer.create(skyboxEntity, {
    src: 'assets/scene/skyboxcube.glb'
  })
  Transform.create(skyboxEntity, {
    position: Vector3.create(16, 0, 16), // Centered around the base collider
    scale: Vector3.create(1, 1, 1) // Adjust scale as needed
  })

  // Add multiple bird sound sources around the scene for better coverage and volume
  const birdSoundPositions = [
    Vector3.create(8, 3, 8),   // Front-left corner
    Vector3.create(24, 3, 8),  // Front-right corner
    Vector3.create(8, 3, 24),  // Back-left corner
    Vector3.create(24, 3, 24), // Back-right corner
    Vector3.create(16, 4, 16), // Center above
    Vector3.create(4, 2, 16),  // Left side
    Vector3.create(28, 2, 16), // Right side
    Vector3.create(16, 2, 4),  // Front center
    Vector3.create(16, 2, 28)  // Back center
  ]

  birdSoundPositions.forEach((position, index) => {
    const birdSoundEntity = engine.addEntity()
    Transform.create(birdSoundEntity, {
      position: position
    })
    AudioSource.create(birdSoundEntity, {
      audioClipUrl: 'sounds/passarinhos.mp3',
      loop: true,
      playing: true,
      volume: 0.8 // Increased volume for better audibility
    })
  })

  // Spawn flowers throughout the entire 2x2 scene volume
  const flowerPositions = [
    // Center area flowers (around base collider)
    Vector3.create(16, 1.5, 16), Vector3.create(15.2, 2, 16.8), Vector3.create(16.8, 2.5, 15.2),
    Vector3.create(14.5, 3, 17.5), Vector3.create(17.5, 3.5, 14.5), Vector3.create(16, 4, 16),

    // Front section (Z: 0-10)
    Vector3.create(8, 2, 4), Vector3.create(12, 3, 6), Vector3.create(20, 4, 8), Vector3.create(24, 2.5, 5),
    Vector3.create(6, 3.5, 2), Vector3.create(14, 5, 3), Vector3.create(18, 2.2, 7), Vector3.create(26, 4.5, 9),
    Vector3.create(10, 6, 4), Vector3.create(22, 3.8, 6), Vector3.create(4, 2.8, 8), Vector3.create(28, 5.5, 4),

    // Front-center section (Z: 10-16)
    Vector3.create(5, 3, 12), Vector3.create(9, 4.5, 14), Vector3.create(13, 2.3, 11), Vector3.create(19, 5.2, 15),
    Vector3.create(23, 3.7, 13), Vector3.create(27, 4, 12), Vector3.create(7, 6, 10), Vector3.create(25, 2.7, 14),
    Vector3.create(11, 3.3, 15), Vector3.create(17, 4.8, 11), Vector3.create(21, 5.8, 13), Vector3.create(29, 3.5, 15),

    // Back-center section (Z: 16-22)
    Vector3.create(6, 4.2, 18), Vector3.create(10, 2.5, 20), Vector3.create(14, 5.5, 19), Vector3.create(18, 3.2, 21),
    Vector3.create(22, 4.7, 17), Vector3.create(26, 2.9, 19), Vector3.create(8, 5, 21), Vector3.create(12, 3.8, 18),
    Vector3.create(20, 6.2, 20), Vector3.create(24, 4.3, 18), Vector3.create(28, 3.6, 21), Vector3.create(4, 5.3, 19),

    // Back section (Z: 22-32)
    Vector3.create(7, 3.4, 24), Vector3.create(11, 4.9, 26), Vector3.create(15, 2.6, 28), Vector3.create(19, 5.7, 25),
    Vector3.create(23, 3.9, 27), Vector3.create(27, 4.4, 29), Vector3.create(9, 2.2, 30), Vector3.create(13, 5.9, 24),
    Vector3.create(17, 3.7, 26), Vector3.create(21, 4.6, 28), Vector3.create(25, 2.8, 30), Vector3.create(29, 6, 25),

    // Left edge flowers (X: 0-8)
    Vector3.create(2, 3.5, 8), Vector3.create(4, 4.8, 12), Vector3.create(6, 2.7, 16), Vector3.create(3, 5.3, 20),
    Vector3.create(5, 3.9, 24), Vector3.create(7, 4.2, 28), Vector3.create(1, 2.4, 14), Vector3.create(3, 5.7, 18),

    // Right edge flowers (X: 24-32)
    Vector3.create(26, 4.1, 7), Vector3.create(28, 2.9, 11), Vector3.create(30, 5.4, 15), Vector3.create(25, 3.6, 19),
    Vector3.create(27, 4.7, 23), Vector3.create(29, 2.3, 27), Vector3.create(31, 5.8, 13), Vector3.create(26, 3.2, 17),

    // High altitude flowers (Y: 6-10)
    Vector3.create(8, 7, 8), Vector3.create(12, 8.5, 12), Vector3.create(20, 7.3, 20), Vector3.create(24, 9, 24),
    Vector3.create(6, 6.7, 18), Vector3.create(14, 8.2, 6), Vector3.create(22, 7.8, 26), Vector3.create(26, 6.5, 10),
    Vector3.create(10, 9.5, 22), Vector3.create(18, 8.8, 14), Vector3.create(4, 7.5, 25), Vector3.create(28, 9.2, 7),

    // Corner flowers
    Vector3.create(2, 4, 2), Vector3.create(30, 3.5, 2), Vector3.create(2, 5, 30), Vector3.create(30, 4.5, 30),
    Vector3.create(1, 6, 16), Vector3.create(31, 2.5, 16), Vector3.create(16, 3.5, 1), Vector3.create(16, 5.5, 31),

    // Random scattered throughout
    Vector3.create(15, 6.5, 9), Vector3.create(17, 2.8, 23), Vector3.create(9, 4.3, 17), Vector3.create(23, 7.2, 11),
    Vector3.create(11, 5.6, 29), Vector3.create(21, 3.1, 5), Vector3.create(5, 8.4, 21), Vector3.create(27, 6.8, 15)
  ]

  // Create flowers - all using flower.glb only
  flowerPositions.forEach((position, index) => {
    const syncId = (index + 1) as SyncEntityIDs // FLOWER1 through FLOWER80
    // Add wind animation to some flowers for variety (every 3rd flower)
    const addWind = (index % 3 === 0)
    createFlower(FlowerType.FLOWER1, position, syncId, addWind) // Only use flower.glb
  })

  // Add the flower pickup system
  engine.addSystem(flowerPickupSystem)

  // Add the system to update base collider UI based on pickup state
  engine.addSystem(updateBaseColliderUISystem)

  // Add the wind animation system
  engine.addSystem(windAnimationSystem)
}




