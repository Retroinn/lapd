import newtonLogo from "../assets/images/newton-street-logo.png";
import heroVehicle from "../assets/images/hero-patrol-vehicle.png";
import heroSecond from "../assets/images/2.png";
import heroThird from "../assets/images/3.png";
import medalImageUrls from "../medal.txt?raw";

export type LinkItem = {
  label: string;
  href: string;
};

export type Statistic = {
  value: string;
  label: string;
};

export type ServiceCard = {
  index: string;
  mark: string;
  title: string;
  description: string;
  href: string;
  action: string;
};

export type CitizenCard = {
  index: string;
  title: string;
  description: string;
  href: string;
};

export type LabelValue = {
  label: string;
  value: string;
};

export type PersonnelRecord = {
  id: string;
  initials: string;
  profileImageUrl: string;
  name: string;
  role: string;
  group: string;
  department: string;
  badge: string;
  active: boolean;
  certifications: string[];
  awards: MedalAward[];
};

export type MedalAward = {
  name: string;
  imageUrl: string;
};

export type MedalAsset = MedalAward;

export type FormField = {
  id: string;
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea";
  placeholder: string;
  required: boolean;
  options: string[];
};

export type ApplicationCategoryContent = {
  key: string;
  label: string;
  englishLabel: string;
  description: string;
  icon: string;
  questions: FormField[];
};

export interface SiteContent {
  site: {
    brandName: string;
    brandSubtitle: string;
    logoUrl: string;
    navigation: Array<LinkItem & { route: string }>;
    headerButtonLabel: string;
    headerButtonHref: string;
    footer: {
      tagline: string;
      description: string;
      columns: Array<{ title: string; links: LinkItem[] }>;
      contactTitle: string;
      adminLinkLabel: string;
      phone: string;
      phoneHref: string;
      email: string;
      address: string;
      addressHref: string;
      copyright: string;
      closingLinkLabel: string;
      closingLinkHref: string;
    };
    theme: {
      primary: string;
      highlight: string;
      policeRed: string;
      policeBlue: string;
    };
  };
  home: {
    hero: {
      kicker: string;
      title: string;
      highlight: string;
      lead: string;
      primaryLabel: string;
      primaryHref: string;
      secondaryLabel: string;
      secondaryHref: string;
      emblemUrl: string;
      slides: string[];
      stats: Statistic[];
    };
    intro: {
      eyebrow: string;
      title: string;
      highlight: string;
      paragraph: string;
      linkLabel: string;
      linkHref: string;
    };
    operations: {
      eyebrow: string;
      title: string;
      highlight: string;
      cards: ServiceCard[];
    };
    mission: {
      eyebrow: string;
      title: string;
      highlight: string;
      paragraph: string;
      imageLabel: string;
      imageUrl: string;
      stats: Statistic[];
    };
    citizenServices: {
      eyebrow: string;
      title: string;
      highlight: string;
      cards: CitizenCard[];
    };
    cta: {
      eyebrow: string;
      title: string;
      highlight: string;
      description: string;
      buttonLabel: string;
      buttonHref: string;
    };
  };
  about: {
    hero: { eyebrow: string; title: string; highlight: string };
    intro: {
      eyebrow: string;
      title: string;
      highlight: string;
      paragraphs: string[];
    };
    mission: {
      eyebrow: string;
      title: string;
      highlight: string;
      imageLabel: string;
      imageUrl: string;
      values: LabelValue[];
    };
  };
  units: {
    hero: { eyebrow: string; title: string; highlight: string };
    section: { eyebrow: string; title: string; highlight: string };
    cards: ServiceCard[];
    additionalCards: CitizenCard[];
  };
  services: {
    hero: { eyebrow: string; title: string; highlight: string };
    section: { eyebrow: string; title: string; highlight: string };
    cards: ServiceCard[];
  };
  personnel: {
    hero: { eyebrow: string; title: string; highlight: string; subtitle: string };
    searchPlaceholder: string;
    groupNames: string[];
    people: PersonnelRecord[];
    medalCatalog: MedalAsset[];
    labels: {
      total: string;
      active: string;
      units: string;
      groups: string;
      groupCount: string;
      status: string;
      unit: string;
      activeStatus: string;
      inactiveStatus: string;
      badgeCaption: string;
      cardOpen: string;
      certifications: string;
      awards: string;
      info: string;
      noCertifications: string;
      noAwards: string;
      searchEmpty: string;
    };
  };
  application: {
    hero: { eyebrow: string; title: string; highlight: string };
    intro: {
      eyebrow: string;
      title: string;
      highlight: string;
      description: string;
      steps: LabelValue[];
    };
    categories: ApplicationCategoryContent[];
    fields: FormField[];
    submitLabel: string;
    successMessage: string;
  };
  contact: {
    hero: { eyebrow: string; title: string; highlight: string };
    intro: {
      eyebrow: string;
      title: string;
      highlight: string;
      details: Array<LabelValue & { href: string }>;
    };
    discord: {
      eyebrow: string;
      title: string;
      description: string;
      buttonLabel: string;
      inviteUrl: string;
      setupHint: string;
    };
  };
}

