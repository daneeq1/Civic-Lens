import { LocateFixed, MapPin } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { MapContainer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { GHANA_MAP, getRegion } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { useGeolocation, type Point } from '@/hooks/useGeolocation'
import { pin, Tiles } from './mapTiles'

const icon = pin('var(--color-danger)')
const CLOSE_ZOOM = 15
const ROUND = 1e6
const round = (n: number) => Math.round(n * ROUND) / ROUND

function Clicks({ onPick }: { onPick: (point: Point) => void }) {
  useMapEvents({ click: ({ latlng }) => onPick({ latitude: round(latlng.lat), longitude: round(latlng.lng) }) })
  return null
}
function Follow({ point, region }: { point: Point | null; region: string }) {
  const map = useMap()
  useEffect(() => {
    const area = getRegion(region)
    if (point) map.setView([point.latitude, point.longitude], Math.max(map.getZoom(), CLOSE_ZOOM))
    else if (area) map.setView([area.latitude, area.longitude], area.zoom)
  }, [map, point, region])
  return null
}

interface Props {
  point: Point | null
  region: string
  error?: string | undefined
  auto: boolean
  onPick: (point: Point) => void
  /** Confidential reports may leave the place out. */
  optional?: boolean
}

export function LocationPicker({ point, region, error, auto, onPick, optional = false }: Props) {
  const chosen = useRef(false)
  const choose = (place: Point) => {
    chosen.current = true
    onPick(place)
  }
  // The automatic answer can take seconds; by then a place may have been chosen by hand.
  const onFound = useCallback((place: Point, automatic: boolean) => (automatic && chosen.current ? undefined : onPick(place)), [onPick])
  const { loading, error: problem, locate } = useGeolocation(auto, onFound)
  const text = point ? `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}` : loading ? 'Getting your location...' : (problem ?? 'Choose the place on the map')
  const typed = ({ target }: { target: HTMLInputElement }) => {
    const value = target.valueAsNumber
    if (Number.isFinite(value)) choose({ latitude: 0, longitude: 0, ...point, [target.name]: value })
  }
  return (
    <fieldset>
      <legend className="mb-1.5 text-small font-medium">
        Location {optional ? <span className="text-muted font-normal">(optional)</span> : <span className="text-danger">*</span>}
      </legend>
      <div className={`rounded-control bg-surface overflow-hidden border ${error ? 'border-danger' : 'border-control/70'}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
          <MapPin className="text-primary size-5 shrink-0" aria-hidden />
          <p role="status" className="min-w-40 flex-1 text-small">
            {text}
          </p>
          <Button size="sm" variant="outline" icon={LocateFixed} loading={loading} onClick={locate}>
            {point ? 'Refresh' : 'Use my location'}
          </Button>
        </div>
        <div role="region" aria-label={optional ? 'Choose the place of the incident' : 'Choose the place of the issue'}>
          <MapContainer center={GHANA_MAP.center} zoom={GHANA_MAP.zoom} minZoom={GHANA_MAP.minZoom} scrollWheelZoom={false} className="h-72">
            <Tiles />
            <Clicks onPick={choose} />
            <Follow point={point} region={region} />
            {point && (
              <Marker
                draggable
                icon={icon}
                title="Place of the issue"
                position={[point.latitude, point.longitude]}
                eventHandlers={{
                  dragend: ({ target }) => {
                    const { lat, lng } = (target as L.Marker).getLatLng()
                    choose({ latitude: round(lat), longitude: round(lng) })
                  },
                }}
              />
            )}
          </MapContainer>
        </div>
        <details className="p-3 text-small">
          <summary className="text-primary-ink min-h-8 content-center rounded-sm font-medium">Enter coordinates instead</summary>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField label="Latitude" name="latitude" type="number" step="any" min={-90} max={90} value={point?.latitude ?? ''} onChange={typed} />
            <TextField label="Longitude" name="longitude" type="number" step="any" min={-180} max={180} value={point?.longitude ?? ''} onChange={typed} />
          </div>
        </details>
      </div>
      {error && (
        <p role="alert" className="text-danger mt-1.5 text-caption font-medium">
          {error}
        </p>
      )}
    </fieldset>
  )
}
