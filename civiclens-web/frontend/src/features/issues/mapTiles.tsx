import 'leaflet/dist/leaflet.css'
import { divIcon } from 'leaflet'
import { TileLayer } from 'react-leaflet'
import { GHANA_MAP } from '@civiclens/shared'

const URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export const Tiles = () => <TileLayer url={URL} attribution={ATTRIBUTION} maxZoom={GHANA_MAP.maxZoom} />

/** Colour comes from our own constants, never from user input. */
export const pin = (color: string) =>
  divIcon({
    className: '',
    iconSize: [30, 40],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C15 39 28 24 28 14A13 13 0 1 0 2 14C2 24 15 39 15 39Z" fill="${color}" stroke="#101c2e" stroke-width="1.5"/><circle cx="15" cy="14" r="5" fill="#fff"/></svg>`,
  })
