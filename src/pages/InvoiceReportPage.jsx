import { useState } from 'react';

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildWordDocumentHtml(invoice, compliments) {
  const itemRows = (invoice.items || [])
    .map(
      (item, idx) => `
      <tr>
        <td class="num">${idx + 1}.</td>
        <td>${escapeHtml(item.templeName)}</td>
        <td>${escapeHtml(item.date)}</td>
      </tr>`
    )
    .join('');

  const archanaLines = (invoice.archanaDetails || [])
    .map((line) => `<div>${escapeHtml(line)}</div>`)
    .join('');

  const addressLines = (invoice.shippingAddress || [])
    .map((line) => `<div>${escapeHtml(line)}</div>`)
    .join('');

  const eventLines = (invoice.upcomingEvents || [])
    .map(
      (evt) =>
        `<div><strong class="evt-link">${escapeHtml(evt.name)}</strong> - ${escapeHtml(
          evt.date
        )}</div>`
    )
    .join('');

  const complimentLine =
    compliments.length > 0
      ? `<p class="compliments"><strong>Compliments:</strong> ${escapeHtml(
          compliments.join(', ')
        )}</p>`
      : '';

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>Invoice Report - ${escapeHtml(invoice.orderNo)}</title>
        <style>
          body { font-family: Segoe UI, Arial, sans-serif; font-size: 13px; color: #0f172a; }
          h2 { margin: 0 0 12px; color: #183654; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
          th, td { border: 1px solid #475569; padding: 6px 10px; vertical-align: top; }
          .num { text-align: center; width: 50px; }
          .right { text-align: right; }
          .date-col { width: 140px; }
          .label-col { width: 280px; }
          .colon-col { width: 24px; text-align: center; }
          .evt-link { color: #1d4ed8; text-decoration: underline; }
          .upcoming { margin-bottom: 12px; }
          .compliments { margin-top: 12px; }
          .signoff { margin-top: 16px; }
        </style>
      </head>
      <body>
        <h2>Invoice Report</h2>
        <table>
          <tr>
            <td><strong>Order No :</strong> ${escapeHtml(invoice.orderNo)}</td>
            <td class="right"><strong>Order Date :</strong> ${escapeHtml(invoice.orderDate)}</td>
          </tr>
          <tr>
            <td colspan="2"><strong>Archanas Ordered by :</strong> ${escapeHtml(
              invoice.orderedBy
            )}</td>
          </tr>
        </table>

        <table>
          <thead>
            <tr>
              <th class="num">#</th>
              <th>Temple Name</th>
              <th class="date-col">Date</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <table>
          <tr>
            <td class="label-col"><strong>Archana Details</strong></td>
            <td class="colon-col">:</td>
            <td>${archanaLines}</td>
          </tr>
          <tr>
            <td class="label-col"><strong>${escapeHtml(invoice.shippingTitle)}</strong></td>
            <td class="colon-col">:</td>
            <td>${addressLines}</td>
          </tr>
        </table>

        <div class="upcoming">
          <div><strong>Upcoming Event(s):</strong></div>
          ${eventLines}
        </div>
        ${complimentLine}
        <p class="signoff">Thank you for choosing EPrarthana.com</p>
        <p>Visit www.EPrarthana.com to order your poojas online and to buy Laminated Photo Frames.</p>
      </body>
    </html>
  `;
}

export function InvoiceReportPage({ invoices = [], onNotify }) {
  const defaultInvoice = invoices[0] || null;
  const [orderQuery, setOrderQuery] = useState(defaultInvoice?.shortOrderNo || '');
  const [activeInvoice, setActiveInvoice] = useState(defaultInvoice);
  const [specialCompliment, setSpecialCompliment] = useState(false);
  const [regularCompliment, setRegularCompliment] = useState(false);

  const handleShowItems = (e) => {
    if (e) e.preventDefault();
    const cleaned = orderQuery.trim().toLowerCase();
    if (!cleaned) {
      if (onNotify) onNotify('Please enter an Order No.', 'error');
      return;
    }

    const found = invoices.find((inv) => {
      const shortNum = (inv.shortOrderNo || '').toLowerCase();
      const fullNum = (inv.orderNo || '').toLowerCase();
      return (
        shortNum === cleaned ||
        fullNum === cleaned ||
        fullNum.endsWith(cleaned)
      );
    });

    if (!found) {
      setActiveInvoice(null);
      if (onNotify) onNotify(`No invoice found for Order No "${orderQuery.trim()}".`, 'error');
      return;
    }

    setActiveInvoice(found);
    if (onNotify) onNotify(`Loaded Invoice Report for ${found.orderNo}.`, 'success');
  };

  const handleQuickSelectOrder = (inv) => {
    setOrderQuery(inv.shortOrderNo);
    setActiveInvoice(inv);
  };

  const handlePrint = () => {
    if (!activeInvoice) {
      if (onNotify) onNotify('Load an invoice first before printing.', 'error');
      return;
    }
    window.print();
  };

  const handleSaveAsWord = () => {
    if (!activeInvoice) {
      if (onNotify) onNotify('Load an invoice first before saving.', 'error');
      return;
    }

    const compliments = [
      specialCompliment ? 'Special Compliment' : null,
      regularCompliment ? 'Regular Compliment' : null,
    ].filter(Boolean);

    const htmlContent = buildWordDocumentHtml(activeInvoice, compliments);
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${activeInvoice.orderNo}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onNotify) onNotify(`Saved ${activeInvoice.orderNo} as Word document.`, 'success');
  };

  return (
    <div className="page-content">
      <section className="invoice-toolbar-card" aria-label="Invoice Report Controls">
        <div className="invoice-toolbar-top">
          <span className="invoice-sample-hint">
            Orders:&nbsp;
            {invoices.map((inv) => (
              <button
                key={inv.id}
                type="button"
                className={`invoice-sample-chip ${
                  activeInvoice?.id === inv.id ? 'is-active' : ''
                }`}
                onClick={() => handleQuickSelectOrder(inv)}
              >
                {inv.shortOrderNo}
              </button>
            ))}
          </span>
          <h2 className="invoice-toolbar-heading">Invoice Report</h2>
        </div>

        <form className="invoice-controls-body" onSubmit={handleShowItems}>
          <div className="invoice-controls-row">
            <label className="invoice-order-label" htmlFor="invoice-order-input">
              Enter Order No:
            </label>
            <input
              id="invoice-order-input"
              type="text"
              className="invoice-order-input"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="e.g., 191246 or ep-000191246"
            />
            <button type="submit" className="btn invoice-action-btn is-primary">
              Show Items
            </button>
            <button
              type="button"
              className="btn invoice-action-btn"
              onClick={handlePrint}
            >
              Print
            </button>
            <button
              type="button"
              className="btn invoice-action-btn"
              onClick={handleSaveAsWord}
            >
              Save As Word
            </button>
          </div>

          <div className="invoice-compliments-row">
            <label className="invoice-checkbox-label">
              <input
                type="checkbox"
                className="table-checkbox"
                checked={specialCompliment}
                onChange={(e) => setSpecialCompliment(e.target.checked)}
              />
              <span>Special Compliment</span>
            </label>

            <label className="invoice-checkbox-label">
              <input
                type="checkbox"
                className="table-checkbox"
                checked={regularCompliment}
                onChange={(e) => setRegularCompliment(e.target.checked)}
              />
              <span>Regular Compliment</span>
            </label>
          </div>
        </form>
      </section>

      {!activeInvoice ? (
        <section className="panel-card" aria-label="No Invoice Selected">
          <div className="panel-card-body">
            <div className="empty-state">
              <p className="empty-state-title">No Invoice Record Displayed</p>
              <p>Enter a valid Order No (e.g., 191246) and click Show Items.</p>
            </div>
          </div>
        </section>
      ) : (
        <article className="invoice-sheet-card" aria-label={`Invoice ${activeInvoice.orderNo}`}>
          <div className="invoice-meta-box">
            <div className="invoice-meta-top">
              <div className="invoice-meta-pair">
                <span className="invoice-meta-key">Order No</span>
                <span className="invoice-meta-colon">:</span>
                <span className="invoice-meta-val">{activeInvoice.orderNo}</span>
              </div>
              <div className="invoice-meta-pair">
                <span className="invoice-meta-key">Order Date</span>
                <span className="invoice-meta-colon">:</span>
                <span className="invoice-meta-val">{activeInvoice.orderDate}</span>
              </div>
            </div>

            <div className="invoice-meta-sub">
              <span className="invoice-meta-key">Archanas Ordered by :</span>
              <span className="invoice-meta-val">{activeInvoice.orderedBy}</span>
            </div>
          </div>

          <div className="invoice-table-wrap">
            <table className="invoice-items-table">
              <thead>
                <tr>
                  <th className="invoice-col-num">#</th>
                  <th>Temple Name</th>
                  <th className="invoice-col-date">Date</th>
                </tr>
              </thead>
              <tbody>
                {activeInvoice.items.map((item, idx) => (
                  <tr key={`inv-item-${idx}`}>
                    <td className="invoice-col-num">{idx + 1}.</td>
                    <td>{item.templeName}</td>
                    <td className="invoice-col-date">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="invoice-table-wrap">
            <table className="invoice-details-table">
              <tbody>
                <tr>
                  <th className="invoice-detail-key" scope="row">
                    Archana Details
                  </th>
                  <td className="invoice-detail-colon">:</td>
                  <td className="invoice-detail-val">
                    {activeInvoice.archanaDetails.map((line, idx) => (
                      <div key={`archana-${idx}`}>{line}</div>
                    ))}
                  </td>
                </tr>
                <tr>
                  <th className="invoice-detail-key" scope="row">
                    {activeInvoice.shippingTitle}
                  </th>
                  <td className="invoice-detail-colon">:</td>
                  <td className="invoice-detail-val">
                    {activeInvoice.shippingAddress.map((line, idx) => (
                      <div key={`addr-${idx}`}>{line}</div>
                    ))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="invoice-upcoming-block">
            <div className="invoice-upcoming-heading">Upcoming Event(s):</div>
            <div className="invoice-upcoming-list">
              {activeInvoice.upcomingEvents.map((evt, idx) => (
                <div key={`evt-up-${idx}`} className="invoice-upcoming-item">
                  <span className="invoice-upcoming-link">{evt.name}</span>
                  <span> - {evt.date}</span>
                </div>
              ))}
            </div>
          </div>

          {(specialCompliment || regularCompliment) && (
            <div className="invoice-compliment-note">
              <strong>Compliment Included:</strong>{' '}
              {[
                specialCompliment ? 'Special Compliment' : null,
                regularCompliment ? 'Regular Compliment' : null,
              ]
                .filter(Boolean)
                .join(' & ')}
            </div>
          )}

          <div className="invoice-signoff">
            <p>Thank you for choosing EPrarthana.com</p>
            <p>
              Visit www.EPrarthana.com to order your poojas online and to buy Laminated Photo
              Frames.
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
