"use client";

// "مدماك" (Midmak) — Al-Showla's interactive engineering podcast.
// Landing page built from the official brand guidelines (slogan, about, values, topics).

import { useState, useEffect } from "react";
import { useLang } from "@/lib/useLang";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { getMidmakEpisodes } from "@/app/cms-actions";
import { Mic, Compass, Layers, Wrench, Leaf, GraduationCap, MessageCircle, AtSign, Headphones, Play } from "lucide-react";

type Lang = "ar" | "en" | "tr";

const T = {
  ar: {
    name: "بودكاست مدماك",
    kicker: "بودكاست هندسي تفاعلي",
    slogan: "نبني المعرفة من واقع التجربة",
    heroDesc: "حوارٌ هندسي يجمع المهندسين وأصحاب الخبرة لمناقشة البناء وتحدياته وحلوله — بلغة واضحة تحترم دقة المعلومة.",
    follow: "تابعونا @midmak",
    soon: "الحلقات قريبًا",
    listen: "استمع الآن",
    listenCta: "استمع",
    aboutT: "عن مدماك",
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
    epSoon: "قريبًا",
    epLead: "نطلق قريبًا أولى حلقات مدماك — حلقات أسبوعية تنطلق من أسئلة عملية.",
    ep1t: "الحلقة الأولى — العزل المائي: خط الدفاع الأول عن المبنى",
    ep1d: "متى يبدأ العزل، وكيف نختار النظام المناسب، وأين تُولد الأخطاء — بخلاصاتٍ قابلة للتطبيق.",
    upNext: "من الحلقات القادمة",
    upList: ["فواصل التمدد", "اختيار الجبس بورد للأسقف", "أخطاء شائعة في الأساسات", "الاستدامة في مواد البناء"],
    followT: "تابعوا مدماك",
    followD: "انضموا إلى الحوار وأرسلوا أسئلتكم — فلأسئلتكم مكانٌ في النقاش.",
  },
  en: {
    name: "Midmak Podcast",
    kicker: "An interactive engineering podcast",
    slogan: "Building knowledge through real-world experience",
    heroDesc: "Engineering conversations that bring engineers and practitioners together to discuss construction, its challenges and solutions — in clear language that preserves technical accuracy.",
    follow: "Follow @midmak",
    soon: "Episodes coming soon",
    listen: "Listen now",
    listenCta: "Listen",
    aboutT: "About Midmak",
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
    epSoon: "Coming soon",
    epLead: "We're launching the first Midmak episodes soon — weekly episodes grounded in practical questions.",
    ep1t: "Episode 1 — Waterproofing: a building's first line of defense",
    ep1d: "When waterproofing begins, how to choose the right system, and where errors are born — with practical takeaways.",
    upNext: "Coming up next",
    upList: ["Expansion joints", "Choosing ceiling gypsum board", "Common foundation mistakes", "Sustainability in materials"],
    followT: "Follow Midmak",
    followD: "Join the conversation and send us your questions — your questions have a place in the discussion.",
  },
  tr: {
    name: "Midmak Podcast",
    kicker: "İnteraktif mühendislik podcast'i",
    slogan: "Bilgiyi gerçek deneyimden inşa ediyoruz",
    heroDesc: "Mühendisleri ve uygulayıcıları bir araya getirerek inşaatı, zorluklarını ve çözümlerini tartışan; teknik doğruluğu koruyan açık bir dille mühendislik sohbetleri.",
    follow: "Takip edin @midmak",
    soon: "Bölümler yakında",
    listen: "Şimdi dinle",
    listenCta: "Dinle",
    aboutT: "Midmak hakkında",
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
    epSoon: "Yakında",
    epLead: "İlk Midmak bölümlerini yakında yayınlıyoruz — pratik sorulara dayanan haftalık bölümler.",
    ep1t: "1. Bölüm — Su yalıtımı: binanın ilk savunma hattı",
    ep1d: "Su yalıtımı ne zaman başlar, doğru sistem nasıl seçilir ve hatalar nerede doğar — pratik çıkarımlarla.",
    upNext: "Sırada",
    upList: ["Genleşme derzleri", "Tavan alçıpanı seçimi", "Yaygın temel hataları", "Malzemelerde sürdürülebilirlik"],
    followT: "Midmak'ı takip edin",
    followD: "Sohbete katılın ve sorularınızı gönderin — sorularınızın tartışmada bir yeri var.",
  },
};

const DIFF_ICONS = [Compass, MessageCircle, Layers, Headphones, Wrench];
const TOPIC_ICONS = [Compass, Layers, Wrench, Mic, Leaf, GraduationCap];
const GOLD = "#c9a227";

