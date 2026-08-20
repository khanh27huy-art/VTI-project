import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, Navigation } from 'lucide-react';

// Tọa độ GPS chuẩn của các tỉnh/thành có sân bay tại Việt Nam
const CITY_COORDINATES = {
  'Hà Nội': { lat: 21.2212, lng: 105.8072, code: 'HAN', airport: 'Sân bay Nội Bài' },
  'TP. Hồ Chí Minh': { lat: 10.8188, lng: 106.6519, code: 'SGN', airport: 'Sân bay Tân Sơn Nhất' },
  'Đà Nẵng': { lat: 16.0439, lng: 108.1994, code: 'DAD', airport: 'Sân bay Đà Nẵng' },
  'Phú Quốc': { lat: 10.1698, lng: 103.9662, code: 'PQC', airport: 'Sân bay Phú Quốc' },
  'Nha Trang': { lat: 11.9981, lng: 109.2193, code: 'CXR', airport: 'Sân bay Cam Ranh' },
  'Hải Phòng': { lat: 20.8194, lng: 106.7247, code: 'HPH', airport: 'Sân bay Cát Bi' },
  'Đà Lạt': { lat: 11.7506, lng: 108.3736, code: 'DLI', airport: 'Sân bay Liên Khương' },
  'Huế': { lat: 16.4014, lng: 107.7032, code: 'HUI', airport: 'Sân bay Phú Bài' }
};

// Tính khoảng cách Haversine giữa 2 tọa độ (đơn vị: km)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Bán kính Trái Đất (km)
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export default function FlightMap({ departureCity, arrivalCity, flightNumber, airline }) {
  const dep = CITY_COORDINATES[departureCity] || CITY_COORDINATES['Hà Nội'];
  const arr = CITY_COORDINATES[arrivalCity] || CITY_COORDINATES['TP. Hồ Chí Minh'];
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return undefined;

    const map = L.map(mapRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true
    });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const departurePoint = [dep.lat, dep.lng];
    const arrivalPoint = [arr.lat, arr.lng];
    const midpoint = [(dep.lat + arr.lat) / 2, (dep.lng + arr.lng) / 2];
    const latitudeOffset = Math.max(0.35, Math.min(1.2, Math.abs(dep.lng - arr.lng) * 0.12));
    const controlPoint = [midpoint[0] + latitudeOffset, midpoint[1]];
    const routePoints = Array.from({ length: 31 }, (_, index) => {
      const progress = index / 30;
      const inverse = 1 - progress;
      return [
        inverse * inverse * dep.lat + 2 * inverse * progress * controlPoint[0] + progress * progress * arr.lat,
        inverse * inverse * dep.lng + 2 * inverse * progress * controlPoint[1] + progress * progress * arr.lng
      ];
    });

    L.polyline(routePoints, {
      color: '#2563eb',
      weight: 8,
      opacity: 0.22,
      lineCap: 'round'
    }).addTo(map);
    L.polyline(routePoints, {
      color: '#0284c7',
      weight: 3,
      dashArray: '8 8',
      lineCap: 'round'
    }).addTo(map);

    const airportIcon = (color, code) => L.divIcon({
      className: 'airport-marker-wrapper',
      html: `<span class="airport-marker" style="--marker-color: ${color}"><b>${code}</b></span>`,
      iconSize: [54, 32],
      iconAnchor: [27, 16]
    });

    L.marker(departurePoint, { icon: airportIcon('#059669', `ĐI ${dep.code}`) })
      .addTo(map)
      .bindPopup(`<strong>${dep.airport}</strong><br />Điểm khởi hành: ${dep.code}`);
    L.marker(arrivalPoint, { icon: airportIcon('#dc2626', `ĐẾN ${arr.code}`) })
      .addTo(map)
      .bindPopup(`<strong>${arr.airport}</strong><br />Điểm hạ cánh: ${arr.code}`);

    Object.entries(CITY_COORDINATES).forEach(([cityName, info]) => {
      if (cityName === departureCity || cityName === arrivalCity) return;
      L.circleMarker([info.lat, info.lng], {
        radius: 4,
        color: '#ffffff',
        weight: 1,
        fillColor: '#64748b',
        fillOpacity: 0.9
      }).addTo(map).bindTooltip(info.code, { direction: 'right', offset: [6, 0] });
    });

    map.fitBounds(L.latLngBounds([departurePoint, arrivalPoint]), {
      padding: [45, 45],
      maxZoom: 7
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [arrivalCity, departureCity, dep, arr]);

  const distanceKm = calculateDistance(dep.lat, dep.lng, arr.lat, arr.lng);

  return (
    <div className="flight-map-card">
      <div className="map-card-header">
        <div>
          <h3><Navigation size={20} /> Bản Đồ Tuyến Đường Bay Thực Tế</h3>
          <p>Hành trình {airline ? `${airline} (${flightNumber})` : 'chuyến bay'} trên bản đồ không gian Việt Nam</p>
        </div>

        <div className="map-badge">
          <Compass size={16} /> Quãng đường: <strong>{distanceKm} km</strong>
        </div>
      </div>

      <div className="leaflet-map-wrapper">
        <div ref={mapRef} className="flight-leaflet-map" aria-label="Bản đồ tuyến đường bay" />
      </div>

      <div className="map-footer-info">
        <div className="dep-info">
          <span className="dot green"></span>
          <div>
            <small>Điểm Khởi Hành</small>
            <strong>{departureCity} ({dep.code})</strong>
            <p>{dep.airport}</p>
          </div>
        </div>

        <div className="arr-info">
          <span className="dot red"></span>
          <div>
            <small>Điểm Hạ Cánh</small>
            <strong>{arrivalCity} ({arr.code})</strong>
            <p>{arr.airport}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
