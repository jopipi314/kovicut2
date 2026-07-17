import frameSummerSurf from '../assets/demo/frame-summer-surf.png'
import frameGangGang from '../assets/demo/frame-gang-gang.png'
import frameJejuEdition from '../assets/demo/frame-jeju-edition.png'
import frameDanangSquirrel from '../assets/demo/frame-danang-squirrel.png'

// Frame shape: id, title, previewUrl, layout, style, visibility.
// Real Maker-generated frame templates (no photo-less placeholder entries).
// All empty-template demo frames are "class" — these are shared frames
// meant to show up in Explore's 프레임공유 tab, not personal photo results.
export const mockFrames = [
  {
    id: 'frame-jeju-edition',
    title: 'JEJU EDITION',
    layout: '4-cut-v',
    style: 'Retro Pixel',
    visibility: 'class',
    previewUrl: frameJejuEdition,
  },
  {
    id: 'frame-summer-surf',
    title: '여름 좋아!',
    layout: '4-cut-v',
    style: 'Retro Pixel',
    visibility: 'class',
    previewUrl: frameSummerSurf,
  },
  {
    id: 'frame-gang-gang',
    title: 'GANG GANG !!',
    layout: '4-cut-v',
    style: 'Retro Pixel',
    visibility: 'class',
    previewUrl: frameGangGang,
  },
  {
    id: 'frame-danang-squirrel',
    title: '다낭간다람쥐~',
    layout: '4-cut-g',
    style: 'Watercolor',
    visibility: 'class',
    previewUrl: frameDanangSquirrel,
  },
]

export const frameLayouts = [
  { id: '1-cut', label: '1-Cut', slots: 1 },
  { id: '2-cut', label: '2-Cut', slots: 2 },
  { id: '4-cut-v', label: '4-V', slots: 4 },
  { id: '4-cut-g', label: '4-G', slots: 4 },
  // { id: '8-cut', label: '8-Cut', slots: 8 }, // temporarily disabled
]
