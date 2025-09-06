'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import * as THREE from 'three'

export default function ThirdPersonControls() {
  const { camera } = useThree()
  const moveForward = useRef(false)
  const moveBackward = useRef(false)
  const moveLeft = useRef(false)
  const moveRight = useRef(false)
  const velocity = useRef(new THREE.Vector3())
  const direction = useRef(new THREE.Vector3())

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveForward.current = true
          break
        case 'KeyS':
        case 'ArrowDown':
          moveBackward.current = true
          break
        case 'KeyA':
        case 'ArrowLeft':
          moveRight.current = true
          break
        case 'KeyD':
        case 'ArrowRight':
          moveLeft.current = true
          break
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveForward.current = false
          break
        case 'KeyS':
        case 'ArrowDown':
          moveBackward.current = false
          break
        case 'KeyA':
        case 'ArrowLeft':
          moveRight.current = false
          break
        case 'KeyD':
        case 'ArrowRight':
          moveLeft.current = false
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useFrame((state, delta) => {
    const speed = 15 // Increased from 5 to 15
    const damping = 0.85

    direction.current.z = Number(moveForward.current) - Number(moveBackward.current)
    direction.current.x = Number(moveRight.current) - Number(moveLeft.current)
    direction.current.normalize()

    if (moveForward.current || moveBackward.current) {
      velocity.current.z -= direction.current.z * speed * delta
    }
    if (moveLeft.current || moveRight.current) {
      velocity.current.x -= direction.current.x * speed * delta
    }

    // Apply movement
    const moveVector = new THREE.Vector3()
    moveVector.copy(velocity.current).multiplyScalar(delta)
    camera.position.add(moveVector)

    // Apply damping
    velocity.current.multiplyScalar(damping)

    // Third-person camera positioning
    const targetY = 2.5 // Higher camera position for third-person
    const targetZ = camera.position.z + 3 // Camera behind player
    const targetX = camera.position.x

    // Smooth camera follow
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, delta * 5)
    camera.lookAt(targetX, targetY - 1, targetZ - 2) // Look at player position

    // Keep camera above ground
    if (camera.position.y < 1.6) {
      camera.position.y = 1.6
    }
    if (camera.position.y > 6) {
      camera.position.y = 6
    }

    // Keep camera within bounds
    const bounds = 8
    if (camera.position.x > bounds) camera.position.x = bounds
    if (camera.position.x < -bounds) camera.position.x = -bounds
    if (camera.position.z > bounds) camera.position.z = bounds
    if (camera.position.z < -bounds) camera.position.z = -bounds
  })

  return <PointerLockControls />
}
