import { createClient, type User } from "@supabase/supabase-js";
import type { PersonnelReportType, ReportFieldValue } from "./reportTemplates";
export type { PersonnelReportType } from "./reportTemplates";
import {
  parseSiteContent,
  type SiteContent
} from "./siteContent";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ??
  "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true
      }
    })
  : null;

export interface RegisteredUser {
  user_id: string;
  display_name: string;
  email: string | null;
  avatar_url: string | null;
  last_seen_at: string;
}

export interface AdminUserDirectory {
  users: RegisteredUser[];
  personnelAccessUserIds: string[];
}

export interface PersonnelReport {
  id: string;
  author_id: string;
  report_type: PersonnelReportType;
  title: string;
  details: string;
  form_data: Record<string, ReportFieldValue>;
  created_at: string;
}

export interface PersonnelMessage {
  id: string;
  sender_id: string;
  sender_display_name: string;
  sender_avatar_url: string | null;
  subject: string;
  body: string;
  created_at: string;
  is_announcement: boolean;
}

export interface PersonnelPortalData {
  reports: PersonnelReport[];
  messages: PersonnelMessage[];
  announcements: PersonnelMessage[];
}

export type ApplicationStatus = "pending" | "reviewing" | "accepted" | "rejected";

export interface ApplicationAnswerSnapshot {
  id: string;
  name: string;
  label: string;
  value: string;
}

export interface ApplicationSubmissionData {
  personal: Array<{ label: string; value: string }>;
  answers: ApplicationAnswerSnapshot[];
}

export interface ApplicationSubmission {
  id: string;
  category_key: string;
  category_label: string;
  applicant_name: string;
  discord_name: string;
  discord_id: string;
  application_data: ApplicationSubmissionData;
  status: ApplicationStatus;
  admin_note: string;
  created_at: string;
  updated_at: string;
}

export type NewApplicationSubmission = Omit<
  ApplicationSubmission,
  "id" | "status" | "admin_note" | "created_at" | "updated_at"
>;

function getUserMetadataString(user: User, keys: string[]): string | null {
  for (const key of keys) {
    const value = user.user_metadata[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

export async function registerCurrentUser(user: User): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const displayName =
    getUserMetadataString(user, ["global_name", "full_name", "name", "preferred_username", "username"]) ??
    user.email?.split("@")[0] ??
    "Discord kullanıcısı";
  const { error } = await supabase.from("site_users").upsert(
    {
      user_id: user.id,
      display_name: displayName,
      email: user.email ?? null,
      avatar_url: getUserMetadataString(user, ["avatar_url", "picture"]),
      last_seen_at: new Date().toISOString()
    },
    { onConflict: "user_id" }
  );

  if (error) throw new Error(`Kullanıcı profili kaydedilemedi: ${error.message}`);
}

export async function loadAdminUserDirectory(): Promise<AdminUserDirectory> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const [usersResult, accessResult] = await Promise.all([
    supabase
      .from("site_users")
      .select("user_id, display_name, email, avatar_url, last_seen_at")
      .order("last_seen_at", { ascending: false }),
    supabase.from("personnel_access").select("user_id")
  ]);

  if (usersResult.error) throw new Error(`Kullanıcı listesi yüklenemedi: ${usersResult.error.message}`);
  if (accessResult.error) throw new Error(`Personel izinleri yüklenemedi: ${accessResult.error.message}`);

  return {
    users: usersResult.data ?? [],
    personnelAccessUserIds: (accessResult.data ?? []).map(({ user_id }) => user_id)
  };
}

export async function setPersonnelAccess(userId: string, isAllowed: boolean): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  if (isAllowed) {
    const { error } = await supabase
      .from("personnel_access")
      .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
    if (error) throw new Error(`Personel yetkisi verilemedi: ${error.message}`);
    return;
  }

  const { error } = await supabase.from("personnel_access").delete().eq("user_id", userId);
  if (error) throw new Error(`Personel yetkisi kaldırılamadı: ${error.message}`);
}

