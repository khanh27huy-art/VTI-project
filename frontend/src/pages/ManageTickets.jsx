import { useEffect, useState } from 'react';
import { ArrowLeft, Banknote, Check, LoaderCircle, Pencil, Plus, RefreshCw, Search, Ticket } from 'lucide-react';
import { createRouteTicket, fetchTickets, updateTicket } from '../services/ticketApi';

const formatPrice = (value) => `${Number(value || 0).toLocaleString('vi-VN')} đ`;
const ROUTE_PRICES_STORAGE_KEY = 'skycheck_route_prices';
const AIRPORTS = [
  { city: 'Hà Nội', airport: 'Sân bay Nội Bài (HAN)' },
  { city: 'TP. Hồ Chí Minh', airport: 'Sân bay Tân Sơn Nhất (SGN)' },
  { city: 'Đà Nẵng', airport: 'Sân bay Đà Nẵng (DAD)' },
  { city: 'Phú Quốc', airport: 'Sân bay Phú Quốc (PQC)' },
  { city: 'Nha Trang', airport: 'Sân bay Cam Ranh (CXR)' },
  { city: 'Hải Phòng', airport: 'Sân bay Cát Bi (HPH)' },
  { city: 'Đà Lạt', airport: 'Sân bay Liên Khương (DLI)' },
  { city: 'Huế', airport: 'Sân bay Phú Bài (HUI)' }
];

