# Retro Hill Climber

## Overview

Retro Hill Climber is an 80s-themed HTML5 browser game inspired by Hill Climb Racing. The game features a physics-based vehicle climbing system with retro neon aesthetics, character/vehicle selection, collectibles, and progressive unlocking mechanics. Built entirely with vanilla JavaScript, HTML5 Canvas, and CSS, the game provides a nostalgic gaming experience with modern web technologies.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single Page Application (SPA)**: Uses screen-based navigation with JavaScript state management
- **Modular JavaScript Design**: Core functionality split across specialized classes:
  - `Game`: Main game loop and state management
  - `PhysicsEngine`: Handles gravity, collision detection, and movement physics
  - `AudioManager`: Web Audio API-based sound system with procedural audio generation
  - `Camera`: Viewport management for following player movement
- **HTML5 Canvas Rendering**: 2D canvas context for all game graphics and animations
- **CSS-based UI**: Retro-themed interface with neon colors, grid animations, and 80s aesthetic

### Game Systems
- **Physics System**: Custom physics engine with gravity, friction, air resistance, and bounce mechanics
- **Progression System**: Aura points currency for unlocking characters, vehicles, and maps
- **Audio System**: Procedural sound generation using Web Audio API oscillators for retro sound effects
- **State Persistence**: Browser localStorage for saving game progress and user preferences
- **Responsive Design**: Adaptive canvas sizing and touch controls for mobile devices

### Input Management
- **Multi-input Support**: Keyboard controls for desktop and touch controls for mobile devices
- **Audio Context Management**: Handles browser audio policy requirements with user interaction triggers

### Performance Considerations
- **Efficient Rendering**: Canvas-based rendering with optimized draw calls
- **Memory Management**: Object pooling for collectibles and particles
- **Frame Rate Management**: RequestAnimationFrame-based game loop with delta time calculations

## External Dependencies

### Browser APIs
- **Web Audio API**: For procedural sound generation and audio management
- **Canvas 2D API**: Core rendering engine for all game graphics
- **LocalStorage API**: Game state persistence and user preference storage
- **Touch Events API**: Mobile device input handling

### Deployment Platform
- **Vercel**: Static site hosting with optimized caching headers and routing configuration
- **Static Asset Delivery**: All game assets served as static files with performance optimizations

### Browser Compatibility
- **Modern Web Standards**: Requires ES6+ support and modern browser APIs
- **Progressive Enhancement**: Graceful degradation for unsupported audio features
- **Mobile Optimization**: Touch-friendly controls and responsive viewport handling