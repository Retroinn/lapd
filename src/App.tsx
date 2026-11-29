import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactElement } from "react";
import AdminPage from "./AdminPage";
import PersonnelLoginPage from "./PersonnelLoginPage";
import PersonnelPortalPage from "./PersonnelPortalPage";
import {
  checkAdminAccess,
  checkPersonnelAccess,
  createApplicationSubmission,
  isSupabaseConfigured,
  loadAdminUserDirectory,
  loadRemoteSiteContent,
  registerCurrentUser,
  saveRemoteSiteContent,
  signInAdmin,
  signInPersonnel,
  signOutAdmin,
  setPersonnelAccess,
  supabase,
  type RegisteredUser
} from "./supabaseClient";
import type { Session } from "@supabase/supabase-js";
import Icon from "./Icon";
import {
  getDefaultSiteContent,
  loadSiteContent,
  saveSiteContent,
  type FormField,
  type PersonnelRecord,
  type ServiceCard as ServiceCardItem,
  type SiteContent
} from "./siteContent";

const pageNames: Record<string, string> = {
  "/hakkimizda": "Kurumsal",
  "/personel": "Personeller",
  "/personel-paneli": "Personel Dashboard",
  "/personel-paneli/raporlar": "Personel Raporları",
  "/personel-paneli/gps": "Personel Haritası",
  "/personel-paneli/yazismalar": "Kurum İçi Yazışmalar",
  "/birimler": "Birimler",
  "/hizmetler": "Hizmetler",
  "/basvuru": "Başvuru",
  "/iletisim": "İletişim",
  "/personel-giris": "Personel Girişi",
  "/admin": "Yönetim Paneli"
};

function getRoute(): string {
  return window.location.hash.slice(1) || "/";
}