export default function ManageTickets({ onNavigate }) {
  const [tickets, setTickets] = useState([]);
  const [draftPrices, setDraftPrices] = useState({});
  const [routePrices, setRoutePrices] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newRoute, setNewRoute] = useState({
    departureCity: 'Hà Nội',
    arrivalCity: 'Đà Nẵng',
    departureAirport: 'Sân bay Nội Bài (HAN)',
    arrivalAirport: 'Sân bay Đà Nẵng (DAD)',
    airline: 'Vietnam Airlines',
    flightNumber: 'VN000',
    price: ''
  });

  const loadTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchTickets();
      setTickets(result.data || []);
      const fetchedRoutePrices = (result.data || []).reduce((prices, ticket) => {
        const routeKey = `${ticket.departure?.city}__${ticket.arrival?.city}`;
        if (!(routeKey in prices) && Number(ticket.price || 0) > 0) prices[routeKey] = Number(ticket.price);
        return prices;
      }, {});
      let savedRoutePrices = {};
      try {
        savedRoutePrices = JSON.parse(localStorage.getItem(ROUTE_PRICES_STORAGE_KEY)) || {};
      } catch {
        savedRoutePrices = {};
      }
      const routePrices = { ...savedRoutePrices, ...fetchedRoutePrices };
      setRoutePrices(routePrices);
      setDraftPrices({ ...routePrices });
    } catch (requestError) {
      setError(requestError.message || 'Không thể tải danh sách vé.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSave = async (route) => {
    const nextPrice = Number(draftPrices[route.key]);
    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      setError('Giá vé phải là một số lớn hơn hoặc bằng 0.');
      return;
    }

    setSavingId(route.key);
    setError('');
    setMessage('');
    try {
      const updatedTickets = await Promise.all(
        route.tickets.map((ticket) => updateTicket(ticket._id, { price: nextPrice }))
      );
      const updatedById = Object.fromEntries(updatedTickets.map((result) => [result.data._id, result.data]));
      setTickets((current) => current.map((ticket) => updatedById[ticket._id] || ticket));
      setRoutePrices((current) => ({ ...current, [route.key]: nextPrice }));
      setDraftPrices((current) => ({ ...current, [route.key]: nextPrice }));
      const savedRoutePrices = JSON.parse(localStorage.getItem(ROUTE_PRICES_STORAGE_KEY) || '{}');
      localStorage.setItem(ROUTE_PRICES_STORAGE_KEY, JSON.stringify({ ...savedRoutePrices, [route.key]: nextPrice }));
      setMessage(`Đã cập nhật giá tuyến ${route.departure} → ${route.arrival} cho ${route.tickets.length} vé.`);
    } catch (requestError) {
      setError(requestError.message || 'Không thể cập nhật giá vé.');
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateRoute = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await createRouteTicket(newRoute);
      setMessage(`Đã tạo tuyến ${newRoute.departureCity} → ${newRoute.arrivalCity}.`);
      setNewRoute((current) => ({ ...current, flightNumber: 'VN000', price: '' }));
      await loadTickets();
    } catch (requestError) {
      setError(requestError.message || 'Không thể tạo tuyến bay.');
    }
  };

  const updateRouteCity = (field, city) => {
    const airport = AIRPORTS.find((item) => item.city === city)?.airport || '';
    setNewRoute((current) => ({
      ...current,
      [field]: city,
      [field === 'departureCity' ? 'departureAirport' : 'arrivalAirport']: airport
    }));
  };

  const routes = Object.values(tickets.reduce((groups, ticket) => {
    const key = `${ticket.departure?.city}__${ticket.arrival?.city}`;
    if (!groups[key]) {
      groups[key] = {
        key,
        departure: ticket.departure?.city || 'Chưa cập nhật',
        arrival: ticket.arrival?.city || 'Chưa cập nhật',
        airline: ticket.airline,
        tickets: []
      };
    }
    groups[key].tickets.push(ticket);
    return groups;
  }, {}));
  const normalizedSearch = search.trim().toLowerCase();
  const visibleRoutes = routes.filter((route) => `${route.departure} ${route.arrival} ${route.airline}`.toLowerCase().includes(normalizedSearch));

  return (
    <main className="manage-page">
      <div className="manage-container">
        <div className="manage-topbar">
          <button type="button" className="manage-back" onClick={() => onNavigate('home')}>
            <ArrowLeft size={17} /> Về trang tra cứu
          </button>
          <button type="button" className="manage-refresh" onClick={loadTickets} disabled={loading} title="Tải lại danh sách">
            <RefreshCw size={17} /> Tải lại
          </button>
        </div>

        <header className="manage-header">
          <div className="manage-title-icon"><Banknote size={24} /></div>
          <div>
            <p className="manage-kicker">SKYCHECK TICKET DESK</p>
            <h1>Quản lý giá vé</h1>
            <p>Mỗi dòng là một tuyến bay. Cập nhật một lần cho toàn bộ vé cùng tuyến.</p>
          </div>
        </header>

        <form className="new-route-card" onSubmit={handleCreateRoute}>
          <div className="new-route-heading"><div><p className="manage-kicker">NEW ROUTE</p><h2>Thêm tuyến bay mới</h2></div><Plus size={21} /></div>
          <div className="new-route-grid">
            <label><span>Thành phố đi</span><select value={newRoute.departureCity} onChange={(event) => updateRouteCity('departureCity', event.target.value)}>{AIRPORTS.map((item) => <option key={`new-dep-${item.city}`} value={item.city}>{item.city}</option>)}</select></label>
            <label><span>Thành phố đến</span><select value={newRoute.arrivalCity} onChange={(event) => updateRouteCity('arrivalCity', event.target.value)}>{AIRPORTS.map((item) => <option key={`new-arr-${item.city}`} value={item.city}>{item.city}</option>)}</select></label>
            <label><span>Hãng bay</span><select value={newRoute.airline} onChange={(event) => setNewRoute((current) => ({ ...current, airline: event.target.value }))}><option>Vietnam Airlines</option><option>Vietjet Air</option><option>Bamboo Airways</option><option>Vietravel Airlines</option></select></label>
            <label><span>Số hiệu</span><input required value={newRoute.flightNumber} onChange={(event) => setNewRoute((current) => ({ ...current, flightNumber: event.target.value.toUpperCase() }))} /></label>
            <label><span>Giá tuyến (VND)</span><input required type="number" min="1" step="1000" value={newRoute.price} onChange={(event) => setNewRoute((current) => ({ ...current, price: event.target.value }))} placeholder="1590000" /></label>
            <button type="submit" className="new-route-submit"><Plus size={17} /> Tạo tuyến</button>
          </div>
        </form>

        <div className="manage-toolbar">
          <div className="manage-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo thành phố hoặc tuyến bay" /></div>
          <span className="manage-count">{visibleRoutes.length} tuyến</span>
        </div>

        {message && <div className="manage-message"><Check size={17} /> {message}</div>}
        {error && <div className="manage-error">{error}</div>}

        <section className="ticket-table-card">
          {loading ? (
            <div className="manage-empty"><LoaderCircle className="manage-spinner" size={23} /> Đang tải danh sách vé...</div>
          ) : visibleRoutes.length === 0 ? (
            <div className="manage-empty"><Ticket size={23} /> Không tìm thấy vé phù hợp.</div>
          ) : (
            <div className="ticket-table-wrap">
              <table className="ticket-table">
                <thead><tr><th>Tuyến bay</th><th>Hãng bay</th><th>Số vé</th><th>Giá hiện tại</th><th>Giá tuyến mới</th><th /></tr></thead>
                <tbody>
                  {visibleRoutes.map((route) => {
                    const currentPrice = Number(routePrices[route.key] || 0);
                    const isSaving = savingId === route.key;
                    const changed = Number(draftPrices[route.key]) !== Number(currentPrice);
                    return (
                      <tr key={route.key}>
                        <td><strong className="route-title">{route.departure} <span className="route-arrow">→</span> {route.arrival}</strong><span>{route.tickets.length} vé đang áp dụng</span></td>
                        <td><strong>{route.airline}</strong><span>{route.tickets[0]?.flightNumber || 'Nhiều chuyến bay'}</span></td>
                        <td><span className="class-pill">{route.tickets.length} vé</span></td>
                        <td><strong className="current-price">{formatPrice(currentPrice)}</strong></td>
                        <td><div className="edit-price-input"><input type="number" min="0" step="1000" value={draftPrices[route.key] ?? 0} onChange={(event) => setDraftPrices((current) => ({ ...current, [route.key]: event.target.value }))} /><span>VND</span></div></td>
                        <td><button type="button" className="save-price-btn" onClick={() => handleSave(route)} disabled={isSaving || !changed}>{isSaving ? <LoaderCircle className="manage-spinner" size={16} /> : changed ? <><Pencil size={15} /> Lưu tuyến</> : <><Check size={15} /> Đã lưu</>}</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
