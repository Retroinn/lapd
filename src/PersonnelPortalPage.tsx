import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import Icon from "./Icon";
import {
  reportTemplates,
  type ReportField,
  type ReportFieldValue,
  type ReportTemplateType
} from "./reportTemplates";
import {
  createPersonnelReport,
  loadPersonnelAnnouncements,
  loadPersonnelMessages,
  loadPersonnelPortalData,
  sendPersonnelMessage,
  subscribeToPersonnelMessages,
  type PersonnelMessage,
  type PersonnelReport,
  type PersonnelReportType
} from "./supabaseClient";

type PortalSection = "dashboard" | "reports" | "map" | "messages";

const portalNavigation: Array<{ key: PortalSection; label: string; href: string; icon: string }> = [
  { key: "dashboard", label: "Dashboard", href: "#/personel-paneli", icon: "layers" },
  { key: "reports", label: "Raporlar", href: "#/personel-paneli/raporlar", icon: "application" },
  { key: "map", label: "GPS / Harita", href: "#/personel-paneli/gps", icon: "globe" },
  { key: "messages", label: "Kurum içi yazışma", href: "#/personel-paneli/yazismalar", icon: "addressBook" }
];

const reportTypeLabels: Record<PersonnelReportType, string> = {
  use_of_force: "Güç Kullanım Raporu",
  investigation: "Soruşturma Raporu",
  collision: "Kaza Raporu",
  arrest: "Tutuklama Raporu",
  incident: "Olay Raporu",
  death: "Ölüm Raporu",
  statement: "İfade Raporu",
  activity: "Faaliyet Raporu",
  shift: "Vardiya Raporu"
};

function getPortalSection(route: string): PortalSection {
  if (route.endsWith("/raporlar")) return "reports";
  if (route.endsWith("/gps")) return "map";
  if (route.endsWith("/yazismalar")) return "messages";
  return "dashboard";
}

function formatPortalDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tarih bilgisi yok";
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function getReportFieldText(value: ReportFieldValue | undefined): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}

function getReportSummary(templateType: ReportTemplateType, values: Record<string, ReportFieldValue>): string {
  const template = reportTemplates.find(({ type }) => type === templateType);
  if (!template) return "Rapor şablonu verisi";

  const preferredKeys: Record<ReportTemplateType, string[]> = {
    use_of_force: ["narrative", "force_description", "reason_for_contact"],
    investigation: ["method", "victim_name", "ucr_code"],
    collision: ["collision_narrative", "primary_cause"],
    arrest: ["probable_cause", "arrest_reason", "charges"],
    incident: ["incident_summary", "incident_type"],
    death: ["circumstances", "scene_evidence"],
    statement: ["statement_text", "person_role"]
  };
  const fields = template.sections.flatMap((section) => section.fields);
  for (const key of preferredKeys[templateType]) {
    const field = fields.find((candidate) => candidate.key === key);
    const summary = field ? getReportFieldText(values[field.key]) : "";
    if (summary) return summary;
  }

  const firstValue = fields
    .map((field) => getReportFieldText(values[field.key]))
    .find(Boolean);
  return firstValue || "Yapılandırılmış rapor gönderildi.";
}

function ReportCard({ report }: { report: PersonnelReport }) {
  const template = reportTemplates.find(({ type }) => type === report.report_type);
  return (
    <article className="portal-record-card">
      <div className="portal-record-topline">
        <span className="portal-record-type"><Icon name="application" /> {reportTypeLabels[report.report_type]}</span>
        <span className="portal-record-date">{formatPortalDate(report.created_at)}</span>
      </div>
      <h3>{report.title}</h3>
      <p className="portal-record-preview">{report.details}</p>
      {template && Object.keys(report.form_data ?? {}).length > 0 && (
        <details className="portal-report-details">
          <summary>Şablon ayrıntılarını görüntüle</summary>
          <div>
            {template.sections.map((section) => {
              const filledFields = section.fields
                .map((field) => ({ field, value: getReportFieldText(report.form_data[field.key]) }))
                .filter(({ value }) => value);
              if (filledFields.length === 0) return null;
              return (
                <section key={section.title}>
                  <h4>{section.title}</h4>
                  {filledFields.map(({ field, value }) => <p key={field.key}><strong>{field.label}:</strong> {value}</p>)}
                </section>
              );
            })}
          </div>
        </details>
      )}
      <span className="portal-record-status"><Icon name="circle" /> İletildi</span>
    </article>
  );
}

