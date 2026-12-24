import { useState } from 'react';

function parseOrderTokens(rawText) {
  return Array.from(
    new Set(
      String(rawText || '')
        .split(/[\s,;]+/)
        .map((token) => token.trim())
        .filter(Boolean)
    )
  );
}

export function CustomOrderStatusPage({ orders = [], onNotify }) {
  const defaultOrder =
    orders.find((o) => o.orderNo === '191246') || orders[0] || null;
  const [orderNosInput, setOrderNosInput] = useState(
    defaultOrder?.orderNo || ''
  );
  const [results, setResults] = useState(() =>
    defaultOrder ? [defaultOrder] : []
  );
  const [selectedOrder, setSelectedOrder] = useState(null);

  const findOrderByToken = (token) => {
    const cleaned = token.toLowerCase();
    return orders.find((ord) => {
      const ordNum = (ord.orderNo || '').toLowerCase();
      return (
        ordNum === cleaned ||
        `ep-000${ordNum}` === cleaned ||
        `ep-00${ordNum}` === cleaned
      );
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const tokens = parseOrderTokens(orderNosInput);
    if (tokens.length === 0) {
      if (onNotify) onNotify('Please enter at least one Order No.', 'error');
      return;
    }

    const matched = [];
    const missing = [];
    const seenIds = new Set();

    tokens.forEach((token) => {
      const found = findOrderByToken(token);
      if (found) {
        if (!seenIds.has(found.id)) {
          seenIds.add(found.id);
          matched.push(found);
        }
      } else {
        missing.push(token);
      }
    });

    setResults(matched);

    if (matched.length === 0) {
      if (onNotify) {
        onNotify(
          `No orders found matching: ${missing.join(', ')}`,
          'error'
        );
      }
      return;
    }

    if (missing.length > 0) {
      if (onNotify) {
        onNotify(
          `Found ${matched.length} order(s). Not found: ${missing.join(', ')}`,
          'error'
        );
      }
      return;
    }

    if (onNotify) {
      onNotify(`Found ${matched.length} matching order(s).`, 'success');
    }
  };

  const handleQuickAdd = (ordNo) => {
    const existing = parseOrderTokens(orderNosInput);
    if (!existing.includes(ordNo)) {
      setOrderNosInput((prev) =>
        prev.trim() ? `${prev.trim()}\n${ordNo}` : ordNo
      );
    }
  };

  return (
    <div className="page-content">
      <div className="approved-header-row">
        <h2 className="approved-heading">Order status by Custom order nos</h2>
      </div>

      <section className="custom-order-filter-card" aria-label="Custom Order Search">
        <form className="custom-order-form" onSubmit={handleSearch}>
          <div className="custom-order-row">
            <label className="custom-order-label" htmlFor="custom-order-nos">
              Order nos
            </label>
            <div className="custom-order-input-col">
              <textarea
                id="custom-order-nos"
                rows="7"
                className="custom-order-textarea"
                value={orderNosInput}
                onChange={(e) => setOrderNosInput(e.target.value)}
                placeholder="Enter order numbers (one per line or comma separated, e.g., 191246)"
              />
              <div className="custom-order-actions-row">
                <button type="submit" className="btn waybill-btn is-primary">
                  Search
                </button>
                <div className="invoice-sample-hint">
                  <span>Quick Add:</span>
                  {orders.slice(0, 5).map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      className="invoice-sample-chip"
                      onClick={() => handleQuickAdd(ord.orderNo)}
                    >
                      + {ord.orderNo}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>

      <section className="approved-table-card" aria-label="Custom Order Status Results">
        <div className="approved-table-scroll">
          {results.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Matching Orders Found</p>
              <p>Enter valid Order Nos (e.g., 191246, 191276) and click Search.</p>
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
                {results.map((item, idx) => (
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
                Order #{selectedOrder.orderNo} Status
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
