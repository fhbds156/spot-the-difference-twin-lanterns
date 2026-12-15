// scenes.js — the six hand-designed scenes of Twin Lanterns.
// A scene is a backdrop theme plus a list of painted objects; the twin
// panel applies the level's differences to those objects: one vanishes,
// one changes colour, one slides aside, one grows, one flips, one extra
// appears. Differences are ordered easiest first, so Relaxed (5),
// Classic (7) and Expert (8) hunt progressively sneakier changes.

const O = (id, k, x, y, s, c, c2, f) => ({ id, k, x, y, s, c, c2, f: !!f });

export const DIFFICULTIES = {
  relaxed: { label: 'Relaxed', differences: 5, seconds: 180, hints: 5, scoreScale: 1 },
  classic: { label: 'Classic', differences: 7, seconds: 120, hints: 3, scoreScale: 1.5 },
  expert: { label: 'Expert', differences: 8, seconds: 90, hints: 2, scoreScale: 2.2 },
};

export const LEVELS = [
  {
    id: 'harbour', name: 'Harbour Dawn', theme: 'harbour', seed: 1103,
    sub: 'First light, three boats, and one cat who supervises.',
    objects: [
      O('cloud1', 'cloud', 0.2, 0.13, 0.3, 'rgba(255,205,190,0.85)'),
      O('cloud2', 'cloud', 0.55, 0.08, 0.24, 'rgba(200,160,210,0.8)'),
      O('bird1', 'bird', 0.34, 0.2, 0.11, '#f2f0ea', '#8a93a8'),
      O('bird2', 'bird', 0.46, 0.15, 0.09, '#f2f0ea', '#8a93a8', true),
      O('bird3', 'bird', 0.85, 0.24, 0.1, '#e8e4da', '#7a8498'),
      O('kite', 'kite', 0.12, 0.3, 0.13, '#ff5d73', '#ffc857'),
      O('boatBig', 'boat', 0.3, 0.66, 0.3, '#c9403d', '#f6e3c8'),
      O('boatSmall', 'boat', 0.62, 0.6, 0.19, '#2a7f8c', '#ffe9b0', true),
      O('boatFar', 'boat', 0.86, 0.64, 0.15, '#5d4a8c', '#f2d8e8'),
      O('buoy', 'buoy', 0.5, 0.76, 0.11, '#e84a4a', '#f6f0e0'),
      O('duck', 'duck', 0.14, 0.8, 0.13, '#ffd23d', '#f5a623'),
      O('fishJump', 'fish', 0.79, 0.72, 0.11, '#ff8a5c', '#c9403d', true),
      O('lanternA', 'lantern', 0.08, 0.52, 0.11, '#ffb45e', '#e86a3d'),
      O('lanternB', 'lantern', 0.94, 0.48, 0.12, '#ff8fab', '#d94f70'),
      O('sign', 'sign', 0.2, 0.9, 0.17, '#8a5a34', '#ffe9b0'),
      O('barrel1', 'barrel', 0.38, 0.92, 0.13, '#9a683c', '#b98a52'),
      O('barrel2', 'barrel', 0.47, 0.93, 0.11, '#8a5a34', '#a87c48'),
      O('crate', 'crate', 0.58, 0.91, 0.14, '#b98a52', '#8a5a34'),
      O('cat', 'cat', 0.7, 0.9, 0.15, '#e8833d', '#fff0dc'),
      O('crab', 'crab', 0.85, 0.94, 0.13, '#e84a4a', '#b42e2e'),
      O('anchor', 'anchor', 0.95, 0.7, 0.11, '#4a5568', '#c9a86a'),
            O('bottle', 'bottle', 0.53, 0.83, 0.09, '#2a8c6e', '#e8c87a'),
      O('starfish', 'star', 0.05, 0.95, 0.08, '#ffb45e'),
      O('shell', 'shell', 0.78, 0.97, 0.09, '#ffd7e8', '#e88ab0'),
      O('extraBalloon', 'balloon', 0.68, 0.3, 0.11, '#ff5d73', '#c92e4a'),
    ],
    differences: [
      { obj: 'boatBig', type: 'color', c2: '#3fd0c9', label: 'The big boat\u2019s sail turned teal' },
      { obj: 'lanternB', type: 'hide', label: 'The pink harbour lantern vanished' },
      { obj: 'cat', type: 'color', c: '#4a4a58', label: 'The harbour cat turned grey' },
      { obj: 'kite', type: 'color', c: '#3f9be0', label: 'The kite changed from red to blue' },
      { obj: 'buoy', type: 'move', dx: 0.09, dy: -0.03, label: 'The buoy drifted toward the boats' },
      { obj: 'duck', type: 'scale', k: 1.45, label: 'The duck grew noticeably bolder' },
      { obj: 'boatSmall', type: 'flip', label: 'The small boat turned to face the other way' },
      { obj: 'extraBalloon', type: 'add', label: 'A red balloon appeared over the harbour' },
    ],
  },
  {
    id: 'market', name: 'Night Market', theme: 'market', seed: 2207,
    sub: 'Lanterns, dumpling steam, and a cat with a stall of its own.',
    objects: [
      O('lantern1', 'lantern', 0.1, 0.16, 0.1, '#ffb45e', '#e86a3d'),
      O('lantern2', 'lantern', 0.28, 0.11, 0.09, '#ff8fab', '#d94f70'),
      O('lantern3', 'lantern', 0.46, 0.17, 0.11, '#ffd23d', '#e89a2a'),
      O('lantern4', 'lantern', 0.64, 0.11, 0.09, '#7dd8c9', '#2a9c8c'),
      O('lantern5', 'lantern', 0.78, 0.2, 0.1, '#ffb45e', '#e86a3d'),
      O('star1', 'star', 0.58, 0.06, 0.05, '#ffe9a8'),
      O('balloon1', 'balloon', 0.92, 0.33, 0.12, '#ff5d73', '#c92e4a'),
      O('balloon2', 'balloon', 0.05, 0.35, 0.11, '#3f9be0', '#2563a8'),
      O('stallLeft', 'stall', 0.24, 0.62, 0.42, '#c9403d', '#f6e3c8'),
      O('stallRight', 'stall', 0.76, 0.62, 0.42, '#2a7f8c', '#ffe9b0'),
      O('sign', 'sign', 0.5, 0.33, 0.17, '#6e4513', '#ffd98a'),
      O('cat', 'cat', 0.5, 0.88, 0.16, '#3a3a48', '#f6f0e0'),
      O('teapot', 'teapot', 0.14, 0.78, 0.14, '#c9403d', '#8c2e2e'),
      O('cup', 'cup', 0.27, 0.8, 0.1, '#3f9be0', '#f6f0e0'),
      O('gift', 'gift', 0.86, 0.82, 0.14, '#7a4a9c', '#ffc857'),
      O('pumpkin', 'pumpkin', 0.66, 0.9, 0.13, '#f58a2a', '#d96e1a'),
      O('crate', 'crate', 0.36, 0.9, 0.14, '#b98a52', '#8a5a34'),
      O('barrel', 'barrel', 0.94, 0.66, 0.12, '#9a683c', '#b98a52'),
      O('candle', 'candle', 0.6, 0.78, 0.09, '#f6e3c8', '#b45a32'),
      O('books', 'books', 0.08, 0.92, 0.15, '#c9403d', '#2a7f8c'),
      O('umbrella', 'umbrella', 0.44, 0.72, 0.15, '#7a4a9c', '#f6f0e0'),
      O('bottle1', 'bottle', 0.72, 0.76, 0.09, '#2a8c6e', '#e8c87a'),
      O('bottle2', 'bottle', 0.8, 0.76, 0.09, '#b42e4a', '#f6e3c8'),
      O('mushroom', 'mushroom', 0.2, 0.96, 0.09, '#e84a4a', '#fff3e0'),
      O('flower', 'flower', 0.92, 0.94, 0.1, '#ff8fab', '#ffd23d'),
    ],
    differences: [
      { obj: 'stallRight', type: 'color', c: '#e8833d', label: 'The right stall\u2019s awning turned orange' },
      { obj: 'lantern3', type: 'hide', label: 'The golden lantern in the middle is gone' },
      { obj: 'balloon1', type: 'color', c: '#9be15d', c2: '#5da83d', label: 'The red balloon turned green' },
      { obj: 'cat', type: 'flip', label: 'The market cat turned around' },
      { obj: 'gift', type: 'scale', k: 1.4, label: 'The gift box grew a size' },
      { obj: 'teapot', type: 'move', dx: 0.07, dy: 0.02, label: 'The teapot slid along the counter' },
      { obj: 'star1', type: 'hide', label: 'One bright star went out' },
      { obj: 'candle', type: 'color', c: '#b8d8f0', label: 'The candle turned pale blue' },
    ],
  },
  {
    id: 'cabin', name: 'Mountain Cabin', theme: 'cabin', seed: 3311,
    sub: 'Snow, woodsmoke, and a snowman with opinions.',
    objects: [
      O('cloud1', 'cloud', 0.18, 0.1, 0.26, 'rgba(240,248,252,0.9)'),
      O('cloud2', 'cloud', 0.82, 0.08, 0.22, 'rgba(220,238,248,0.85)'),
      O('star1', 'star', 0.42, 0.07, 0.05, '#ffe9a8'),
      O('bird', 'bird', 0.62, 0.16, 0.1, '#c9403d', '#8c2e2e'),
      O('house', 'house', 0.3, 0.62, 0.42, '#8a5a3a', '#5d3a52'),
      O('pine1', 'pine', 0.07, 0.62, 0.2, '#1d5a4a', '#2a7a5e'),
      O('pine2', 'pine', 0.56, 0.6, 0.17, '#1d5a4a', '#2a7a5e'),
      O('pine3', 'pine', 0.93, 0.64, 0.22, '#174a3e', '#226653'),
      O('pine4', 'pine', 0.66, 0.66, 0.13, '#1d5a4a', '#2a7a5e'),
      O('tent', 'tent', 0.8, 0.76, 0.26, '#e8833d', '#c9403d'),
      O('snowman', 'snowman', 0.52, 0.82, 0.2, '#c9403d', '#f6e3c8'),
      O('lantern', 'lantern', 0.42, 0.8, 0.1, '#ffb45e', '#e86a3d'),
      O('cat', 'cat', 0.18, 0.86, 0.14, '#f2f0ea', '#e8b8c8'),
      O('duck', 'duck', 0.72, 0.88, 0.12, '#ffd23d', '#f5a623'),
      O('sign', 'sign', 0.08, 0.9, 0.15, '#6e4a2e', '#ffe9b0'),
      O('crate', 'crate', 0.34, 0.92, 0.13, '#b98a52', '#8a5a34'),
      O('barrel', 'barrel', 0.62, 0.94, 0.11, '#9a683c', '#b98a52'),
      O('gift', 'gift', 0.9, 0.94, 0.12, '#2a7f8c', '#ffc857'),
      O('mushroom', 'mushroom', 0.26, 0.97, 0.08, '#e84a4a', '#fff3e0'),
      O('flower', 'flower', 0.46, 0.95, 0.09, '#b8a8e8', '#ffd23d'),
      O('kite', 'kite', 0.86, 0.34, 0.12, '#3fd0c9', '#ff5d73', true),
      O('pumpkin', 'pumpkin', 0.14, 0.74, 0.11, '#f58a2a', '#d96e1a'),
      O('books', 'books', 0.96, 0.86, 0.12, '#5d4a8c', '#c9403d'),
      O('candle', 'candle', 0.56, 0.72, 0.08, '#f6e3c8', '#b45a32'),
      O('extraGift', 'gift', 0.7, 0.7, 0.11, '#c9403d', '#ffc857'),
    ],
    differences: [
      { obj: 'snowman', type: 'color', c: '#2a7f8c', label: 'The snowman\u2019s scarf turned teal' },
      { obj: 'tent', type: 'color', c: '#3f9be0', label: 'The tent changed from orange to blue' },
      { obj: 'lantern', type: 'hide', label: 'The path lantern is missing' },
      { obj: 'bird', type: 'flip', label: 'The robin turned to face the peaks' },
      { obj: 'pine2', type: 'scale', k: 1.5, label: 'One pine grew half again as tall' },
      { obj: 'duck', type: 'move', dx: -0.09, dy: 0.02, label: 'The duck slid across the ice' },
      { obj: 'extraGift', type: 'add', label: 'A wrapped gift appeared by the tent' },
      { obj: 'cat', type: 'color', c: '#8a8a96', label: 'The white cat turned grey' },
    ],
  },
  {
    id: 'aquarium', name: 'The Deep Tank', theme: 'aquarium', seed: 4417,
    sub: 'Everyone here is calm. One of the pictures is not.',
    objects: [
      O('fish1', 'fish', 0.22, 0.24, 0.17, '#ff8a5c', '#c9403d'),
      O('fish2', 'fish', 0.58, 0.16, 0.13, '#ffd23d', '#2a7f8c', true),
      O('fish3', 'fish', 0.82, 0.3, 0.15, '#3fd0c9', '#2563a8'),
      O('fish4', 'fish', 0.4, 0.42, 0.11, '#ff8fab', '#d94f70'),
      O('fish5', 'fish', 0.7, 0.52, 0.1, '#9be15d', '#3f8c3d', true),
      O('fish6', 'fish', 0.14, 0.52, 0.1, '#b8a8e8', '#6e5aa8'),
      O('jelly1', 'jelly', 0.36, 0.2, 0.15, '#e88ab0', '#ffd7e8'),
      O('jelly2', 'jelly', 0.9, 0.14, 0.12, '#8ab8e8', '#d7ecff'),
      O('turtle', 'turtle', 0.62, 0.38, 0.24, '#3f9e6e', '#7dd87d'),
      O('coral1', 'coral', 0.12, 0.82, 0.24, '#ff7a8a', '#ffd7e8'),
      O('coral2', 'coral', 0.88, 0.8, 0.26, '#ff9a5c', '#ffe3b8'),
      O('coral3', 'coral', 0.5, 0.88, 0.18, '#b88ae8', '#e8d7ff'),
      O('plant1', 'plant', 0.3, 0.84, 0.16, '#2a9c6e', '#57c98a'),
      O('plant2', 'plant', 0.72, 0.86, 0.14, '#1d7a5e', '#3fae7d'),
      O('crab', 'crab', 0.38, 0.94, 0.14, '#e84a4a', '#b42e2e'),
      O('shell1', 'shell', 0.6, 0.95, 0.11, '#ffd7e8', '#e88ab0'),
      O('shell2', 'shell', 0.2, 0.96, 0.09, '#ffe3b8', '#e8a86a'),
      O('starfish', 'star', 0.8, 0.96, 0.09, '#ffb45e'),
      O('anchor', 'anchor', 0.06, 0.68, 0.14, '#4a5568', '#8a93a8'),
      O('bottle', 'bottle', 0.94, 0.62, 0.1, '#2a8c6e', '#e8c87a'),
      O('crate', 'crate', 0.46, 0.74, 0.15, '#8a6a42', '#6e5230'),
      O('lantern', 'lantern', 0.5, 0.1, 0.09, '#ffd98a', '#e89a2a'),
      O('duck', 'duck', 0.26, 0.66, 0.11, '#ffd23d', '#f5a623', true),
      O('mushroom', 'mushroom', 0.66, 0.72, 0.1, '#e88ab0', '#fff0f6'),
    ],
    differences: [
      { obj: 'turtle', type: 'flip', label: 'The turtle turned around mid-swim' },
      { obj: 'fish1', type: 'color', c: '#3f9be0', c2: '#2563a8', label: 'The orange fish turned blue' },
      { obj: 'jelly1', type: 'hide', label: 'The pink jellyfish drifted away' },
      { obj: 'coral2', type: 'color', c: '#3fd0c9', c2: '#d7fff8', label: 'The orange coral turned teal' },
      { obj: 'crab', type: 'move', dx: 0.1, dy: 0, label: 'The crab sidled along the sand' },
      { obj: 'fish3', type: 'scale', k: 0.62, label: 'One fish shrank to fry size' },
      { obj: 'starfish', type: 'hide', label: 'The starfish is gone from the sand' },
      { obj: 'lantern', type: 'color', c: '#ff8fab', c2: '#d94f70', label: 'The diver\u2019s lantern turned pink' },
    ],
  },
  {
    id: 'garden', name: 'Garden Tea House', theme: 'garden', seed: 5521,
    sub: 'Tea for two, a frog in the pond, and secrets in the flowerbeds.',
    objects: [
      O('tree', 'tree', 0.14, 0.42, 0.34, '#57a047', '#7cb45e'),
      O('tree2', 'tree', 0.9, 0.4, 0.28, '#e8a8c8', '#f2c8dc'),
      O('cloud', 'cloud', 0.52, 0.1, 0.26, 'rgba(255,255,255,0.92)'),
      O('bird', 'bird', 0.68, 0.18, 0.1, '#3f9be0', '#2563a8'),
      O('butterfly1', 'butterfly', 0.34, 0.3, 0.11, '#ff8fab', '#b88ae8'),
      O('butterfly2', 'butterfly', 0.58, 0.38, 0.09, '#ffd23d', '#ff8a5c'),
      O('table', 'table', 0.42, 0.72, 0.36, '#f6f0e0', '#c9403d'),
      O('teapot', 'teapot', 0.36, 0.6, 0.15, '#2a7f8c', '#1d5a66'),
      O('cup1', 'cup', 0.5, 0.62, 0.1, '#ff8fab', '#f6f0e0'),
      O('chair1', 'chair', 0.16, 0.78, 0.17, '#8a5a34', '#c9403d'),
      O('chair2', 'chair', 0.66, 0.78, 0.17, '#8a5a34', '#2a7f8c', true),
      O('cat', 'cat', 0.3, 0.92, 0.15, '#e8833d', '#fff0dc'),
      O('frog', 'frog', 0.76, 0.84, 0.13, '#57b84a', '#d8f2c8'),
      O('duck', 'duck', 0.86, 0.9, 0.12, '#f2f0ea', '#f5a623', true),
      O('lantern', 'lantern', 0.08, 0.68, 0.11, '#ffb45e', '#e86a3d'),
      O('flower1', 'flower', 0.22, 0.62, 0.11, '#ff5d73', '#ffd23d'),
      O('flower2', 'flower', 0.56, 0.9, 0.1, '#b88ae8', '#ffd23d'),
      O('flower3', 'flower', 0.94, 0.68, 0.1, '#ffd23d', '#e8833d'),
      O('mushroom', 'mushroom', 0.48, 0.96, 0.1, '#e84a4a', '#fff3e0'),
      O('books', 'books', 0.62, 0.94, 0.14, '#c9403d', '#3f7d8c'),
      O('plant', 'plant', 0.96, 0.88, 0.14, '#2a9c6e', '#57c98a'),
      O('umbrella', 'umbrella', 0.42, 0.42, 0.2, '#ff8fab', '#f6f0e0'),
      O('sign', 'sign', 0.06, 0.92, 0.14, '#8a5a34', '#ffe9b0'),
      O('balloon', 'balloon', 0.8, 0.24, 0.12, '#ff5d73', '#c92e4a'),
    ],
    differences: [
      { obj: 'tree2', type: 'color', c: '#57a047', c2: '#7cb45e', label: 'The blossom tree turned green' },
      { obj: 'teapot', type: 'color', c: '#c9403d', c2: '#8c2e2e', label: 'The teapot changed from teal to red' },
      { obj: 'frog', type: 'hide', label: 'The frog slipped under the pond' },
      { obj: 'umbrella', type: 'color', c: '#3fd0c9', label: 'The parasol turned turquoise' },
      { obj: 'cat', type: 'move', dx: 0.09, dy: -0.02, label: 'The cat crept closer to the tea' },
      { obj: 'balloon', type: 'scale', k: 1.45, label: 'The balloon swelled in the sun' },
      { obj: 'butterfly1', type: 'hide', label: 'One butterfly fluttered off' },
      { obj: 'chair2', type: 'color', c2: '#ffc857', label: 'The right chair\u2019s cushion turned gold' },
    ],
  },
  {
    id: 'station', name: 'Orbital Station', theme: 'station', seed: 6623,
    sub: 'Earthrise outside the window; inside, things float where they please.',
    objects: [
      O('planet', 'planet', 0.82, 0.16, 0.17, '#e8a86a', '#b45a32'),
      O('satellite', 'satellite', 0.14, 0.14, 0.2, '#e8eef7', '#c9403d'),
      O('star1', 'star', 0.32, 0.08, 0.055, '#ffe9a8'),
      O('rocket', 'rocket', 0.08, 0.48, 0.17, '#f2f5fa', '#c9403d'),
      O('astronaut', 'astronaut', 0.88, 0.56, 0.24, '#f2f5fa', '#e8833d'),
      O('cat', 'cat', 0.2, 0.78, 0.14, '#e8833d', '#fff0dc'),
      O('plant', 'plant', 0.08, 0.88, 0.15, '#2a9c6e', '#57c98a'),
      O('clock', 'clock', 0.24, 0.34, 0.13, '#c9403d', '#ffc857'),
      O('picture', 'picture', 0.78, 0.34, 0.15, '#8fd0e8', '#3f7d5e'),
      O('lamp', 'lamp', 0.34, 0.82, 0.16, '#ffd98a', '#e89a2a'),
      O('chair', 'chair', 0.56, 0.86, 0.17, '#54688c', '#3fd0c9'),
      O('books', 'books', 0.44, 0.94, 0.14, '#5d4a8c', '#c9403d'),
      O('fish', 'fish', 0.66, 0.72, 0.12, '#ff8a5c', '#c9403d', true),
      O('teapot', 'teapot', 0.3, 0.58, 0.13, '#b8c4d8', '#7a8aa8'),
      O('cup', 'cup', 0.42, 0.5, 0.09, '#ff8fab', '#f6f0e0'),
      O('gift', 'gift', 0.94, 0.88, 0.13, '#c9403d', '#ffc857'),
      O('crate', 'crate', 0.72, 0.92, 0.14, '#7a8aa8', '#54688c'),
      O('balloon', 'balloon', 0.62, 0.2, 0.11, '#3fd0c9', '#1d8c86'),
      O('bottle', 'bottle', 0.16, 0.62, 0.09, '#2a8c6e', '#e8c87a'),
      O('sign', 'sign', 0.5, 0.14, 0.15, '#39466a', '#9fdcff'),
      O('flower', 'flower', 0.9, 0.76, 0.1, '#ff8fab', '#ffd23d'),
      O('duck', 'duck', 0.36, 0.24, 0.1, '#ffd23d', '#f5a623'),
      O('mushroom', 'mushroom', 0.06, 0.7, 0.09, '#b88ae8', '#f2e8ff'),
      O('lantern', 'lantern', 0.7, 0.48, 0.1, '#ffb45e', '#e86a3d'),
      O('extraDuck', 'duck', 0.5, 0.66, 0.1, '#3fd0c9', '#f5a623'),
    ],
    differences: [
      { obj: 'astronaut', type: 'color', c2: '#3f9be0', label: 'The astronaut\u2019s trim turned blue' },
      { obj: 'rocket', type: 'color', c2: '#2a7f8c', label: 'The rocket\u2019s fins turned teal' },
      { obj: 'planet', type: 'hide', label: 'The ringed planet is missing' },
      { obj: 'cat', type: 'flip', label: 'The station cat flipped in zero-g' },
      { obj: 'balloon', type: 'move', dx: -0.08, dy: 0.07, label: 'The balloon drifted across the window' },
      { obj: 'fish', type: 'scale', k: 1.5, label: 'The floating fish grew' },
      { obj: 'extraDuck', type: 'add', label: 'A second duck floated into frame' },
      { obj: 'clock', type: 'color', c: '#2a7f8c', label: 'The wall clock changed colour' },
    ],
  },
];