function MessageCard({ message, currentUserId }: { message: PersonnelMessage; currentUserId: string }) {
  return (
    <article className={`portal-message-card${message.is_announcement ? " is-announcement" : ""}`}>
      <div className="portal-message-avatar">
        {message.sender_display_name.trim().charAt(0).toLocaleUpperCase("tr-TR") || "P"}
        {message.sender_avatar_url && (
          <img
            src={message.sender_avatar_url}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(event) => { event.currentTarget.hidden = true; }}
          />
        )}
      </div>
      <div className="portal-message-content">
        <div className="portal-message-meta">
          <strong>{message.sender_id === currentUserId ? "Sen · " : ""}{message.sender_display_name}</strong>
          <time dateTime={message.created_at}>{formatPortalDate(message.created_at)}</time>
        </div>
        {message.is_announcement && <span className="portal-announcement-label">DUYURU</span>}
        {message.subject !== "Genel personel sohbeti" && <h3>{message.subject}</h3>}
        <p>{message.body}</p>
      </div>
    </article>
  );
}

function ChatMessage({ message, currentUserId }: { message: PersonnelMessage; currentUserId: string }) {
  const isOwnMessage = message.sender_id === currentUserId;

  return (
    <article className={`portal-chat-row${isOwnMessage ? " is-own-message" : ""}${message.is_announcement ? " is-announcement" : ""}`}>
      <div className="portal-chat-message">
        <div className="portal-chat-message-meta">
          <div className="portal-chat-sender">
            <span className="portal-chat-avatar" aria-hidden="true">
              {message.sender_display_name.trim().charAt(0).toLocaleUpperCase("tr-TR") || "P"}
              {message.sender_avatar_url && (
                <img
                  src={message.sender_avatar_url}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(event) => { event.currentTarget.hidden = true; }}
                />
              )}
            </span>
            <strong>{message.sender_display_name}{isOwnMessage && <small> SEN</small>}</strong>
          </div>
          <time dateTime={message.created_at}>{formatPortalDate(message.created_at)}</time>
        </div>
        {message.is_announcement && <span className="portal-announcement-label">DUYURU</span>}
        {message.subject !== "Genel personel sohbeti" && <strong className="portal-chat-subject">{message.subject}</strong>}
        <p>{message.body}</p>
      </div>
    </article>
  );
}

function ReportTemplateInput({
  field,
  value,
  onChange
}: {
  field: ReportField;
  value: ReportFieldValue | undefined;
  onChange: (value: ReportFieldValue) => void;
}) {
  if (field.type === "checkbox-group") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <fieldset className="portal-report-checkboxes">
        <legend>{field.label}</legend>
        <div>
          {(field.options ?? []).map((option) => (
            <label key={option}>
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...selected, option]
                    : selected.filter((item) => item !== option);
                  onChange(next);
                }}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  if (field.type === "select") {
    return (
      <label className="portal-report-field">
        <span>{field.label}</span>
        <select
          required={field.required}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Seçiniz</option>
          {(field.options ?? []).map((option) => <option value={option} key={option}>{option}</option>)}
        </select>
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label className="portal-report-field is-full">
        <span>{field.label}</span>
        <textarea
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          required={field.required}
          maxLength={8000}
          rows={4}
          placeholder={field.placeholder}
        />
      </label>
    );
  }

  return (
    <label className="portal-report-field">
      <span>{field.label}</span>
      <input
        type={field.type ?? "text"}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        maxLength={field.type === "number" ? undefined : 500}
        placeholder={field.placeholder}
      />
    </label>
  );
}

