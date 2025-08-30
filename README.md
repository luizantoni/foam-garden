# Flower Garden (SDK7 Version)

_A peaceful flower garden where you can collect and arrange flowers_

> Please visit the [SDK7 scene template](https://github.com/decentraland/sdk7-scene-template) for a SDK7 summary.

## Description

A 2x2 flower garden scene where you can pick up various flowers scattered around the area and place them on a central base collider. The scene uses P2P messaging to synchronize flower interactions between players.

## Instructions

Pick up and put down flowers using the <kbd>E</kbd> key. You can place flowers on the central base flower collider or drop them on any flat surface. The base collider can only hold one flower at a time, so choose wisely! 

Use your mouse to look around and <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> keys on your keyboard to move forward, left, backward and right respectively. Pressing the <kbd>Space</kbd> key will make your avatar jump.

## Features

- **Flower Collection**: Six different flower types scattered around the 2x2 scene
- **Interactive Base Collider**: Central placement area for your selected flower
- **Pickup/Drop Mechanics**: Smooth flower handling with visual and audio feedback
- **Multiplayer Support**: Synchronized flower states across all players

## Scene Layout

- **2x2 parcels**: Spacious garden area to explore
- **Scattered Flowers**: Various flower types positioned around corners, edges, and center areas
- **Central Base**: Flower collider positioned at the heart of the garden
- **First-person Camera**: Optimal viewing mode for flower collection

## Try it out

**Previewing the scene**

1. Download this repository
2. Open the command line and navigate to this scene root directory
3. Run:

```
npm install
```

4. Then run:

```
npm start
```

## Flower Types

The garden includes 6 different flower varieties:
- Flower (basic)
- Flower2 through Flower6 (various designs)

Each flower can be picked up and placed on the central base collider to create your perfect arrangement.

## Technical Details

Built with Decentraland SDK7, featuring:
- Entity-Component-System architecture
- Network synchronization for multiplayer
- Physics-based interactions
- 3D audio feedback
