import { useState } from 'react';

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildLabelsWordHtml(labels) {
  const rowsHtml = labels
    .map(
      (item) => `
      <div class="label-block">
        <table>
          <tr>
            <td class="ord-col">${escapeHtml(item.shortOrderNo)}</td>
            <td class="addr-col">
              <div class="name">${escapeHtml(item.name)}</div>
              <div>${escapeHtml(item.address)}</div>
              <div>${escapeHtml(item.cityZip)}</div>
              <div>${escapeHtml((item.state || '').toUpperCase())} - ${escapeHtml(
        item.country
      )}</div>
              <div>Phone: ${escapeHtml(item.phone || '—')}</div>
            </td>
          </tr>
        </table>
      </div>`
    )
    .join('');

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>Shipping Address Labels</title>
        <style>
          body { font-family: Segoe UI, Arial, sans-serif; font-size: 13px; color: #0f172a; }
          .label-block { margin-bottom: 18px; page-break-inside: avoid; }
          table { border-collapse: collapse; }
          td { vertical-align: top; padding: 2px 10px 2px 0; line-height: 1.45; }
          .ord-col { width: 85px; font-weight: 500; }
          .name { font-weight: 700; }
        </style>
      </head>
      <body>${rowsHtml}</body>
    </html>
  `;
}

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

export function ShippingAddressLabelsPage({ orders = [], onNotify }) {
  const defaultOrder = orders[0] || null;
  const [orderNosInput, setOrderNosInput] = useState(
    defaultOrder?.shortOrderNo || ''
  );
  const [generatedLabels, setGeneratedLabels] = useState(() =>
    defaultOrder ? [defaultOrder] : []
  );

  const findMatchingOrder = (token) => {
    const cleaned = token.toLowerCase();
    return orders.find((ord) => {
      const shortNum = (ord.shortOrderNo || '').toLowerCase();
      const fullNum = (ord.orderNo || '').toLowerCase();
      return (
        shortNum === cleaned ||
        fullNum === cleaned ||
        fullNum.endsWith(cleaned)
      );
    });
  };

  const handleGenerateLabels = (e) => {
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
      const found = findMatchingOrder(token);
      if (found) {
        if (!seenIds.has(found.id)) {
          seenIds.add(found.id);
          matched.push(found);
        }
      } else {
        missing.push(token);
      }
    });

    setGeneratedLabels(matched);

    if (matched.length === 0) {
      if (onNotify) {
        onNotify(
          `No matching orders found for: ${missing.join(', ')}`,
          'error'
        );
      }
      return;
    }

    if (missing.length > 0) {
      if (onNotify) {
        onNotify(
          `Generated ${matched.length} label(s). Not found: ${missing.join(', ')}`,
          'error'
        );
      }
      return;
    }

    if (onNotify) {
      onNotify(
        `Generated ${matched.length} shipping address label(s).`,
        'success'
      );
    }
  };

  const handleAddSampleOrder = (shortOrderNo) => {
    const existing = parseOrderTokens(orderNosInput);
    if (!existing.includes(shortOrderNo)) {
      setOrderNosInput((prev) =>
        prev.trim() ? `${prev.trim()}\n${shortOrderNo}` : shortOrderNo
      );
    }
  };

  const handleSelectAllSamples = () => {
    setOrderNosInput(orders.map((o) => o.shortOrderNo).join('\n'));
  };

  const handleSaveAsWord = () => {
    if (generatedLabels.length === 0) {
      if (onNotify) {
        onNotify('Generate at least one label before saving as Word.', 'error');
      }
      return;
    }

    const html = buildLabelsWordHtml(generatedLabels);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Shipping_Address_Labels.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onNotify) {
      onNotify(
        `Saved ${generatedLabels.length} shipping label(s) as Word document.`,
        'success'
      );
    }
  };

  return (
    <div className="page-content">
      <section
        className="despatch-toolbar-card"
        aria-label="Shipping Address Labels Generator"
      >
        <div className="despatch-toolbar-top">
          <div className="invoice-sample-hint">
            <span>Quick Add:</span>
            {orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                className="invoice-sample-chip"
                onClick={() => handleAddSampleOrder(ord.shortOrderNo)}
              >
                + {ord.shortOrderNo}
              </button>
            ))}
            <button
              type="button"
              className="invoice-sample-chip"
              onClick={handleSelectAllSamples}
            >
              All
            </button>
          </div>
          <h2 className="invoice-toolbar-heading">Shipping Address Labels</h2>
        </div>

        <form className="shipping-labels-form" onSubmit={handleGenerateLabels}>
          <label
            className="shipping-labels-label"
            htmlFor="shipping-order-nos"
          >
            Order Nos
          </label>
          <div className="shipping-labels-input-col">
            <textarea
              id="shipping-order-nos"
              rows="10"
              className="shipping-labels-textarea"
              value={orderNosInput}
              onChange={(e) => setOrderNosInput(e.target.value)}
              placeholder="Enter Order Nos (one per line or comma separated, e.g., 191246)"
            />
            <div>
              <button type="submit" className="btn invoice-action-btn is-primary">
                Generate Labels
              </button>
            </div>
          </div>
        </form>
      </section>

      {generatedLabels.length > 0 && (
        <section
          className="shipping-labels-output-card"
          aria-label="Generated Shipping Address Labels"
        >
          <div className="shipping-labels-actions-bar">
            <button
              type="button"
              className="btn invoice-action-btn"
              onClick={handleSaveAsWord}
            >
              Save as WORD
            </button>
          </div>

          <div className="shipping-labels-list">
            {generatedLabels.map((item) => (
              <div key={item.id} className="shipping-label-item">
                <div className="shipping-label-order">{item.shortOrderNo}</div>
                <div className="shipping-label-address">
                  <div className="shipping-label-name">{item.name}</div>
                  <div>{item.address}</div>
                  <div>{item.cityZip}</div>
                  <div>
                    {(item.state || '').toUpperCase()} - {item.country}
                  </div>
                  <div>Phone: {item.phone || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
