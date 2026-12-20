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

const publicAssetUrl = (filePath: string): string =>
  `${import.meta.env.BASE_URL}${filePath.replace(/^\/+/u, '')}`;

const uikitml = (fileName: string, name: string) => ({
  url: publicAssetUrl(`ui/${fileName}`),
  type: AssetType.UIKitML,
  name,
});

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
});