export default function PersonnelPortalPage({ route, session }: { route: string; session: Session }) {
  const section = getPortalSection(route);
  const [reports, setReports] = useState<PersonnelReport[]>([]);
  const [messages, setMessages] = useState<PersonnelMessage[]>([]);
  const [announcements, setAnnouncements] = useState<PersonnelMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [messageSubmitting, setMessageSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reportType, setReportType] = useState<ReportTemplateType>("use_of_force");
  const [reportTitle, setReportTitle] = useState("");
  const [reportValues, setReportValues] = useState<Record<string, ReportFieldValue>>({});
  const [messageBody, setMessageBody] = useState("");
  const [chatConnected, setChatConnected] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const userId = session.user.id;
  const displayName =
    session.user.user_metadata?.global_name ??
    session.user.user_metadata?.full_name ??
    session.user.user_metadata?.name ??
    session.user.email?.split("@")[0] ??
    "Personel";
  const currentUserInitial = String(displayName).trim().charAt(0).toLocaleUpperCase("tr-TR") || "P";
  const profileAvatarUrl = [
    session.user.user_metadata?.avatar_url,
    session.user.user_metadata?.picture
  ].find((value): value is string => typeof value === "string" && value.trim().startsWith("https://"))?.trim() ?? null;

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const portalData = await loadPersonnelPortalData(userId);
      setReports(portalData.reports);
      setMessages(portalData.messages);
      setAnnouncements(portalData.announcements);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Personel paneli verileri yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const refreshMessages = useCallback(async () => {
    try {
      const [nextMessages, nextAnnouncements] = await Promise.all([
        loadPersonnelMessages(),
        loadPersonnelAnnouncements()
      ]);
      setMessages(nextMessages);
      setAnnouncements(nextAnnouncements);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Sohbet mesajları yüklenemedi.");
    }
  }, []);

  useEffect(() => {
    if (section !== "messages") {
      setChatConnected(false);
      return;
    }

    try {
      const unsubscribe = subscribeToPersonnelMessages(
        userId,
        () => void refreshMessages(),
        setChatConnected,
        setError
      );
      void refreshMessages();
      return unsubscribe;
    } catch (subscriptionError) {
      setError(subscriptionError instanceof Error ? subscriptionError.message : "Canlı sohbet başlatılamadı.");
      return;
    }
  }, [section, userId, refreshMessages]);

  useEffect(() => {
    if (section === "messages" && chatHistoryRef.current) {
      chatHistoryRef.current.scrollTo({
        top: chatHistoryRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, section]);

  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReportSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await createPersonnelReport(userId, {
        report_type: reportType,
        title: reportTitle,
        details: getReportSummary(reportType, reportValues),
        form_data: reportValues
      });
      setReportTitle("");
      setReportValues({});
      setNotice("Raporunuz güvenli şekilde kaydedildi.");
      await refreshData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Rapor gönderilemedi.");
    } finally {
      setReportSubmitting(false);
    }
  };

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!messageBody.trim()) {
      setError("Boş mesaj gönderilemez.");
      return;
    }

    setMessageSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await sendPersonnelMessage(userId, { body: messageBody });
      setMessageBody("");
      setNotice("Mesaj gönderildi.");
      await refreshMessages();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Mesaj gönderilemedi.");
    } finally {
      setMessageSubmitting(false);
    }
  };

  const sectionHeading: Record<PortalSection, { eyebrow: string; title: string; description: string }> = {
    dashboard: {
      eyebrow: "PERSONNEL OPERATIONS / OVERVIEW",
      title: "Görev paneli",
      description: "Newton Street personel ağına ait kurum içi çalışma alanınız."
    },
    reports: {
      eyebrow: "PERSONNEL OPERATIONS / REPORTS",
      title: "Rapor merkezi",
      description: "Güç kullanımı, soruşturma, kaza, tutuklama, olay, ölüm ve ifade raporları."
    },
    map: {
      eyebrow: "PERSONNEL OPERATIONS / GPS",
      title: "Harita modülü",
      description: "Harita alanı hazır. Görsel altyapısı daha sonra eklenecek."
    },
    messages: {
      eyebrow: "PERSONNEL OPERATIONS / INTERNAL",
      title: "Kurum içi yazışma",
      description: "Newton Street personeli için ortak gerçek zamanlı sohbet."
    }
  };
  const heading = sectionHeading[section];
  const activeReportTemplate = reportTemplates.find(({ type }) => type === reportType) ?? reportTemplates[0];

  const updateReportField = (key: string, value: ReportFieldValue) => {
    setReportValues((current) => ({ ...current, [key]: value }));
  };

  const changeReportType = (value: string) => {
    const nextTemplate = reportTemplates.find((template) => template.type === value);
    if (!nextTemplate) return;
    setReportType(nextTemplate.type);
    setReportValues({});
    setReportTitle("");
  };

  return (
    <main className="personnel-portal-page">
      <div className="personnel-portal-layout">
        <aside className="personnel-portal-sidebar">
          <div className="personnel-portal-side-heading">
            <span>NEWTON STREET</span>
            <strong>PERSONNEL OPS</strong>
          </div>
          <p className="personnel-portal-nav-label">ÇALIŞMA ALANI</p>
          <nav className="personnel-portal-nav" aria-label="Personel paneli">
            {portalNavigation.map((item) => (
              <a
                className={section === item.key ? "active" : ""}
                href={item.href}
                key={item.key}
                aria-current={section === item.key ? "page" : undefined}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {section === item.key && <i />}
              </a>
            ))}
          </nav>
          <div className="personnel-portal-sidebar-foot">
            <span className="personnel-portal-secure"><Icon name="shield" /> Güvenli oturum</span>
            <a href="#/personel-giris"><Icon name="arrowLeft" /> Giriş sayfası</a>
          </div>
        </aside>

        <section className="personnel-portal-main">
          <header className="personnel-portal-heading">
            <div>
              <p>{heading.eyebrow}</p>
              <h1>{heading.title}</h1>
              <span>{heading.description}</span>
            </div>
            <div className="personnel-portal-user">
              <span className={`personnel-portal-avatar${profileAvatarUrl && failedAvatarUrl !== profileAvatarUrl ? " has-image" : ""}`}>
                {profileAvatarUrl && failedAvatarUrl !== profileAvatarUrl
                  ? <img src={profileAvatarUrl} alt="" onError={() => setFailedAvatarUrl(profileAvatarUrl)} />
                  : currentUserInitial}
              </span>
              <span><strong>{String(displayName)}</strong><small>PERSONEL HESABI</small></span>
              <i><Icon name="circle" /></i>
            </div>
          </header>

          {error && <div className="personnel-portal-alert is-error" role="alert"><Icon name="info" />{error}</div>}
          {notice && <div className="personnel-portal-alert is-success" role="status"><Icon name="check" />{notice}</div>}

          {section === "dashboard" && (
            <div className="personnel-portal-content">
              <div className="personnel-portal-stats">
                <article><span>GÖNDERİLEN RAPOR</span><strong>{reports.length.toString().padStart(2, "0")}</strong><Icon name="application" /></article>
                <article><span>KURUM İÇİ MESAJ</span><strong>{messages.length.toString().padStart(2, "0")}</strong><Icon name="addressBook" /></article>
                <article><span>HARİTA MODÜLÜ</span><strong>HAZIRLANIYOR</strong><Icon name="globe" /></article>
              </div>

              <div className="personnel-portal-dashboard-grid">
                <section className="personnel-portal-panel portal-map-preview">
                  <header><div><span>GPS / MAP SYSTEM</span><h2>Harita alanı</h2></div><a href="#/personel-paneli/gps">Modülü aç <Icon name="arrowRight" /></a></header>
                  <div className="portal-mini-map">
                    <span className="portal-map-grid" />
                    <span className="portal-map-crosshair"><Icon name="globe" /></span>
                    <p>HARİTA GÖRSELİ SONRADAN EKLENECEK</p>
                    <small>Canlı konum verisi toplanmıyor.</small>
                  </div>
                </section>

                <section className="personnel-portal-panel portal-recent-panel">
                  <header><div><span>QUICK ACCESS</span><h2>Hızlı işlemler</h2></div></header>
                  <a className="quick-action" href="#/personel-paneli/raporlar">
                    <span className="portal-quick-icon"><Icon name="application" /></span>
                    <span className="portal-quick-copy"><strong>Rapor oluştur</strong><small>Yeni personel raporu gönder</small></span>
                    <span className="portal-quick-arrow"><Icon name="arrowRight" /></span>
                  </a>
                  <a className="quick-action" href="#/personel-paneli/yazismalar">
                    <span className="portal-quick-icon"><Icon name="addressBook" /></span>
                    <span className="portal-quick-copy"><strong>Yazışmaları aç</strong><small>Kurum içi mesaj panosuna git</small></span>
                    <span className="portal-quick-arrow"><Icon name="arrowRight" /></span>
                  </a>
                  <a className="quick-action" href="#/personel-paneli/gps">
                    <span className="portal-quick-icon"><Icon name="globe" /></span>
                    <span className="portal-quick-copy"><strong>Harita modülü</strong><small>Harita alanını görüntüle</small></span>
                    <span className="portal-quick-arrow"><Icon name="arrowRight" /></span>
                  </a>
                </section>
              </div>

              <div className="personnel-portal-dashboard-grid">
                <section className="personnel-portal-panel portal-recent-panel">
                  <header><div><span>MY ACTIVITY</span><h2>Son raporlarım</h2></div><a href="#/personel-paneli/raporlar">Tüm raporlar <Icon name="arrowRight" /></a></header>
                  {loading ? <p className="portal-empty">Raporlar yükleniyor...</p> : reports.length ? reports.slice(0, 3).map((report) => <ReportCard key={report.id} report={report} />) : <p className="portal-empty">Henüz rapor gönderilmedi.</p>}
                </section>
                <section className="personnel-portal-panel portal-recent-panel">
                  <header><div><span>INTERNAL NETWORK</span><h2>Son yazışmalar</h2></div><a href="#/personel-paneli/yazismalar">Panoyu aç <Icon name="arrowRight" /></a></header>
                  {loading ? <p className="portal-empty">Mesajlar yükleniyor...</p> : messages.length ? messages.slice(0, 3).map((message) => <MessageCard key={message.id} message={message} currentUserId={userId} />) : <p className="portal-empty">Henüz kurum içi mesaj yok.</p>}
                </section>
              </div>
            </div>
          )}

          {section === "reports" && (
            <div className="personnel-portal-content portal-module-grid">
              <section className="personnel-portal-panel portal-form-panel">
                <header><div><span>NEW REPORT</span><h2>Rapor oluştur</h2></div><Icon name="application" /></header>
                <form onSubmit={(event) => void submitReport(event)}>
                  <label>Rapor türü
                    <select value={reportType} onChange={(event) => changeReportType(event.target.value)}>
                      {reportTemplates.map((template) => <option value={template.type} key={template.type}>{template.label}</option>)}
                    </select>
                  </label>
                  <p className="portal-report-template-description">{activeReportTemplate.description}</p>
                  <label className="portal-report-title">Rapor başlığı
                    <input value={reportTitle} onChange={(event) => setReportTitle(event.target.value)} maxLength={160} required placeholder="Rapor başlığını yazın" />
                  </label>
                  {activeReportTemplate.sections.map((templateSection, sectionIndex) => (
                    <section className="portal-report-form-section" key={templateSection.title}>
                      <header><span>{String(sectionIndex + 1).padStart(2, "0")}</span><h3>{templateSection.title}</h3></header>
                      <div className="portal-report-field-grid">
                        {templateSection.fields.map((field) => (
                          <ReportTemplateInput
                            field={field}
                            key={field.key}
                            value={reportValues[field.key]}
                            onChange={(value) => updateReportField(field.key, value)}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                  <button type="submit" disabled={reportSubmitting}>{reportSubmitting ? "Gönderiliyor..." : "Raporu gönder"} <Icon name="arrowRight" /></button>
                </form>
                <p className="portal-privacy-note"><Icon name="shield" /> Raporlarınızı yalnızca siz ve yetkili yöneticiler görebilir. Doldurulan alanlar kayıtlı rapor şablonuna eklenir.</p>
              </section>
              <section className="personnel-portal-panel portal-list-panel">
                <header><div><span>MY SUBMISSIONS</span><h2>Rapor geçmişi</h2></div><button type="button" onClick={() => void refreshData()} disabled={loading}><Icon name="reset" /> Yenile</button></header>
                {loading ? <p className="portal-empty">Raporlar yükleniyor...</p> : reports.length ? reports.map((report) => <ReportCard key={report.id} report={report} />) : <p className="portal-empty">Henüz rapor gönderilmedi.</p>}
              </section>
            </div>
          )}

          {section === "map" && (
            <div className="personnel-portal-content">
              <section className="personnel-portal-panel portal-map-module">
                <header><div><span>GPS / MAP SYSTEM</span><h2>Harita çalışma alanı</h2></div><span className="portal-map-status"><Icon name="circle" /> GÖRSEL BEKLENİYOR</span></header>
                <div className="portal-map-canvas">
                  <span className="portal-map-grid" />
                  <div className="portal-map-placeholder"><Icon name="globe" /><strong>Harita görseli daha sonra eklenecek</strong><span>Bu modül gerçek zamanlı konum verisi toplamaz veya saklamaz.</span></div>
                </div>
                <p className="portal-privacy-note"><Icon name="info" /> Harita alanı görsel yerleşim için hazırlandı. Harita görseli eklendiğinde bu bölüme bağlanabilir.</p>
              </section>
            </div>
          )}

          {section === "messages" && (
            <div className="personnel-portal-content">
              <section className="personnel-portal-panel portal-chat-panel">
                <header className="portal-chat-header">
                  <div className="portal-chat-channel-icon"><Icon name="addressBook" /></div>
                  <div className="portal-chat-channel-copy">
                    <strong>Genel personel sohbeti</strong>
                    <span>Yetkili personelin ortak kanalı</span>
                  </div>
                  <span className={`portal-chat-connection${chatConnected ? " is-connected" : ""}`}>
                    <Icon name="circle" /> {chatConnected ? "CANLI" : "BAĞLANTI KURULUYOR"}
                  </span>
                </header>
                <div className={`portal-chat-pinned-announcements${announcements.length ? "" : " is-empty"}`} aria-label="Sabit yönetim duyuruları">
                  {announcements.map((announcement) => (
                    <article className="portal-chat-pinned-announcement" key={announcement.id}>
                      <div className="portal-pinned-announcement-meta">
                        <span className="portal-pinned-announcement-avatar" aria-hidden="true">
                          {announcement.sender_display_name.trim().charAt(0).toLocaleUpperCase("tr-TR") || "Y"}
                          {announcement.sender_avatar_url && (
                            <img
                              src={announcement.sender_avatar_url}
                              alt=""
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={(event) => { event.currentTarget.hidden = true; }}
                            />
                          )}
                        </span>
                        <span className="portal-pinned-announcement-author">{announcement.sender_display_name}</span>
                        <time dateTime={announcement.created_at}>{formatPortalDate(announcement.created_at)}</time>
                        <span className="portal-pinned-announcement-label"><Icon name="info" /> SABİT DUYURU</span>
                      </div>
                      <h3>{announcement.subject}</h3>
                      <p>{announcement.body}</p>
                    </article>
                  ))}
                </div>
                <div className="portal-chat-history" ref={chatHistoryRef} aria-live="polite">
                  {loading && messages.length === 0 ? (
                    <p className="portal-empty">Sohbet yükleniyor...</p>
                  ) : messages.length === 0 ? (
                    <div className="portal-chat-empty">
                      <Icon name="addressBook" />
                      <strong>Henüz sohbet mesajı yok</strong>
                      <span>Bu kanala gönderilen mesajları yetkili personel görebilir.</span>
                    </div>
                  ) : (
                    [...messages].reverse().map((message) => (
                      <ChatMessage key={message.id} message={message} currentUserId={userId} />
                    ))
                  )}
                </div>
                <form className="portal-chat-composer" onSubmit={(event) => void submitMessage(event)}>
                  <textarea
                    value={messageBody}
                    onChange={(event) => setMessageBody(event.target.value)}
                    disabled={messageSubmitting}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    maxLength={8000}
                    required
                    rows={2}
                    aria-label="Sohbet mesajı"
                    placeholder="Mesaj yazın... (Enter ile gönder, Shift+Enter ile yeni satır)"
                  />
                  <button type="submit" disabled={messageSubmitting || !messageBody.trim()} aria-label="Mesajı gönder">
                    <Icon name="arrowRight" />
                    <span>{messageSubmitting ? "Gönderiliyor..." : "Gönder"}</span>
                  </button>
                </form>
                <p className="portal-chat-privacy"><Icon name="shield" /> Sohbet yalnızca personel erişimi olan oturumlara açıktır.</p>
              </section>
            </div>
          )}

          <footer className="personnel-portal-footer">
            <span>{heading.eyebrow}</span>
            <span><Icon name="shield" /> YETKİLİ PERSONEL OTURUMU</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