export async function loadPersonnelPortalData(userId: string): Promise<PersonnelPortalData> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const [reportsResult, messages, announcements] = await Promise.all([
    supabase
      .from("personnel_reports")
      .select("id, author_id, report_type, title, details, form_data, created_at")
      .eq("author_id", userId)
      .order("created_at", { ascending: false })
      .limit(30),
    loadPersonnelMessages(),
    loadPersonnelAnnouncements()
  ]);

  if (reportsResult.error) throw new Error(`Raporlar yüklenemedi: ${reportsResult.error.message}`);

  return {
    reports: reportsResult.data ?? [],
    messages,
    announcements
  };
}

export async function loadPersonnelMessages(): Promise<PersonnelMessage[]> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("personnel_messages")
    .select("id, sender_id, sender_display_name, sender_avatar_url, subject, body, created_at, is_announcement")
    .eq("is_announcement", false)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error(`Kurum içi yazışmalar yüklenemedi: ${error.message}`);
  return data ?? [];
}

export async function loadPersonnelAnnouncements(): Promise<PersonnelMessage[]> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("personnel_messages")
    .select("id, sender_id, sender_display_name, sender_avatar_url, subject, body, created_at, is_announcement")
    .eq("is_announcement", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Yönetim duyuruları yüklenemedi: ${error.message}`);
  return data ?? [];
}

export async function loadAdminChatAnnouncements(): Promise<PersonnelMessage[]> {
  return loadPersonnelAnnouncements();
}

export async function deleteChatAnnouncement(announcementId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("personnel_messages")
    .delete()
    .eq("id", announcementId)
    .eq("is_announcement", true)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(`Duyuru kaldırılamadı: ${error.message}`);
  if (!data) throw new Error("Duyuru bulunamadı veya kaldırma yetkiniz yok.");
}

export async function loadAdminPersonnelReports(): Promise<PersonnelReport[]> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("personnel_reports")
    .select("id, author_id, report_type, title, details, form_data, created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Personel raporları yüklenemedi: ${error.message}`);
  return data ?? [];
}

export async function createApplicationSubmission(
  application: NewApplicationSubmission
): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { error } = await supabase.from("site_applications").insert({
    category_key: application.category_key.trim(),
    category_label: application.category_label.trim(),
    applicant_name: application.applicant_name.trim(),
    discord_name: application.discord_name.trim(),
    discord_id: application.discord_id.trim(),
    application_data: application.application_data
  });
  if (error) throw new Error(`Başvuru gönderilemedi: ${error.message}`);
}

export async function loadAdminApplications(): Promise<ApplicationSubmission[]> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("site_applications")
    .select("id, category_key, category_label, applicant_name, discord_name, discord_id, application_data, status, admin_note, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Başvurular yüklenemedi: ${error.message}`);
  return data ?? [];
}

export async function updateAdminApplication(
  applicationId: string,
  update: { status: ApplicationStatus; admin_note: string }
): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("site_applications")
    .update({
      status: update.status,
      admin_note: update.admin_note.trim(),
      updated_at: new Date().toISOString()
    })
    .eq("id", applicationId)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(`Başvuru güncellenemedi: ${error.message}`);
  if (!data) throw new Error("Başvuru bulunamadı veya güncelleme yetkiniz yok.");
}

