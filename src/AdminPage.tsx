import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import { reportTemplates, type ReportFieldValue } from "./reportTemplates";
import {
  DEFAULT_SITE_CONTENT,
  parseSiteContent,
  type MedalAsset,
  type SiteContent
} from "./siteContent";
import {
  loadAdminApplications,
  deleteChatAnnouncement,
  loadAdminChatAnnouncements,
  loadAdminPersonnelReports,
  sendChatAnnouncement,
  updateAdminApplication,
  type ApplicationStatus,
  type ApplicationSubmission,
  type PersonnelMessage,
  type PersonnelReport,
  type PersonnelReportType,
  type RegisteredUser
} from "./supabaseClient";

type PathPart = string | number;
type SaveState = "idle" | "saved" | "saving" | "error";
type AdminSectionKey = keyof SiteContent | "users" | "reports" | "applications" | "announcements";

const sectionNavigation: Array<{
  key: AdminSectionKey;
  label: string;
  description: string;
  icon: IconName;
}> = [
  { key: "site", label: "Site kimliği", description: "Marka, menü, footer ve renkler", icon: "globe" },
  { key: "home", label: "Ana sayfa", description: "Hero, hizmetler ve çağrı alanları", icon: "home" },
  { key: "about", label: "Kurumsal", description: "Hakkımızda ve değerler", icon: "building" },
  { key: "units", label: "Birimler", description: "Organizasyon ve operasyon kartları", icon: "shield" },
  { key: "services", label: "Hizmetler", description: "Vatandaş hizmetleri içeriği", icon: "services" },
  { key: "personnel", label: "Personel", description: "Sicil listesi, profiller ve madalya kataloğu", icon: "personnel" },
  { key: "users", label: "Kullanıcılar", description: "Discord hesapları ve personel erişim izinleri", icon: "shield" },
  { key: "reports", label: "Rapor inceleme", description: "Gönderilen personel raporlarının detayları", icon: "application" },
  { key: "applications", label: "Başvuru inceleme", description: "Gönderilen başvuruları görüntüleyin ve sonuçlandırın", icon: "application" },
  { key: "announcements", label: "Sohbet duyurusu", description: "Personel sohbetine yönetim duyurusu gönderin", icon: "addressBook" },
  { key: "application", label: "Başvuru", description: "Başvuru metni, kategoriler ve alanlar", icon: "application" },
  { key: "contact", label: "İletişim", description: "İletişim bilgileri ve form", icon: "addressBook" }
];

const friendlyLabels: Record<string, string> = {
  brandName: "Marka adı",
  brandSubtitle: "Marka alt başlığı",
  logoUrl: "Logo görsel adresi",
  navigation: "Üst menü bağlantıları",
  headerButtonLabel: "Üst menü düğme metni",
  headerButtonHref: "Üst menü düğme bağlantısı",
  footer: "Alt bilgi alanı",
  tagline: "Slogan",
  description: "Açıklama metni",
  columns: "Alt bilgi bağlantı grupları",
  contactTitle: "İletişim sütun başlığı",
  adminLinkLabel: "Yönetim bağlantısı metni",
  phone: "Telefon numarası",
  phoneHref: "Telefon bağlantısı",
  email: "E-posta adresi",
  address: "Adres",
  addressHref: "Adres harita bağlantısı",
  copyright: "Telif satırı",
  closingLinkLabel: "Alt bağlantı metni",
  closingLinkHref: "Alt bağlantı adresi",
  theme: "Renk teması",
  primary: "Ana vurgu rengi",
  highlight: "Vurgulu başlık / tema parlak rengi",
  policeRed: "Kırmızı ışık rengi",
  policeBlue: "Mavi ışık rengi",
  home: "Ana sayfa",
  hero: "Üst karşılama alanı",
  kicker: "Üst küçük başlık",
  title: "Başlık",
  lead: "Giriş açıklaması",
  primaryLabel: "Birincil düğme metni",
  primaryHref: "Birincil düğme bağlantısı",
  secondaryLabel: "İkincil düğme metni",
  secondaryHref: "İkincil düğme bağlantısı",
  emblemUrl: "Amblem görsel adresi",
  slides: "Hero slayt görselleri",
  stats: "İstatistikler",
  value: "Değer",
  label: "Etiket",
  intro: "Tanıtım alanı",
  eyebrow: "Bölüm etiketi",
  paragraph: "Paragraf",
  paragraphs: "Paragraflar",
  linkLabel: "Bağlantı metni",
  linkHref: "Bağlantı adresi",
  operations: "Organizasyon alanı",
  cards: "Kartlar",
  index: "Sıra numarası",
  mark: "Kart simgesi",
  href: "Bağlantı adresi",
  action: "Kart eylem metni",
  mission: "Görev alanı",
  imageLabel: "Görsel etiketi",
  imageUrl: "Görsel adresi",
  citizenServices: "Vatandaş hizmetleri alanı",
  cta: "Çağrı alanı",
  buttonLabel: "Düğme metni",
  buttonHref: "Düğme bağlantısı",
  about: "Kurumsal sayfa",
  values: "Temel değerler",
  units: "Birimler sayfası",
  section: "İçerik bölümü",
  additionalCards: "Ek hizmet kartları",
  services: "Hizmetler sayfası",
  personnel: "Personel sayfası",
  searchPlaceholder: "Arama alanı ipucu",
  groupNames: "Personel grupları",
  people: "Personel kayıtları",
  initials: "Profil baş harfleri",
  profileImageUrl: "Profil görseli URL'si",
  name: "Ad soyad",
  role: "Görev / rütbe",
  group: "Personel grubu",
  department: "Görev birimi",
  badge: "Sicil numarası",
  active: "Aktif görev durumu",
  certifications: "Lisanslar ve sertifikalar",
  awards: "Nişanlar ve ödüller",
  medalCatalog: "Madalya görsel kataloğu",
  labels: "Arayüz etiketleri",
  total: "Toplam personel etiketi",
  groups: "Rütbe grubu etiketi",
  groupCount: "Grup personel sayacı",
  status: "Durum etiketi",
  unit: "Birim etiketi",
  activeStatus: "Aktif durum metni",
  inactiveStatus: "Pasif durum metni",
  badgeCaption: "Rütbe rozeti başlığı",
  cardOpen: "Profil açma bağlantısı",
  noCertifications: "Sertifika yok metni",
  noAwards: "Ödül yok metni",
  searchEmpty: "Sonuç bulunamadı metni",
  application: "Başvuru sayfası",
  discord: "Discord yönlendirme kartı",
  inviteUrl: "Discord davet bağlantısı",
  setupHint: "Davet bağlantısı uyarısı",
  categories: "Başvuru türleri",
  questions: "Başvuru detay alanları",
  englishLabel: "İngilizce kategori etiketi",
  steps: "Başvuru adımları",
  fields: "Form alanları",
  id: "Alan kimliği",
  type: "Alan türü",
  key: "Kategori anahtarı",
  icon: "Kategori simgesi",
  placeholder: "Yer tutucu metin",
  required: "Zorunlu alan",
  options: "Seçenekler",
  submitLabel: "Gönder düğmesi metni",
  successMessage: "Başarılı işlem mesajı",
  contact: "İletişim sayfası",
  details: "İletişim detayları",
  route: "Sayfa yolu",
  links: "Bağlantılar"
};

