import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "مدماك — بودكاست هندسي",
  alternates: { canonical: "/midmak" },
  description: "مدماك بودكاست هندسي تفاعلي من الشعلة الرائدة: نبني المعرفة من واقع التجربة. حوارات مع المهندسين والمختصين حول البناء وتحدياته وحلوله. #مدماك",
  keywords: ["مدماك", "بودكاست هندسي", "الشعلة الرائدة", "البناء في ليبيا", "Midmak podcast", "engineering podcast"],
};

export default function MidmakLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