export function subscribeToPersonnelMessages(
  userId: string,
  onMessage: () => void,
  onConnectionChange: (connected: boolean) => void,
  onError: (message: string) => void
): () => void {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const channel = supabase
    .channel(`personnel-chat-${userId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "personnel_messages" },
      onMessage
    )
    .subscribe((status, error) => {
      onConnectionChange(status === "SUBSCRIBED");
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        onError(`Canlı sohbet bağlantısı kurulamadı: ${error?.message ?? status}`);
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function createPersonnelReport(
  authorId: string,
  report: {
    report_type: PersonnelReportType;
    title: string;
    details: string;
    form_data: Record<string, ReportFieldValue>;
  }
): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { error } = await supabase.from("personnel_reports").insert({
    author_id: authorId,
    report_type: report.report_type,
    title: report.title.trim(),
    details: report.details.trim(),
    form_data: report.form_data
  });
  if (error) throw new Error(`Rapor gönderilemedi: ${error.message}`);
}

export async function sendPersonnelMessage(
  senderId: string,
  message: { body: string }
): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data: profile, error: profileError } = await supabase
    .from("site_users")
    .select("display_name, avatar_url")
    .eq("user_id", senderId)
    .maybeSingle();

  if (profileError) throw new Error(`Gönderici profili okunamadı: ${profileError.message}`);
  if (!profile) throw new Error("Gönderici profili henüz kaydedilmemiş. Sayfayı yenileyip tekrar deneyin.");

  const { error } = await supabase.from("personnel_messages").insert({
    sender_id: senderId,
    sender_display_name: profile.display_name,
    sender_avatar_url: profile.avatar_url,
    subject: "Genel personel sohbeti",
    body: message.body.trim()
  });
  if (error) throw new Error(`Mesaj gönderilemedi: ${error.message}`);
}

export async function sendChatAnnouncement(
  adminId: string,
  announcement: { subject: string; body: string }
): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data: profile, error: profileError } = await supabase
    .from("site_users")
    .select("display_name, avatar_url")
    .eq("user_id", adminId)
    .maybeSingle();

  if (profileError) throw new Error(`Yönetici profili okunamadı: ${profileError.message}`);
  if (!profile) throw new Error("Yönetici profili bulunamadı. Oturumu yenileyip tekrar deneyin.");

  const { error } = await supabase.from("personnel_messages").insert({
    sender_id: adminId,
    sender_display_name: profile.display_name,
    sender_avatar_url: profile.avatar_url,
    subject: announcement.subject.trim(),
    body: announcement.body.trim(),
    is_announcement: true
  });
  if (error) throw new Error(`Sohbet duyurusu gönderilemedi: ${error.message}`);
}

export async function loadRemoteSiteContent(): Promise<SiteContent | null> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("id", "main")
    .maybeSingle();

  if (error) throw new Error(`Supabase içeriği okunamadı: ${error.message}`);
  return data ? parseSiteContent(JSON.stringify(data.content)) : null;
}

export async function saveRemoteSiteContent(content: SiteContent): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { error } = await supabase
    .from("site_content")
    .upsert(
      { id: "main", content, updated_at: new Date().toISOString() },
      { onConflict: "id" }
    );

  if (error) throw new Error(`Supabase'e içerik kaydedilemedi: ${error.message}`);
}

export async function checkAdminAccess(): Promise<boolean> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("site_admins")
    .select("user_id")
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Yönetici yetkisi doğrulanamadı: ${error.message}`);
  return Boolean(data);
}

export async function checkPersonnelAccess(): Promise<boolean> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { data, error } = await supabase
    .from("personnel_access")
    .select("user_id")
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Personel yetkisi doğrulanamadı: ${error.message}`);
  return Boolean(data);
}

async function signInWithDiscord(returnPath: "admin" | "personnel"): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const callback = returnPath === "admin" ? "discord" : "personnel";
  const redirectTo = `${window.location.origin}${window.location.pathname}?oauth=${callback}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: { redirectTo }
  });

  if (error) throw new Error(`Discord ile giriş başlatılamadı: ${error.message}`);
}

export async function signInAdmin(): Promise<void> {
  await signInWithDiscord("admin");
}

export async function signInPersonnel(): Promise<void> {
  await signInWithDiscord("personnel");
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) throw new Error("Supabase henüz yapılandırılmadı.");

  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Oturum kapatılamadı: ${error.message}`);
}