// Resolve a level + difficulty into the two panels' object lists and the
// active differences with their click points (normalised panel coords).
export function buildTwinPanels(level, difficultyKey) {
  const diff = DIFFICULTIES[difficultyKey];
  const active = level.differences.slice(0, diff.differences);
  const byId = new Map(level.objects.map((o) => [o.id, o]));
  const twin = level.objects.map((o) => ({ ...o }));
  const addIds = new Set(level.differences.filter((d) => d.type === 'add').map((d) => d.obj));
  const activeAddIds = new Set(active.filter((d) => d.type === 'add').map((d) => d.obj));
  for (const o of twin) if (addIds.has(o.id) && !activeAddIds.has(o.id)) o.hidden = true;
  const twinById = new Map(twin.map((o) => [o.id, o]));
  const resolved = active.map((d, i) => {
    const base = byId.get(d.obj);
    const changed = twinById.get(d.obj);
    let point = { x: base.x, y: base.y };
    if (d.type === 'add') {
      changed.hidden = false;
    } else if (d.type === 'hide') {
      changed.hidden = true;
    } else if (d.type === 'color') {
      if (d.c) changed.c = d.c;
      if (d.c2) changed.c2 = d.c2;
    } else if (d.type === 'move') {
      changed.x += d.dx; changed.y += d.dy;
      point = { x: base.x + d.dx / 2, y: base.y + d.dy / 2 };
    } else if (d.type === 'scale') {
      changed.s *= d.k;
    } else if (d.type === 'flip') {
      changed.f = !changed.f;
    }
    return {
      index: i, objId: d.obj, type: d.type, label: d.label,
      x: point.x, y: point.y,
      radius: Math.max(0.052, base.s * 0.52),
      found: false,
    };
  });
  return {
    original: level.objects.filter((o) => !addIds.has(o.id)),
    twin: twin.filter((o) => !o.hidden),
    differences: resolved,
  };
}
