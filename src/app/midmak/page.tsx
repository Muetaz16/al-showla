"use client";

// "بودكاست مدماك" (Midmak Podcast) — Al-Showla's interactive engineering podcast.
// Styled with the official Midmak brand identity (earthy palette + logo from the brand guide).
// Layout inspired by podcast landing pages (hero + listen + episodes). Episodes are
// managed from the admin dashboard; nothing episode-related shows until one is published.

import { useState, useEffect } from "react";
import { useLang } from "@/lib/useLang";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { getMidmakEpisodes } from "@/app/cms-actions";
import { Compass, Layers, Wrench, Mic, Leaf, GraduationCap, MessageCircle, Headphones, Play, AtSign } from "lucide-react";

type Lang = "ar" | "en" | "tr";

// ── Midmak brand palette (from the brand guidelines) ──
const CREAM = "#F8F2E6";   // light ivory background
const CREAM2 = "#F1E6D2";  // sand ivory
const SAND = "#CEAE86";    // tan
const BRONZE = "#9A7747";  // ochre/bronze accent
const BROWN = "#775D3C";   // mid brown
const DARK = "#45392E";    // dark brown (dark sections / text)
const INK = "#3C3328";     // headings

// Official Midmak podcast social links
const SOCIALS = [
  { name: "Instagram", url: "https://www.instagram.com/midmak.podcast" },
  { name: "YouTube", url: "https://www.youtube.com/@MidmakPodcast" },
  { name: "TikTok", url: "https://vt.tiktok.com/ZSsXmaRdV/" },
  { name: "Facebook", url: "https://www.facebook.com/share/1XG8LLAuAt/" },
];
const INSTAGRAM = SOCIALS[0].url;

// Published YouTube videos (from youtube.com/@MidmakPodcast) embedded on the page.
const VIDEOS: { id: string; titleAr: string; titleEn: string; titleTr: string; epAr: string; epEn: string; epTr: string }[] = [
  { id: "WNop-_nnuEY", titleAr: "ليش المشاريع تفشل؟", titleEn: "Why do projects fail?", titleTr: "Projeler neden başarısız olur?", epAr: "الحلقة 1", epEn: "Episode 1", epTr: "Bölüm 1" },
  { id: "MrqaLF-jjsk", titleAr: "قريباً 🎙️", titleEn: "Coming soon 🎙️", titleTr: "Yakında 🎙️", epAr: "إعلان", epEn: "Teaser", epTr: "Tanıtım" },
];

