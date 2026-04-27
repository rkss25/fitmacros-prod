import PublicPageHeader from './PublicPageHeader';
import PublicSection from './PublicSection';

export default function PublicDocumentShell({ eyebrow, title, description, sections = [], footer = null, utility = null }) {
  return (
    <div>
      <PublicPageHeader eyebrow={eyebrow} title={title} description={description} utility={utility} />

      <PublicSection divider density="tight">
        <div className="fm-public-document">
          {sections.map((section, index) => (
            <section key={section.title || index} className="fm-public-document__card">
              <div className="fm-public-document__number">{index + 1}</div>
              <div className="fm-public-document__content">
                <h2 className="fm-public-document__title">{section.title}</h2>
                {section.body ? <p className="fm-public-document__body">{section.body}</p> : null}
                {Array.isArray(section.bullets) && section.bullets.length > 0 ? (
                  <ul className="fm-public-document__list">
                    {section.bullets.map((item) => <li key={item} className="fm-public-document__item">{item}</li>)}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </PublicSection>

      {footer ? <PublicSection density="tight">{footer}</PublicSection> : null}
    </div>
  );
}
