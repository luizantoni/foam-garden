import {
    engine,
    PointerEvents,
    PointerEventType,
    InputAction
} from '@dcl/sdk/ecs'
import { BaseFlowerCollider, PickedUp } from '../definitions'
import { currentPlayerId } from './helpers'

export function updateBaseColliderUISystem() {
    if (!currentPlayerId) {
        return
    }

    // Check if player is currently holding a flower
    let playerHoldingFlower = false
    for (const [entity, pickedUp] of engine.getEntitiesWith(PickedUp)) {
        if (pickedUp.avatarId === currentPlayerId) {
            playerHoldingFlower = true
            break
        }
    }

    // Update all base flower colliders
    for (const [entity] of engine.getEntitiesWith(BaseFlowerCollider)) {
        if (playerHoldingFlower) {
            // Show "Place flower here" when holding a flower
            PointerEvents.createOrReplace(entity, {
                pointerEvents: [
                    {
                        eventType: PointerEventType.PET_DOWN,
                        eventInfo: {
                            hoverText: 'Place flower here',
                            maxDistance: 8,
                            button: InputAction.IA_PRIMARY
                        }
                    }
                ]
            })
        } else {
            // Remove pointer events entirely when not holding a flower (no E button, no hover text)
            PointerEvents.createOrReplace(entity, {
                pointerEvents: []
            })
        }
    }
} 