const T = {
  ar: {
    slogan: "نبني المعرفة من واقع التجربة",
    heroDesc: "حوارٌ هندسي يجمع المهندسين وأصحاب الخبرة لمناقشة البناء وتحدياته وحلوله — بلغة واضحة تحترم دقة المعلومة.",
    follow: "تابعونا",
    listen: "استمع الآن",
    listenCta: "استمع",
    aboutT: "عن البودكاست",
    about: "مدماك بودكاست هندسي تفاعلي يبني المعرفة من واقع التجربة، ويجمع المهندسين والمختصين في حوار حول البناء وتحدياته وحلوله. نحوّل الخبرات الميدانية وأسئلة الجمهور إلى محتوى واضح وموثوق، يقرّب المفاهيم الهندسية من الناس، ويعزز الوعي بجودة البناء واتخاذ قرارات أكثر فهمًا. وفي اسمنا ما يعبّر عن منهجنا؛ فالمدماك طبقة في البناء، وكل تجربة نشاركها تضيف طبقة جديدة إلى فهمنا.",
    diffT: "ما يميّز مدماك",
    diff: [
      ["معرفة من واقع المشاريع", "محتوى هندسي ينطلق من تجارب حقيقية في المواقع، لا من النظرية وحدها."],
      ["حوارات مع مختصين", "نجمع الخبرة ووضوح الطرح في نقاشٍ مع أهل الميدان."],
      ["تبسيط دون إخلال", "نقرّب المفاهيم المعقّدة دون التفريط في دقتها الهندسية."],
      ["مساحة لأسئلتكم", "لأسئلة الجمهور وتحديات البناء مكانٌ في كل حلقة."],
      ["خلاصات عملية", "كل حلقة تنتهي بفائدة قابلة للتطبيق تدعم قرارات أكثر وعيًا."],
    ] as [string, string][],
    topicsT: "موضوعاتنا",
    topics: ["التصميم", "مواد البناء", "التنفيذ", "العزل والحماية", "الاستدامة", "المسار المهني"],
    epT: "الحلقات",
    watchT: "شاهد الحلقات",
    followT: "تابعوا مدماك",
    followD: "انضموا إلى الحوار وأرسلوا أسئلتكم — فلأسئلتكم مكانٌ في النقاش.",
  },
  en: {
    slogan: "Building knowledge through real-world experience",
    heroDesc: "Engineering conversations that bring engineers and practitioners together to discuss construction, its challenges and solutions — in clear language that preserves technical accuracy.",
    follow: "Follow us",
    listen: "Listen now",
    listenCta: "Listen",
    aboutT: "About the podcast",
    about: "Midmak is an interactive engineering podcast that builds knowledge through real-world experience, bringing engineers and specialists together to explore construction, its challenges, and practical solutions. We turn field expertise and audience questions into clear, reliable content that makes engineering accessible, promotes quality construction, and supports better-informed decisions. Our name reflects our approach: a “midmak” is a course of masonry, and every experience shared adds another layer to our understanding.",
    diffT: "What sets Midmak apart",
    diff: [
      ["Grounded in real projects", "Engineering content that starts from real on-site experience, not theory alone."],
      ["Expert conversations", "We combine experience with clarity in dialogue with practitioners."],
      ["Accessible, not diluted", "We make complex concepts approachable without compromising accuracy."],
      ["Room for your questions", "Audience questions and construction challenges have a place in every episode."],
      ["Practical takeaways", "Every episode ends with practical value that supports informed decisions."],
    ] as [string, string][],
    topicsT: "Our topics",
    topics: ["Design", "Building materials", "Execution", "Waterproofing & protection", "Sustainability", "Career path"],
    epT: "Episodes",
    watchT: "Watch the episodes",
    followT: "Follow Midmak",
    followD: "Join the conversation and send us your questions — your questions have a place in the discussion.",
  },
  tr: {
    slogan: "Bilgiyi gerçek deneyimden inşa ediyoruz",
    heroDesc: "Mühendisleri ve uygulayıcıları bir araya getirerek inşaatı, zorluklarını ve çözümlerini tartışan; teknik doğruluğu koruyan açık bir dille mühendislik sohbetleri.",
    follow: "Takip edin",
    listen: "Şimdi dinle",
    listenCta: "Dinle",
    aboutT: "Podcast hakkında",
    about: "Midmak, bilgiyi gerçek deneyimden inşa eden interaktif bir mühendislik podcast'idir; mühendisleri ve uzmanları inşaatı, zorluklarını ve pratik çözümlerini keşfetmek için bir araya getirir. Saha deneyimini ve dinleyici sorularını, mühendisliği erişilebilir kılan, kaliteli inşaatı teşvik eden ve daha bilinçli kararları destekleyen açık ve güvenilir içeriğe dönüştürüyoruz.",
    diffT: "Midmak'ı farklı kılan",
    diff: [
      ["Gerçek projelerden", "Yalnızca teoriden değil, sahadaki gerçek deneyimden yola çıkan içerik."],
      ["Uzman sohbetleri", "Uygulayıcılarla diyalogda deneyimi netlikle birleştiriyoruz."],
      ["Basit ama eksiksiz", "Karmaşık kavramları doğruluktan ödün vermeden erişilebilir kılıyoruz."],
      ["Sorularınıza alan", "Dinleyici soruları ve inşaat zorlukları her bölümde yer bulur."],
      ["Pratik çıkarımlar", "Her bölüm, bilinçli kararları destekleyen pratik bir faydayla biter."],
    ] as [string, string][],
    topicsT: "Konularımız",
    topics: ["Tasarım", "Yapı malzemeleri", "Uygulama", "Su yalıtımı & koruma", "Sürdürülebilirlik", "Kariyer yolu"],
    epT: "Bölümler",
    watchT: "Bölümleri izleyin",
    followT: "Midmak'ı takip edin",
    followD: "Sohbete katılın ve sorularınızı gönderin — sorularınızın tartışmada bir yeri var.",
  },
};

const DIFF_ICONS = [Compass, MessageCircle, Layers, Headphones, Wrench];
const TOPIC_ICONS = [Compass, Layers, Wrench, Mic, Leaf, GraduationCap];

type Episode = { id: string; number: number; titleAr: string; titleEn?: string | null; descriptionAr?: string | null; descriptionEn?: string | null; link?: string | null };