function normalizeMedalImageUrl(url: string): string {
  return url.replace(/\/scale-to-width-down\/\d+(?=\?|$)/i, "");
}

const medalCatalog: MedalAsset[] = medalImageUrls
  .split(/\r?\n/)
  .map((url) => url.trim())
  .filter((url) => /^https?:\/\//i.test(url))
  .map((url, index) => {
    const fileName = url.match(/\/images\/[^/]+\/[^/]+\/([^/]+)\/revision/i)?.[1] ?? `Madalya ${index + 1}`;
    const name = decodeURIComponent(fileName)
      .replace(/\.(svg|png)$/i, "")
      .replace(/^LAPD-/i, "")
      .replace(/-/g, " ");
    return { name, imageUrl: normalizeMedalImageUrl(url) };
  });

export const DEFAULT_SITE_CONTENT: SiteContent = {
  site: {
    brandName: "LAPD Newton Street",
    brandSubtitle: "Los Angeles Polis Departmanı",
    logoUrl: newtonLogo,
    navigation: [
      { route: "/", label: "Ana Sayfa", href: "#/" },
      { route: "/hakkimizda", label: "Hakkımızda", href: "#/hakkimizda" },
      { route: "/personel", label: "Personeller", href: "#/personel" },
      { route: "/birimler", label: "Aktif Birimler", href: "#/birimler" },
      { route: "/hizmetler", label: "Vatandaş Hizmetleri", href: "#/hizmetler" },
      { route: "/basvuru", label: "Başvurular", href: "#/basvuru" },
      { route: "/iletisim", label: "İletişim", href: "#/iletisim" }
    ],
    headerButtonLabel: "Personel Girişi",
    headerButtonHref: "#/personel-giris",
    footer: {
      tagline: "Koru & Hizmet Et",
      description: "Şehrin güvenliği, toplumsal vicdanın ortak sorumluluğudur.",
      columns: [
        {
          title: "Kurumsal",
          links: [
            { label: "Hakkımızda", href: "#/hakkimizda" },
            { label: "Birimler", href: "#/birimler" },
            { label: "Kadromuz", href: "#/personel" }
          ]
        },
        {
          title: "Hizmetler",
          links: [
            { label: "Vatandaş Hizmetleri", href: "#/hizmetler" },
            { label: "Başvuru", href: "#/basvuru" },
            { label: "İletişim", href: "#/iletisim" }
          ]
        }
      ],
      contactTitle: "İletişim",
      adminLinkLabel: "Yönetim Paneli",
      phone: "(323) 846-6547",
      phoneHref: "tel:+13238466547",
      email: "newtonstation@lapdhq.online",
      address: "3400 South Central Ave., Los Angeles, CA 90011",
      addressHref: "https://maps.google.com/?q=3400+South+Central+Ave.+Los+Angeles+CA+90011",
      copyright: "© 2026 LAPD Newton Street",
      closingLinkLabel: "Kurumsal",
      closingLinkHref: "#/hakkimizda"
    },
    theme: {
      primary: "#4dbe76",
      highlight: "#70d493",
      policeRed: "#e01d37",
      policeBlue: "#235bf2"
    }
  },
  home: {
    hero: {
      kicker: "LAPD Newton Street",
      title: "Koru &",
      highlight: "Hizmet Et",
      lead: "Şehrin her köşesinde gece gündüz görev başındayız. Eğitimli kadromuz, güçlü koordinasyonumuz ve topluma bağlı yaklaşımımızla güvenli bir gelecek için çalışıyoruz.",
      primaryLabel: "Aramıza Katıl",
      primaryHref: "#/basvuru",
      secondaryLabel: "Personellerimiz",
      secondaryHref: "#/personel",
      emblemUrl: "https://upload.wikimedia.org/wikipedia/commons/a/aa/Seal_of_the_Los_Angeles_Police_Department.png",
      slides: [heroVehicle, heroSecond, heroThird],
      stats: [
        { value: "7/24", label: "Şehir genelinde aktif görev" },
        { value: "06", label: "Uzman operasyon birimi" },
        { value: "112", label: "Başvuru ve acil iletişim" }
      ]
    },
    intro: {
      eyebrow: "Kurumsal",
      title: "Hizmetin",
      highlight: "merkezinde insan.",
      paragraph: "LAPD Newton Street; önleyici güvenlik, hızlı müdahale ve toplumsal dayanışmayı tek bir hizmet anlayışında birleştirir.",
      linkLabel: "Birimleri keşfet",
      linkHref: "#/birimler"
    },
    operations: {
      eyebrow: "Operasyonel yapı",
      title: "Aktif",
      highlight: "organizasyon",
      cards: [
        { index: "01", mark: "shield", title: "Saha Operasyonları", description: "Şehir içinde görünür, hızlı ve koordineli saha görevi.", href: "#/birimler", action: "İncele" },
        { index: "02", mark: "investigation", title: "Kriminal İnceleme", description: "Suç soruşturma, delil analizi ve güvenlik istihbaratı.", href: "#/birimler", action: "İncele" },
        { index: "03", mark: "traffic", title: "Trafik Güvenliği", description: "Trafik düzeni, yol güvenliği ve mobil denetim.", href: "#/birimler", action: "İncele" }
      ]
    },
    mission: {
      eyebrow: "Görev odağımız",
      title: "Planlı. Hazır.",
      highlight: "Birlikte.",
      paragraph: "Veri temelli saha planlaması, düzenli eğitim ve güçlü koordinasyonla her olaya hızlı ve dengeli biçimde karşılık veririz.",
      imageLabel: "Aktif saha ekibi",
      imageUrl: "",
      stats: [
        { value: "16", label: "Bölge ekibi" },
        { value: "08", label: "Uzman birim" },
        { value: "<4 DK", label: "Ortalama yanıt" }
      ]
    },
    citizenServices: {
      eyebrow: "Vatandaş hizmetleri",
      title: "İhtiyacınız için",
      highlight: "doğru destek",
      cards: [
        { index: "01", title: "Bilgi Talebi", description: "Kurumsal bilgi ve yönlendirme", href: "#/hizmetler" },
        { index: "02", title: "Başvuru Süreci", description: "Departman fırsatları", href: "#/basvuru" },
        { index: "03", title: "Geri Bildirim", description: "Öneri ve iletişim", href: "#/iletisim" }
      ]
    },
    cta: {
      eyebrow: "Bir sonraki adımınız",
      title: "Şehrin güvenine",
      highlight: "katılmaya hazır mısınız?",
      description: "Disiplinli, dayanışmacı ve topluma hizmet etmeye hazır adayları bekliyoruz.",
      buttonLabel: "Başvuru Sürecini Başlat",
      buttonHref: "#/basvuru"
    }
  },
  about: {
    hero: { eyebrow: "Kurumsal", title: "Vizyon &", highlight: "Değerler" },
    intro: {
      eyebrow: "Biz kimiz",
      title: "Hizmetin",
      highlight: "merkezinde insan.",
      paragraphs: [
        "LAPD Newton Street; önleyici güvenlik, hızlı müdahale ve toplumsal dayanışmayı tek bir hizmet anlayışında birleştirir. Kadromuz; hukuka bağlı, şeffaf ve insan odaklı bir çalışma kültürüyle görevlendirilir.",
        "Eğitim, teknoloji ve vatandaşlarla iş birliği sayesinde şehirde karşılıklı güveni kalıcı hâle getiriyoruz."
      ]
    },
    mission: {
      eyebrow: "Temel ilkeler",
      title: "Net karar.",
      highlight: "Ortak sorumluluk.",
      imageLabel: "Kurumsal değerler",
      imageUrl: "",
      values: [
        { label: "Dürüstlük", value: "01" },
        { label: "Hesap Verebilirlik", value: "02" },
        { label: "Saygı", value: "03" },
        { label: "Profesyonellik", value: "04" }
      ]
    }
  },
  units: {
    hero: { eyebrow: "Operasyon", title: "Uzmanlık", highlight: "birimlerimiz" },
    section: { eyebrow: "Organizasyon", title: "Her görev için", highlight: "doğru ekip." },
    cards: [
      { index: "01", mark: "shield", title: "Saha Operasyonları", description: "Şehrin her noktasında görünür ve koordineli devriye hizmeti.", href: "#/iletisim", action: "İletişim" },
      { index: "02", mark: "investigation", title: "Kriminal İnceleme", description: "Olay analizi, delil inceleme ve soruşturma süreçleri.", href: "#/iletisim", action: "İletişim" },
      { index: "03", mark: "traffic", title: "Trafik Güvenliği", description: "Yol güvenliği, denetim ve mobil trafik koordinasyonu.", href: "#/iletisim", action: "İletişim" }
    ],
    additionalCards: [
      { index: "04", title: "Özel Müdahale", description: "Yüksek riskli operasyon desteği", href: "#/iletisim" },
      { index: "05", title: "Hava Destek", description: "Gözetim, takip ve arama", href: "#/iletisim" },
      { index: "06", title: "Toplum İlişkileri", description: "Bilgilendirme ve güven", href: "#/iletisim" }
    ]
  },
  services: {
    hero: { eyebrow: "Vatandaş hizmetleri", title: "İhtiyacınızın", highlight: "doğru noktası" },
    section: { eyebrow: "Dijital ve saha", title: "Size nasıl", highlight: "ulaşabiliriz?" },
    cards: [
      { index: "01", mark: "shield", title: "Bilgi Talebi", description: "Kurumsal bilgi, yönlendirme ve kayıt talepleri.", href: "#/iletisim", action: "İletişim" },
      { index: "02", mark: "investigation", title: "Başvuru Süreci", description: "Kadromuz ve gönüllü destek fırsatları.", href: "#/basvuru", action: "Başvur" },
      { index: "03", mark: "traffic", title: "Geri Bildirim", description: "Öneri, şikayet ve hizmet değerlendirmeleri.", href: "#/iletisim", action: "İletişim" }
    ]
  },
  personnel: {
    hero: {
      eyebrow: "Kadro Dizini · Kurumsal Kayıt",
      title: "Personel Sicil",
      highlight: "Listesi",
      subtitle: "Los Angeles Polis Departmanı — Personel ve Birim Yönetimi"
    },
    searchPlaceholder: "İsim, rütbe veya sicil numarası ara...",
    groupNames: ["Komuta Kademesi", "Birim Amirleri", "Uzman Personel"],
    people: [
      { id: "emre-duman", initials: "ED", profileImageUrl: "", name: "Emre Duman", role: "Müdür", group: "Komuta Kademesi", department: "Departman Yönetimi", badge: "NS-0101", active: true, certifications: [], awards: [] },
      { id: "seda-kaya", initials: "SK", profileImageUrl: "", name: "Seda Kaya", role: "Operasyon Şefi", group: "Birim Amirleri", department: "Saha Operasyonları", badge: "NS-0214", active: true, certifications: [], awards: [] },
      { id: "mert-tan", initials: "MT", profileImageUrl: "", name: "Mert Tan", role: "İletişim Lideri", group: "Uzman Personel", department: "İletişim Birimi", badge: "NS-0348", active: true, certifications: [], awards: [] },
      { id: "ece-arslan", initials: "EA", profileImageUrl: "", name: "Ece Arslan", role: "İnsan Kaynakları", group: "Uzman Personel", department: "Personel ve Eğitim", badge: "NS-0412", active: true, certifications: [], awards: [] }
    ],
    medalCatalog,
    labels: {
      total: "Toplam Personel",
      active: "Aktif Görev",
      units: "Görev Birimi",
      groups: "Rütbe Grubu",
      groupCount: "Personel",
      status: "Sicil Durumu",
      unit: "Görev Birimi",
      activeStatus: "Aktif Görev",
      inactiveStatus: "Pasif",
      badgeCaption: "Rütbe Rozeti",
      cardOpen: "Profili Gör",
      certifications: "Lisanslar & Sertifikalar",
      awards: "Nişanlar & Ödüller",
      info: "Personel Bilgileri",
      noCertifications: "Bu profil için kayıtlı sertifika bulunmuyor.",
      noAwards: "Bu profil için kayıtlı ödül bulunmuyor.",
      searchEmpty: "Aramanızla eşleşen personel bulunamadı."
    }
  },
  application: {
    hero: { eyebrow: "Başvuru", title: "Aramıza", highlight: "katılın" },
    intro: {
      eyebrow: "Departman fırsatı",
      title: "Başvuru",
      highlight: "formu",
      description: "Başvuru türünü seçin, bilgilerinizi paylaşın ve göndermeden önce yanıtlarınızı gözden geçirin.",
      steps: [
        { label: "Yaş ve Uygunluk", value: "01" },
        { label: "Eğitim ve Sağlık", value: "02" },
        { label: "İletişim Becerisi", value: "03" },
        { label: "Akademi Süreci", value: "04" }
      ]
    },
    categories: [
      {
        key: "officer",
        label: "Polis Memuru",
        englishLabel: "POLICE OFFICER",
        description: "Newton Street ekibine katılmak için personel başvurusu.",
        icon: "shield",
        questions: [
          { id: "officer-experience", name: "experience", label: "Polis rol yapma deneyiminiz", type: "textarea", placeholder: "Daha önceki deneyimlerinizi ve görevlerinizi açıklayın.", required: true, options: [] },
          { id: "officer-availability", name: "availability", label: "Haftalık müsaitlik", type: "select", placeholder: "Seçiniz...", required: true, options: ["1–3 saat", "4–7 saat", "8–12 saat", "12 saatten fazla"] },
          { id: "officer-microphone", name: "microphone", label: "Mikrofon durumunuz", type: "select", placeholder: "Seçiniz...", required: true, options: ["Mikrofonum var", "Mikrofonum yok"] },
          { id: "officer-unit", name: "preferred_unit", label: "İlgilendiğiniz birim", type: "select", placeholder: "Seçiniz...", required: true, options: ["Saha Operasyonları", "Kriminal İnceleme", "Trafik Güvenliği"] },
          { id: "officer-motivation", name: "motivation", label: "Neden LAPD Newton Street'e katılmak istiyorsunuz?", type: "textarea", placeholder: "Motivasyonunuzu ve ekibe katabileceklerinizi anlatın.", required: true, options: [] }
        ]
      },
      {
        key: "ride_along",
        label: "Ride-Along",
        englishLabel: "RIDE-ALONG",
        description: "Bir saha ekibiyle görev sürecini gözlemleme talebi.",
        icon: "globe",
        questions: [
          { id: "ride-date", name: "visit_date", label: "Tercih ettiğiniz tarih", type: "date", placeholder: "", required: true, options: [] },
          { id: "ride-unit", name: "preferred_unit", label: "İlgilendiğiniz birim", type: "select", placeholder: "Seçiniz...", required: true, options: ["Saha Operasyonları", "Kriminal İnceleme", "Trafik Güvenliği"] },
          { id: "ride-purpose", name: "ride_purpose", label: "Katılım amacınız", type: "textarea", placeholder: "Ride-Along deneyiminden beklentinizi açıklayın.", required: true, options: [] },
          { id: "ride-hours", name: "availability", label: "Uygun olduğunuz saatler", type: "text", placeholder: "Örn. Hafta içi 18.00 sonrası", required: true, options: [] }
        ]
      },
      {
        key: "commendation",
        label: "Övgü Formu",
        englishLabel: "COMMENDATION",
        description: "Örnek hizmet gösteren bir personel için takdir bildirimi.",
        icon: "star",
        questions: [
          { id: "commendation-officer", name: "officer_name", label: "Takdir etmek istediğiniz personel", type: "text", placeholder: "Personelin adı veya sicil numarası", required: true, options: [] },
          { id: "commendation-date", name: "incident_date", label: "Olay tarihi", type: "date", placeholder: "", required: true, options: [] },
          { id: "commendation-location", name: "incident_location", label: "Olay yeri", type: "text", placeholder: "Şehir, bölge veya olay adresi", required: true, options: [] },
          { id: "commendation-details", name: "commendation_details", label: "Takdir gerekçesi", type: "textarea", placeholder: "Personelin davranışını ve olayın detaylarını anlatın.", required: true, options: [] }
        ]
      },
      {
        key: "complaint",
        label: "Şikâyet Formu",
        englishLabel: "COMPLAINT",
        description: "Personel veya hizmet hakkında inceleme talebi.",
        icon: "info",
        questions: [
          { id: "complaint-officer", name: "officer_name", label: "İlgili personel (biliyorsanız)", type: "text", placeholder: "Ad, sicil numarası veya birim", required: false, options: [] },
          { id: "complaint-date", name: "incident_date", label: "Olay tarihi", type: "date", placeholder: "", required: false, options: [] },
          { id: "complaint-location", name: "incident_location", label: "Olay yeri", type: "text", placeholder: "Şehir, bölge veya olay adresi", required: false, options: [] },
          { id: "complaint-details", name: "complaint_details", label: "Şikâyet açıklaması", type: "textarea", placeholder: "Olayı ve inceleme talebinizi açıkça anlatın.", required: true, options: [] }
        ]
      }
    ],
    fields: [
      { id: "application-name", name: "name", label: "Ad Soyad", type: "text", placeholder: "Adınız ve soyadınız", required: true, options: [] },
      { id: "application-interest", name: "interest", label: "İlgi Alanı", type: "select", placeholder: "", required: false, options: ["Saha Operasyonları", "Kriminal İnceleme", "Trafik Güvenliği", "Toplum İlişkileri"] },
      { id: "application-message", name: "message", label: "Mesajınız", type: "textarea", placeholder: "Deneyiminizi ve ilginizi kısaca yazın", required: false, options: [] }
    ],
    submitLabel: "Başvuruyu Gönder",
    successMessage: "Başvuru formunuz tamamlandı."
  },
  contact: {
    hero: { eyebrow: "İletişim", title: "Bizimle", highlight: "iletişime geçin" },
    intro: {
      eyebrow: "Merkez",
      title: "Her zaman",
      highlight: "ulaşılabilir.",
      details: [
        { label: "Adres", value: "3400 South Central Ave., Los Angeles, CA 90011", href: "https://maps.google.com/?q=3400+South+Central+Ave.+Los+Angeles+CA+90011" },
        { label: "Telefon", value: "(323) 846-6547", href: "tel:+13238466547" },
        { label: "E-posta", value: "newtonstation@lapdhq.online", href: "mailto:newtonstation@lapdhq.online" },
        { label: "Çalışma Saatleri", value: "7/24", href: "" }
      ]
    },
    discord: {
      eyebrow: "LAPD NEWTON STREET COMMUNITY",
      title: "Discord topluluğumuza katılın",
      description: "Duyurular, destek ve toplulukla iletişim için Discord sunucumuza katılın.",
      buttonLabel: "Discord'a Katıl",
      inviteUrl: "",
      setupHint: "Davet bağlantısı henüz eklenmedi. Yönetim paneli > İletişim bölümünden Discord davet bağlantısını düzenleyin."
    }
  }
};

const STORAGE_KEY = "lapd-website-content-v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeWithDefaults(defaultValue: unknown, savedValue: unknown, path: string[] = []): unknown {
  if (Array.isArray(defaultValue)) {
    if (!Array.isArray(savedValue)) return defaultValue;
    const sample = defaultValue[0];
    if (path[path.length - 1] === "medalCatalog") {
      return savedValue.map((entry) => {
        const savedImageUrl = isRecord(entry) && typeof entry.imageUrl === "string"
          ? normalizeMedalImageUrl(entry.imageUrl)
          : null;
        const matchingDefault = savedImageUrl
          ? defaultValue.find((candidate) =>
              isRecord(candidate) &&
              typeof candidate.imageUrl === "string" &&
              normalizeMedalImageUrl(candidate.imageUrl) === savedImageUrl
            )
          : undefined;
        const matchingDefaultName = isRecord(matchingDefault) && typeof matchingDefault.name === "string"
          ? matchingDefault.name
          : null;
        const merged = mergeWithDefaults(matchingDefault ?? sample ?? { name: "", imageUrl: "" }, entry, path);
        if (isRecord(merged)) {
          return {
            ...merged,
            ...(typeof merged.imageUrl === "string" ? { imageUrl: normalizeMedalImageUrl(merged.imageUrl) } : {}),
            ...(matchingDefaultName && isRecord(entry) && typeof entry.name === "string" && /^Madalya \d+$/.test(entry.name)
              ? { name: matchingDefaultName }
              : {})
          };
        }
        return merged;
      });
    }
    if (path[path.length - 1] === "awards") {
      return savedValue.map((entry) => {
        const merged = typeof entry === "string"
          ? { name: entry, imageUrl: "" }
          : mergeWithDefaults({ name: "", imageUrl: "" }, entry, path);
        return isRecord(merged) && typeof merged.imageUrl === "string"
          ? { ...merged, imageUrl: normalizeMedalImageUrl(merged.imageUrl) }
          : merged;
      });
    }
    if (sample === undefined) return savedValue.filter((entry) => typeof entry === "string");
    return savedValue.map((entry) => mergeWithDefaults(sample, entry, path));
  }

  if (isRecord(defaultValue)) {
    if (!isRecord(savedValue)) return defaultValue;
    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, defaultEntry]) => [
        key,
        mergeWithDefaults(defaultEntry, savedValue[key], [...path, key])
      ])
    );
  }

  return typeof savedValue === typeof defaultValue ? savedValue : defaultValue;
}

