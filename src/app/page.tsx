import Link from "next/link";
import { Suspense } from "react";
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

async function getSections(
  profileRequest: ReturnType<typeof getProfile>,
  projects: ReturnType<typeof getProjects>,
) {
  const [experience, mechanics, achievements, arsenal, profile] =
    await Promise.all([
      getExperience(),
      projects,
      getAchievements(),
      getTechArsenal(),
      profileRequest,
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
  return {
    experience,
    mechanics,
    achievements,
    arsenal,
    profile,
    showEducation,
    visible,
  };
}

type Sections = Awaited<ReturnType<typeof getSections>>;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const profileRequest = getProfile();
  const projects = getProjects();
  const sections = getSections(profileRequest, projects);
  const profile = await profileRequest;

  // Streaming needs a small inline script to reveal completed sections.
  if ((await searchParams).view === "full") {
    const data = await sections;
    return (
      <main className="min-h-screen bg-charcoal-950">
        <Navigation profile={profile} visible={data.visible} />
        <Hero profile={profile} hasProjects={data.mechanics.length > 0} />
        <HomeSections data={data} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-charcoal-950">
      <Suspense fallback={null}>
        <HomeNavigation sections={sections} />
      </Suspense>
      <noscript>
        <Link
          prefetch={false}
          className="block px-6 pt-6 text-luxury-gold underline"
          href="/?view=full"
        >
          View complete portfolio without JavaScript
        </Link>
      </noscript>
      <Hero
        profile={profile}
        hasProjects={projects.then((items) => items.length > 0)}
      />
      <Suspense fallback={null}>
        <StreamSections sections={sections} />
      </Suspense>
    </main>
  );
}

async function HomeNavigation({ sections }: { sections: Promise<Sections> }) {
  const { profile, visible } = await sections;
  return <Navigation profile={profile} visible={visible} />;
}

async function StreamSections({ sections }: { sections: Promise<Sections> }) {
  return <HomeSections data={await sections} />;
}

function HomeSections({ data }: { data: Sections }) {
  const {
    experience,
    mechanics,
    achievements,
    arsenal,
    profile,
    showEducation,
  } = data;
  return (
    <>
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
    </>
  );
}