// Inline brand icons (this lucide-react version dropped brand glyphs).
function BrandIcon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true as const };
  switch (name) {
    case "Facebook":
      return (<svg {...common}><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.12 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" /></svg>);
    case "Instagram":
      return (<svg {...common}><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.15-3.23 1.66-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z" /></svg>);
    case "YouTube":
      return (<svg {...common}><path d="M23.5 6.19a3.02 3.02 0 00-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 00.5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 002.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 002.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" /></svg>);
    case "TikTok":
      return (<svg {...common}><path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>);
    default:
      return null;
  }
}

function Diamonds() {
  return (
    <div aria-hidden style={{ display: "flex", justifyContent: "center", gap: 6, margin: "22px 0", color: BRONZE }}>
      {Array.from({ length: 11 }).map((_, i) => (
        <span key={i} style={{ width: 7, height: 7, background: BRONZE, transform: "rotate(45deg)", opacity: i % 2 ? 0.5 : 1 }} />
      ))}
    </div>
  );
}

export default function MidmakPage() {
  const [lang, setLang] = useLang();
  const isAr = lang === "ar";
  const t = T[lang as "ar" | "en"] ?? T.en;
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const hasEpisodes = episodes.length > 0;
  const hasVideos = VIDEOS.length > 0;
  const hasContent = hasVideos || hasEpisodes;
  const listenAnchor = hasVideos ? "#watch" : "#episodes";

  useEffect(() => {
    getMidmakEpisodes().then((d) => setEpisodes((d as Episode[]) || [])).catch(() => { });
  }, []);

  return (
    <div dir={isAr ? "rtl" : "ltr"} style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: CREAM, fontFamily: "'Cairo', sans-serif", color: INK }}>
      <SiteHeader lang={lang} onToggleLang={() => setLang((l) => (l === "ar" ? "en" : "ar"))} />

      {/* Hero — ivory, with the Midmak logo */}
      <section style={{ position: "relative", background: `linear-gradient(180deg, #FAF5EC, ${CREAM2})`, padding: "56px 5% 60px", textAlign: "center", overflow: "hidden" }}>
        {/* subtle architectural vertical lines */}
        <div aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: `repeating-linear-gradient(90deg, ${BROWN} 0 2px, transparent 2px 54px)` }} />
        <div style={{ position: "relative", maxWidth: 760, margin: "0 auto" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/midmak-logo.png" alt="Midmak Podcast — بودكاست مدماك"
            style={{ width: "min(420px, 80%)", height: "auto", display: "block", margin: "0 auto 8px" }} />
          <Diamonds />
          <div style={{ color: BRONZE, fontWeight: 800, fontSize: "clamp(1.05rem, 2.6vw, 1.45rem)", margin: "0 0 14px" }}>{t.slogan}</div>
          <p style={{ fontSize: "clamp(14px, 2.2vw, 17px)", lineHeight: 1.95, color: BROWN, margin: "0 auto 26px", maxWidth: 640 }}>{t.heroDesc}</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {hasContent && (
              <a href={listenAnchor} style={{ background: BRONZE, color: "#fff", fontWeight: 800, padding: "12px 24px", borderRadius: 10, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Headphones size={17} /> {t.listen}
              </a>
            )}
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"
              style={{ background: hasContent ? "transparent" : BRONZE, color: hasContent ? DARK : "#fff", border: `2px solid ${hasContent ? SAND : BRONZE}`, fontWeight: 800, padding: "12px 24px", borderRadius: 10, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <AtSign size={17} /> {t.follow} @midmak.podcast
            </a>
          </div>
        </div>
      </section>

      <main style={{ flex: 1 }}>
        {/* Watch — YouTube videos embedded from youtube.com/@MidmakPodcast */}
        {hasVideos && (
          <section id="watch" style={{ background: CREAM }}>
            <div style={{ maxWidth: 1080, margin: "0 auto", padding: "56px 20px 20px" }}>
              <SectionTitle>{t.watchT}</SectionTitle>
              <div style={{ display: "grid", gridTemplateColumns: VIDEOS.length > 1 ? "repeat(auto-fit, minmax(320px, 1fr))" : "1fr", gap: 22 }}>
                {VIDEOS.map((v) => {
                  const title = isAr ? v.titleAr : lang === "tr" ? v.titleTr : v.titleEn;
                  const ep = isAr ? v.epAr : lang === "tr" ? v.epTr : v.epEn;
                  return (
                    <article key={v.id} style={{ background: "#fff", border: `1px solid ${SAND}55`, borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 14px rgba(69,57,46,.07)", display: "flex", flexDirection: "column" }}>
                      <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", background: "#000" }}>
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${v.id}`}
                          title={title}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                        />
                      </div>
                      <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: BRONZE }}>{ep}</span>
                        <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: INK }}>{title}</h3>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Episodes — only shown once at least one is published from the admin dashboard */}
        {hasEpisodes && (
          <section id="episodes" style={{ background: CREAM }}>
            <div style={{ maxWidth: 1080, margin: "0 auto", padding: "56px 20px 20px" }}>
              <SectionTitle>{t.epT}</SectionTitle>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
                {episodes.map((ep) => {
                  const title = isAr ? ep.titleAr : (ep.titleEn || ep.titleAr);
                  const desc = isAr ? ep.descriptionAr : (ep.descriptionEn || ep.descriptionAr);
                  return (
                    <article key={ep.id} style={{ background: "#fff", border: `1px solid ${SAND}55`, borderRadius: 16, padding: "22px 20px", boxShadow: "0 2px 14px rgba(69,57,46,.07)", display: "flex", flexDirection: "column", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: CREAM2, color: BRONZE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <Mic size={22} />
                        </div>
                        {ep.number > 0 && <span style={{ fontSize: 12, fontWeight: 800, color: BRONZE }}>{isAr ? `الحلقة ${ep.number}` : lang === "tr" ? `Bölüm ${ep.number}` : `Episode ${ep.number}`}</span>}
                      </div>
                      <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: INK }}>{title}</h3>
                      {desc && <p style={{ fontSize: 14, lineHeight: 1.8, color: BROWN, margin: 0 }}>{desc}</p>}
                      {ep.link && (
                        <a href={ep.link} target="_blank" rel="noopener noreferrer"
                          style={{ marginTop: "auto", alignSelf: "flex-start", background: BRONZE, color: "#fff", fontWeight: 800, padding: "9px 18px", borderRadius: 9, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 7 }}>
                          <Play size={15} /> {t.listenCta}
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "56px 20px 64px" }}>
          {/* About */}
          <section style={{ marginBottom: 56, textAlign: "center" }}>
            <SectionTitle center>{t.aboutT}</SectionTitle>
            <p style={{ fontSize: 16, lineHeight: 2.05, color: BROWN, margin: "0 auto", maxWidth: 820 }}>{t.about}</p>
          </section>

          {/* What sets it apart */}
          <section style={{ marginBottom: 56 }}>
            <SectionTitle center>{t.diffT}</SectionTitle>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
              {t.diff.map(([h, d], i) => {
                const Icon = DIFF_ICONS[i % DIFF_ICONS.length];
                return (
                  <div key={i} style={{ background: "#fff", border: `1px solid ${SAND}55`, borderRadius: 14, padding: "22px 20px", boxShadow: "0 2px 12px rgba(69,57,46,.05)" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: CREAM2, color: BRONZE, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                      <Icon size={21} />
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 8px", color: INK }}>{h}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.8, color: BROWN, margin: 0 }}>{d}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Topics */}
          <section style={{ textAlign: "center" }}>
            <SectionTitle center>{t.topicsT}</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
              {t.topics.map((topic, i) => {
                const Icon = TOPIC_ICONS[i % TOPIC_ICONS.length];
                return (
                  <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: `1px solid ${SAND}`, borderRadius: 999, padding: "9px 16px", fontSize: 14, fontWeight: 700, color: INK }}>
                    <Icon size={15} style={{ color: BRONZE }} /> {topic}
                  </span>
                );
              })}
            </div>
          </section>
        </div>

        {/* Follow strip — dark brown */}
        <section style={{ background: DARK, color: CREAM, padding: "52px 20px", textAlign: "center" }}>
          <Diamonds />
          <h2 style={{ fontSize: "clamp(20px, 3.4vw, 28px)", fontWeight: 900, margin: "0 0 10px", color: "#fff" }}>{t.followT}</h2>
          <p style={{ opacity: 0.85, margin: "0 auto 22px", maxWidth: 560, lineHeight: 1.85 }}>{t.followD}</p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginBottom: 24 }}>
            {SOCIALS.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer"
                aria-label={s.name} title={s.name}
                style={{ background: BRONZE, color: "#fff", width: 48, height: 48, borderRadius: "50%", textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <BrandIcon name={s.name} size={22} />
              </a>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            {["#مدماك", "#نبني_المعرفة"].map((h) => (
              <span key={h} style={{ background: "rgba(255,255,255,.08)", border: `1px solid ${SAND}55`, borderRadius: 999, padding: "7px 16px", fontSize: 14, fontWeight: 700 }}>{h}</span>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}

function SectionTitle({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <h2 style={{ fontSize: "clamp(20px, 3.4vw, 28px)", fontWeight: 900, margin: "0 0 22px", color: INK, display: "flex", alignItems: "center", justifyContent: center ? "center" : "flex-start", gap: 10 }}>
      <span style={{ width: 5, height: 26, background: BRONZE, borderRadius: 4, display: "inline-block" }} />
      {children}
    </h2>
  );
}