function SiteHeader({
  route,
  content,
  isAuthorizedAdmin
}: {
  route: string;
  content: SiteContent;
  isAuthorizedAdmin: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="wrap nav">
        <a className="brand" href="#/" onClick={() => setMenuOpen(false)}>
          <img className="brand-seal" src={content.site.logoUrl} alt={`${content.site.brandName} logosu`} />
          <span>
            <strong>{content.site.brandName}</strong>
            <small>{content.site.brandSubtitle}</small>
          </span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "bars"} />
        </button>
        <nav id="main-nav" className={`main-nav${menuOpen ? " open" : ""}`} aria-label="Ana menü">
          {content.site.navigation.map((link) => (
            <a
              key={link.href}
              className={route === link.route ? "active" : undefined}
              href={link.href}
              aria-current={route === link.route ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          {isAuthorizedAdmin && <a className="mobile-admin-link" href="#/admin" onClick={() => setMenuOpen(false)}>Yönetim Paneli</a>}
        </nav>
        <div className="nav-actions">
          {isAuthorizedAdmin && <a className="admin-entry" href="#/admin" aria-label="Yönetim panelini aç"><Icon name="gear" /> <span>Yönetim</span></a>}
          <a className="personnel-button" href={content.site.headerButtonHref}>{content.site.headerButtonLabel}</a>
        </div>
      </div>
    </header>
  );
}

function SiteFooter({ content, isAuthorizedAdmin }: { content: SiteContent; isAuthorizedAdmin: boolean }) {
  const footer = content.site.footer;
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <a className="brand" href="#/">
            <img className="brand-seal" src={content.site.logoUrl} alt={`${content.site.brandName} logosu`} />
            <span>
              <strong>{content.site.brandName}</strong>
              <small>{footer.tagline}</small>
            </span>
          </a>
          <p>{footer.description}</p>
        </div>
        {footer.columns.map((column, index) => (
          <div className="footer-col" key={`${column.title}-${index}`}>
            <h4>{column.title}</h4>
            {column.links.map((link, linkIndex) => (
              <a href={link.href} key={`${link.href}-${linkIndex}`}>{link.label}</a>
            ))}
          </div>
        ))}
        <div className="footer-col">
          <h4>{footer.contactTitle}</h4>
          <a href={footer.phoneHref}>{footer.phone}</a>
          <a href={`mailto:${footer.email}`}>{footer.email}</a>
          <a href={footer.addressHref}>{footer.address}</a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>{footer.copyright}</span>
        <a href={footer.closingLinkHref}>{footer.closingLinkLabel}</a>
        {isAuthorizedAdmin && <a href="#/admin">{footer.adminLinkLabel}</a>}
      </div>
      <div className="wrap footer-disclaimer" role="note">
        <span aria-hidden="true">⚠️</span>
        <p>
          Bu site, gerçek Los Angeles Polis Departmanı (LAPD) ile hiçbir resmî bağlantı taşımamaktadır.
          Tamamen Roblox rol yapma topluluğu tarafından oluşturulmuş hayalî bir platformdur.
        </p>
      </div>
    </footer>
  );
}

function SubHero({ eyebrow, title, highlight }: { eyebrow: string; title: string; highlight: string }) {
  return (
    <section className="sub-hero">
      <div className="wrap">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}<br /><em>{highlight}</em></h1>
      </div>
    </section>
  );
}

function ServiceCards({ cards }: { cards: ServiceCardItem[] }) {
  return (
    <div className="card-grid">
      {cards.map((card, index) => (
        <article className={`card${index === 1 ? " featured" : ""}`} key={`${card.index}-${index}`}>
          <i className="card-index">{card.index}</i>
          <div className="card-mark"><Icon name={card.mark} /></div>
          <h3>{card.title}</h3>
          <p>{card.description}</p>
          <a className="card-action" href={card.href}><IconAction value={card.action} icon="arrowRight" /></a>
        </article>
      ))}
    </div>
  );
}

function IconAction({ value, icon }: { value: string; icon: "arrowRight" | "arrowUpRight" }) {
  const label = value.replace(/\s*[\u2197\u2192]\s*$/u, "");
  return <>{label}<Icon name={icon} /></>;
}

function HomePage({ content }: { content: SiteContent }) {
  const { hero, intro, operations, mission, citizenServices, cta } = content.home;
  return (
    <main>
      <section className="hero">
        <div className="hero-slideshow" aria-hidden="true">
          {hero.slides.map((image, index) => (
            <span
              className={`hero-slide${index === 0 ? " active" : ""}`}
              key={`${image}-${index}`}
              style={{ backgroundImage: `url("${image}")` }}
            />
          ))}
        </div>
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">{hero.kicker}</p>
            <h1><span>{hero.title}</span><strong>{hero.highlight}</strong></h1>
            <p className="hero-lead">{hero.lead}</p>
            <div className="hero-actions">
              <a className="button button-primary" href={hero.primaryHref}>{hero.primaryLabel}</a>
              <a className="button button-ghost" href={hero.secondaryHref}>{hero.secondaryLabel}</a>
            </div>
          </div>
          <div className="hero-emblem">
            <img
              className="emblem-image"
              src={hero.emblemUrl}
              alt="Los Angeles Police Department arması"
            />
          </div>
        </div>
        <div className="wrap hero-stats">
          {hero.stats.map((stat, index) => (
            <article key={`${stat.label}-${index}`}><strong>{stat.value}</strong><span>{stat.label}</span></article>
          ))}
        </div>
      </section>
      <section className="section light-section" id="kurumsal">
        <div className="wrap intro-grid">
          <div><p className="eyebrow">{intro.eyebrow}</p><h2>{intro.title}<br /><em>{intro.highlight}</em></h2></div>
          <div className="intro-copy">
            <p>{intro.paragraph}</p>
            <a className="arrow-link" href={intro.linkHref}><IconAction value={intro.linkLabel} icon="arrowUpRight" /></a>
          </div>
        </div>
      </section>
      <section className="section dark-section" id="birimler">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">{operations.eyebrow}</p><h2>{operations.title}<br /><em>{operations.highlight}</em></h2></div></div>
          <ServiceCards cards={operations.cards} />
        </div>
      </section>
      <section className="mission" id="personel">
        <div className="wrap mission-grid">
          <div className="mission-image" style={mission.imageUrl ? { backgroundImage: `url("${mission.imageUrl}")` } : undefined}>
            <span>{mission.imageLabel}</span>
          </div>
          <div className="mission-copy">
            <p className="eyebrow">{mission.eyebrow}</p>
            <h2>{mission.title}<br /><em>{mission.highlight}</em></h2>
            <p>{mission.paragraph}</p>
            <div className="metrics">
              {mission.stats.map((stat, index) => (
                <div key={`${stat.label}-${index}`}><strong>{stat.value}</strong><span>{stat.label}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section" id="hizmetler">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">{citizenServices.eyebrow}</p><h2>{citizenServices.title}<br /><em>{citizenServices.highlight}</em></h2></div></div>
          <div className="citizen-grid">
            {citizenServices.cards.map((card, index) => (
              <a href={card.href} key={`${card.index}-${index}`}>
                <i>{card.index}</i><strong>{card.title}</strong><small>{card.description}</small><b><Icon name="arrowUpRight" /></b>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="cta" id="basvuru">
        <div className="wrap">
          <p className="eyebrow">{cta.eyebrow}</p>
          <h2>{cta.title}<br /><em>{cta.highlight}</em></h2>
          <p>{cta.description}</p>
          <a className="button button-primary" href={cta.buttonHref}>{cta.buttonLabel}</a>
        </div>
      </section>
    </main>
  );
}

function AboutPage({ content }: { content: SiteContent }) {
  const { hero, intro, mission } = content.about;
  return (
    <main>
      <SubHero {...hero} />
      <section className="content light-section">
        <div className="wrap content-grid">
          <div><p className="eyebrow">{intro.eyebrow}</p><h2>{intro.title}<br /><em>{intro.highlight}</em></h2></div>
          <div>
            {intro.paragraphs.map((paragraph, index) => <p key={`about-paragraph-${index}`}>{paragraph}</p>)}
          </div>
        </div>
      </section>
      <section className="mission">
        <div className="wrap mission-grid">
          <div
            className="mission-image"
            style={mission.imageUrl ? { backgroundImage: `url("${mission.imageUrl}")` } : undefined}
          >
            <span>{mission.imageLabel}</span>
          </div>
          <div className="mission-copy">
            <p className="eyebrow">{mission.eyebrow}</p><h2>{mission.title}<br /><em>{mission.highlight}</em></h2>
            <div className="detail-list">
              {mission.values.map((item, index) => (
                <div key={`${item.label}-${index}`}><strong>{item.label}</strong><span>{item.value}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function UnitsPage({ content }: { content: SiteContent }) {
  const { hero, section, cards, additionalCards } = content.units;
  return (
    <main>
      <SubHero {...hero} />
      <section className="section dark-section">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">{section.eyebrow}</p><h2>{section.title}<br /><em>{section.highlight}</em></h2></div></div>
          <ServiceCards cards={cards} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="citizen-grid">
            {additionalCards.map((card, index) => (
              <a href={card.href} key={`${card.index}-${index}`}>
                <i>{card.index}</i><strong>{card.title}</strong><small>{card.description}</small><b><Icon name="arrowUpRight" /></b>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function PersonnelAvatar({ person, className }: { person: PersonnelRecord; className: string }) {
  return (
    <span className={`${className}${person.profileImageUrl ? " has-image" : ""}`}>
      <span className={`${className}-initials`}>{person.initials}</span>
      {person.profileImageUrl && (
        <img
          src={person.profileImageUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.hidden = true;
            event.currentTarget.parentElement?.classList.remove("has-image");
          }}
        />
      )}
    </span>
  );
}

function PersonnelPage({ content }: { content: SiteContent }) {
  const { personnel } = content;
  const people = personnel.people;
  const [query, setQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<PersonnelRecord | null>(null);

  useEffect(() => {
    if (!selectedPerson) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPerson(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedPerson]);

  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
  const filteredPeople = people.filter((person) =>
    [person.name, person.role, person.group, person.department, person.badge]
      .some((value) => value.toLocaleLowerCase("tr-TR").includes(normalizedQuery))
  );
  const groups = personnel.groupNames
    .map((name) => ({
      name,
      members: filteredPeople.filter((person) => person.group === name)
    }))
    .filter((group) => group.members.length > 0);
  const departmentCount = new Set(people.map((person) => person.department)).size;
  const activeCount = people.filter((person) => person.active).length;

  return (
    <main className="directory-page">
      <section className="directory-hero">
        <div className="directory-hero-glow" aria-hidden="true" />
        <div className="directory-hero-inner">
          <div className="directory-hero-copy">
            <div className="directory-brand">
              <img src={content.site.logoUrl} alt="" />
              <span><small>NEWTON STREET</small><strong>PERSONNEL DIVISION</strong></span>
            </div>
            <p className="directory-kicker"><span />{personnel.hero.eyebrow}</p>
            <h1>{personnel.hero.title}<br /><em>{personnel.hero.highlight}</em></h1>
            <p className="directory-subtitle">{personnel.hero.subtitle}</p>
          </div>
          <div className="directory-overview">
            <div className="directory-overview-heading">
              <span>DEPARTMENT SNAPSHOT</span>
              <i><Icon name="circle" /> LIVE ROSTER</i>
            </div>
            <div className="directory-stats">
              <div className="directory-stat directory-stat-featured">
                <strong>{people.length.toString().padStart(2, "0")}</strong>
                <span>{personnel.labels.total}</span>
              </div>
              <div className="directory-stat">
                <strong>{activeCount.toString().padStart(2, "0")}</strong>
                <span>{personnel.labels.active}</span>
              </div>
              <div className="directory-stat">
                <strong>{departmentCount.toString().padStart(2, "0")}</strong>
                <span>{personnel.labels.units}</span>
              </div>
              <div className="directory-stat">
                <strong>{personnel.groupNames.length.toString().padStart(2, "0")}</strong>
                <span>{personnel.labels.groups}</span>
              </div>
            </div>
            <div className="directory-overview-foot">
              <span>ROSTER STATUS</span>
              <strong><i /> {activeCount} aktif personel görevde</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="directory-content" aria-label="Personel listesi">
        <header className="directory-toolbar">
          <div className="directory-toolbar-title">
            <span>PERSONNEL INDEX <i>01 / {personnel.groupNames.length.toString().padStart(2, "0")}</i></span>
            <h2>Görev kadrosu</h2>
          </div>
          <label className="directory-search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={personnel.searchPlaceholder}
              aria-label="Personel ara"
            />
          </label>
          <span className="directory-result-count">{filteredPeople.length} / {people.length} KAYIT</span>
        </header>

        <div className="directory-groups">
          {groups.map((group, groupIndex) => (
            <section className="directory-group" key={group.name}>
              <header className="directory-group-heading">
                <span className="directory-group-index">{String(groupIndex + 1).padStart(2, "0")}</span>
                <div>
                  <span className="directory-group-eyebrow">PERSONNEL UNIT</span>
                  <h3>{group.name}</h3>
                  <p>{content.site.brandSubtitle}</p>
                </div>
                <span className="directory-group-count">{String(group.members.length).padStart(2, "0")} <small>{personnel.labels.groupCount}</small></span>
              </header>
              <div className="directory-cards">
                {group.members.map((person, personIndex) => (
                  <button
                    className="directory-card"
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedPerson(person)}
                    aria-haspopup="dialog"
                    aria-label={`${person.name}, ${person.role} profilini aç`}
                  >
                    <span className="directory-card-top">
                      <span className="directory-card-index">RECORD / {String(personIndex + 1).padStart(2, "0")}</span>
                      <span className={`directory-status${person.active ? "" : " is-inactive"}`}>
                        <i />{person.active ? personnel.labels.activeStatus : personnel.labels.inactiveStatus}
                      </span>
                    </span>
                    <span className="directory-card-profile">
                      <PersonnelAvatar person={person} className="directory-avatar" />
                      <span className="directory-card-identity">
                        <strong>{person.name}</strong>
                        <small>{person.role}</small>
                      </span>
                      <span className="directory-card-arrow" aria-hidden="true"><Icon name="arrowUpRight" /></span>
                    </span>
                    <span className="directory-card-assignment">
                      <span><small>{personnel.labels.unit}</small><strong>{person.department}</strong></span>
                    </span>
                    <span className="directory-card-bottom">
                      <span><small>SİCİL NUMARASI</small><strong>{person.badge}</strong></span>
                      <span>{personnel.labels.cardOpen}<b><Icon name="arrowRight" /></b></span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {groups.length === 0 && (
            <p className="directory-empty">{personnel.labels.searchEmpty}</p>
          )}
        </div>
      </section>

      {selectedPerson && (
        <div
          className="profile-dialog-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedPerson(null);
          }}
        >
          <section
            className="profile-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-modal-title"
          >
            <header className="profile-dialog-header">
              <div className="profile-dialog-brand">
                <img src={content.site.logoUrl} alt="" />
                <span><small>OFFICIAL PERSONNEL RECORD</small><strong>{content.site.brandName}</strong></span>
              </div>
              <span className="profile-dialog-serial"><small>BADGE ID</small><strong>#{selectedPerson.badge}</strong></span>
              <button
                className="profile-dialog-close"
                type="button"
                onClick={() => setSelectedPerson(null)}
                aria-label="Profil penceresini kapat"
              >
                <Icon name="close" />
              </button>
            </header>
            <div className="profile-dialog-body">
              <aside className="profile-dialog-identity">
                <div className="profile-dialog-portrait">
                  <PersonnelAvatar person={selectedPerson} className="profile-dialog-avatar" />
                  <span className={`profile-dialog-status${selectedPerson.active ? "" : " is-inactive"}`}>
                    <i />{selectedPerson.active ? personnel.labels.activeStatus : personnel.labels.inactiveStatus}
                  </span>
                </div>
                <p className="profile-dialog-overline">PERSONNEL / {selectedPerson.group}</p>
                <h2 id="person-modal-title">{selectedPerson.name}</h2>
                <p className="profile-dialog-role">{selectedPerson.role}</p>
                <div className="profile-dialog-unit">
                  <span className="profile-dialog-unit-mark">N</span>
                  <span><small>{personnel.labels.unit}</small><strong>{selectedPerson.department}</strong></span>
                </div>
                <div className="profile-dialog-identity-foot">
                  <span>{personnel.labels.badgeCaption}</span>
                  <strong>#{selectedPerson.badge}</strong>
                </div>
              </aside>

              <div className="profile-dialog-details">
                <div className="profile-dialog-section-heading">
                  <span>PERSONNEL DOSSIER / 01</span>
                  <h3>{personnel.labels.info}</h3>
                </div>
                <dl className="profile-facts">
                  <div><dt>AD SOYAD</dt><dd>{selectedPerson.name}</dd></div>
                  <div><dt>GÖREV / RÜTBE</dt><dd>{selectedPerson.role}</dd></div>
                  <div><dt>GÖREV BİRİMİ</dt><dd>{selectedPerson.department}</dd></div>
                  <div><dt>SİCİL DURUMU</dt><dd className={selectedPerson.active ? "is-active" : "is-inactive"}><i />{selectedPerson.active ? personnel.labels.activeStatus : personnel.labels.inactiveStatus}</dd></div>
                </dl>

                <section className="profile-detail-section">
                  <header><span>01</span><h3>{personnel.labels.awards}</h3><i>{selectedPerson.awards.length.toString().padStart(2, "0")}</i></header>
                  {selectedPerson.awards.length > 0 ? (
                    <div className="profile-award-grid">
                      {selectedPerson.awards.map((item, index) => (
                        <figure key={`${item.name}-${index}`}>
                          <span className="profile-award-image">
                            {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <Icon name="star" />}
                          </span>
                          <figcaption>{item.name}</figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <p className="profile-empty">{personnel.labels.noAwards}</p>
                  )}
                </section>

                <section className="profile-detail-section">
                  <header><span>02</span><h3>{personnel.labels.certifications}</h3><i>{selectedPerson.certifications.length.toString().padStart(2, "0")}</i></header>
                  {selectedPerson.certifications.length > 0 ? (
                    <div className="profile-certification-list">
                      {selectedPerson.certifications.map((item, index) => (
                        <span key={`${item}-${index}`}><i><Icon name="check" /></i>{item}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="profile-empty">{personnel.labels.noCertifications}</p>
                  )}
                </section>
                <footer className="profile-dialog-footer">
                  <span>{content.site.brandSubtitle}</span><i /><strong>NEWTON STREET · {selectedPerson.badge}</strong>
                </footer>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function ServicesPage({ content }: { content: SiteContent }) {
  const { hero, section, cards } = content.services;
  return (
    <main>
      <SubHero {...hero} />
      <section className="section dark-section">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">{section.eyebrow}</p><h2>{section.title}<br /><em>{section.highlight}</em></h2></div></div>
          <ServiceCards cards={cards} />
        </div>
      </section>
    </main>
  );
}

const applicationStepLabels = ["Tür seçimi", "Kişisel bilgiler", "Başvuru detayları", "İnceleme"];

function ApplicationPage({ content }: { content: SiteContent }) {
  const { hero, intro, fields, submitLabel, successMessage } = content.application;
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<string | null>(null);
  const [personal, setPersonal] = useState({ name: "", age: "", discordName: "", discordId: "" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [applicationValues, setApplicationValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const selectedCategory = content.application.categories.find((item) => item.key === category);
  const questions = selectedCategory?.questions ?? [];
  const configuredPersonalFields = fields.filter((field) => field.name === "name");
  const configuredDetailFields = fields.filter((field) => !["name", "email", "phone"].includes(field.name));

  const renderConfiguredField = (field: FormField) => (
    <label className={`application-field${field.type === "textarea" ? " is-wide" : ""}`} key={field.id}>
      <span>{field.label}{field.required && <b> *</b>}</span>
      {field.type === "textarea" ? (
        <textarea
          id={field.id}
          name={field.name}
          value={applicationValues[field.id] ?? ""}
          onChange={(event) => setApplicationValues((current) => ({ ...current, [field.id]: event.target.value }))}
          required={field.required}
          placeholder={field.placeholder}
          rows={4}
        />
      ) : field.type === "select" ? (
        <select
          id={field.id}
          name={field.name}
          value={applicationValues[field.id] ?? ""}
          onChange={(event) => setApplicationValues((current) => ({ ...current, [field.id]: event.target.value }))}
          required={field.required}
        >
          <option value="">{field.placeholder || "Seçiniz..."}</option>
          {field.options.map((option) => <option value={option} key={option}>{option}</option>)}
        </select>
      ) : (
        <input
          id={field.id}
          name={field.name}
          type={field.type}
          value={applicationValues[field.id] ?? ""}
          onChange={(event) => setApplicationValues((current) => ({ ...current, [field.id]: event.target.value }))}
          required={field.required}
          placeholder={field.placeholder}
        />
      )}
    </label>
  );

  const updatePersonal = (key: keyof typeof personal, value: string) => {
    setPersonal((current) => ({ ...current, [key]: value }));
  };

  const advanceStep = () => {
    if (step === 0) {
      if (!category) {
        setCategoryError("Devam etmek için bir başvuru türü seçin.");
        return;
      }
      setCategoryError("");
    } else if (!formRef.current?.reportValidity()) {
      return;
    }

    setStep((current) => Math.min(current + 1, applicationStepLabels.length - 1));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formRef.current?.reportValidity()) return;
    if (!selectedCategory) {
      setSubmitError("Başvuru türü seçilemedi. Lütfen formu yeniden başlatın.");
      return;
    }
    if (!isSupabaseConfigured) {
      setSubmitError("Başvuruları göndermek için Supabase bağlantısının yapılandırılması gerekir.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    try {
      await createApplicationSubmission({
        category_key: selectedCategory.key,
        category_label: selectedCategory.label,
        applicant_name: personal.name || applicationValues[configuredPersonalFields[0]?.id] || "",
        discord_name: personal.discordName,
        discord_id: personal.discordId,
        application_data: {
          personal: [
            { label: "Yaş", value: personal.age },
            { label: "Discord kullanıcı adı", value: personal.discordName },
            { label: "Discord kullanıcı ID", value: personal.discordId }
          ],
          answers: [
            ...questions.map((field) => ({
              id: field.id,
              name: field.name,
              label: field.label,
              value: answers[field.id] ?? ""
            })),
            ...configuredDetailFields.map((field) => ({
              id: field.id,
              name: field.name,
              label: field.label,
              value: applicationValues[field.id] ?? ""
            }))
          ]
        }
      });
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Başvuru gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetApplication = () => {
    setStep(0);
    setCategory(null);
    setPersonal({ name: "", age: "", discordName: "", discordId: "" });
    setAnswers({});
    setApplicationValues({});
    setSubmitted(false);
    setSubmitError("");
  };

  return (
    <main className="application-center">
      <div className="wrap application-wrap">
        <header className="application-hero">
          <p className="application-kicker"><span /> {intro.eyebrow || hero.eyebrow} / RECRUITMENT & COMMUNITY</p>
          <h1>{hero.title} <em>{hero.highlight}</em></h1>
          <p>{intro.description}</p>
        </header>

        <div className="application-layout">
          <div className="application-main">
            <nav className="application-stepper" aria-label="Başvuru aşamaları">
              {applicationStepLabels.map((label, index) => (
                <div className={`application-step${step === index ? " is-current" : ""}${step > index ? " is-complete" : ""}`} key={label} aria-current={step === index ? "step" : undefined}>
                  <span>{step > index ? <Icon name="check" /> : `0${index + 1}`}</span>
                  <div><strong>{label}</strong><small>{index === 0 ? "Form türünü belirleyin" : index === 1 ? "İletişim bilgileri" : index === 2 ? "Gerekli bilgileri doldurun" : "Yanıtları gözden geçirin"}</small></div>
                </div>
              ))}
            </nav>

            {submitted ? (
              <section className="application-success" role="status">
                <span className="application-success-icon"><Icon name="check" /></span>
                <p className="application-kicker">APPLICATION RECEIVED</p>
                <h2>Başvurunuz <em>hazır</em></h2>
                <p>{successMessage}</p>
                <p className="application-demo-note">Başvurunuz yönetim panelindeki inceleme listesine kaydedildi.</p>
                <button className="application-button application-button-secondary" type="button" onClick={resetApplication}>Yeni başvuru oluştur</button>
              </section>
            ) : (
              <form className="application-form" ref={formRef} onSubmit={handleSubmit}>
                {step === 0 && (
                  <section className="application-panel">
                    <header className="application-panel-heading">
                      <span className="application-panel-icon"><Icon name="application" /></span>
                      <div><p>01 / FORM CATEGORY</p><h2>Başvuru türü</h2><span>Size uygun başvuru kategorisini seçin.</span></div>
                    </header>
                    {content.application.categories.length > 0 ? (
                      <div className="application-category-grid">
                        {content.application.categories.map((item) => (
                          <button
                            className={`application-category${category === item.key ? " is-selected" : ""}`}
                            type="button"
                            key={item.key}
                            aria-pressed={category === item.key}
                            onClick={() => {
                              setCategory(item.key);
                              setCategoryError("");
                              setAnswers({});
                            }}
                          >
                            <span className="application-category-icon"><Icon name={item.icon} /></span>
                            <strong>{item.label}</strong>
                            <small>{item.englishLabel}</small>
                            <span className="application-category-description">{item.description}</span>
                            <span className="application-category-check"><Icon name="check" /></span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="application-validation-error" role="status">Şu anda başvuru türü bulunmuyor. Lütfen daha sonra tekrar deneyin.</p>
                    )}
                    {categoryError && <p className="application-validation-error" role="alert">{categoryError}</p>}
                  </section>
                )}

                {step === 1 && (
                  <section className="application-panel">
                    <header className="application-panel-heading">
                      <span className="application-panel-icon"><Icon name="personnel" /></span>
                      <div><p>02 / PERSONAL PROFILE</p><h2>Kişisel bilgiler</h2><span>Başvurunuzla ilgili size ulaşabilmemiz için doldurun.</span></div>
                    </header>
                    <div className="application-fields-grid">
                      {configuredPersonalFields.filter((field) => field.name === "name").map(renderConfiguredField)}
                      {!configuredPersonalFields.some((field) => field.name === "name") && (
                        <label className="application-field">
                          <span>İsim Soyisim <b>*</b></span>
                          <input autoComplete="name" value={personal.name} onChange={(event) => updatePersonal("name", event.target.value)} required placeholder="Örn. John Doe" />
                        </label>
                      )}
                      <label className="application-field">
                        <span>Yaş <b>*</b></span>
                        <input type="number" min="18" max="99" inputMode="numeric" value={personal.age} onChange={(event) => updatePersonal("age", event.target.value)} required placeholder="18+" />
                      </label>
                      <label className="application-field">
                        <span>Discord Kullanıcı Adı <b>*</b></span>
                        <input autoComplete="off" value={personal.discordName} onChange={(event) => updatePersonal("discordName", event.target.value)} required placeholder="Örn. johndoe" />
                      </label>
                      <label className="application-field">
                        <span>Discord Kullanıcı ID <b>*</b></span>
                        <input inputMode="numeric" value={personal.discordId} onChange={(event) => updatePersonal("discordId", event.target.value)} required placeholder="Discord kullanıcı ID'niz" />
                      </label>
                    </div>
                    <p className="application-field-note"><Icon name="info" /> Discord ID'nizi Discord ayarlarındaki Gelişmiş &gt; Geliştirici Modu'nu açıp profilinize sağ tıklayarak kopyalayabilirsiniz.</p>
                  </section>
                )}

                {step === 2 && selectedCategory && (
                  <section className="application-panel">
                    <header className="application-panel-heading">
                      <span className="application-panel-icon"><Icon name={selectedCategory.icon} /></span>
                      <div><p>03 / APPLICATION DETAILS</p><h2>{selectedCategory.label}</h2><span>{selectedCategory.description}</span></div>
                    </header>
                    <div className="application-fields-grid">
                      {questions.map((question) => (
                        <label className={`application-field${question.type === "textarea" ? " is-wide" : ""}`} key={question.id}>
                          <span>{question.label}{question.required && <b> *</b>}</span>
                          {question.type === "textarea" ? (
                            <textarea value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} required={question.required} rows={4} placeholder={question.placeholder} />
                          ) : question.type === "select" ? (
                            <select value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} required={question.required}>
                              <option value="">{question.placeholder || "Seçiniz..."}</option>
                              {question.options.map((option) => <option value={option} key={option}>{option}</option>)}
                            </select>
                          ) : (
                            <input type={question.type} value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} required={question.required} placeholder={question.placeholder} />
                          )}
                        </label>
                      ))}
                      {configuredDetailFields.map(renderConfiguredField)}
                    </div>
                  </section>
                )}

                {step === 3 && selectedCategory && (
                  <section className="application-panel">
                    <header className="application-panel-heading">
                      <span className="application-panel-icon"><Icon name="check" /></span>
                      <div><p>04 / REVIEW & SUBMIT</p><h2>Başvuruyu incele</h2><span>Göndermeden önce bilgilerinizi kontrol edin.</span></div>
                    </header>
                    <div className="application-review">
                      <section>
                        <header><h3>Kişisel bilgiler</h3><button type="button" onClick={() => setStep(1)}>Düzenle</button></header>
                        <dl>
                          <div><dt>Başvuru türü</dt><dd>{selectedCategory.label}</dd></div>
                          {configuredPersonalFields.filter((field) => field.name === "name").map((field) => (
                            <div key={field.id}><dt>{field.label}</dt><dd>{applicationValues[field.id] || "—"}</dd></div>
                          ))}
                          {!configuredPersonalFields.some((field) => field.name === "name") && <div><dt>İsim Soyisim</dt><dd>{personal.name}</dd></div>}
                          <div><dt>Yaş</dt><dd>{personal.age}</dd></div>
                          <div><dt>Discord</dt><dd>{personal.discordName} · {personal.discordId}</dd></div>
                        </dl>
                      </section>
                      <section>
                        <header><h3>Başvuru detayları</h3><button type="button" onClick={() => setStep(2)}>Düzenle</button></header>
                        <dl>
                          {questions.map((question) => (
                            <div key={question.id}><dt>{question.label}</dt><dd>{answers[question.id] || "—"}</dd></div>
                          ))}
                          {configuredDetailFields.filter((field) => applicationValues[field.id]?.trim()).map((field) => (
                            <div key={field.id}><dt>{field.label}</dt><dd>{applicationValues[field.id]}</dd></div>
                          ))}
                        </dl>
                      </section>
                    </div>
                    <label className="application-confirmation">
                      <input type="checkbox" required />
                      <span>Verdiğim bilgilerin doğru olduğunu ve başvurumun incelenmesini onaylıyorum. <b>*</b></span>
                    </label>
                    {submitError && <p className="application-validation-error" role="alert">{submitError}</p>}
                  </section>
                )}

                <div className="application-form-actions">
                  {step > 0 ? <button className="application-button application-button-secondary" type="button" onClick={() => setStep((current) => Math.max(current - 1, 0))}><Icon name="arrowLeft" /> Geri</button> : <span />}
                  {step < 3 ? (
                    <button className="application-button application-button-primary" type="button" onClick={advanceStep}>Devam et <Icon name="arrowRight" /></button>
                  ) : (
                    <button className="application-button application-button-primary" type="submit" disabled={submitting}>{submitting ? "Gönderiliyor..." : submitLabel} <Icon name="arrowRight" /></button>
                  )}
                </div>
              </form>
            )}
          </div>

          <aside className="application-sidebar">
            <section className="application-info-card">
              <p className="application-card-kicker">BEFORE YOU APPLY</p>
              <h2>Bilgilendirme</h2>
              <ul>
                <li><Icon name="check" /><span>Başvuru için en az 18 yaşında olmalısınız.</span></li>
                <li><Icon name="check" /><span>Aktif bir Discord hesabı gereklidir.</span></li>
                <li><Icon name="check" /><span>Yanıtlarınızı açık ve eksiksiz doldurun.</span></li>
                <li><Icon name="check" /><span>Gönderim öncesinde tüm bilgileri kontrol edin.</span></li>
              </ul>
              <a href={content.site.footer.email ? `mailto:${content.site.footer.email}` : "#/iletisim"}><Icon name="info" /> Yardım ve destek</a>
            </section>
            <section className="application-status-card">
              <span><Icon name="shield" /></span>
              <div><strong>Gizli başvuru</strong><p>Paylaştığınız bilgiler yalnızca başvuru değerlendirmesi amacıyla kullanılır.</p></div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function ContactPage({ content }: { content: SiteContent }) {
  const { hero, intro, discord } = content.contact;
  const inviteUrl = discord.inviteUrl.trim();
  const isValidDiscordInvite = /^https:\/\/(?:discord\.gg\/[\w-]+|(?:www\.)?discord\.com\/invite\/[\w-]+)\/?(?:\?.*)?$/i.test(inviteUrl);

  return (
    <main>
      <SubHero {...hero} />
      <section className="content light-section">
        <div className="wrap content-grid">
          <div>
            <p className="eyebrow">{intro.eyebrow}</p><h2>{intro.title}<br /><em>{intro.highlight}</em></h2>
            <div className="detail-list">
              {intro.details.map((detail, index) => (
                <div key={`${detail.label}-${index}`}>
                  <strong>{detail.label}</strong>
                  {detail.href ? <a href={detail.href}>{detail.value}</a> : <span>{detail.value}</span>}
                </div>
              ))}
            </div>
          </div>
          <section className="discord-contact-card" aria-labelledby="discord-contact-title">
            <div className="discord-contact-card-heading">
              <span className="discord-contact-brand"><Icon name="discord" /></span>
              <span className="discord-contact-kicker">{discord.eyebrow}</span>
            </div>
            <div className="discord-contact-copy">
              <h3 id="discord-contact-title">{discord.title}</h3>
              <p>{discord.description}</p>
            </div>
            {isValidDiscordInvite ? (
              <a className="discord-contact-button" href={inviteUrl} target="_blank" rel="noopener noreferrer">
                <Icon name="discord" /> {discord.buttonLabel} <Icon name="arrowUpRight" />
              </a>
            ) : (
              <button className="discord-contact-button" type="button" disabled>
                <Icon name="discord" /> {discord.buttonLabel}
              </button>
            )}
            <p className={`discord-contact-hint${isValidDiscordInvite ? " is-configured" : ""}`}>
              {isValidDiscordInvite ? "Discord davet bağlantısı hazır." : discord.setupHint}
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}

const pages: Record<string, (props: { content: SiteContent }) => ReactElement> = {
  "/": HomePage,
  "/hakkimizda": AboutPage,
  "/personel": PersonnelPage,
  "/birimler": UnitsPage,
  "/hizmetler": ServicesPage,
  "/basvuru": ApplicationPage,
  "/iletisim": ContactPage
};

function updateContentAtPath(
  current: unknown,
  path: Array<string | number>,
  nextValue: unknown
): unknown {
  if (path.length === 0) return nextValue;
  const [key, ...remainingPath] = path;

  if (Array.isArray(current) && typeof key === "number") {
    const updated = [...current];
    updated[key] = updateContentAtPath(updated[key], remainingPath, nextValue);
    return updated;
  }

  if (typeof current === "object" && current !== null && typeof key === "string") {
    return {
      ...current,
      [key]: updateContentAtPath(
        (current as Record<string, unknown>)[key],
        remainingPath,
        nextValue
      )
    };
  }

  throw new Error("İçerik alanı bulunamadı; değişiklik uygulanamadı.");
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [initialContent] = useState(loadSiteContent);
  const [content, setContent] = useState(initialContent.content);
  const [storageWarning, setStorageWarning] = useState<string | null>(initialContent.warning);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "saving" | "error">("idle");
  const [isDirty, setIsDirty] = useState(false);
  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authInitialized, setAuthInitialized] = useState(!isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [personnelAccessLoading, setPersonnelAccessLoading] = useState(isSupabaseConfigured);
  const [personnelAuthError, setPersonnelAuthError] = useState<string | null>(null);
  const [isAuthorizedPersonnel, setIsAuthorizedPersonnel] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [personnelAccessUserIds, setPersonnelAccessUserIds] = useState<string[]>([]);
  const [userDirectoryLoading, setUserDirectoryLoading] = useState(false);
  const [userDirectoryError, setUserDirectoryError] = useState<string | null>(null);
  const [pendingPersonnelUserId, setPendingPersonnelUserId] = useState<string | null>(null);
  const [remoteContentLoading, setRemoteContentLoading] = useState(isSupabaseConfigured);
  const saveQueue = useRef<Promise<string | null>>(Promise.resolve(null));
  const saveRevision = useRef(0);
  const authUserId = useRef<string | null>(null);
  const Page = pages[route] ?? HomePage;
  const isZoomedPublicPage = route === "/basvuru" || route === "/personel";

  const refreshUserDirectory = useCallback(async () => {
    if (!isSupabaseConfigured || !isAuthorizedAdmin) {
      setRegisteredUsers([]);
      setPersonnelAccessUserIds([]);
      setUserDirectoryLoading(false);
      return;
    }

    setUserDirectoryLoading(true);
    setUserDirectoryError(null);
    try {
      const directory = await loadAdminUserDirectory();
      setRegisteredUsers(directory.users);
      setPersonnelAccessUserIds(directory.personnelAccessUserIds);
    } catch (error) {
      setUserDirectoryError(error instanceof Error ? error.message : "Kullanıcı listesi yüklenemedi.");
    } finally {
      setUserDirectoryLoading(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    const handleRouteChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", handleRouteChange);
    return () => window.removeEventListener("hashchange", handleRouteChange);
  }, []);

  useEffect(() => {
    if (!authSession) return;

    let active = true;
    void registerCurrentUser(authSession.user).then(() => {
      if (!active) return;
      setUserDirectoryError(null);
      if (isAuthorizedAdmin) void refreshUserDirectory();
    }).catch((error: unknown) => {
      if (!active) return;
      setUserDirectoryError(error instanceof Error ? error.message : "Kullanıcı profili kaydedilemedi.");
    });

    return () => {
      active = false;
    };
  }, [authSession?.user.id, isAuthorizedAdmin, refreshUserDirectory]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const callback = params.get("oauth");
    if (callback !== "discord" && callback !== "personnel" && !params.has("error")) return;

    if (params.has("error")) {
      const error = params.get("error_description") ?? "Discord yetkilendirmesi tamamlanamadı.";
      if (callback === "personnel") setPersonnelAuthError(error);
      else setAuthError(error);
    }
    const targetRoute = callback === "personnel" ? "/personel-giris" : "/admin";
    window.history.replaceState(null, "", `${window.location.pathname}#${targetRoute}`);
    setRoute(targetRoute);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    const updateSession = (session: Session | null) => {
      const nextUserId = session?.user.id ?? null;
      if (authUserId.current !== nextUserId) {
        authUserId.current = nextUserId;
        setIsAuthorizedAdmin(false);
        setIsAuthorizedPersonnel(false);
        setAuthError(null);
        setPersonnelAuthError(null);
        setAuthLoading(Boolean(session));
        setPersonnelAccessLoading(Boolean(session));
      }
      setAuthSession(session);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active) {
        if (event === "INITIAL_SESSION") setAuthInitialized(true);
        updateSession(session);
      }
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(`Oturum bilgisi alınamadı: ${error.message}`);
      setAuthInitialized(true);
      updateSession(data.session);
    }).catch((error: unknown) => {
      if (!active) return;
      setAuthError(error instanceof Error ? error.message : "Oturum bilgisi alınamadı.");
      setIsAuthorizedAdmin(false);
      setAuthInitialized(true);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    if (!authSession) {
      if (!authInitialized) return;
      setIsAuthorizedAdmin(false);
      setAuthLoading(false);
      return;
    }

    let active = true;
    setAuthLoading(true);
    void checkAdminAccess().then((isAuthorized) => {
      if (!active) return;
      setIsAuthorizedAdmin(isAuthorized);
      setAuthError(isAuthorized ? null : "Bu Discord hesabına içerik yönetimi yetkisi verilmemiş.");
    }).catch((error: unknown) => {
      if (!active) return;
      setIsAuthorizedAdmin(false);
      setAuthError(error instanceof Error ? error.message : "Yönetici yetkisi doğrulanamadı.");
    }).finally(() => {
      if (active) setAuthLoading(false);
    });

    return () => {
      active = false;
    };
  }, [authSession?.user.id, authInitialized]);

  useEffect(() => {
    if (!isAuthorizedAdmin) {
      setRegisteredUsers([]);
      setPersonnelAccessUserIds([]);
      setUserDirectoryLoading(false);
      return;
    }
    void refreshUserDirectory();
  }, [isAuthorizedAdmin, refreshUserDirectory]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setPersonnelAccessLoading(false);
      setIsAuthorizedPersonnel(false);
      return;
    }
    if (!authInitialized) return;
    if (!authSession) {
      setIsAuthorizedPersonnel(false);
      setPersonnelAuthError(null);
      setPersonnelAccessLoading(false);
      return;
    }

    let active = true;
    setPersonnelAccessLoading(true);
    setPersonnelAuthError(null);
    void checkPersonnelAccess().then((isAuthorized) => {
      if (!active) return;
      setIsAuthorizedPersonnel(isAuthorized);
    }).catch((error: unknown) => {
      if (!active) return;
      setIsAuthorizedPersonnel(false);
      setPersonnelAuthError(error instanceof Error ? error.message : "Personel yetkisi doğrulanamadı.");
    }).finally(() => {
      if (active) setPersonnelAccessLoading(false);
    });

    return () => {
      active = false;
    };
  }, [authSession?.user.id, authInitialized]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    void loadRemoteSiteContent().then((remoteContent) => {
      if (!active) return;
      if (remoteContent) setContent(remoteContent);
      setStorageWarning(null);
      setRemoteContentLoading(false);
    }).catch((error: unknown) => {
      if (!active) return;
      setStorageWarning(error instanceof Error ? error.message : "Supabase içeriği yüklenemedi.");
      setRemoteContentLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const pageName = pageNames[route];
    document.title = pageName ? `${pageName} | ${content.site.brandName}` : content.site.brandName;
    window.scrollTo(0, 0);
  }, [route, content.site.brandName]);

  useEffect(() => {
    const themeVariables: Record<string, string> = {
      "--green": content.site.theme.primary,
      "--green2": content.site.theme.highlight,
      "--police-red": content.site.theme.policeRed,
      "--police-blue": content.site.theme.policeBlue
    };
    Object.entries(themeVariables).forEach(([name, value]) => {
      document.documentElement.style.setProperty(name, value);
    });
  }, [content.site.theme]);

  const queueContentSave = useCallback((nextContent: SiteContent) => {
    saveQueue.current = saveQueue.current.catch(() => null).then(async () => {
      if (isSupabaseConfigured) {
        if (!authSession || !isAuthorizedAdmin) throw new Error("Bu Discord hesabının içerik düzenleme yetkisi yok.");
        await saveRemoteSiteContent(nextContent);
        try {
          saveSiteContent(nextContent);
          return null;
        } catch (error) {
          const reason = error instanceof Error ? error.message : "Tarayıcı depolama alanı kullanılamıyor.";
          return `Supabase'e kaydedildi; yerel yedek oluşturulamadı: ${reason}`;
        }
      }

      saveSiteContent(nextContent);
      return null;
    });

    return saveQueue.current;
  }, [authSession, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isDirty) return;

    const revision = ++saveRevision.current;
    setSaveState("saving");
    const timeout = window.setTimeout(() => {
      void queueContentSave(content).then((warning) => {
        if (revision !== saveRevision.current) return;
        setStorageError(null);
        setStorageWarning(warning);
        setSaveState("saved");
        setIsDirty(false);
      }).catch((error: unknown) => {
        if (revision !== saveRevision.current) return;
        setStorageError(error instanceof Error ? error.message : "İçerik kaydedilemedi.");
        setSaveState("error");
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [content, isDirty, queueContentSave]);

  const changeContent = (path: Array<string | number>, value: unknown) => {
    setContent((current) => updateContentAtPath(current, path, value) as SiteContent);
    setIsDirty(true);
  };

  const saveContentNow = async () => {
    const revision = ++saveRevision.current;
    setSaveState("saving");
    try {
      const warning = await queueContentSave(content);
      if (revision !== saveRevision.current) return;
      setStorageError(null);
      setStorageWarning(warning);
      setSaveState("saved");
      setIsDirty(false);
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "İçerik kaydedilemedi.");
      setSaveState("error");
    }
  };

  const handleAdminSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInAdmin();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Discord ile giriş başlatılamadı.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSignOut = async () => {
    setAuthError(null);
    try {
      await signOutAdmin();
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Oturum kapatılamadı.");
    }
  };

  const handlePersonnelSignIn = async () => {
    setPersonnelAuthError(null);
    setPersonnelAccessLoading(true);
    try {
      await signInPersonnel();
    } catch (error) {
      setPersonnelAuthError(error instanceof Error ? error.message : "Discord ile giriş başlatılamadı.");
      setPersonnelAccessLoading(false);
    }
  };

  const handlePersonnelSignOut = async () => {
    setPersonnelAuthError(null);
    try {
      await signOutAdmin();
    } catch (error) {
      setPersonnelAuthError(error instanceof Error ? error.message : "Oturum kapatılamadı.");
    }
  };

  const handlePersonnelAccessChange = async (userId: string, isAllowed: boolean) => {
    setPendingPersonnelUserId(userId);
    setUserDirectoryError(null);
    try {
      await setPersonnelAccess(userId, isAllowed);
      await refreshUserDirectory();
    } catch (error) {
      setUserDirectoryError(error instanceof Error ? error.message : "Personel yetkisi güncellenemedi.");
    } finally {
      setPendingPersonnelUserId(null);
    }
  };

  const replaceContent = (nextContent: SiteContent) => {
    setContent(nextContent);
    setIsDirty(true);
  };

  if (route === "/admin") {
    return (
      <AdminPage
        content={content}
        saveState={saveState}
        storageWarning={storageWarning}
        storageError={storageError}
        isSupabaseConfigured={isSupabaseConfigured}
        authLoading={authLoading}
        authEmail={authSession?.user.email ?? null}
        authUserId={authSession?.user.id ?? null}
        authError={authError}
        isAuthenticated={Boolean(authSession)}
        isAuthorizedAdmin={isAuthorizedAdmin}
        remoteContentLoading={remoteContentLoading}
        registeredUsers={registeredUsers}
        personnelAccessUserIds={personnelAccessUserIds}
        userDirectoryLoading={userDirectoryLoading}
        userDirectoryError={userDirectoryError}
        pendingPersonnelUserId={pendingPersonnelUserId}
        onChange={changeContent}
        onSave={saveContentNow}
        onReset={() => replaceContent(getDefaultSiteContent())}
        onImport={replaceContent}
        onSignIn={handleAdminSignIn}
        onSignOut={handleAdminSignOut}
        onRefreshUserDirectory={refreshUserDirectory}
        onPersonnelAccessChange={handlePersonnelAccessChange}
      />
    );
  }

  if (route === "/personel-giris") {
    return (
      <PersonnelLoginPage
        content={content}
        isSupabaseConfigured={isSupabaseConfigured}
        session={authSession}
        isLoading={personnelAccessLoading || !authInitialized}
        isAuthorized={isAuthorizedPersonnel}
        error={personnelAuthError}
        onSignIn={handlePersonnelSignIn}
        onSignOut={handlePersonnelSignOut}
      />
    );
  }

  if (route === "/personel-paneli" || route.startsWith("/personel-paneli/")) {
    const gateMessage = !authSession
      ? "Bu çalışma alanı yalnızca Discord ile oturum açmış personel içindir."
      : "Bu Discord hesabına personel erişim izni tanımlanmamış.";

    if (!authInitialized || personnelAccessLoading) {
      return (
        <>
          <SiteHeader route={route} content={content} isAuthorizedAdmin={isAuthorizedAdmin} />
          <main className="personnel-portal-gate">
            <section><Icon name="shield" /><h1>Personel erişimi doğrulanıyor</h1><p>Oturum ve yetki bilgileri kontrol ediliyor.</p></section>
          </main>
        </>
      );
    }

    if (!authSession || !isAuthorizedPersonnel) {
      return (
        <>
          <SiteHeader route={route} content={content} isAuthorizedAdmin={isAuthorizedAdmin} />
          <main className="personnel-portal-gate">
            <section>
              <Icon name="shield" />
              <p className="personnel-portal-gate-kicker">RESTRICTED PERSONNEL AREA</p>
              <h1>Personel erişimi gerekli</h1>
              <p>{gateMessage}</p>
              {personnelAuthError && <p className="personnel-portal-gate-error" role="alert">{personnelAuthError}</p>}
              {!authSession
                ? <a href="#/personel-giris">Discord ile personel girişi <Icon name="arrowRight" /></a>
                : <button type="button" onClick={() => void handlePersonnelSignOut()}>Oturumu kapat</button>}
              <a className="personnel-portal-gate-home" href="#/">Ana sayfaya dön</a>
            </section>
          </main>
        </>
      );
    }

    return (
      <>
        <SiteHeader route={route} content={content} isAuthorizedAdmin={isAuthorizedAdmin} />
        <div className="page-content-zoomed">
          <PersonnelPortalPage route={route} session={authSession} />
        </div>
      </>
    );
  }

  return (
    <div className={`site-shell${isZoomedPublicPage ? " site-shell-zoomed" : ""}`}>
      <SiteHeader route={route} content={content} isAuthorizedAdmin={isAuthorizedAdmin} />
      <div className={isZoomedPublicPage ? "page-content-zoomed" : undefined}>
        <Page content={content} />
      </div>
      <SiteFooter content={content} isAuthorizedAdmin={isAuthorizedAdmin} />
    </div>
  );
}