type Episode = { id: string; number: number; titleAr: string; titleEn?: string | null; descriptionAr?: string | null; descriptionEn?: string | null; link?: string | null };

export default function MidmakPage() {
  const [lang, setLang] = useLang();
  const isAr = lang === "ar";
  const t = T[lang as "ar" | "en"] ?? T.en;
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const hasEpisodes = episodes.length > 0;

  useEffect(() => {
    getMidmakEpisodes().then((d) => setEpisodes((d as Episode[]) || [])).catch(() => { });
  }, []);

  return (
    <div dir={isAr ? "rtl" : "ltr"} style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f7f9fc", fontFamily: "'Cairo', sans-serif", color: "var(--text, #0a1a33)" }}>
      <SiteHeader lang={lang} onToggleLang={() => setLang((l) => (l === "ar" ? "en" : "ar"))} />

      {/* Hero */}
      <section style={{ position: "relative", background: "linear-gradient(120deg, #001f4d, #0051a2)", color: "#fff", padding: "64px 5% 72px", textAlign: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.08, backgroundImage: "repeating-linear-gradient(90deg,#fff 0 2px,transparent 2px 46px)" }} />
        <div style={{ position: "relative", maxWidth: 820, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.2)", padding: "6px 16px", borderRadius: 999, fontSize: 13, fontWeight: 700, marginBottom: 18 }}>
            <Mic size={15} /> {t.kicker}
          </div>
          <h1 style={{ fontSize: "clamp(2.6rem, 7vw, 4rem)", fontWeight: 900, margin: "0 0 10px", letterSpacing: isAr ? 0 : ".04em" }}>{t.name}</h1>
          <div style={{ display: "inline-block", color: GOLD, fontWeight: 800, fontSize: "clamp(1rem, 2.4vw, 1.3rem)", borderTop: `2px solid ${GOLD}`, borderBottom: `2px solid ${GOLD}`, padding: "8px 0", margin: "6px 0 18px" }}>
            {t.slogan}
          </div>
          <p style={{ fontSize: "clamp(15px, 2.3vw, 18px)", lineHeight: 1.9, opacity: 0.92, margin: "0 auto 26px", maxWidth: 680 }}>{t.heroDesc}</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a href="https://instagram.com/midmak" target="_blank" rel="noopener noreferrer"
              style={{ background: GOLD, color: "#1a1206", fontWeight: 800, padding: "12px 22px", borderRadius: 10, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <AtSign size={17} /> {t.follow}
            </a>
            {hasEpisodes ? (
              <a href="#episodes" style={{ background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.25)", color: "#fff", fontWeight: 700, padding: "12px 22px", borderRadius: 10, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Headphones size={17} /> {t.listen}
              </a>
            ) : (
              <span style={{ background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.25)", color: "#fff", fontWeight: 700, padding: "12px 22px", borderRadius: 10, display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Headphones size={17} /> {t.soon}
              </span>
            )}
          </div>
        </div>
      </section>

      <main style={{ flex: 1 }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "56px 20px 72px" }}>

          {/* About */}
          <section style={{ marginBottom: 56 }}>
            <SectionTitle>{t.aboutT}</SectionTitle>
            <p style={{ fontSize: 16, lineHeight: 2, color: "var(--text-secondary, #46566b)", margin: 0, maxWidth: 860 }}>{t.about}</p>
          </section>

          {/* What sets it apart */}
          <section style={{ marginBottom: 56 }}>
            <SectionTitle>{t.diffT}</SectionTitle>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
              {t.diff.map(([h, d], i) => {
                const Icon = DIFF_ICONS[i % DIFF_ICONS.length];
                return (
                  <div key={i} style={{ background: "#fff", border: "1px solid #e6ebf2", borderRadius: 14, padding: "22px 20px", boxShadow: "0 2px 12px rgba(0,31,77,.05)" }}>
                    <div style={{ width: 42, height: 42, borderRadius: 11, background: "#eef4fb", color: "#0051a2", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                      <Icon size={20} />
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 8px" }}>{h}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.8, color: "var(--text-secondary, #46566b)", margin: 0 }}>{d}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Topics */}
          <section style={{ marginBottom: 56 }}>
            <SectionTitle>{t.topicsT}</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {t.topics.map((topic, i) => {
                const Icon = TOPIC_ICONS[i % TOPIC_ICONS.length];
                return (
                  <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: "1px solid #e6ebf2", borderRadius: 999, padding: "9px 16px", fontSize: 14, fontWeight: 700, color: "#0a1a33" }}>
                    <Icon size={15} style={{ color: GOLD }} /> {topic}
                  </span>
                );
              })}
            </div>
          </section>

          {/* Episodes */}
          <section id="episodes">
            <SectionTitle>{t.epT}</SectionTitle>

            {hasEpisodes ? (
              /* Published episodes (managed from the admin dashboard) */
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
                {episodes.map((ep) => {
                  const title = isAr ? ep.titleAr : (ep.titleEn || ep.titleAr);
                  const desc = isAr ? ep.descriptionAr : (ep.descriptionEn || ep.descriptionAr);
                  return (
                    <article key={ep.id} style={{ background: "#fff", border: "1px solid #e6ebf2", borderRadius: 16, padding: "22px 20px", boxShadow: "0 2px 12px rgba(0,31,77,.05)", display: "flex", flexDirection: "column", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: "#eef4fb", color: "#0051a2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <Mic size={22} />
                        </div>
                        {ep.number > 0 && <span style={{ fontSize: 12, fontWeight: 800, color: GOLD }}>{isAr ? `الحلقة ${ep.number}` : `Episode ${ep.number}`}</span>}
                      </div>
                      <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>{title}</h3>
                      {desc && <p style={{ fontSize: 14, lineHeight: 1.8, color: "var(--text-secondary, #46566b)", margin: 0 }}>{desc}</p>}
                      {ep.link && (
                        <a href={ep.link} target="_blank" rel="noopener noreferrer"
                          style={{ marginTop: "auto", alignSelf: "flex-start", background: GOLD, color: "#1a1206", fontWeight: 800, padding: "9px 18px", borderRadius: 9, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 7 }}>
                          <Play size={15} /> {t.listenCta}
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <>
                <p style={{ fontSize: 15, color: "var(--text-secondary, #46566b)", margin: "0 0 20px" }}>{t.epLead}</p>

                {/* Featured first episode (placeholder until episodes are published) */}
                <article style={{ background: "linear-gradient(120deg,#0a2a55,#001f4d)", color: "#fff", borderRadius: 18, padding: "28px 26px", display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap", boxShadow: "0 12px 32px rgba(0,31,77,.18)" }}>
                  <div style={{ width: 60, height: 60, borderRadius: 14, background: GOLD, color: "#1a1206", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Mic size={28} />
                  </div>
                  <div style={{ flex: "1 1 300px", minWidth: 0 }}>
                    <span style={{ background: "rgba(201,162,39,.2)", color: GOLD, fontSize: 12, fontWeight: 800, padding: "4px 12px", borderRadius: 999 }}>{t.epSoon}</span>
                    <h3 style={{ fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 900, margin: "12px 0 8px" }}>{t.ep1t}</h3>
                    <p style={{ fontSize: 15, lineHeight: 1.85, opacity: 0.9, margin: 0 }}>{t.ep1d}</p>
                  </div>
                </article>

                {/* Up next */}
                <div style={{ marginTop: 24 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 800, color: "var(--text-secondary, #46566b)", margin: "0 0 12px" }}>{t.upNext}</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
                    {t.upList.map((u, i) => (
                      <div key={i} style={{ background: "#fff", border: "1px dashed #c7d3e2", borderRadius: 12, padding: "16px 18px", display: "flex", alignItems: "center", gap: 10, color: "#0a1a33" }}>
                        <span style={{ width: 28, height: 28, borderRadius: 8, background: "#eef4fb", color: "#0051a2", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, flexShrink: 0 }}>{i + 2}</span>
                        <span style={{ fontSize: 14, fontWeight: 700 }}>{u}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Follow strip */}
        <section style={{ background: "#001325", color: "#fff", padding: "48px 20px", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(20px, 3.4vw, 28px)", fontWeight: 900, margin: "0 0 10px" }}>{t.followT}</h2>
          <p style={{ opacity: 0.8, margin: "0 auto 22px", maxWidth: 560, lineHeight: 1.8 }}>{t.followD}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 18 }}>
            <a href="https://instagram.com/midmak" target="_blank" rel="noopener noreferrer" style={{ background: GOLD, color: "#1a1206", fontWeight: 800, padding: "11px 20px", borderRadius: 10, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <AtSign size={17} /> @midmak
            </a>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            {["#مدماك", "#نبني_المعرفة"].map((h) => (
              <span key={h} style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.15)", borderRadius: 999, padding: "7px 16px", fontSize: 14, fontWeight: 700 }}>{h}</span>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: "clamp(20px, 3.4vw, 28px)", fontWeight: 900, margin: "0 0 20px", color: "var(--primary, #0051a2)", display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: 5, height: 26, background: GOLD, borderRadius: 4, display: "inline-block" }} />
      {children}
    </h2>
  );
}