export function getDefaultSiteContent(): SiteContent {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)) as SiteContent;
}

function migratePersonnelEntryTarget(content: SiteContent): SiteContent {
  if (content.site.headerButtonLabel !== "Personel Girişi" || content.site.headerButtonHref !== "#/personel") {
    return content;
  }

  return {
    ...content,
    site: { ...content.site, headerButtonHref: "#/personel-giris" }
  };
}

function migrateApplicationCopy(content: SiteContent): SiteContent {
  const previousDescription = "Bu demo sürümünde form yalnızca arayüz amacıyla hazırlanmıştır.";
  const previousSuccessMessage = "Başvurunuz görüntüleme amacıyla alındı.";
  const { application } = content;
  const description = application.intro.description === previousDescription
    ? DEFAULT_SITE_CONTENT.application.intro.description
    : application.intro.description;
  const successMessage = application.successMessage === previousSuccessMessage
    ? DEFAULT_SITE_CONTENT.application.successMessage
    : application.successMessage;

  if (description === application.intro.description && successMessage === application.successMessage) {
    return content;
  }

  return {
    ...content,
    application: {
      ...application,
      intro: { ...application.intro, description },
      successMessage
    }
  };
}

function migrateSiteNavigation(content: SiteContent): SiteContent {
  const { navigation } = content.site;
  if (navigation.some((link) => link.route === "/iletisim" || link.href === "#/iletisim")) {
    return content;
  }

  const contactLink = { route: "/iletisim", label: "İletişim", href: "#/iletisim" };
  const applicationIndex = navigation.findIndex((link) => link.route === "/basvuru" || link.href === "#/basvuru");
  const nextNavigation = [...navigation];
  nextNavigation.splice(applicationIndex < 0 ? nextNavigation.length : applicationIndex + 1, 0, contactLink);

  return {
    ...content,
    site: { ...content.site, navigation: nextNavigation }
  };
}

