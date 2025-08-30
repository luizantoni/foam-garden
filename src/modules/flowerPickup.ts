import {
    engine,
    inputSystem,
    InputAction,
    PointerEventType,
    Entity,
    Transform,
    AvatarAttach,
    AvatarAnchorPointType,
    AudioSource
} from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { FlowerPickupComponent, PickedUp, BaseFlowerCollider } from '../definitions'
import { currentPlayerId, getPlayerPosition } from './helpers'
import { parentEntity, syncEntity, getParent, getChildren, removeParent } from '@dcl/sdk/network'
import { playSound } from './factory'

export function flowerPickupSystem() {
    if (!currentPlayerId) {
        return
    }

    // Drop flower
    // Only happens if the player has a flower picked up
    for (const [entity, pickedUp] of engine.getEntitiesWith(PickedUp)) {
        const tryToDropCommand = inputSystem.getInputCommand(InputAction.IA_PRIMARY, PointerEventType.PET_DOWN)
        const pickedUpChild = Array.from(getChildren(entity))[0]
        if (pickedUp.avatarId !== currentPlayerId || !pickedUpChild) continue

        if (tryToDropCommand) {
            const hitPosition = tryToDropCommand.hit?.position || getPlayerPosition()
            const hitEntity = tryToDropCommand.hit?.entityId as Entity
            const hitParentEntity = getParent(hitEntity)

            let drop = false

            // Flowers can ONLY be placed on the base flower collider
            if (hitEntity && BaseFlowerCollider.getOrNull(hitEntity)) {
                const baseCollider = BaseFlowerCollider.getMutable(hitEntity)
                
                // Get the surface normal to orient the flower properly
                const hitNormal = tryToDropCommand.hit?.normalHit || Vector3.Up()
                
                // Ensure the normal is properly normalized
                const surfaceNormal = Vector3.normalize(hitNormal)
                
                // Calculate the exact position on the surface with proper offset
                const surfaceOffset = Vector3.scale(surfaceNormal, 0.05) // Small offset to prevent clipping
                const finalPosition = Vector3.add(hitPosition, surfaceOffset)
                
                // Calculate rotation to make flower stand upright on the surface
                // This ensures the flower's Y-axis aligns with the surface normal
                const up = surfaceNormal
                const forward = Vector3.Forward() // Default forward direction
                const right = Vector3.normalize(Vector3.cross(up, forward))
                const correctedForward = Vector3.cross(right, up)
                
                // Create rotation that makes flower stand upright relative to surface
                const rotation = Quaternion.fromLookAt(Vector3.Zero(), correctedForward, up)
                
                // Add some random rotation around the Y-axis for natural variation
                const randomYRotation = Quaternion.fromEulerDegrees(0, Math.random() * 360, 0)
                const finalRotation = Quaternion.multiply(rotation, randomYRotation)

                // Place the flower with proper surface normal orientation
                Transform.createOrReplace(pickedUpChild, {
                    position: finalPosition,
                    rotation: finalRotation
                })
                
                removeParent(pickedUpChild)
                baseCollider.hasFlower = true
                FlowerPickupComponent.getMutable(pickedUpChild).isPickedUp = false
                drop = true
                
                console.log('✅ Flower successfully placed on base collider with proper surface normal orientation!')
            } else {
                // Flowers can ONLY be placed on the base flower collider
                // If not on the collider, don't allow placement and give feedback
                console.log('❌ Flowers can only be placed on the base flower collider!')
                drop = false
                
                // Optional: Play error sound or show visual feedback
                // playSound('sounds/error.mp3', false, pickedUpChild)
            }

            if (drop) {
                PickedUp.deleteFrom(entity)
                playSound('sounds/placedplant.mp3', false, pickedUpChild)
            }
        }
        return
    }

    // Pick up flower
    // Only happens when there isn't any PickedUp component
    for (const [entity, flower] of engine.getEntitiesWith(FlowerPickupComponent)) {
        if (!flower.isPickedUp && inputSystem.isTriggered(InputAction.IA_PRIMARY, PointerEventType.PET_DOWN, entity)) {
            const parentFlower = engine.addEntity()
            PickedUp.create(parentFlower, { avatarId: currentPlayerId })

            AvatarAttach.create(parentFlower, {
                avatarId: currentPlayerId,
                anchorPointId: AvatarAnchorPointType.AAPT_RIGHT_HAND
            })

            Transform.createOrReplace(entity, {
                position: Vector3.create(0, 0.1, 0),
                rotation: Quaternion.fromEulerDegrees(0, 0, 0)
            })

            syncEntity(parentFlower, [AvatarAttach.componentId, Transform.componentId, PickedUp.componentId])
            parentEntity(entity, parentFlower)

            FlowerPickupComponent.getMutable(entity).isPickedUp = true
            playSound('sounds/hitplant.mp3', false, entity)
        }
    }
} 