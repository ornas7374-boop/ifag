import { AssetType, defineAssets } from '@iwsdk/core';
import { createStudyRoomShell } from './scene-assets/room.scene-asset.js';
import {
  createBookshelf,
  createChair,
  createDesk,
  createDeskLamp,
  createFloorPlant,
} from './scene-assets/furniture.scene-asset.js';
import {
  createBook,
  createGlobe,
  createMug,
  createNotebook,
  createPencil,
  createWallClock,
} from './scene-assets/props.scene-asset.js';
import {
  createMarker,
  createOpenBook,
  createShelfBook,
  createWhiteboard,
} from './scene-assets/study-tools.scene-asset.js';

import { createEarth, createOrbitDeck } from './scene-assets/places.scene-asset.js';

const publicAssetUrl = (filePath: string): string =>
  `${import.meta.env.BASE_URL}${filePath.replace(/^\/+/u, '')}`;

const uikitml = (fileName: string, name: string) => ({
  url: publicAssetUrl(`ui/${fileName}`),
  type: AssetType.UIKitML,
  name,
});


const texture = (file: string) => ({ url: publicAssetUrl(`textures/${file}`), type: AssetType.Texture, priority: 'background' as const });

export default defineAssets({
  'study-room-shell': createStudyRoomShell(),
  'study-desk': createDesk(),
  'study-chair': createChair(),
  bookshelf: createBookshelf(),
  'desk-lamp': createDeskLamp(),
  'floor-plant': createFloorPlant(),
  'book-red': createBook(0),
  'book-blue': createBook(1),
  'book-sand': createBook(3),
  notebook: createNotebook(),
  mug: createMug(),
  pencil: createPencil(),
  globe: createGlobe(),
  'wall-clock': createWallClock(),
  'welcome-panel': uikitml('welcome.uikitml', 'Welcome Panel'),
  'pomodoro-panel': uikitml('pomodoro.uikitml', 'Pomodoro Panel'),
  whiteboard: createWhiteboard(),
  marker: createMarker('#1d1f24'),
  'open-book': createOpenBook(),
  'shelf-book-blue': createShelfBook(0),
  'shelf-book-red': createShelfBook(1),
  'shelf-book-green': createShelfBook(2),
  'planner-panel': uikitml('planner.uikitml', 'Planner Panel'),
  'reader-panel': uikitml('reader.uikitml', 'Reader Panel'),
  'ink-panel': uikitml('board.uikitml', 'Ink Panel'),
  'orbit-deck': createOrbitDeck(),
  earth: createEarth(),
  'places-panel': uikitml('places.uikitml', 'Places Panel'),
  'tex-floor-diff': texture('pbr/floor_diff.jpg'),
  'tex-floor-nor': texture('pbr/floor_nor_gl.jpg'),
  'tex-floor-rough': texture('pbr/floor_rough.jpg'),
  'tex-plaster-diff': texture('pbr/plaster_diff.jpg'),
  'tex-plaster-nor': texture('pbr/plaster_nor_gl.jpg'),
  'tex-plaster-rough': texture('pbr/plaster_rough.jpg'),
  'tex-walnut-diff': texture('pbr/walnut_diff.jpg'),
  'tex-walnut-nor': texture('pbr/walnut_nor_gl.jpg'),
  'tex-walnut-rough': texture('pbr/walnut_rough.jpg'),
  'tex-view-valley': texture('view-valley.jpg'),
  'tex-earth': texture('env/earth.jpg'),
  'tex-earth-normal': texture('env/earth-normal.jpg'),
  'tex-earth-clouds': texture('env/earth-clouds.jpg'),
  'tex-moon': texture('env/moon.jpg'),
});
