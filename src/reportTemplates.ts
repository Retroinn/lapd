export type ReportFieldValue = string | string[];
export type ReportFieldType = "text" | "textarea" | "date" | "datetime-local" | "time" | "email" | "tel" | "number" | "select" | "checkbox-group";
export type PersonnelReportType = "use_of_force" | "investigation" | "collision" | "arrest" | "incident" | "death" | "statement" | "activity" | "shift";
export type ReportTemplateType = Exclude<PersonnelReportType, "activity" | "shift">;

export interface ReportField {
  key: string;
  label: string;
  type?: ReportFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
}

export interface ReportSection {
  title: string;
  fields: ReportField[];
}

export interface ReportTemplate {
  type: ReportTemplateType;
  label: string;
  description: string;
  sections: ReportSection[];
}

export const reportTemplates: ReportTemplate[] = [
  {
    type: "use_of_force",
    label: "Güç Kullanım Raporu",
    description: "Güç kullanımı olayına ilişkin personel ve olay bilgileri",
    sections: [
      {
        title: "Rapor ve olay bilgileri",
        fields: [
          { key: "report_number", label: "Rapor / DR numarası", required: true },
          { key: "incident_date", label: "Olay tarihi ve saati", type: "datetime-local", required: true },
          { key: "incident_location", label: "Olay yeri", required: true },
          { key: "unit", label: "Birim / bölge" },
          { key: "reporting_officers", label: "Raporlayan memur(lar) ve sicil numaraları", type: "textarea" },
          { key: "supervisor", label: "Bildirim yapılan amir / zaman" }
        ]
      },
      {
        title: "Kişi ve güç kullanımı",
        fields: [
          { key: "involved_person", label: "İlgili kişi / şüpheli bilgileri" },
          { key: "reason_for_contact", label: "Temasın nedeni", type: "textarea", required: true },
          {
            key: "force_types",
            label: "Güç kullanımı türü",
            type: "checkbox-group",
            options: ["Fiziksel güç", "Daha az öldürücü araç", "Ateşli silah gösterimi / kullanımı", "Diğer"]
          },
          { key: "force_description", label: "Kullanılan güç ve olay sırası", type: "textarea", required: true },
          { key: "subject_response", label: "İlgili kişinin tepkisi", type: "textarea" },
          { key: "injuries_and_medical", label: "Yaralanma / sağlık müdahalesi", type: "textarea" },
          { key: "evidence", label: "Delil, fotoğraf veya video bilgileri", type: "textarea" },
          { key: "witnesses", label: "Tanıklar ve iletişim bilgileri", type: "textarea" },
          { key: "narrative", label: "Ayrıntılı olay anlatımı", type: "textarea", required: true }
        ]
      },
      {
        title: "İnceleme ve onay",
        fields: [
          { key: "related_reports", label: "Bağlantılı raporlar" },
          { key: "reviewing_supervisor", label: "İnceleyen amir / sicil numarası" },
          { key: "review_notes", label: "Amir notları", type: "textarea" },
          { key: "officer_signature", label: "Raporlayan personel imzası / tarih" }
        ]
      }
    ]
  },
  {
    type: "investigation",
    label: "Soruşturma Raporu",
    description: "LARP dosyasındaki investigative report şablonu",
    sections: [
      {
        title: "Rapor bilgileri",
        fields: [
          { key: "page_number", label: "Sayfa bilgisi" },
          { key: "report_date", label: "Rapor tarihi", type: "date", required: true },
          { key: "ucr_code", label: "UCR kodu / olay türü" },
          { key: "prepared_by", label: "Raporu hazırlayan", required: true }
        ]
      },
      {
        title: "Vaka eleme faktörleri",
        fields: [
          {
            key: "screening_factors",
            label: "Uygun olan faktörleri seçin",
            type: "checkbox-group",
            options: [
              "Şüpheli / araç görülmedi",
              "Parmak izi veya diğer delil bulunamadı",
              "Suç modu belirgin değil",
              "Maddi zarar 5.000 doların altında",
              "Mağdura ciddi yaralanma yok",
              "Sadece bir mağdur var"
            ]
          }
        ]
      },
      {
        title: "Mağdur bilgileri",
        fields: [
          { key: "victim_name", label: "Soyadı, adı, ikinci adı" },
          { key: "victim_gender", label: "Cinsiyet" },
          { key: "victim_height", label: "Boy" },
          { key: "victim_weight", label: "Kilo" },
          { key: "victim_race", label: "Irk" },
          { key: "victim_address", label: "Adres" },
          { key: "victim_phone", label: "Telefon", type: "tel" },
          { key: "victim_email", label: "E-posta adresi", type: "email" },
          { key: "victim_cellphone", label: "Cep telefonu", type: "tel" },
          { key: "victim_occupation", label: "Meslek" }
        ]
      },
      {
        title: "Olay / premises bilgileri",
        fields: [
          { key: "method", label: "Yöntem" },
          { key: "tools", label: "Kullanılan araç / aletler" },
          { key: "incident_location", label: "Olay yeri" },
          { key: "incident_datetime", label: "Olay tarihi ve saati", type: "datetime-local" },
          { key: "reported_datetime", label: "Polise bildirilme tarihi ve saati", type: "datetime-local" }
        ]
      },
      {
        title: "Çalınan / kaybolan / hasar gören mallar",
        fields: [
          { key: "stolen_or_lost", label: "Çalınan / kaybolan mallar ve değer ($)", type: "textarea" },
          { key: "recovered_property", label: "Geri alınan mallar ve değer ($)", type: "textarea" },
          { key: "estimated_damage", label: "Tahmini hasar (yangın / vandalizm, $)" },
          { key: "victim_vehicle", label: "Mağdurun aracı (yıl, marka, tip, renk, plaka)", type: "textarea" },
          { key: "persons_notified", label: "Bildirilen kişiler (kişi ve birim)", type: "textarea" },
          { key: "related_reports", label: "Bağlantılı raporlar (tür ve DR numarası)", type: "textarea" }
        ]
      },
      {
        title: "Raporu düzenleyen personel",
        fields: [
          { key: "officer_name", label: "İsim, soyisim" },
          { key: "badge_number", label: "Sicil numarası" },
          { key: "unit_detail", label: "Birim / detay" },
          { key: "completed_by", label: "Raporu dolduran kişi" },
          { key: "signature", label: "İmza" }
        ]
      }
    ]
  },
  {
    type: "collision",
    label: "Kaza Raporu",
    description: "LARP dosyasındaki traffic collision report şablonu",
    sections: [
      {
        title: "Rapor ve kaza bilgileri",
        fields: [
          { key: "report_date", label: "Rapor tarihi", type: "date", required: true },
          { key: "dr_number", label: "DR numarası", required: true },
          { key: "collision_datetime", label: "Kaza tarihi ve saati", type: "datetime-local", required: true },
          { key: "collision_location", label: "Kaza olay yeri", required: true },
          { key: "unit_area", label: "Birim / bölge" },
          { key: "weather", label: "Hava şartları" },
          { key: "lighting", label: "Işıklandırma durumu" },
          { key: "road_conditions", label: "Yol şartları" },
          { key: "speed_limit", label: "Hız limiti (MPH)", type: "number" },
          {
            key: "collision_type",
            label: "Kaza türü",
            type: "checkbox-group",
            options: ["Sadece maddi hasar", "Yaralanma", "Ölüm", "Vurup kaçma"]
          }
        ]
      },
      {
        title: "Araç 1",
        fields: [
          { key: "vehicle_1_driver", label: "Sürücü adı" },
          { key: "vehicle_1_license", label: "Ehliyet numarası" },
          { key: "vehicle_1_state", label: "Eyalet" },
          { key: "vehicle_1_address", label: "Adres" },
          { key: "vehicle_1_description", label: "Araç yılı / markası / modeli" },
          { key: "vehicle_1_plate", label: "Plaka bilgisi" },
          { key: "vehicle_1_color", label: "Araç rengi" },
          { key: "vehicle_1_owner", label: "Araç sahibi (farklı ise)" },
          {
            key: "vehicle_1_injuries",
            label: "Yaralanmalar (Araç 1)",
            type: "checkbox-group",
            options: ["Yok / N/A", "Sadece ağrı şikayeti", "Hafif yaralanma", "Ciddi yaralanma", "Ölüm"]
          }
        ]
      },
      {
        title: "Araç 2",
        fields: [
          { key: "vehicle_2_driver", label: "Sürücü adı" },
          { key: "vehicle_2_license", label: "Ehliyet numarası" },
          { key: "vehicle_2_state", label: "Eyalet" },
          { key: "vehicle_2_address", label: "Adres" },
          { key: "vehicle_2_description", label: "Araç yılı / markası / modeli" },
          { key: "vehicle_2_plate", label: "Plaka bilgisi" },
          { key: "vehicle_2_color", label: "Araç rengi" },
          { key: "vehicle_2_owner", label: "Araç sahibi (farklı ise)" },
          {
            key: "vehicle_2_injuries",
            label: "Yaralanmalar (Araç 2)",
            type: "checkbox-group",
            options: ["Yok / N/A", "Sadece ağrı şikayeti", "Hafif yaralanma", "Ciddi yaralanma", "Ölüm"]
          }
        ]
      },
      {
        title: "Diğer kişiler ve olay değerlendirmesi",
        fields: [
          { key: "other_road_users", label: "Diğer araçlar / yayalar / bisikletliler", type: "textarea" },
          { key: "primary_cause", label: "Birincil kaza sebebi" },
          { key: "collision_narrative", label: "Olay açıklaması", type: "textarea", required: true },
          { key: "victim_contact", label: "Mağdur: isim ve telefon", type: "textarea" },
          { key: "evidence_collected", label: "Kanıt / fotoğraf alındı mı?", type: "select", options: ["Belirtilmedi", "Evet", "Hayır"] }
        ]
      },
      {
        title: "Raporu dolduran memur",
        fields: [
          { key: "officer_name", label: "Soyadı, adı, ikinci adı" },
          { key: "badge_number", label: "Rozet numarası" },
          { key: "unit_area", label: "Birim / bölge" },
          { key: "signature", label: "İmza" },
          { key: "officer_report_date", label: "Tarih", type: "date" }
        ]
      }
    ]
  },
  {
    type: "arrest",
    label: "Tutuklama Raporu",
    description: "LARP dosyasındaki arrest report şablonu",
    sections: [
      {
        title: "Rapor bilgileri",
        fields: [
          { key: "page_number", label: "Sayfa bilgisi" },
          { key: "report_date", label: "Rapor tarihi", type: "date", required: true },
          { key: "dr_number", label: "DR numarası", required: true },
          { key: "arrest_type", label: "Rapor türü", type: "select", options: ["Felony Arrest", "Misdemeanor Arrest", "Diğer"] }
        ]
      },
      {
        title: "Tutuklanan kişi bilgileri",
        fields: [
          { key: "arrestee_name", label: "Soyadı, adı, ikinci adı", required: true },
          { key: "arrestee_age", label: "Yaş", type: "number" },
          { key: "arrestee_gender", label: "Cinsiyet" },
          { key: "arrestee_height", label: "Boy" },
          { key: "arrestee_weight", label: "Kilo" },
          { key: "arrestee_race", label: "Irk" },
          { key: "arrestee_address", label: "Adres" },
          { key: "arrestee_phone", label: "Telefon", type: "tel" },
          { key: "arrestee_email", label: "E-posta adresi", type: "email" },
          { key: "arrestee_cellphone", label: "Cep telefonu", type: "tel" },
          { key: "arrestee_occupation", label: "Meslek" }
        ]
      },
      {
        title: "Tutuklama bilgileri",
        fields: [
          { key: "arrest_datetime", label: "Tutuklama tarihi ve saati", type: "datetime-local", required: true },
          { key: "arrest_location", label: "Tutuklama bölgesi", required: true },
          { key: "division_unit", label: "Division / unit" },
          { key: "arresting_officers", label: "Tutuklamayı yapan memur(lar)", type: "textarea" },
          { key: "charges", label: "Cezalar ve suçlamalar", type: "textarea", required: true },
          { key: "arrest_reason", label: "Tutuklama sebebi", type: "textarea" },
          { key: "probable_cause", label: "Probable cause / olası neden", type: "textarea", required: true }
        ]
      },
      {
        title: "Haklar, eşya ve işlem",
        fields: [
          {
            key: "arrestee_rights",
            label: "Suçlu hakları / ifade durumu",
            type: "checkbox-group",
            options: ["Miranda hakları okundu ve anlaşıldı", "Waiver imzalandı", "İfade verdi", "İfade vermedi"]
          },
          { key: "property_taken", label: "Şüpheliden alınan özel eşyalar", type: "select", options: ["N/A", "Property taken"] },
          {
            key: "injuries",
            label: "Yaralanmalar / medikal sorunlar",
            type: "checkbox-group",
            options: ["Yaralanma yok", "Tutuklanan kişi yaralandı", "Memur yaralandı"]
          },
          {
            key: "transfer_status",
            label: "Transfer / işlem",
            type: "checkbox-group",
            options: ["MDC'ye sevk", "Nezarethanede", "Serbest bırakıldı", "Diğer"]
          },
          { key: "processing_officer", label: "İşlemi yapan memur" },
          { key: "processing_time", label: "Saat", type: "time" }
        ]
      },
      {
        title: "Raporlayan memur(lar)",
        fields: [
          { key: "officer_name", label: "Soyadı, adı, ikinci adı" },
          { key: "badge_number", label: "Rozet numarası" },
          { key: "unit_area", label: "Birim / bölge" },
          { key: "signature", label: "İmza" },
          { key: "officer_report_date", label: "Tarih", type: "date" }
        ]
      }
    ]
  },
  {
    type: "incident",
    label: "Olay Raporu",
    description: "LARP dosyasındaki genel olay raporu şablonu",
    sections: [
      {
        title: "Olay kaydı",
        fields: [
          { key: "entered_by", label: "Giren personel", required: true },
          { key: "category", label: "Kategori", required: true },
          { key: "start_time", label: "Başlangıç", type: "datetime-local" },
          { key: "completion_time", label: "Tamamlanma", type: "datetime-local" },
          { key: "report_number", label: "Rapor numarası", required: true },
          { key: "incident_datetime", label: "Olay tarihi / saati", type: "datetime-local", required: true },
          { key: "incident_location", label: "Olay yeri", required: true },
          { key: "incident_type", label: "Olay türü", required: true },
          { key: "incident_summary", label: "Olay özeti / narrative", type: "textarea", required: true },
          { key: "involved_people", label: "İlgili şahıslar", type: "textarea" },
          { key: "witnesses", label: "Tanıklar", type: "textarea" },
          { key: "evidence", label: "Deliller", type: "textarea" }
        ]
      }
    ]
  },
  {
    type: "death",
    label: "Ölüm Raporu",
    description: "Ölüm olayı için ayrı personel rapor şablonu",
    sections: [
      {
        title: "Olay ve kayıt bilgileri",
        fields: [
          { key: "report_number", label: "Rapor / DR numarası", required: true },
          { key: "incident_datetime", label: "Bildirim / olay tarihi ve saati", type: "datetime-local", required: true },
          { key: "location", label: "Olay yeri", required: true },
          { key: "reporting_unit", label: "Birim / bölge" },
          { key: "responding_officers", label: "Olay yerine gelen personel", type: "textarea" },
          { key: "medical_personnel", label: "Sağlık personeli / kurum" }
        ]
      },
      {
        title: "Vefat eden kişi ve olay kaydı",
        fields: [
          { key: "deceased_name", label: "Soyadı, adı, ikinci adı" },
          { key: "deceased_age", label: "Yaş", type: "number" },
          { key: "deceased_contact", label: "Adres / iletişim bilgileri", type: "textarea" },
          { key: "found_datetime", label: "Bulunma tarihi ve saati", type: "datetime-local" },
          { key: "pronounced_datetime", label: "Tıbbi olarak teyit zamanı", type: "datetime-local" },
          { key: "circumstances", label: "Gözlemlenen koşullar ve olay özeti", type: "textarea", required: true },
          { key: "scene_evidence", label: "Olay yeri gözlemleri / deliller", type: "textarea" },
          { key: "notifications", label: "Bildirilen kurumlar / kişiler", type: "textarea" },
          { key: "related_reports", label: "Bağlantılı raporlar" }
        ]
      },
      {
        title: "Raporlayan personel",
        fields: [
          { key: "officer_name", label: "Soyadı, adı" },
          { key: "badge_number", label: "Sicil numarası" },
          { key: "signature", label: "İmza / tarih" }
        ]
      }
    ]
  },
  {
    type: "statement",
    label: "İfade Raporu",
    description: "İfade alma ve beyan kayıt şablonu",
    sections: [
      {
        title: "İfade ve dosya bilgileri",
        fields: [
          { key: "report_number", label: "Rapor / DR numarası", required: true },
          { key: "statement_datetime", label: "İfade tarihi ve saati", type: "datetime-local", required: true },
          { key: "statement_location", label: "İfade yeri", required: true },
          { key: "case_reference", label: "Bağlantılı olay / soruşturma numarası" },
          { key: "interviewing_officer", label: "İfadeyi alan memur" },
          { key: "badge_number", label: "Sicil numarası" },
          { key: "unit", label: "Birim / bölge" }
        ]
      },
      {
        title: "Beyanda bulunan kişi",
        fields: [
          { key: "person_name", label: "Soyadı, adı, ikinci adı", required: true },
          { key: "person_role", label: "Olaydaki rolü (tanık / mağdur / şüpheli vb.)" },
          { key: "person_contact", label: "Adres / telefon / e-posta", type: "textarea" },
          { key: "interpreter", label: "Tercüman bilgisi (varsa)" },
          { key: "recording", label: "Ses / görüntü kaydı", type: "select", options: ["Belirtilmedi", "Alındı", "Alınmadı"] }
        ]
      },
      {
        title: "İfade ve doğrulama",
        fields: [
          { key: "statement_text", label: "İfade metni", type: "textarea", required: true },
          { key: "witnesses", label: "Hazır bulunan tanıklar", type: "textarea" },
          { key: "evidence_references", label: "İlgili delil / ek referansları", type: "textarea" },
          { key: "person_signature", label: "Beyanda bulunan kişinin imzası / tarih" },
          { key: "officer_signature", label: "İfadeyi alan memurun imzası / tarih" }
        ]
      }
    ]
  }
];

