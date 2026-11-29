import type { Session } from "@supabase/supabase-js";
import Icon from "./Icon";
import type { SiteContent } from "./siteContent";

interface PersonnelLoginPageProps {
  content: SiteContent;
  isSupabaseConfigured: boolean;
  session: Session | null;
  isLoading: boolean;
  isAuthorized: boolean;
  error: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export default function PersonnelLoginPage({
  content,
  isSupabaseConfigured,
  session,
  isLoading,
  isAuthorized,
  error,
  onSignIn,
  onSignOut
}: PersonnelLoginPageProps) {
  const status = !isSupabaseConfigured
    ? "BAĞLANTI YAPILANDIRILMADI"
    : isLoading
      ? "KİMLİK DOĞRULANIYOR"
      : isAuthorized
        ? "PERSONEL ERİŞİMİ AÇIK"
        : session
          ? "YETKİ GEREKLİ"
          : "GÜVENLİ PERSONEL ERİŞİMİ";

  return (
    <main className="personnel-auth-page">
      <div className="personnel-auth-lights" aria-hidden="true" />
      <header className="personnel-auth-topbar">
        <a className="personnel-auth-brand" href="#/">
          <img src={content.site.logoUrl} alt="" />
          <span><strong>{content.site.brandName}</strong><small>PERSONNEL SERVICES</small></span>
        </a>
        <a className="personnel-auth-roster-link" href="#/personel">
          <Icon name="arrowLeft" /> Personel dizini
        </a>
      </header>

      <div className="personnel-auth-main">
        <section className="personnel-auth-intro">
          <p className="personnel-auth-kicker"><Icon name="shield" /> NEWTON STREET / SECURE ACCESS</p>
          <h1>Görev alanına<br /><em>güvenli geçiş.</em></h1>
          <p className="personnel-auth-lead">
            Mobil veri terminali ve personel kaynaklarına erişmek için kurumsal Discord hesabınla kimliğini doğrula.
          </p>

          <div className="personnel-auth-visual" aria-hidden="true">
            <div className="personnel-auth-orbit">
              <span className="personnel-auth-orbit-ring" />
              <span className="personnel-auth-orbit-core"><Icon name="shield" /></span>
              <span className="personnel-auth-orbit-signal"><Icon name="circle" /></span>
            </div>
            <div className="personnel-auth-visual-copy">
              <span>ACCESS PROTOCOL</span>
              <strong>IDENTITY <em>CHECK</em></strong>
              <small>PERSONNEL NETWORK · 01</small>
            </div>
            <span className="personnel-auth-visual-line" />
          </div>

          <div className="personnel-auth-features">
            <div><Icon name="discord" /><span><small>01 / IDENTITY</small><strong>Discord hesabı</strong></span></div>
            <div><Icon name="shield" /><span><small>02 / SECURITY</small><strong>Yetki kontrolü</strong></span></div>
            <div><Icon name="personnel" /><span><small>03 / ACCESS</small><strong>Personel ağı</strong></span></div>
          </div>
        </section>

        <section className="personnel-auth-card" aria-labelledby="personnel-auth-title">
          <header className="personnel-auth-card-header">
            <div className="personnel-auth-card-icon"><Icon name="personnel" /></div>
            <span className={`personnel-auth-status${isAuthorized ? " is-authorized" : ""}`}>
              <Icon name="circle" /> {status}
            </span>
          </header>

          {!session && !isLoading && (
            <>
              <p className="personnel-auth-eyebrow">PERSONNEL IDENTITY CHECK</p>
              <h2 id="personnel-auth-title">Personel<br /><em>oturumu</em></h2>
              <p className="personnel-auth-description">
                Devam ettiğinde Discord hesabın kontrol edilir. Yalnızca izin listesinde bulunan personel erişebilir.
              </p>
              {error && <p className="personnel-auth-error" role="alert">{error}</p>}
              {!isSupabaseConfigured && (
                <p className="personnel-auth-error" role="alert">Discord girişi için Supabase bağlantı ayarları gerekli.</p>
              )}
              <button
                className="personnel-auth-discord"
                type="button"
                disabled={!isSupabaseConfigured}
                onClick={() => void onSignIn()}
              >
                <Icon name="discord" /> Discord ile devam et <Icon name="arrowRight" />
              </button>
              <div className="personnel-auth-notice">
                <Icon name="info" />
                <p>Discord hesabın personel erişim listesiyle eşleştirilir. Giriş tek başına yetki vermez.</p>
              </div>
            </>
          )}

          {isLoading && (
            <div className="personnel-auth-wait">
              <Icon name="shield" />
              <h2 id="personnel-auth-title">Erişim<br /><em>doğrulanıyor</em></h2>
              <p>Discord kimliği ve personel yetkisi kontrol ediliyor.</p>
            </div>
          )}

          {session && !isLoading && !isAuthorized && (
            <div className="personnel-auth-denied">
              <p className="personnel-auth-eyebrow">ACCESS NOT GRANTED</p>
              <h2 id="personnel-auth-title">Yetkin<br /><em>bulunamadı.</em></h2>
              <p className="personnel-auth-description">
                {session.user.email ? `${session.user.email} hesabı` : "Discord hesabın"} doğrulandı ancak personel erişim listesinde bulunmuyor.
              </p>
              {error && <p className="personnel-auth-error" role="alert">{error}</p>}
              <button className="personnel-auth-secondary" type="button" onClick={() => void onSignOut()}>
                <Icon name="arrowLeft" /> Oturumu kapat
              </button>
            </div>
          )}

          {session && !isLoading && isAuthorized && (
            <div className="personnel-auth-approved">
              <p className="personnel-auth-eyebrow">ACCESS APPROVED</p>
              <h2 id="personnel-auth-title">Hoş geldin,<br /><em>personel.</em></h2>
              <p className="personnel-auth-description">
                Discord kimliğin doğrulandı ve personel erişimin onaylandı.
              </p>
              <a className="personnel-auth-discord" href="#/personel-paneli">
                Personel paneline geç <Icon name="arrowRight" />
              </a>
              <button className="personnel-auth-secondary" type="button" onClick={() => void onSignOut()}>
                <Icon name="arrowLeft" /> Oturumu kapat
              </button>
            </div>
          )}

          <footer className="personnel-auth-card-footer">
            <span>Newton Street</span><span>SECURE PERSONNEL NETWORK</span>
          </footer>
        </section>
      </div>

      <footer className="personnel-auth-footer">
        <span><Icon name="circle" /> AUTHENTICATION SERVICE</span>
        <span>{content.site.brandName} · Personnel Division</span>
        <a href="#/">Ana sayfa</a>
      </footer>
    </main>
  );
}
