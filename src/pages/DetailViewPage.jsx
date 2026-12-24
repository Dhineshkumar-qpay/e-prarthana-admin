import { ArrowLeftIcon, EditIcon } from '../components/Icons';

export function DetailViewPage({
  title,
  subtitle,
  fields = [],
  eventTemples,
  packageTemples,
  linkedTemples,
  linkedTemplesLoading = false,
  raasiStars,
  monthlyKovils,
  dailyTemples,
  previewImage,
  secondaryImage,
  editLabel = 'Edit',
  onBack,
  onEdit,
  notFoundMessage,
}) {
  const fullWidthFields = fields.filter((f) => f.fullWidth);
  const pairFields = fields.filter((f) => !f.fullWidth);

  const pairedRows = [];
  for (let i = 0; i < pairFields.length; i += 2) {
    pairedRows.push([pairFields[i], pairFields[i + 1] || null]);
  }

  return (
    <div className="page-content">
      <div className="gvt-page-bar">
        <div>
          <h2 className="gvt-page-heading">{title}</h2>
          <p className="gvt-page-sub">{subtitle}</p>
        </div>
        <button type="button" className="btn gvt-btn-outline btn-sm" onClick={onBack}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="gvt-card" aria-label={title}>
        <div className="gvt-card-header">
          <h3 className="gvt-card-title">
            <span>{title}</span>
            <span className="gvt-badge">Official Record</span>
          </h3>
        </div>

        {notFoundMessage ? (
          <div className="empty-state">
            <p className="empty-state-title">Record Not Found</p>
            <p>{notFoundMessage}</p>
          </div>
        ) : (
          <>
            <div className="gvt-card-body">
              <div className="gvt-table-wrap">
                <table className="gvt-detail-table">
                  <tbody>
                    {pairedRows.map(([left, right]) => (
                      <tr key={left.label}>
                        <th className="gvt-key-cell" scope="row">
                          {left.label}
                        </th>
                        <td className="gvt-val-cell" colSpan={right ? 1 : 3}>
                          {left.value || '—'}
                        </td>
                        {right && (
                          <>
                            <th className="gvt-key-cell" scope="row">
                              {right.label}
                            </th>
                            <td className="gvt-val-cell">{right.value || '—'}</td>
                          </>
                        )}
                      </tr>
                    ))}

                    {fullWidthFields.map((field) => (
                      <tr key={field.label}>
                        <th className="gvt-key-cell" scope="row">
                          {field.label}
                        </th>
                        <td className="gvt-val-cell" colSpan={3}>
                          {field.value || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {Array.isArray(eventTemples) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Participating Event Temples ({eventTemples.length})
                  </div>

                  {eventTemples.length === 0 ? (
                    <div className="gvt-empty-box">No temples assigned to this event.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Image</th>
                            <th>Temple Name</th>
                            <th>Price</th>
                            <th>Description</th>
                            <th>Image URL</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eventTemples.map((t, idx) => (
                            <tr key={`gvt-t-${idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td>
                                {t.imageurl ? (
                                  <img
                                    src={t.imageurl}
                                    alt={t.templename}
                                    className="gvt-temple-thumb"
                                  />
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td className="gvt-subtable-name">{t.templename}</td>
                              <td className="price-tag">{t.price ? `₹${t.price}` : '—'}</td>
                              <td>{t.description || '—'}</td>
                              <td>
                                {t.imageurl ? (
                                  <a
                                    href={t.imageurl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="detail-temple-url"
                                  >
                                    {t.imageurl}
                                  </a>
                                ) : (
                                  '—'
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {Array.isArray(packageTemples) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Included Package Temples ({packageTemples.length})
                  </div>

                  {packageTemples.length === 0 ? (
                    <div className="gvt-empty-box">No temples assigned to this package.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Temple Name</th>
                            <th>Swamy Power</th>
                            <th>Diet</th>
                            <th>Location</th>
                          </tr>
                        </thead>
                        <tbody>
                          {packageTemples.map((t, idx) => (
                            <tr key={`gvt-pkg-t-${idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td className="gvt-subtable-name">{t.templename || '—'}</td>
                              <td>{t.swamypower || '—'}</td>
                              <td>{t.diet || '—'}</td>
                              <td>{t.location || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {Array.isArray(linkedTemples) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Mapped Temples ({linkedTemples.length})
                  </div>

                  {linkedTemplesLoading ? (
                    <div className="gvt-empty-box">Loading temples for this pooja...</div>
                  ) : linkedTemples.length === 0 ? (
                    <div className="gvt-empty-box">No temples mapped to this pooja.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Temple Name</th>
                            <th>Deity</th>
                            <th>Location</th>
                            <th>Description</th>
                            <th>Price</th>
                            <th>Pooja Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {linkedTemples.map((t, idx) => (
                            <tr key={`gvt-linked-t-${t.id || idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td className="gvt-subtable-name">
                                {t.templename || '—'}
                              </td>
                              <td>{t.diety || t.maindiety || '—'}</td>
                              <td>{t.location || '—'}</td>
                              <td>{t.description || '—'}</td>
                              <td className="price-tag">
                                {t.price ? `₹${t.price}` : '—'}
                              </td>
                              <td>{t.poojadate || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {Array.isArray(raasiStars) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Mapped Stars ({raasiStars.length})
                  </div>

                  {raasiStars.length === 0 ? (
                    <div className="gvt-empty-box">No stars assigned to this raasi.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Star Name</th>
                          </tr>
                        </thead>
                        <tbody>
                          {raasiStars.map((star, idx) => (
                            <tr key={`gvt-star-${idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td className="gvt-subtable-name">{star.starname || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {Array.isArray(monthlyKovils) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Monthly Pooja Kovils ({monthlyKovils.length})
                  </div>

                  {monthlyKovils.length === 0 ? (
                    <div className="gvt-empty-box">No kovils assigned to this monthly pooja.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Temple Name</th>
                            <th>Deity</th>
                            <th>Price</th>
                            <th>Pooja Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {monthlyKovils.map((k, idx) => (
                            <tr key={`gvt-kovil-${idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td className="gvt-subtable-name">{k.templename || '—'}</td>
                              <td>{k.deity || '—'}</td>
                              <td className="price-tag">{k.price ? `₹${k.price}` : '—'}</td>
                              <td>{k.poojadate || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {Array.isArray(dailyTemples) && (
                <div className="gvt-subsection">
                  <div className="gvt-section-band">
                    Scheduled Temples ({dailyTemples.length})
                  </div>

                  {dailyTemples.length === 0 ? (
                    <div className="gvt-empty-box">No temples assigned to this daily pooja date.</div>
                  ) : (
                    <div className="gvt-table-wrap">
                      <table className="gvt-subtable">
                        <thead>
                          <tr>
                            <th className="table-sno-col">S.No</th>
                            <th>Temple Name</th>
                            <th>Location</th>
                            <th>Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dailyTemples.map((t, idx) => (
                            <tr key={`gvt-daily-${idx}`}>
                              <td className="table-sno-col">{idx + 1}</td>
                              <td className="gvt-subtable-name">
                                {t.templename || t.temple || '—'}
                              </td>
                              <td>{t.location || '—'}</td>
                              <td className="price-tag">
                                {t.price ? `₹${t.price}` : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
              {previewImage?.src && (
                <div className="support-payment-pending">
                  <img src={previewImage.src} alt={previewImage.alt || title} />
                  <span>{previewImage.label || 'Product Image'}</span>
                </div>
              )}
              {secondaryImage?.src && (
                <div className="support-payment-pending">
                  <img src={secondaryImage.src} alt={secondaryImage.alt || title} />
                  <span>{secondaryImage.label || 'Gallery Image'}</span>
                </div>
              )}
            </div>

            <div className="gvt-footer-bar">
              <button type="button" className="btn gvt-btn-outline" onClick={onBack}>
                Back to List
              </button>
              {onEdit && (
                <button type="button" className="btn gvt-btn-primary" onClick={onEdit}>
                  <EditIcon className="icon-circle-svg" />
                  <span>{editLabel}</span>
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
