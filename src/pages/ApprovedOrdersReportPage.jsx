import { useState } from 'react';

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function ApprovedOrdersReportPage({ orders = [], onNotify }) {
  const [startDateInput, setStartDateInput] = useState('2026-12-01');
  const [endDateInput, setEndDateInput] = useState('2026-12-31');
  const [appliedRange, setAppliedRange] = useState({
    start: '2026-12-01',
    end: '2026-12-31',
  });
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = orders.filter((item) => {
    const d = item.orderDateIso || '';
    if (appliedRange.start && d < appliedRange.start) return false;
    if (appliedRange.end && d > appliedRange.end) return false;
    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (!startDateInput || !endDateInput) {
      if (onNotify) onNotify('Please select both Start Date and End Date.', 'error');
      return;
    }
    if (startDateInput > endDateInput) {
      if (onNotify) onNotify('Start Date cannot be later than End Date.', 'error');
      return;
    }

    const nextRange = { start: startDateInput, end: endDateInput };
    setAppliedRange(nextRange);

    const matchedCount = orders.filter(
      (item) =>
        item.orderDateIso >= nextRange.start &&
        item.orderDateIso <= nextRange.end
    ).length;

    if (onNotify) {
      onNotify(`Found ${matchedCount} approved order(s) in selected range.`, 'success');
    }
  };

  const handleExportToExcel = () => {
    if (filteredOrders.length === 0) {
      if (onNotify) onNotify('No approved orders to export for this date range.', 'error');
      return;
    }

    const headers = [
      'S No',
      'Order No',
      'Order date',
      'E-Mail Id',
      'Shipping Country',
      'Event type',
      'Order status',
    ];

    const rows = filteredOrders.map((item, idx) => [
      idx + 1,
      item.orderNo,
      item.orderDateLabel,
      item.email,
      item.shippingCountry,
      item.eventType,
      item.orderStatus,
    ]);

    const csvContent = [
      headers.map(csvEscape).join(','),
      ...rows.map((row) => row.map(csvEscape).join(',')),
    ].join('\r\n');

    const blob = new Blob(['\ufeff', csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Approved_Orders_${appliedRange.start}_to_${appliedRange.end}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onNotify) {
      onNotify(`Exported ${filteredOrders.length} approved orders to Excel CSV.`, 'success');
    }
  };

  return (
    <div className="page-content">
      <div className="approved-header-row">
        <h2 className="approved-heading">Approved Orders by date</h2>
      </div>

      <section className="approved-filter-card" aria-label="Date Range Filter">
        <form className="approved-filter-form" onSubmit={handleSearch}>
          <div className="approved-filter-rows">
            <div className="approved-filter-row">
              <label className="approved-filter-label" htmlFor="approved-start-date">
                Start Date
              </label>
              <div className="approved-filter-controls">
                <input
                  id="approved-start-date"
                  type="date"
                  className="approved-date-input"
                  value={startDateInput}
                  onChange={(e) => setStartDateInput(e.target.value)}
                />
              </div>
            </div>

            <div className="approved-filter-row">
              <label className="approved-filter-label" htmlFor="approved-end-date">
                End Date
              </label>
              <div className="approved-filter-controls">
                <input
                  id="approved-end-date"
                  type="date"
                  className="approved-date-input"
                  value={endDateInput}
                  onChange={(e) => setEndDateInput(e.target.value)}
                />
                <button type="submit" className="btn waybill-btn is-primary">
                  Search
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      <section className="approved-table-card" aria-label="Approved Orders List">
        <div className="approved-export-bar">
          <button
            type="button"
            className="btn waybill-btn"
            onClick={handleExportToExcel}
          >
            Export to Excel
          </button>
        </div>

        <div className="approved-table-scroll">
          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Approved Orders Found</p>
              <p>Try widening the Start Date / End Date range and click Search.</p>
            </div>
          ) : (
            <table className="approved-table">
              <thead>
                <tr>
                  <th className="approved-col-sno">S No</th>
                  <th>Order No</th>
                  <th>Order date</th>
                  <th>E-Mail Id</th>
                  <th>Shipping Country</th>
                  <th>Event type</th>
                  <th>Order status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="approved-col-sno">{idx + 1}</td>
                    <td>
                      <button
                        type="button"
                        className="approved-order-link"
                        onClick={() => setSelectedOrder(item)}
                      >
                        {item.orderNo}
                      </button>
                    </td>
                    <td>{item.orderDateLabel}</td>
                    <td>
                      <div className="table-cell-clamp">{item.email}</div>
                    </td>
                    <td>{item.shippingCountry}</td>
                    <td>
                      <div className="table-cell-clamp">{item.eventType}</div>
                    </td>
                    <td>{item.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="approved-table-footer">
          <span>
            2000 &copy; Eprarthana.com, All rights reserved &bull; Showing{' '}
            {filteredOrders.length} orders
          </span>
        </div>
      </section>

      {selectedOrder && (
        <div
          className="detail-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.orderNo} Summary`}
        >
          <div
            className="detail-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="detail-modal-header">
              <h3 className="detail-modal-title">
                Approved Order #{selectedOrder.orderNo}
              </h3>
              <button
                type="button"
                className="detail-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <div className="detail-modal-body">
              <div className="detail-grid">
                <div className="detail-field">
                  <span className="detail-label">Order No</span>
                  <span className="detail-value">{selectedOrder.orderNo}</span>
                </div>
                <div className="detail-field">
                  <span className="detail-label">Order Date</span>
                  <span className="detail-value">{selectedOrder.orderDateLabel}</span>
                </div>
                <div className="detail-field">
                  <span className="detail-label">E-Mail Id</span>
                  <span className="detail-value">{selectedOrder.email}</span>
                </div>
                <div className="detail-field">
                  <span className="detail-label">Shipping Country</span>
                  <span className="detail-value">{selectedOrder.shippingCountry}</span>
                </div>
                <div className="detail-field">
                  <span className="detail-label">Order Status</span>
                  <span className="detail-value">{selectedOrder.orderStatus}</span>
                </div>
                <div className="detail-field">
                  <span className="detail-label">Event Type</span>
                  <span className="detail-value">{selectedOrder.eventType}</span>
                </div>
              </div>
            </div>

            <div className="detail-modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