function labelFor(key: string): string {
  return friendlyLabels[key] ?? key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (character) => character.toLocaleUpperCase("tr-TR"));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function includesSearch(value: unknown, query: string): boolean {
  if (!query) return true;
  if (typeof value === "string" || typeof value === "number") {
    return String(value).toLocaleLowerCase("tr-TR").includes(query);
  }
  if (Array.isArray(value)) return value.some((entry) => includesSearch(entry, query));
  if (isRecord(value)) {
    return Object.entries(value).some(([key, entry]) =>
      labelFor(key).toLocaleLowerCase("tr-TR").includes(query) || includesSearch(entry, query)
    );
  }
  return false;
}

function createArrayItem(values: unknown[], path: PathPart[]): unknown {
  if (path[path.length - 1] === "awards") return { name: "", imageUrl: "" };
  if (values.length === 0) return "";
  const template = values[0];
  if (!isRecord(template)) return typeof template === "number" ? 0 : "";

  const stamp = Date.now().toString(36);
  return Object.fromEntries(
    Object.entries(template).map(([key, value]) => {
      if (Array.isArray(value)) return [key, []];
      if (typeof value === "boolean") return [key, key === "active" ? true : false];
      if (typeof value === "number") return [key, 0];
      if (typeof value === "string") {
        if (key === "id") return [key, `new-${stamp}`];
        if (key === "index") return [key, String(values.length + 1).padStart(2, "0")];
        if (key === "href") return [key, "#/"];
        return [key, ""];
      }
      return [key, value];
    })
  );
}

interface ContentFieldProps {
  name: string;
  value: unknown;
  path: PathPart[];
  search: string;
  medalCatalog: MedalAsset[];
  onChange: (path: PathPart[], value: unknown) => void;
}

