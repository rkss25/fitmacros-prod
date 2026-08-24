export default function PublicSourceReferences({
  references = [],
  title = 'Sources & references',
  note = '',
  headingId = 'public-source-references',
}) {
  const safeReferences = Array.isArray(references) ? references.filter(Boolean) : [];

  return (
    <section className="fm-public-source-references" aria-labelledby={headingId}>
      <h2 id={headingId} className="fm-public-article__heading">{title}</h2>
      {note ? <p className="fm-public-article__body">{note}</p> : null}

      {safeReferences.length > 0 ? (
        <ol className="fm-public-source-references__list">
          {safeReferences.map((reference) => (
            <li key={reference.id || reference.url} className="fm-public-source-references__item">
              <a
                className="fm-public-source-references__link"
                href={reference.url}
                target="_blank"
                rel="noreferrer"
              >
                {reference.title}
              </a>
              <div className="fm-public-source-references__meta">
                {reference.publisher}{reference.year ? ` · ${reference.year}` : ''}
              </div>
              {reference.supports ? (
                <p className="fm-public-source-references__support">{reference.supports}</p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="fm-public-article__body">No external references are listed for this edition.</p>
      )}
    </section>
  );
}
