import { Navigation } from "@/components/Navigation/Navigation";
import { Hero } from "@/components/Hero/Hero";
import { ExperienceTimeline } from "@/components/ExperienceTimeline/ExperienceTimeline";
import { MechanicsGallery } from "@/components/MechanicsGallery/MechanicsGallery";
import { AchievementsBento } from "@/components/AchievementsBento/AchievementsBento";
import { TechnicalArsenal } from "@/components/TechnicalArsenal/TechnicalArsenal";
import { Footer } from "@/components/Footer/Footer";
import { SectionDivider } from "@/components/ui/SectionDivider";
import {
  getAchievements,
  getExperience,
  getProfile,
  getMechanicsVideos,
  getTechArsenal,
} from "@/lib/data/fetch";

export default async function HomePage() {
  const [experience, mechanics, achievements, arsenal, profile] = await Promise.all([
    getExperience(),
    getMechanicsVideos(),
    getAchievements(),
    getTechArsenal(),
    getProfile(),
  ]);

  return (
    <main className="min-h-screen bg-charcoal-950">
      <Navigation profile={profile} />
      <Hero profile={profile} />
      <SectionDivider />
      <section className="px-6 py-section md:px-16 lg:px-24">
        <ExperienceTimeline title={profile.work_heading} items={experience} />
      </section>
      <SectionDivider />
      <section className="px-6 py-section md:px-16 lg:px-24">
        <MechanicsGallery title={profile.mechanics_heading} subtitle={profile.mechanics_intro} items={mechanics.items} featuredId={mechanics.featuredId} />
      </section>
      <SectionDivider />
      <section className="px-6 py-section md:px-16 lg:px-24">
        <AchievementsBento title={profile.achievements_heading} items={achievements} />
      </section>
      <SectionDivider />
      <section className="px-6 py-section md:px-16 lg:px-24">
        <TechnicalArsenal title={profile.skills_heading} arsenal={arsenal} />
      </section>
      <SectionDivider />
      <Footer profile={profile} />
    </main>
  );
}
