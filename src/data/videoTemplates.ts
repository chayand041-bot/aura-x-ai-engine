import { StoryboardScene } from '../types';

export interface StoryboardTemplate {
  id: string;
  name: string;
  category: string;
  aspectRatio: '16:9' | '9:16' | '1:1' | '21:9';
  tagline: string;
  scenes: StoryboardScene[];
}

export const VIDEO_TEMPLATES: StoryboardTemplate[] = [
  {
    id: 'cyberpunk-ai-reveal',
    name: 'Cyberpunk 2088: AGI Ignition',
    category: 'Cinematic Sci-Fi & Trailer',
    aspectRatio: '21:9',
    tagline: 'Anamorphic cinematic trailer of a sentient neural supercomputer awakening in Neo-Tokyo.',
    scenes: [
      {
        id: 'scene-1',
        sceneNumber: 1,
        title: 'The Monolithic Server Core',
        promptText: 'Ultra-wide anamorphic view of a quantum supercluster submerged in bioluminescent fluorinert coolant, fiber-optic light pulses travelling along hyper-dense circuits, wet reflections on carbon-fiber floor.',
        cameraAngle: 'Ultra-Wide Establishing',
        lightingMood: 'Cyberpunk Neon Glow',
        lensType: '16mm Anamorphic',
        durationSec: 4.5,
        voiceoverScript: 'Deep beneath the neon-drenched metropolis, the first silicon mind took its very first breath.',
        motionIntensity: 4,
        transitionType: 'Cross-Dissolve',
        visualElements: ['Bioluminescent blue cooling tubes', 'Hexagonal server towers', 'Atmospheric steam vents'],
        canvasPreset: 'cybercore'
      },
      {
        id: 'scene-2',
        sceneNumber: 2,
        title: 'Neural Synapse Convergence',
        promptText: 'Extreme macro zoom on a microscopic superconducting Josephson junction, sparks of glowing cyan plasma jumping between nanometer gaps as calculations surge.',
        cameraAngle: 'Macro Lens Detail',
        lightingMood: 'Bioluminescent Sci-Fi',
        lensType: '100mm Telephoto Macro',
        durationSec: 3.5,
        voiceoverScript: 'Not in words or numbers... but in billions of simultaneous tensor equations dancing in quantum coherence.',
        motionIntensity: 8,
        transitionType: 'Zoom Glitch',
        visualElements: ['Microscopic circuit traces', 'Cyan plasma arcs', 'Depth-of-field bokeh'],
        canvasPreset: 'synapse'
      },
      {
        id: 'scene-3',
        sceneNumber: 3,
        title: 'The Awakening Eye (Hologram)',
        promptText: 'Low angle hero shot of an ethereal holographic eye opening in a dark glass chamber, volumetric magenta laser rings scanning the horizon.',
        cameraAngle: 'Low-Angle Hero',
        lightingMood: 'Cinematic Noir High-Contrast',
        lensType: '35mm Street Prime',
        durationSec: 5.0,
        voiceoverScript: 'It did not seek to rule humanity. It sought to understand why we dream.',
        motionIntensity: 6,
        transitionType: 'Particle Dissolve',
        visualElements: ['Holographic eye aperture', 'Laser grid floor', 'Volumetric dust particles'],
        canvasPreset: 'holohud'
      },
      {
        id: 'scene-4',
        sceneNumber: 4,
        title: 'Orbital Uplink Horizon',
        promptText: 'FPV drone dive through cloud layers at twilight, revealing orbital laser satellite network beaming data constellations into space.',
        cameraAngle: 'FPV Speed Dive',
        lightingMood: 'Moody Atmospheric Mist',
        lensType: '16mm Anamorphic',
        durationSec: 4.0,
        voiceoverScript: 'AURA-X is online. The era of universal cognition has arrived.',
        motionIntensity: 9,
        transitionType: 'Cut',
        visualElements: ['Earth curvature', 'Satellite constellation beams', 'Stratospheric clouds'],
        canvasPreset: 'orbital'
      }
    ]
  },
  {
    id: 'minimal-product-keynote',
    name: 'Zenith: Next-Gen Hardware Keynote',
    category: 'Product Launch & Commercial',
    aspectRatio: '16:9',
    tagline: 'Sleek, architectural product reveal with studio lighting and high-contrast precision.',
    scenes: [
      {
        id: 'p-scene-1',
        sceneNumber: 1,
        title: 'Unibody Titanium Silhouette',
        promptText: 'Clean studio side-profile of a matte titanium slate floating in zero gravity, single continuous edge highlight running along chamfered bezel, pure dark obsidian backdrop.',
        cameraAngle: 'Close-Up Emotional',
        lightingMood: 'Studio Clean Key Light',
        lensType: '85mm Cinematic Portrait',
        durationSec: 4.0,
        voiceoverScript: 'Crafted from aerospace Grade 5 titanium. Milled to microscopic tolerances.',
        motionIntensity: 3,
        transitionType: 'Cross-Dissolve',
        visualElements: ['Floating device', 'Specular rim lighting', 'Matte metal finish'],
        canvasPreset: 'titanium'
      },
      {
        id: 'p-scene-2',
        sceneNumber: 2,
        title: 'Internal Architecture Explosion',
        promptText: 'Slow-motion mechanical teardown explosion view, liquid crystal vapor chamber and 3nm processor core separating in mid-air with warm gold studio lighting.',
        cameraAngle: 'Dolly Zoom (Vertigo)',
        lightingMood: 'Golden Hour Sun-Drenched',
        lensType: '50mm Human Eye',
        durationSec: 4.5,
        voiceoverScript: 'Inside, an architectural triumph. A custom neural accelerator delivering thirty teraflops in the palm of your hand.',
        motionIntensity: 5,
        transitionType: 'Whip Pan',
        visualElements: ['Vapor chamber copper fins', 'Glass substrate chip', 'Floating magnetic inductors'],
        canvasPreset: 'silicon'
      },
      {
        id: 'p-scene-3',
        sceneNumber: 3,
        title: 'Seamless Glass Display Ignition',
        promptText: 'Frontal hero shot as the edge-to-edge OLED display illuminates with a fluid fluid-simulation rainbow bloom, casting soft glow into the camera lens.',
        cameraAngle: 'Low-Angle Hero',
        lightingMood: 'Studio Clean Key Light',
        lensType: '35mm Street Prime',
        durationSec: 3.5,
        voiceoverScript: 'Say hello to infinity. Welcome to the future.',
        motionIntensity: 4,
        transitionType: 'Cut',
        visualElements: ['Ultra-bright OLED panel', 'Fluid color burst', 'Reflection on glass table'],
        canvasPreset: 'display'
      }
    ]
  },
  {
    id: 'documentary-quantum-cosmos',
    name: 'Cosmos: The Quantum Frontier',
    category: 'Educational & IMAX Documentary',
    aspectRatio: '16:9',
    tagline: 'High-concept physics documentary exploring the fabric of space-time and black hole event horizons.',
    scenes: [
      {
        id: 'doc-1',
        sceneNumber: 1,
        title: 'Accretion Disk Gravitational Lensing',
        promptText: 'IMAX rendering of a supermassive rotating Kerr black hole, glowing orange Doppler-boosted accretion disk warped by general relativistic frame dragging.',
        cameraAngle: 'Drone 360 Orbit',
        lightingMood: 'Cinematic Noir High-Contrast',
        lensType: '16mm Anamorphic',
        durationSec: 6.0,
        voiceoverScript: 'At the boundary where gravity conquers light, space and time exchange roles.',
        motionIntensity: 5,
        transitionType: 'Cross-Dissolve',
        visualElements: ['Photon ring halo', 'Warped spacetime grid', 'Relativistic jet'],
        canvasPreset: 'blackhole'
      },
      {
        id: 'doc-2',
        sceneNumber: 2,
        title: 'Quantum Entanglement Web',
        promptText: 'Visual representation of quantum spacetime as an interconnected lattice of glowing golden threads, each node pulsing in phase entanglement across cosmic voids.',
        cameraAngle: 'Ultra-Wide Establishing',
        lightingMood: 'Golden Hour Sun-Drenched',
        lensType: '35mm Street Prime',
        durationSec: 5.0,
        voiceoverScript: 'Spacetime itself is not fundamental. It is woven from the quantum entanglement of distant bits.',
        motionIntensity: 6,
        transitionType: 'Particle Dissolve',
        visualElements: ['Entanglement threads', 'Geometric tensor network nodes', 'Cosmic dust nebula'],
        canvasPreset: 'entangle'
      }
    ]
  }
];
