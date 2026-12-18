import { Fragment, useEffect, useState } from "react";
import {
  createRental,
  extendRental,
  fetchDevices,
  fetchHealth,
  fetchRentalExtensions,
  fetchRentals,
  fetchReturnsReport,
  pickupRental,
  returnRental,
} from "./api/rentalsApi";

const INITIAL_FORM = {
  deviceId: "1",
  customerName: "",
  startDate: "2026-12-24",
  endDate: "2026-12-25",
};

const STATUS_LABELS = {
  RESERVED: "Đã đặt",
  PICKED_UP: "Đang thuê",
  RETURNED: "Đã trả",
  CANCELLED: "Đã huỷ",
};

const CATEGORY_LABELS = {
  CAMERA: "Máy ảnh",
  LENS: "Ống kính",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

function parseUtcDayMs(dateStr) {
  const parts = String(dateStr || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return NaN;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function addDaysToIsoDate(dateStr, days) {
  const parts = String(dateStr || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return "";
  let [year, month, day] = parts;
  day += days;
  const daysInMonth = (y, m) => {
    if (m === 2) return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28;
    return [4, 6, 9, 11].includes(m) ? 30 : 31;
  };
  while (day > daysInMonth(year, month)) {
    day -= daysInMonth(year, month);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function estimateExtensionFee(rental, newEndDate) {
  const oldMs = parseUtcDayMs(rental?.endDate);
  const newMs = parseUtcDayMs(newEndDate);
  if (Number.isNaN(oldMs) || Number.isNaN(newMs) || newMs <= oldMs) return null;
  const addedDays = Math.round((newMs - oldMs) / 86400000);
  const dailyRate = rental?.device?.dailyRate || 0;
  const discountedRate = Math.round(dailyRate * 0.8);
  const fee = Math.min(addedDays, 3) * dailyRate + Math.max(addedDays - 3, 0) * discountedRate;
  return { addedDays, fee };
}

export default function App() {
  const [today, setToday] = useState("...");
  const [devices, setDevices] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", date: "", category: "" });
  const [banner, setBanner] = useState(null);
  const [extendingId, setExtendingId] = useState(null);
  const [extendDate, setExtendDate] = useState("");
  const [returningId, setReturningId] = useState(null);
  const [damageFeeInput, setDamageFeeInput] = useState("0");
  const [historyPanel, setHistoryPanel] = useState(null);
  const [reportRange, setReportRange] = useState({ from: "", to: "" });
  const [report, setReport] = useState(null);

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, rentalsData] = await Promise.all([fetchHealth(), fetchRentals(nextFilters)]);
      setToday(healthData.today);
      setRentals(rentalsData.rentals);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
    fetchDevices()
      .then((data) => setDevices(data.devices))
      .catch((err) => setBanner({ type: "err", text: err.message }));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createRental({ ...form, deviceId: Number(form.deviceId) });
      setBanner({ type: "ok", text: `Đã tạo đơn #${data.rental.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  async function handlePickup(id) {
    try {
      await pickupRental(id);
      setBanner({ type: "ok", text: `Đã nhận máy đơn #${id}` });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openExtend(rental) {
    setReturningId(null);
    setExtendingId(rental.id);
    setExtendDate(addDaysToIsoDate(rental.endDate, 1));
  }

  function openReturn(rental) {
    setExtendingId(null);
    setReturningId(rental.id);
    setDamageFeeInput("0");
  }

  async function handleReturn(rentalId) {
    try {
      const trimmed = damageFeeInput.trim();
      const damageFee = trimmed === "" ? 0 : Number(trimmed);
      const data = await returnRental(rentalId, Number.isNaN(damageFee) ? trimmed : damageFee);
      const r = data.rental;
      setBanner({
        type: "ok",
        text: `Đã trả máy đơn #${rentalId} — Phí trễ: ${money(r.lateFee)}, Phí hư hỏng: ${money(r.damageFee)}, Hoàn cọc: ${money(r.refundAmount)}, Thu thêm: ${money(r.extraCharge)}`,
      });
      setReturningId(null);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleExtend(rentalId) {
    try {
      const data = await extendRental(rentalId, extendDate);
      setBanner({ type: "ok", text: `Đã gia hạn đơn #${rentalId} — Phí gia hạn: ${money(data.fee)}` });
      setExtendingId(null);
      setHistoryPanel({ rentalId, history: data.history || [] });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleToggleHistory(rentalId) {
    if (historyPanel?.rentalId === rentalId) {
      setHistoryPanel(null);
      return;
    }
    try {
      const data = await fetchRentalExtensions(rentalId);
      setHistoryPanel({ rentalId, history: data.history || [] });
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleLoadReport(event) {
    event.preventDefault();
    try {
      const data = await fetchReturnsReport(reportRange);
      setReport(data);
      setBanner(null);
    } catch (err) {
      setReport(null);
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>LensHub</h1>
      <div className="meta">Quản lý thuê thiết bị chụp ảnh · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Tạo đơn thuê</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.deviceId} onChange={(e) => setForm({ ...form, deviceId: e.target.value })}>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name} ({money(device.dailyRate)}/ngày)
              </option>
            ))}
          </select>
          <input
            placeholder="Tên khách"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
          />
          <span />
          <label>
            Từ ngày <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </label>
          <label>
            Đến ngày <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </label>
          <button type="submit">Tạo đơn</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-row">
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select value={filters.category} onChange={(e) => changeFilter("category", e.target.value)}>
            <option value="">Tất cả loại</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <label>
            Đang thuê vào ngày <input type="date" value={filters.date} onChange={(e) => changeFilter("date", e.target.value)} />
          </label>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Thiết bị</th><th>Khách</th><th>Thời gian</th><th>Tiền thuê</th><th>Cọc</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rentals.map((rental) => {
              const canPickup =
                rental.status === "RESERVED" &&
                today !== "..." &&
                today >= rental.startDate &&
                today <= rental.endDate;
              const canExtend =
                (rental.status === "RESERVED" || rental.status === "PICKED_UP") &&
                today !== "..." &&
                rental.endDate >= today &&
                rental.extensionCount < 2;
              const estimate = extendingId === rental.id ? estimateExtensionFee(rental, extendDate) : null;
              const showHistory = historyPanel?.rentalId === rental.id;

              return (
                <Fragment key={rental.id}>
                  <tr>
                    <td>{rental.id}</td>
                    <td>{rental.device?.name}</td>
                    <td>{rental.customerName}</td>
                    <td>{rental.startDate} → {rental.endDate}</td>
                    <td>{money(rental.rentalFee + rental.extensionFee)}</td>
                    <td>{money(rental.deposit)}</td>
                    <td>
                      {STATUS_LABELS[rental.status] || rental.status}
                      {rental.status === "RETURNED" && (
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          Trả: {rental.returnedDate} · Hoàn: {money(rental.refundAmount)}
                          {rental.extraCharge > 0 ? ` · Thu thêm: ${money(rental.extraCharge)}` : ""}
                        </div>
                      )}
                    </td>
                    <td>
                      {canPickup && (
                        <button type="button" onClick={() => handlePickup(rental.id)}>Nhận máy</button>
                      )}
                      {canExtend && (
                        <button type="button" className="secondary" onClick={() => openExtend(rental)}>
                          Gia hạn
                        </button>
                      )}
                      {rental.status === "PICKED_UP" && (
                        <button type="button" onClick={() => openReturn(rental)}>
                          Trả máy
                        </button>
                      )}
                      <button type="button" className="secondary" onClick={() => handleToggleHistory(rental.id)}>
                        {showHistory ? "Ẩn lịch sử" : "Lịch sử"}
                      </button>
                    </td>
                  </tr>
                  {returningId === rental.id && (
                    <tr>
                      <td colSpan={8}>
                        <div className="filter-row" style={{ marginBottom: 0, alignItems: "center" }}>
                          <strong>Trả máy đơn #{rental.id}:</strong>
                          <label>
                            Phí hư hỏng (VND){" "}
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={damageFeeInput}
                              onChange={(e) => setDamageFeeInput(e.target.value)}
                            />
                          </label>
                          <button type="button" onClick={() => handleReturn(rental.id)}>
                            Xác nhận trả máy
                          </button>
                          <button type="button" className="secondary" onClick={() => setReturningId(null)}>
                            Huỷ
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                  {extendingId === rental.id && (
                    <tr>
                      <td colSpan={8}>
                        <div className="filter-row" style={{ marginBottom: 0, alignItems: "center" }}>
                          <strong>Gia hạn đơn #{rental.id}:</strong>
                          <label>
                            Ngày kết thúc mới{" "}
                            <input
                              type="date"
                              value={extendDate}
                              onChange={(e) => setExtendDate(e.target.value)}
                            />
                          </label>
                          <span>
                            {estimate
                              ? estimate.addedDays > 7
                                ? "Vượt quá 7 ngày cho phép"
                                : `Thêm ${estimate.addedDays} ngày · Phí dự kiến: ${money(estimate.fee)}`
                              : "Chọn ngày sau ngày kết thúc hiện tại"}
                          </span>
                          <button type="button" onClick={() => handleExtend(rental.id)}>
                            Xác nhận gia hạn
                          </button>
                          <button type="button" className="secondary" onClick={() => setExtendingId(null)}>
                            Huỷ
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                  {showHistory && (
                    <tr>
                      <td colSpan={8}>
                        <strong>Lịch sử gia hạn đơn #{rental.id}</strong>
                        {historyPanel.history.length === 0 ? (
                          <div>Chưa có lần gia hạn nào.</div>
                        ) : (
                          <table>
                            <thead>
                              <tr>
                                <th>Lần</th>
                                <th>Ngày cũ</th>
                                <th>Ngày mới</th>
                                <th>Số ngày thêm</th>
                                <th>Phí gia hạn</th>
                                <th>Ngày thực hiện</th>
                              </tr>
                            </thead>
                            <tbody>
                              {historyPanel.history.map((item, idx) => (
                                <tr key={item.id}>
                                  <td>#{idx + 1}</td>
                                  <td>{item.oldEndDate}</td>
                                  <td>{item.newEndDate}</td>
                                  <td>{item.addedDays}</td>
                                  <td>{money(item.fee)}</td>
                                  <td>{item.performedDate}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Báo cáo trả máy</h3>
        <form className="filter-row" onSubmit={handleLoadReport} style={{ alignItems: "center" }}>
          <label>
            Từ ngày{" "}
            <input
              type="date"
              value={reportRange.from}
              onChange={(e) => setReportRange({ ...reportRange, from: e.target.value })}
            />
          </label>
          <label>
            Đến ngày{" "}
            <input
              type="date"
              value={reportRange.to}
              onChange={(e) => setReportRange({ ...reportRange, to: e.target.value })}
            />
          </label>
          <button type="submit">Xem báo cáo</button>
        </form>
        {report && (
          <table>
            <thead>
              <tr>
                <th>Số đơn đã trả</th>
                <th>Số đơn trễ hạn</th>
                <th>Tỉ lệ trễ</th>
                <th>Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{report.returnedCount}</td>
                <td>{report.lateCount}</td>
                <td>{report.lateRate}%</td>
                <td>{money(report.revenue)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
