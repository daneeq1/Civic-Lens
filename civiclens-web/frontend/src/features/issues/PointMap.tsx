import { MapContainer, Marker } from 'react-leaflet'
import { pin, Tiles } from './mapTiles'

const icon = pin('var(--color-primary)')

export function PointMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  return (
    <div role="region" aria-label={`Map: ${label}`}>
      <MapContainer key={`${latitude},${longitude}`} center={[latitude, longitude]} zoom={15} scrollWheelZoom={false} className="h-56">
        <Tiles />
        <Marker position={[latitude, longitude]} icon={icon} title={label} />
      </MapContainer>
    </div>
  )
}
