import photoJeju from '../assets/demo/photo-jeju.png'
import photoJejuGrid from '../assets/demo/photo-jeju-grid.png'
import photoDolharbang from '../assets/demo/photo-dolharbang.png'
import photoDanang from '../assets/demo/photo-danang.png'
import photoNight from '../assets/demo/photo-night.png'

// Diary entry shape: id, previewUrl, memo, tags, date, visibility (+ time,
// which Diary/Explore both treat as optional display detail).
// Real Camera-exported results (no photo-less placeholder entries).
export const mockPhotos = [
  {
    id: 'photo-jeju',
    date: '2026.07.10',
    time: '15:40 PM',
    memo: '제주 곰돌이들 인생네컷 🍊',
    tags: ['#Jeju', '#Teddy', '#KoviCut'],
    visibility: 'class',
    previewUrl: photoJeju,
  },
  {
    id: 'photo-dolharbang',
    date: '2026.07.09',
    time: '11:20 AM',
    memo: '돌하르방 서커스단 데뷔!',
    tags: ['#Jeju', '#돌하르방', '#Cute'],
    visibility: 'class',
    previewUrl: photoDolharbang,
  },
  {
    id: 'photo-jeju-grid',
    date: '2026.07.11',
    time: '13:05 PM',
    memo: '제주 야호~ 2x2 그리드컷 🍊',
    tags: ['#Jeju', '#GridCut', '#돌하르방'],
    visibility: 'class',
    previewUrl: photoJejuGrid,
  },
  {
    id: 'photo-danang',
    date: '2026.06.28',
    time: '18:05 PM',
    memo: '다낭 야자수 아래 몽글이 ☀️',
    tags: ['#DaNang', '#Vietnam', '#Travel'],
    visibility: 'private',
    previewUrl: photoDanang,
  },
  {
    id: 'photo-night',
    date: '2026.06.20',
    time: '22:15 PM',
    memo: '밤에 몰래 찍은 인생네컷 🌙',
    tags: ['#Night', '#Puppy'],
    visibility: 'private',
    previewUrl: photoNight,
  },
]
