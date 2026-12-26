import { Navigation } from "@/components/Navigation/Navigation";
import { Hero } from "@/components/Hero/Hero";
import { ExperienceTimeline } from "@/components/ExperienceTimeline/ExperienceTimeline";
import { ProjectGallery } from "@/components/ProjectGallery";
import { getProjects } from "@/lib/data/projects";
import { AchievementsBento } from "@/components/AchievementsBento/AchievementsBento";
import { TechnicalArsenal } from "@/components/TechnicalArsenal/TechnicalArsenal";
import { Footer } from "@/components/Footer/Footer";
import { SectionDivider } from "@/components/ui/SectionDivider";
import {
  getAchievements,
  getExperience,
  getProfile,
  getTechArsenal,
} from "@/lib/data/fetch";

export default async function HomePage() {
  const [experience, mechanics, achievements, arsenal, profile] =
    await Promise.all([
      getExperience(),
      getProjects(),
      getAchievements(),
      getTechArsenal(),
      getProfile(),
    ]);

  const showEducation = !!(
    profile.degree ||
    profile.university ||
    achievements.length
  );
  const visible = [
    "#work",
    mechanics.length ? "#mechanics" : "",
    showEducation ? "#recognition" : "",
    Object.keys(arsenal).length ? "#arsenal" : "",
    "#contact",
  ];
  return (
    <main className="min-h-screen bg-charcoal-950">
      <Navigation profile={profile} visible={visible} />
      <Hero profile={profile} hasProjects={!!mechanics.length} />
      <SectionDivider />
      <section className="px-6 py-section-sm md:py-20 md:px-16 lg:px-24">
        <ExperienceTimeline title={profile.work_heading} items={experience} />
      </section>
      {mechanics.length > 0 && (
        <>
          <SectionDivider />
          <section className="px-6 py-section-sm md:py-20 md:px-16 lg:px-24">
            <ProjectGallery
              title={profile.mechanics_heading}
              subtitle={profile.mechanics_intro}
              items={mechanics}
            />
          </section>
        </>
      )}
      {Object.keys(arsenal).length > 0 && (
        <>
          <SectionDivider />
          <section className="px-6 py-section-sm md:py-20 md:px-16 lg:px-24">
            <TechnicalArsenal
              title={profile.skills_heading}
              arsenal={arsenal}
            />
          </section>
        </>
      )}
      {showEducation && (
        <>
          <SectionDivider />
          <section className="px-6 py-section-sm md:py-20 md:px-16 lg:px-24">
            <AchievementsBento
              profile={profile}
              items={achievements}
              projects={mechanics}
            />
          </section>
        </>
      )}
      <SectionDivider />
      <Footer profile={profile} />
    </main>
  );
}