function MedalPicker({
  medals,
  onSelect,
  onCreateCustom,
  onClose
}: {
  medals: MedalAsset[];
  onSelect: (medal: MedalAsset) => void;
  onCreateCustom: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const filteredMedals = medals.filter((medal) =>
    medal.name.toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR"))
  );

  return (
    <div
      className="medal-picker-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="medal-picker-dialog" role="dialog" aria-modal="true" aria-labelledby="medal-picker-title">
        <header className="medal-picker-header">
          <div>
            <span className="medal-picker-eyebrow">PERSONEL ÖDÜLÜ</span>
            <h2 id="medal-picker-title">Madalya seç</h2>
            <p>Kataloğa eklenen görseller arasından seçim yapın.</p>
          </div>
          <button type="button" className="medal-picker-close" onClick={onClose} aria-label="Madalya penceresini kapat"><Icon name="close" /></button>
        </header>
        <label className="medal-picker-search">
          <Icon name="search" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Madalya adına göre ara..."
            aria-label="Madalya ara"
          />
        </label>
        {filteredMedals.length > 0 ? (
          <div className="medal-picker-grid">
            {filteredMedals.map((medal, index) => (
              <button
                type="button"
                className="medal-picker-option"
                key={`${medal.imageUrl}-${index}`}
                onClick={() => onSelect(medal)}
                aria-label={`${medal.name} madalyasını seç`}
              >
                <span className="medal-picker-image">
                  <Icon name="star" />
                  <img
                    src={medal.imageUrl}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </span>
                <span className="medal-picker-name">{medal.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="medal-picker-empty">Aramanızla eşleşen madalya bulunamadı.</p>
        )}
        <footer className="medal-picker-footer">
          <span>{filteredMedals.length} / {medals.length} madalya</span>
          <button type="button" onClick={onCreateCustom}>Özel madalya ekle</button>
        </footer>
      </section>
    </div>
  );
}

function ContentField({ name, value, path, search, medalCatalog, onChange }: ContentFieldProps) {
  const [medalPickerOpen, setMedalPickerOpen] = useState(false);
  const label = name === "name" && path.some((part) => part === "fields" || part === "questions")
    ? "Alan anahtarı"
    : labelFor(name);
  const searchQuery = search.trim().toLocaleLowerCase("tr-TR");
  const isAwardCollection = path[path.length - 1] === "awards";

  useEffect(() => {
    if (!medalPickerOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMedalPickerOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [medalPickerOpen]);

  if (!includesSearch({ [name]: value }, searchQuery)) return null;

  if (Array.isArray(value)) {
    return (
      <section className="admin-collection">
        <header className="admin-collection-heading">
          <div>
            <h3>{label}</h3>
            <span>{value.length} kayıt · sürüklemeden sıralamak için okları kullanın</span>
          </div>
          {isAwardCollection ? (
            <button type="button" className="admin-add-button" onClick={() => setMedalPickerOpen(true)}>
              <Icon name="plus" /> Madalya seç
            </button>
          ) : (
            <button
              type="button"
              className="admin-add-button"
              onClick={() => onChange(path, [...value, createArrayItem(value, path)])}
            >
              <Icon name="plus" /> Kayıt ekle
            </button>
          )}
        </header>
        {isAwardCollection && medalPickerOpen && (
          <MedalPicker
            medals={medalCatalog}
            onSelect={(medal) => {
              onChange(path, [...value, medal]);
              setMedalPickerOpen(false);
            }}
            onCreateCustom={() => {
              onChange(path, [...value, { name: "", imageUrl: "" }]);
              setMedalPickerOpen(false);
            }}
            onClose={() => setMedalPickerOpen(false)}
          />
        )}
        {value.length > 0 ? (
          <div className="admin-array-list">
            {value.map((entry, index) => {
              const entryTitle = isRecord(entry)
                ? String(entry.name || entry.title || entry.label || entry.id || `${labelFor(name)} ${index + 1}`)
                : `${labelFor(name)} ${index + 1}`;
              return (
                <article className="admin-array-item" key={`${name}-${index}`}>
                  <header className="admin-array-item-heading">
                    <strong><span>{String(index + 1).padStart(2, "0")}</span>{entryTitle}</strong>
                    <div className="admin-array-actions">
                      <button
                        type="button"
                        aria-label={`${entryTitle} yukarı taşı`}
                        disabled={index === 0}
                        onClick={() => {
                          const next = [...value];
                          [next[index - 1], next[index]] = [next[index], next[index - 1]];
                          onChange(path, next);
                        }}
                      >
                        <Icon name="arrowUp" />
                      </button>
                      <button
                        type="button"
                        aria-label={`${entryTitle} aşağı taşı`}
                        disabled={index === value.length - 1}
                        onClick={() => {
                          const next = [...value];
                          [next[index + 1], next[index]] = [next[index], next[index + 1]];
                          onChange(path, next);
                        }}
                      >
                        <Icon name="arrowDown" />
                      </button>
                      <button
                        type="button"
                        className="admin-delete-button"
                        aria-label={`${entryTitle} kaydını sil`}
                        onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
                      >
                        Sil
                      </button>
                    </div>
                  </header>
                  <ContentField
                    name={`${name}Item${index}`}
                    value={entry}
                    path={[...path, index]}
                    search={search}
                    medalCatalog={medalCatalog}
                    onChange={onChange}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <p className="admin-empty-list">Henüz kayıt eklenmemiş. Yeni bir kayıt ekleyerek başlayın.</p>
        )}
      </section>
    );
  }

  if (isRecord(value)) {
    const fields = Object.entries(value).filter(([key, child]) =>
      includesSearch({ [key]: child }, searchQuery)
    );
    if (fields.length === 0) return null;
    return (
      <fieldset className="admin-object">
        {/(?:Item)\d+$/.test(name) ? null : <legend>{label}</legend>}
        <div className="admin-field-grid">
          {fields.map(([key, child]) => (
            <ContentField
              key={key}
              name={key}
              value={child}
              path={[...path, key]}
              search={search}
              medalCatalog={medalCatalog}
              onChange={onChange}
            />
          ))}
        </div>
      </fieldset>
    );
  }

  const inputId = `admin-field-${path.map(String).join("-")}`;
  if (typeof value === "boolean") {
    return (
      <label className="admin-toggle-field" htmlFor={inputId}>
        <span><strong>{label}</strong><small>{value ? "Açık" : "Kapalı"}</small></span>
        <input
          id={inputId}
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(path, event.target.checked)}
        />
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="admin-field" htmlFor={inputId}>
        <span>{label}</span>
        <input
          id={inputId}
          type="number"
          value={value}
          onChange={(event) => onChange(path, Number(event.target.value))}
        />
      </label>
    );
  }

  if (typeof value === "string") {
    const isColor = /^#[\da-f]{6}$/i.test(value);
    const isLong = value.length > 90 || /description|paragraph|lead|message|subtitle|placeholder|Url|href/i.test(name);
    if (name === "type") {
      return (
        <label className="admin-field" htmlFor={inputId}>
          <span>{label}</span>
          <select
            id={inputId}
            value={value}
            onChange={(event) => onChange(path, event.target.value)}
          >
            {["text", "email", "tel", "number", "date", "select", "textarea"].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      );
    }
    return (
      <label className={`admin-field${isLong ? " admin-field-long" : ""}${isColor ? " admin-field-color" : ""}`} htmlFor={inputId}>
        <span>{label}</span>
        {isColor ? (
          <div className="admin-color-input">
            <input
              id={inputId}
              type="color"
              value={value}
              onChange={(event) => onChange(path, event.target.value)}
            />
            <code>{value.toUpperCase()}</code>
          </div>
        ) : isLong ? (
          <textarea
            id={inputId}
            rows={Math.min(5, Math.max(2, Math.ceil(value.length / 90)))}
            value={value}
            onChange={(event) => onChange(path, event.target.value)}
          />
        ) : (
          <input
            id={inputId}
            type="text"
            value={value}
            onChange={(event) => onChange(path, event.target.value)}
          />
        )}
      </label>
    );
  }

  return null;
}

function UserManagementPanel({
  isSupabaseConfigured,
  users,
  personnelAccessUserIds,
  loading,
  error,
  pendingUserId,
  onRefresh,
  onPersonnelAccessChange
}: {
  isSupabaseConfigured: boolean;
  users: RegisteredUser[];
  personnelAccessUserIds: string[];
  loading: boolean;
  error: string | null;
  pendingUserId: string | null;
  onRefresh: () => Promise<void>;
  onPersonnelAccessChange: (userId: string, isAllowed: boolean) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const accessSet = new Set(personnelAccessUserIds);
  const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");
  const filteredUsers = users.filter((user) =>
    [user.display_name, user.email ?? "", user.user_id]
      .some((value) => value.toLocaleLowerCase("tr-TR").includes(normalizedSearch))
  );

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-users-unavailable">
        <span><Icon name="database" /></span>
        <h3>Supabase bağlantısı gerekli</h3>
        <p>Discord kullanıcılarını listelemek ve personel erişimi vermek için Supabase bağlantısını yapılandırın.</p>
      </div>
    );
  }

  return (
    <div className="admin-user-management">
      <div className="admin-user-summary">
        <article><span>KAYITLI DISCORD HESABI</span><strong>{users.length.toString().padStart(2, "0")}</strong><Icon name="personnel" /></article>
        <article><span>PERSONEL ERİŞİMİ AÇIK</span><strong>{personnelAccessUserIds.length.toString().padStart(2, "0")}</strong><Icon name="shield" /></article>
        <article><span>ARAMA SONUCU</span><strong>{filteredUsers.length.toString().padStart(2, "0")}</strong><Icon name="search" /></article>
      </div>

      <section className="admin-user-directory">
        <header className="admin-user-directory-header">
          <div>
            <span className="admin-editor-kicker"><Icon name="personnel" /> / DISCORD DİZİNİ</span>
            <h3>Kullanıcı erişimleri</h3>
            <p>Uygulamaya en az bir kez Discord ile giriş yapan hesaplar listelenir.</p>
          </div>
          <div className="admin-user-directory-tools">
            <label className="admin-editor-search">
              <Icon name="search" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Ad, e-posta veya UUID ara..."
                aria-label="Discord kullanıcılarında ara"
              />
            </label>
            <button className="admin-tool-button" type="button" disabled={loading} onClick={() => void onRefresh()}>
              <Icon name="reset" /> {loading ? "Yükleniyor" : "Yenile"}
            </button>
          </div>
        </header>

        {error && <div className="admin-user-error" role="alert"><Icon name="info" />{error}</div>}

        {loading && users.length === 0 ? (
          <p className="admin-user-empty">Kullanıcı dizini yükleniyor...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="admin-user-empty">
            {users.length === 0
              ? "Henüz Discord ile giriş yapan kullanıcı görünmüyor."
              : "Aramanızla eşleşen kullanıcı bulunamadı."}
          </p>
        ) : (
          <div className="admin-user-list">
            {filteredUsers.map((user) => {
              const hasAccess = accessSet.has(user.user_id);
              const lastSeen = new Date(user.last_seen_at);
              const lastSeenLabel = Number.isNaN(lastSeen.getTime())
                ? "Tarih bilgisi yok"
                : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(lastSeen);

              return (
                <article className="admin-user-row" key={user.user_id}>
                  <span className="admin-user-avatar">
                    {user.display_name.trim().charAt(0).toLocaleUpperCase("tr-TR") || "?"}
                    {user.avatar_url && (
                      <img
                        src={user.avatar_url}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(event) => { event.currentTarget.hidden = true; }}
                      />
                    )}
                  </span>
                  <div className="admin-user-identity">
                    <strong>{user.display_name}</strong>
                    <span>{user.email || "E-posta paylaşılmadı"}</span>
                    <code>{user.user_id}</code>
                  </div>
                  <div className="admin-user-seen"><small>SON GÖRÜLME</small><span>{lastSeenLabel}</span></div>
                  <span className={`admin-user-access-status${hasAccess ? " is-enabled" : ""}`}>
                    <Icon name={hasAccess ? "check" : "circle"} />
                    {hasAccess ? "Personel" : "Erişim yok"}
                  </span>
                  <button
                    className={`admin-user-access-button${hasAccess ? " is-revoke" : ""}`}
                    type="button"
                    disabled={loading || pendingUserId === user.user_id}
                    onClick={() => void onPersonnelAccessChange(user.user_id, !hasAccess)}
                  >
                    <Icon name={hasAccess ? "close" : "check"} />
                    {pendingUserId === user.user_id ? "İşleniyor..." : hasAccess ? "Yetkiyi kaldır" : "Yetki ver"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="admin-user-sql-help">
        <div><Icon name="info" /><strong>SQL Editor ile manuel yetki</strong></div>
        <p>Kullanıcı ilk kez Discord ile giriş yaptıktan sonra UUID’sini listeden alıp aşağıdaki komutu kullanabilirsiniz.</p>
        <code>insert into public.personnel_access (user_id) values (&apos;KULLANICI_UUID&apos;) on conflict (user_id) do nothing;</code>
        <code>delete from public.personnel_access where user_id = &apos;KULLANICI_UUID&apos;;</code>
      </section>
    </div>
  );
}

function getReportValueText(value: ReportFieldValue | undefined): string {
  if (Array.isArray(value)) return value.join(", ").trim();
  return typeof value === "string" ? value.trim() : "";
}

function getReportTypeLabel(reportType: PersonnelReportType): string {
  const template = reportTemplates.find(({ type }) => type === reportType);
  if (template) return template.label;
  if (reportType === "activity") return "Faaliyet Raporu";
  if (reportType === "shift") return "Vardiya Raporu";
  return "Personel Raporu";
}

function formatAdminDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Tarih bilgisi yok"
    : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function AdminReportsPanel({
  isSupabaseConfigured,
  users
}: {
  isSupabaseConfigured: boolean;
  users: RegisteredUser[];
}) {
  const [reports, setReports] = useState<PersonnelReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState<PersonnelReport | null>(null);
  const userNames = new Map(users.map((user) => [user.user_id, user.display_name]));

  const refreshReports = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError("Rapor inceleme için Supabase bağlantısı gereklidir.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setReports(await loadAdminPersonnelReports());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Personel raporları yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [isSupabaseConfigured]);

  useEffect(() => {
    void refreshReports();
  }, [refreshReports]);

  const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");
  const filteredReports = reports.filter((report) => {
    if (typeFilter !== "all" && report.report_type !== typeFilter) return false;
    const authorName = userNames.get(report.author_id) ?? report.author_id;
    return [report.title, getReportTypeLabel(report.report_type), authorName, report.author_id]
      .some((value) => value.toLocaleLowerCase("tr-TR").includes(normalizedSearch));
  });

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-operations-unavailable">
        <Icon name="database" />
        <h3>Supabase bağlantısı gerekli</h3>
        <p>Personel raporları Supabase üzerinden güvenli biçimde görüntülenir.</p>
      </div>
    );
  }

  const selectedTemplate = selectedReport
    ? reportTemplates.find(({ type }) => type === selectedReport.report_type)
    : undefined;
  const knownFieldKeys = new Set(selectedTemplate?.sections.flatMap((section) => section.fields.map((field) => field.key)) ?? []);
  const extraFields = selectedReport
    ? Object.entries(selectedReport.form_data ?? {}).filter(([key, value]) => !knownFieldKeys.has(key) && getReportValueText(value))
    : [];

  return (
    <div className="admin-operations-panel">
      <div className="admin-operation-toolbar">
        <div className="admin-operation-count">
          <strong>{reports.length.toString().padStart(2, "0")}</strong>
          <span>Toplam personel raporu</span>
        </div>
        <label className="admin-editor-search">
          <Icon name="search" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rapor, personel veya UUID ara..."
            aria-label="Personel raporlarında ara"
          />
        </label>
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Rapor türüne göre filtrele">
          <option value="all">Tüm rapor türleri</option>
          {[...reportTemplates.map(({ type, label }) => ({ type, label })), { type: "activity", label: "Faaliyet Raporu" }, { type: "shift", label: "Vardiya Raporu" }]
            .map(({ type, label }) => <option key={type} value={type}>{label}</option>)}
        </select>
        <button className="admin-tool-button" type="button" disabled={loading} onClick={() => void refreshReports()}>
          <Icon name="reset" /> {loading ? "Yükleniyor" : "Yenile"}
        </button>
      </div>

      {error && <div className="admin-user-error" role="alert"><Icon name="info" />{error}</div>}
      {loading && reports.length === 0 ? (
        <p className="admin-user-empty">Raporlar yükleniyor...</p>
      ) : filteredReports.length === 0 ? (
        <p className="admin-user-empty">{reports.length ? "Filtrelerle eşleşen rapor bulunamadı." : "Henüz gönderilmiş personel raporu yok."}</p>
      ) : (
        <div className="admin-report-list">
          {filteredReports.map((report) => (
            <button
              className="admin-report-row"
              key={report.id}
              type="button"
              onClick={() => setSelectedReport(report)}
            >
              <span className="admin-report-type-icon"><Icon name="application" /></span>
              <span className="admin-report-row-copy">
                <strong>{report.title}</strong>
                <small>{getReportTypeLabel(report.report_type)} · {userNames.get(report.author_id) ?? "Bilinmeyen personel"}</small>
              </span>
              <time dateTime={report.created_at}>{formatAdminDate(report.created_at)}</time>
              <span className="admin-report-open"><Icon name="arrowRight" /> İncele</span>
            </button>
          ))}
        </div>
      )}

      {selectedReport && (
        <div className="admin-report-dialog-backdrop">
          <section className="admin-report-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-report-dialog-title">
            <header className="admin-report-dialog-header">
              <div>
                <span className="admin-editor-kicker"><Icon name="application" /> / {getReportTypeLabel(selectedReport.report_type)}</span>
                <h3 id="admin-report-dialog-title">{selectedReport.title}</h3>
                <p>{userNames.get(selectedReport.author_id) ?? "Bilinmeyen personel"} · {formatAdminDate(selectedReport.created_at)}</p>
              </div>
              <button type="button" aria-label="Rapor detayını kapat" onClick={() => setSelectedReport(null)}><Icon name="close" /></button>
            </header>
            <div className="admin-report-dialog-content">
              <section className="admin-report-narrative">
                <h4>Rapor özeti</h4>
                <p>{selectedReport.details}</p>
              </section>
              {selectedTemplate?.sections.map((section) => {
                const filledFields = section.fields
                  .map((field) => ({ field, value: getReportValueText(selectedReport.form_data?.[field.key]) }))
                  .filter(({ value }) => value);
                if (!filledFields.length) return null;
                return (
                  <section className="admin-report-detail-section" key={section.title}>
                    <h4>{section.title}</h4>
                    <dl>
                      {filledFields.map(({ field, value }) => (
                        <div key={field.key}><dt>{field.label}</dt><dd>{value}</dd></div>
                      ))}
                    </dl>
                  </section>
                );
              })}
              {extraFields.length > 0 && (
                <section className="admin-report-detail-section">
                  <h4>Diğer alanlar</h4>
                  <dl>
                    {extraFields.map(([key, value]) => (
                      <div key={key}>
                        <dt>{key.replace(/_/g, " ").replace(/^./, (character) => character.toLocaleUpperCase("tr-TR"))}</dt>
                        <dd>{getReportValueText(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              <section className="admin-report-detail-section admin-report-submission">
                <h4>Gönderim bilgisi</h4>
                <dl>
                  <div><dt>Personel UUID</dt><dd><code>{selectedReport.author_id}</code></dd></div>
                  <div><dt>Rapor UUID</dt><dd><code>{selectedReport.id}</code></dd></div>
                </dl>
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

const applicationStatusLabels: Record<ApplicationStatus, string> = {
  pending: "Yeni",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Reddedildi"
};

function AdminApplicationsPanel({ isSupabaseConfigured }: { isSupabaseConfigured: boolean }) {
  const [applications, setApplications] = useState<ApplicationSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<ApplicationStatus>("pending");
  const [draftNote, setDraftNote] = useState("");

  const refreshApplications = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError("Başvuru inceleme için Supabase bağlantısı gereklidir.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setApplications(await loadAdminApplications());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Başvurular yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [isSupabaseConfigured]);

  useEffect(() => {
    void refreshApplications();
  }, [refreshApplications]);

  const selectedApplication = applications.find(({ id }) => id === selectedId) ?? null;
  const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");
  const filteredApplications = applications.filter((application) => {
    if (statusFilter !== "all" && application.status !== statusFilter) return false;
    return [
      application.applicant_name,
      application.discord_name,
      application.discord_id,
      application.category_label
    ].some((value) => value.toLocaleLowerCase("tr-TR").includes(normalizedSearch));
  });

  const openApplication = (application: ApplicationSubmission) => {
    setSelectedId(application.id);
    setDraftStatus(application.status);
    setDraftNote(application.admin_note);
    setError(null);
    setNotice(null);
  };

  const saveReview = async () => {
    if (!selectedApplication) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateAdminApplication(selectedApplication.id, {
        status: draftStatus,
        admin_note: draftNote
      });
      const updated = { ...selectedApplication, status: draftStatus, admin_note: draftNote };
      setApplications((current) => current.map((application) => application.id === updated.id ? updated : application));
      setNotice("Başvuru inceleme bilgileri kaydedildi.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Başvuru güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-operations-unavailable">
        <Icon name="database" />
        <h3>Supabase bağlantısı gerekli</h3>
        <p>Başvurular Supabase'e kaydedilir ve yalnızca yöneticiler tarafından görüntülenir.</p>
      </div>
    );
  }

  return (
    <div className="admin-operations-panel">
      <div className="admin-operation-toolbar">
        <div className="admin-operation-count">
          <strong>{applications.length.toString().padStart(2, "0")}</strong>
          <span>Toplam başvuru</span>
        </div>
        <label className="admin-editor-search">
          <Icon name="search" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="İsim, Discord veya kategori ara..."
            aria-label="Başvurularda ara"
          />
        </label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Başvuru durumuna göre filtrele">
          <option value="all">Tüm durumlar</option>
          {(Object.entries(applicationStatusLabels) as Array<[ApplicationStatus, string]>).map(([status, label]) => (
            <option key={status} value={status}>{label}</option>
          ))}
        </select>
        <button className="admin-tool-button" type="button" disabled={loading} onClick={() => void refreshApplications()}>
          <Icon name="reset" /> {loading ? "Yükleniyor" : "Yenile"}
        </button>
      </div>

      {error && !selectedApplication && <div className="admin-user-error" role="alert"><Icon name="info" />{error}</div>}
      {notice && !selectedApplication && <div className="admin-announcement-success" role="status"><Icon name="check" />{notice}</div>}
      {loading && applications.length === 0 ? (
        <p className="admin-user-empty">Başvurular yükleniyor...</p>
      ) : filteredApplications.length === 0 ? (
        <p className="admin-user-empty">{applications.length ? "Filtrelerle eşleşen başvuru bulunamadı." : "Henüz gönderilmiş başvuru yok."}</p>
      ) : (
        <div className="admin-report-list">
          {filteredApplications.map((application) => (
            <button
              className="admin-report-row admin-application-row"
              key={application.id}
              type="button"
              onClick={() => openApplication(application)}
            >
              <span className="admin-report-type-icon"><Icon name="application" /></span>
              <span className="admin-report-row-copy">
                <strong>{application.applicant_name}</strong>
                <small>{application.category_label} · {application.discord_name}</small>
              </span>
              <time dateTime={application.created_at}>{formatAdminDate(application.created_at)}</time>
              <span className={`admin-application-status ${application.status}`}>{applicationStatusLabels[application.status]}</span>
              <span className="admin-report-open"><Icon name="arrowRight" /> İncele</span>
            </button>
          ))}
        </div>
      )}

      {selectedApplication && (
        <div className="admin-report-dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedId(null);
        }}>
          <section className="admin-report-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-application-dialog-title">
            <header className="admin-report-dialog-header">
              <div>
                <span className="admin-editor-kicker"><Icon name="application" /> / {selectedApplication.category_label}</span>
                <h3 id="admin-application-dialog-title">{selectedApplication.applicant_name}</h3>
                <p>{selectedApplication.discord_name} · Discord ID {selectedApplication.discord_id} · {formatAdminDate(selectedApplication.created_at)}</p>
              </div>
              <button type="button" aria-label="Başvuru detayını kapat" onClick={() => setSelectedId(null)}><Icon name="close" /></button>
            </header>
            <div className="admin-report-dialog-content">
              <section className="admin-report-detail-section">
                <h4>Kişisel bilgiler</h4>
                <dl>
                  <div><dt>Ad Soyad</dt><dd>{selectedApplication.applicant_name}</dd></div>
                  <div><dt>Discord kullanıcı adı</dt><dd>{selectedApplication.discord_name}</dd></div>
                  <div><dt>Discord kullanıcı ID</dt><dd>{selectedApplication.discord_id}</dd></div>
                  {selectedApplication.application_data.personal.map((item, index) => (
                    <div key={`${item.label}-${index}`}><dt>{item.label}</dt><dd>{item.value || "—"}</dd></div>
                  ))}
                </dl>
              </section>
              <section className="admin-report-detail-section">
                <h4>Başvuru detayları</h4>
                <dl>
                  {selectedApplication.application_data.answers.map((answer, index) => (
                    <div key={`${answer.id}-${index}`}><dt>{answer.label}</dt><dd>{answer.value || "—"}</dd></div>
                  ))}
                </dl>
              </section>
              <section className="admin-report-detail-section admin-application-review-controls">
                <h4>İnceleme sonucu</h4>
                <label>
                  <span>Başvuru durumu</span>
                  <select value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as ApplicationStatus)}>
                    {(Object.entries(applicationStatusLabels) as Array<[ApplicationStatus, string]>).map(([status, label]) => (
                      <option key={status} value={status}>{label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Yönetici notu</span>
                  <textarea value={draftNote} onChange={(event) => setDraftNote(event.target.value)} maxLength={2000} rows={4} placeholder="İnceleme notu ekleyin..." />
                </label>
                <button className="admin-save-button" type="button" disabled={saving} onClick={() => void saveReview()}>
                  <Icon name="check" /> {saving ? "Kaydediliyor..." : "İncelemeyi kaydet"}
                </button>
              </section>
              {error && <div className="admin-user-error" role="alert"><Icon name="info" />{error}</div>}
              {notice && <div className="admin-announcement-success" role="status"><Icon name="check" />{notice}</div>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function AdminAnnouncementPanel({
  isSupabaseConfigured,
  adminUserId
}: {
  isSupabaseConfigured: boolean;
  adminUserId: string | null;
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeAnnouncements, setActiveAnnouncements] = useState<PersonnelMessage[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [pendingRemovalId, setPendingRemovalId] = useState<string | null>(null);

  const refreshAnnouncements = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadingAnnouncements(false);
      return;
    }

    setLoadingAnnouncements(true);
    setError(null);
    try {
      setActiveAnnouncements(await loadAdminChatAnnouncements());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Aktif duyurular yüklenemedi.");
    } finally {
      setLoadingAnnouncements(false);
    }
  }, [isSupabaseConfigured]);

  useEffect(() => {
    void refreshAnnouncements();
  }, [refreshAnnouncements]);

  const submitAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminUserId) {
      setError("Yönetici oturumu bulunamadı. Yeniden giriş yapın.");
      return;
    }

    setSending(true);
    setError(null);
    setNotice(null);
    try {
      await sendChatAnnouncement(adminUserId, { subject, body });
      setSubject("");
      setBody("");
      setNotice("Duyuru personel sohbetine gönderildi.");
      await refreshAnnouncements();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Duyuru gönderilemedi.");
    } finally {
      setSending(false);
    }
  };

  const removeAnnouncement = async (announcement: PersonnelMessage) => {
    if (!window.confirm(`"${announcement.subject}" duyurusu personel sohbetinden kaldırılsın mı?`)) return;

    setPendingRemovalId(announcement.id);
    setError(null);
    setNotice(null);
    try {
      await deleteChatAnnouncement(announcement.id);
      setActiveAnnouncements((current) => current.filter(({ id }) => id !== announcement.id));
      setNotice("Duyuru sohbetten kaldırıldı.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Duyuru kaldırılamadı.");
    } finally {
      setPendingRemovalId(null);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="admin-operations-unavailable">
        <Icon name="database" />
        <h3>Supabase bağlantısı gerekli</h3>
        <p>Sohbet duyuruları personel kanalıyla Supabase üzerinden paylaşılır.</p>
      </div>
    );
  }

  return (
    <div className="admin-announcement-layout">
      <section className="admin-announcement-card">
        <div className="admin-announcement-intro">
          <span><Icon name="addressBook" /></span>
          <div>
            <span className="admin-editor-kicker">/ PERSONEL İLETİŞİMİ</span>
            <h3>Personel sohbetine duyuru gönder</h3>
            <p>Gönderilen duyuru, yetkili personelin ortak sohbetinde belirgin biçimde görünür.</p>
          </div>
        </div>
        {error && <div className="admin-user-error" role="alert"><Icon name="info" />{error}</div>}
        {notice && <div className="admin-announcement-success" role="status"><Icon name="check" />{notice}</div>}
        <form className="admin-announcement-form" onSubmit={(event) => void submitAnnouncement(event)}>
          <label>
            <span>Duyuru başlığı</span>
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              maxLength={160}
              required
              placeholder="Örn. Vardiya bilgilendirmesi"
            />
          </label>
          <label>
            <span>Duyuru içeriği</span>
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={8000}
              required
              rows={7}
              placeholder="Personel ekibiyle paylaşılacak duyuruyu yazın..."
            />
          </label>
          <div className="admin-announcement-actions">
            <small>Gönderimden sonra duyuru personel sohbetinde anında görünür.</small>
            <button className="admin-save-button" type="submit" disabled={sending || !subject.trim() || !body.trim()}>
              <Icon name="arrowRight" /> {sending ? "Gönderiliyor..." : "Duyuruyu gönder"}
            </button>
          </div>
        </form>
      </section>
      <section className="admin-active-announcements">
        <header>
          <div>
            <span className="admin-editor-kicker">/ SABİT DUYURULAR</span>
            <h3>Aktif sohbet duyuruları</h3>
            <p>Duyurular, yönetici kaldırana kadar personel sohbetinin üstünde kalır.</p>
          </div>
          <button className="admin-tool-button" type="button" disabled={loadingAnnouncements} onClick={() => void refreshAnnouncements()}>
            <Icon name="reset" /> {loadingAnnouncements ? "Yükleniyor" : "Yenile"}
          </button>
        </header>
        {loadingAnnouncements && activeAnnouncements.length === 0 ? (
          <p className="admin-announcement-empty">Aktif duyurular yükleniyor...</p>
        ) : activeAnnouncements.length === 0 ? (
          <p className="admin-announcement-empty">Şu anda sabitlenmiş duyuru yok.</p>
        ) : (
          <div className="admin-active-announcement-list">
            {activeAnnouncements.map((announcement) => (
              <article className="admin-active-announcement" key={announcement.id}>
                <div>
                  <strong>{announcement.subject}</strong>
                  <p>{announcement.body}</p>
                  <small>{announcement.sender_display_name} · {formatAdminDate(announcement.created_at)}</small>
                </div>
                <button
                  type="button"
                  disabled={pendingRemovalId === announcement.id}
                  onClick={() => void removeAnnouncement(announcement)}
                >
                  <Icon name="close" /> {pendingRemovalId === announcement.id ? "Kaldırılıyor..." : "Duyuruyu kaldır"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
      <aside className="admin-announcement-note">
        <Icon name="shield" />
        <strong>Yönetici yetkisi korunur</strong>
        <p>Duyuru gönderimi yönetici hesabıyla doğrulanır. Personel üyeleri bu alana erişemez ve duyuru oluşturamaz.</p>
      </aside>
    </div>
  );
}

interface AdminPageProps {
  content: SiteContent;
  saveState: SaveState;
  storageWarning: string | null;
  storageError: string | null;
  isSupabaseConfigured: boolean;
  authLoading: boolean;
  authEmail: string | null;
  authUserId: string | null;
  authError: string | null;
  isAuthenticated: boolean;
  isAuthorizedAdmin: boolean;
  remoteContentLoading: boolean;
  registeredUsers: RegisteredUser[];
  personnelAccessUserIds: string[];
  userDirectoryLoading: boolean;
  userDirectoryError: string | null;
  pendingPersonnelUserId: string | null;
  onChange: (path: PathPart[], value: unknown) => void;
  onSave: () => void;
  onReset: () => void;
  onImport: (content: SiteContent) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefreshUserDirectory: () => Promise<void>;
  onPersonnelAccessChange: (userId: string, isAllowed: boolean) => Promise<void>;
}

function AdminLogin({
  brandName,
  loading,
  error,
  onSignIn
}: {
  brandName: string;
  loading: boolean;
  error: string | null;
  onSignIn: () => Promise<void>;
}) {
  return (
    <main className="admin-login-shell">
      <section className="admin-login-card">
        <a className="admin-brand" href="#/">
          <span className="admin-brand-mark">N</span>
          <span><strong>Newton<span>CMS</span></strong><small>CONTROL CENTER</small></span>
        </a>
        <p className="admin-login-eyebrow">YÖNETİCİ ERİŞİMİ</p>
        <h1>Tekrar <em>hoş geldiniz</em></h1>
        <p className="admin-login-description">{brandName} içerik paneline yalnızca Discord hesabınızla giriş yapın.</p>
        {error && <p className="admin-login-error" role="alert">{error}</p>}
        <button
          className="admin-discord-button"
          type="button"
          disabled={loading}
          onClick={() => void onSignIn()}
        >
          <Icon name="discord" />
          {loading ? "Discord'a bağlanılıyor..." : "Discord ile giriş yap"}
          </button>
        <p className="admin-login-footnote">Yalnızca yetki listesine eklenen Discord hesapları yönetim paneline erişebilir.</p>
        <a className="admin-login-back" href="#/"><Icon name="arrowLeft" /> Siteye dön</a>
      </section>
    </main>
  );
}

function AdminAccessDenied({
  email,
  error,
  onSignOut
}: {
  email: string | null;
  error: string | null;
  onSignOut: () => Promise<void>;
}) {
  return (
    <main className="admin-login-shell">
      <section className="admin-login-card">
        <p className="admin-login-eyebrow">YÖNETİCİ ERİŞİMİ</p>
        <h1>Yetki <em>gerekli</em></h1>
        <p className="admin-login-description">
          {email ? `${email} Discord hesabı` : "Bu Discord hesabı"} ile giriş yapıldı ancak içerik yönetimi izni tanımlanmamış.
        </p>
        {error && <p className="admin-login-error" role="alert">{error}</p>}
        <button className="admin-discord-button" type="button" onClick={() => void onSignOut()}>Çıkış yap</button>
        <a className="admin-login-back" href="#/"><Icon name="arrowLeft" /> Siteye dön</a>
      </section>
    </main>
  );
}

export default function AdminPage({
  content,
  saveState,
  storageWarning,
  storageError,
  isSupabaseConfigured,
  authLoading,
  authEmail,
  authUserId,
  authError,
  isAuthenticated,
  isAuthorizedAdmin,
  remoteContentLoading,
  registeredUsers,
  personnelAccessUserIds,
  userDirectoryLoading,
  userDirectoryError,
  pendingPersonnelUserId,
  onChange,
  onSave,
  onReset,
  onImport,
  onSignIn,
  onSignOut,
  onRefreshUserDirectory,
  onPersonnelAccessChange
}: AdminPageProps) {
  const [activeSection, setActiveSection] = useState<AdminSectionKey>("site");
  const [search, setSearch] = useState("");
  const [importError, setImportError] = useState("");
  const importInput = useRef<HTMLInputElement>(null);
  const activeSectionInfo = sectionNavigation.find((section) => section.key === activeSection) ?? sectionNavigation[0];
  const isContentSection = activeSection !== "users" && activeSection !== "reports" && activeSection !== "applications" && activeSection !== "announcements";

  if (isSupabaseConfigured && (authLoading || remoteContentLoading)) {
    return (
      <main className="admin-login-shell">
        <section className="admin-login-card admin-login-loading">
          <span className="admin-brand-mark">N</span>
          <p>Supabase oturumu ve site içeriği yükleniyor...</p>
        </section>
      </main>
    );
  }

  if (isSupabaseConfigured && !isAuthenticated) {
    return <AdminLogin brandName={content.site.brandName} loading={authLoading} error={authError} onSignIn={onSignIn} />;
  }

  if (isSupabaseConfigured && !isAuthorizedAdmin) {
    return <AdminAccessDenied email={authEmail} error={authError} onSignOut={onSignOut} />;
  }

  const exportContent = () => {
    const file = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lapd-site-content.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importContent = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      onImport(parseSiteContent(await file.text()));
      setImportError("");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Yedek dosyası okunamadı.");
    } finally {
      event.target.value = "";
    }
  };

  const resetContent = () => {
    if (window.confirm("Tüm site içeriği başlangıç değerlerine döndürülsün mü? Bu işlem bu tarayıcıdaki düzenlemeleri siler.")) {
      onReset();
      setSearch("");
      setActiveSection("site");
    }
  };

  return (
    <main className="admin-app">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="#/">
          <span className="admin-brand-mark">N</span>
          <span><strong>Newton<span>CMS</span></strong><small>CONTROL CENTER</small></span>
        </a>
        <div className="admin-workspace">
          <span className="admin-workspace-icon"><Icon name="shield" /></span>
          <span><strong>Newton Street</strong><small>Website workspace</small></span>
          <span className="admin-workspace-more"><Icon name="chevronDown" /></span>
        </div>
        <p className="admin-nav-label">YÖNETİM MERKEZİ</p>
        <nav className="admin-section-nav" aria-label="İçerik bölümleri">
          {sectionNavigation.map((section) => (
            <button
              className={activeSection === section.key ? "active" : ""}
              key={section.key}
              type="button"
              aria-label={section.label}
              title={section.label}
              onClick={() => {
                setActiveSection(section.key);
                setSearch("");
              }}
            >
              <span className="admin-nav-icon"><Icon name={section.icon} /></span>
              <span className="admin-nav-copy"><strong>{section.label}</strong><small>{section.description}</small></span>
              <span className="admin-nav-chevron"><Icon name="chevronRight" /></span>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-setup-note">
            <span className="admin-note-icon"><Icon name="sparkles" /></span>
            <strong>{isSupabaseConfigured ? "Supabase Auth" : "Yerel hazırlık modu"}</strong>
            <p>{isSupabaseConfigured ? "İçerik düzenleme için yönetici oturumu açık." : "Supabase bilgileri eklenene kadar içerik bu tarayıcıya kaydedilir."}</p>
          </div>
          <a href="#/" className="admin-back-link"><Icon name="arrowLeft" /> Siteye dön</a>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Workspace</span><b>/</b><strong>{activeSectionInfo.label}</strong>
          </div>
          <div className="admin-top-actions">
            {isContentSection && (
              <span className={`admin-save-indicator ${saveState}`}>
                <Icon name="circle" className="admin-save-dot" />{saveState === "error"
                  ? "Kayıt hatası"
                  : saveState === "saving"
                    ? "Kaydediliyor"
                    : saveState === "saved"
                      ? isSupabaseConfigured ? "Supabase'e kaydedildi" : "Tarayıcıya kaydedildi"
                      : isSupabaseConfigured ? "Supabase hazır" : "Kayda hazır"}
              </span>
            )}
            {authEmail && (
              <>
                <span className="admin-account-email">{authEmail}</span>
                <button className="admin-signout-button" type="button" onClick={() => void onSignOut()}>Çıkış</button>
              </>
            )}
            <a href="#/" className="admin-preview-button" target="_blank" rel="noreferrer"><Icon name="arrowUpRight" /> <span>Siteyi görüntüle</span></a>
            {isContentSection && (
              <button className="admin-save-button" type="button" onClick={onSave}>Değişiklikleri kaydet</button>
            )}
          </div>
        </header>

        <div className="admin-page-content">
          <section className="admin-welcome">
            <div>
              <p className="admin-eyebrow"><span /> WEBSITE CONTENT STUDIO</p>
              <h1>İçerik <em>kontrol merkezi</em></h1>
              <p>Site genelindeki metinleri, kartları, formları, personel kayıtlarını ve tema renklerini tek yerden yönetin.</p>
            </div>
            <div className="admin-welcome-mark"><Icon name="sparkles" /></div>
          </section>

          <section className="admin-metrics">
            <article><span>YÖNETİLEN ALAN</span><strong>{sectionNavigation.length.toString().padStart(2, "0")}<small> bölüm</small></strong><Icon name="layers" /></article>
            <article><span>KAYIT YÖNTEMİ</span><strong>{isSupabaseConfigured ? "Supabase" : "Yerel"}<small>{isSupabaseConfigured ? " içerik" : " tarayıcı"}</small></strong><Icon name="database" /></article>
            <article><span>GÜVENLİK DURUMU</span><strong>{isSupabaseConfigured ? "Auth" : "Hazırlık"}<small>{isSupabaseConfigured ? " korumalı" : " modu"}</small></strong><Icon name="shield" /></article>
          </section>

          <section className="admin-editor-panel">
            <header className="admin-editor-header">
              <div>
                <span className="admin-editor-kicker"><Icon name={activeSectionInfo.icon} /> / {isContentSection ? "İÇERİK ALANI" : "PERSONEL OPERASYONLARI"}</span>
                <h2>{activeSectionInfo.label}</h2>
                <p>{activeSection === "users"
                  ? "Discord hesaplarını görüntüleyin ve personel erişim izinlerini yönetin."
                  : activeSection === "reports" || activeSection === "applications" || activeSection === "announcements"
                    ? activeSectionInfo.description
                    : `${activeSectionInfo.description} · Değişiklikler otomatik olarak ${isSupabaseConfigured ? "Supabase'e" : "tarayıcıya"} kaydedilir.`}</p>
              </div>
              <div className="admin-editor-tools">
                {isContentSection && (
                  <>
                    <label className="admin-editor-search">
                      <Icon name="search" />
                      <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Bu bölümde alan ara..."
                      />
                    </label>
                    <button type="button" className="admin-tool-button" onClick={exportContent}><Icon name="download" /> <span>Yedekle</span></button>
                    <button type="button" className="admin-tool-button" onClick={() => importInput.current?.click()}><Icon name="upload" /> <span>Yedeği yükle</span></button>
                    <input
                      ref={importInput}
                      className="admin-hidden-input"
                      type="file"
                      accept="application/json,.json"
                      onChange={importContent}
                    />
                  </>
                )}
              </div>
            </header>

            {isContentSection && (storageWarning || storageError || importError || !isSupabaseConfigured) && (
              <div className="admin-alert" role="alert">
                <strong>İşlem uyarısı</strong>
                <span>{storageError || importError || (storageWarning ? `Kayıtlı veri okunamadı: ${storageWarning}` : "Supabase bağlantısı henüz ayarlanmamış; düzenlemeler yalnızca bu tarayıcıda saklanıyor.")}</span>
              </div>
            )}

            <div className="admin-form-content">
              {activeSection === "users" ? (
                <UserManagementPanel
                  isSupabaseConfigured={isSupabaseConfigured}
                  users={registeredUsers}
                  personnelAccessUserIds={personnelAccessUserIds}
                  loading={userDirectoryLoading}
                  error={userDirectoryError}
                  pendingUserId={pendingPersonnelUserId}
                  onRefresh={onRefreshUserDirectory}
                  onPersonnelAccessChange={onPersonnelAccessChange}
                />
              ) : activeSection === "reports" ? (
                <AdminReportsPanel isSupabaseConfigured={isSupabaseConfigured} users={registeredUsers} />
              ) : activeSection === "applications" ? (
                <AdminApplicationsPanel isSupabaseConfigured={isSupabaseConfigured} />
              ) : activeSection === "announcements" ? (
                <AdminAnnouncementPanel isSupabaseConfigured={isSupabaseConfigured} adminUserId={authUserId} />
              ) : (
                <>
                  <ContentField
                    name={activeSection}
                    value={content[activeSection]}
                    path={[activeSection]}
                    search={search}
                    medalCatalog={content.personnel.medalCatalog}
                    onChange={onChange}
                  />
                  {search && !includesSearch(content[activeSection], search.trim().toLocaleLowerCase("tr-TR")) && (
                    <p className="admin-no-match">Bu bölümde aramanızla eşleşen alan yok.</p>
                  )}
                </>
              )}
            </div>
            {isContentSection && (
              <footer className="admin-editor-footer">
                <p><span><Icon name="info" /></span> İçerik değişiklikleri yapılandırılmış kayıt yöntemine göre Supabase'e veya bu tarayıcıya kaydedilir.</p>
                <button type="button" className="admin-reset-button" onClick={resetContent}><Icon name="reset" /> Başlangıç içeriğine dön</button>
              </footer>
            )}
          </section>

          <footer className="admin-page-footer">
            <span>{DEFAULT_SITE_CONTENT.site.brandName} · CONTENT STUDIO</span>
            <a href="#/"><Icon name="arrowLeft" /> Genel siteye dön</a>
          </footer>
        </div>
      </div>
    </main>
  );
}