export function loadSiteContent(): { content: SiteContent; warning: string | null } {
  let saved: string | null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return {
      content: getDefaultSiteContent(),
      warning: error instanceof Error ? error.message : "Tarayıcı depolama alanı okunamadı."
    };
  }
  if (saved === null) return { content: getDefaultSiteContent(), warning: null };

  try {
    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) throw new Error("İçerik dosyası beklenen nesne biçiminde değil.");
    return {
      content: migrateSiteNavigation(migrateApplicationCopy(migratePersonnelEntryTarget(mergeWithDefaults(DEFAULT_SITE_CONTENT, parsed) as SiteContent))),
      warning: null
    };
  } catch (error) {
    return {
      content: getDefaultSiteContent(),
      warning: error instanceof Error ? error.message : "Kaydedilmiş içerik okunamadı."
    };
  }
}

export function saveSiteContent(content: SiteContent): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
}

export function parseSiteContent(json: string): SiteContent {
  const parsed: unknown = JSON.parse(json);
  if (!isRecord(parsed)) throw new Error("Yedek dosyası geçerli bir içerik nesnesi değil.");
  return migrateSiteNavigation(migrateApplicationCopy(migratePersonnelEntryTarget(mergeWithDefaults(DEFAULT_SITE_CONTENT, parsed) as SiteContent)));
}
