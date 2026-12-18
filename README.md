# Perfume Studio

An interactive 3D perfume bottle configurator built with Three.js.

## About

Perfume Studio lets a user design their own perfume bottle. The user can change the liquid color, the cap style and the bottle shape, then rotate, resize and move the bottle, and look at it from different camera angles.

## Features

- Liquid color: pink, blue and purple
- Cap style: gold, silver and black
- Bottle shape: round and square
- Rotate, size and move sliders, plus a Reset button
- Camera presets: Front, Top and Close-up, with smooth movement
- Free camera: drag to orbit, scroll to zoom, right-drag to pan
- Hover feedback: the cap and the liquid glow when the mouse is over them, and a label shows which part it is
- Smooth color transitions

## Computer Graphics concepts used

- **Geometric transformations:** rotation, scaling and translation of the bottle through sliders
- **Lighting and shading:** ambient, directional and point lights, a physically based glass material and a metallic gold cap with specular reflection
- **Camera control:** orbit controls and preset camera positions
- **Interactive state feedback:** raycasting for hover highlight and smooth animated transitions

## HCI principles used

- Fitts's Law: large buttons placed close to the 3D canvas
- Gestalt principles: grouped controls, similar button styles and a separate control panel
- Affordances: sliders, color circles and buttons that look clickable

## How to run

1. Install Node.js from https://nodejs.org
2. Open a terminal in the `source-code` folder
3. Install the packages:

   ```
   npm install
   ```

4. Start the app:

   ```
   npm run dev
   ```

5. Open the link shown in the terminal (usually http://localhost:5173)

## Project structure

```
source-code/
├── index.html      page layout and controls
├── package.json    project settings and packages
└── src/
    ├── main.js     3D scene, lights, camera and interactions
    └── style.css   styling of the interface
```

## Built with

- [Three.js](https://threejs.org)
- [Vite](https://vitejs.dev)

## Credits

The bottle is built from basic Three.js shapes (cylinders and boxes). No external 3D models were used.