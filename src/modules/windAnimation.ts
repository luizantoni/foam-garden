import { engine, Transform } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { WindAnimationComponent } from '../definitions'

export function windAnimationSystem(deltaTime: number) {
  for (const [entity, windAnim] of engine.getEntitiesWith(WindAnimationComponent)) {
    const transform = Transform.getMutable(entity)
    const mutableWindAnim = WindAnimationComponent.getMutable(entity)
    
    // Update time
    mutableWindAnim.time += deltaTime
    
    // Calculate wind sway using sine waves for natural movement
    const swayX = Math.sin(mutableWindAnim.time * mutableWindAnim.frequency + mutableWindAnim.phase) * mutableWindAnim.amplitude * 0.01
    const swayZ = Math.sin(mutableWindAnim.time * mutableWindAnim.frequency * 0.7 + mutableWindAnim.phase * 1.3) * mutableWindAnim.amplitude * 0.008
    const swayY = Math.sin(mutableWindAnim.time * mutableWindAnim.frequency * 0.5 + mutableWindAnim.phase * 0.8) * mutableWindAnim.amplitude * 0.005
    
    // Apply subtle rotation for natural swaying effect
    const rotationX = Quaternion.fromEulerDegrees(swayX * 2, 0, swayZ * 2)
    const rotationY = Quaternion.fromEulerDegrees(0, swayY * 3, 0)
    
    // Combine rotations for natural movement
    const finalRotation = Quaternion.multiply(rotationX, rotationY)
    
    // Apply the wind animation to the transform
    Transform.createOrReplace(entity, {
      position: transform.position,
      rotation: finalRotation,
      scale: transform.scale
    })
  }
}
