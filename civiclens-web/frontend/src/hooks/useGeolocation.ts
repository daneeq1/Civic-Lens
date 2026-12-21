import { useCallback, useEffect, useState } from 'react'

export interface Point {
  latitude: number
  longitude: number
}
const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 }

function explain(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) return 'Location access is blocked. Allow it in your browser, or choose the place on the map.'
  return 'Location not available. Please choose the place on the map.'
}

const UNSUPPORTED = 'Location not available. Please choose the place on the map.'
const supported = () => 'geolocation' in navigator

/** Asks the browser for the position, at once when "auto" is set. */
export function useGeolocation(auto: boolean, onFound: (point: Point, automatic: boolean) => void) {
  const [state, setState] = useState<{ loading: boolean; error?: string }>(() => ({ loading: auto && supported() }))
  const request = useCallback((automatic: boolean) => {
    if (!supported()) return
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setState({ loading: false })
        onFound({ latitude: coords.latitude, longitude: coords.longitude }, automatic)
      },
      (error) => setState({ loading: false, error: explain(error) }),
      OPTIONS,
    )
  }, [onFound])
  const locate = () => {
    setState(supported() ? { loading: true } : { loading: false, error: UNSUPPORTED })
    request(false)
  }
  useEffect(() => {
    if (auto) request(true)
    // Only once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { ...state, locate }
}
