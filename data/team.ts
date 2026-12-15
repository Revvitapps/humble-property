// From the Wix "TEAM" page (/blank), which the site's nav never links to.
export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
  lead?: boolean;
};

export const team: TeamMember[] = [
  {
    slug: "april-knight",
    name: "April Knight",
    role: "Founder & Lead Consultant",
    bio: "Florida Licensed CAM, Certified Pool Operator, and Published Author with 19 years of experience. April provides professional guidance and practical solutions to help communities and businesses succeed.",
    photo: "/photos/team/april-knight.jpg",
    lead: true,
  },
  {
    slug: "hailey-mccullough",
    name: "Hailey McCullough",
    role: "Community Association Manager",
    bio: "Brings 6 years of CAM experience, strong communication skills, and a commitment to responsive service. Hailey supports our associations with organization, problem-solving, and a proactive approach.",
    photo: "/photos/team/hailey-mccullough.jpg",
  },
  {
    slug: "phillip-tracy",
    name: "Phillip Tracy",
    role: "Operations Strategic Support",
    bio: "Brings extensive leadership, project management, and technical experience from a distinguished military career and over 21 years in telecommunications. Provides operational support, strategic insight, and real-world solutions.",
    photo: "/photos/team/phillip-tracy.jpg",
  },
  {
    slug: "tiffany-aral",
    name: "Tiffany Aral",
    role: "Maintenance & Operations",
    bio: "Assists with maintenance coordination, project tracking, vendor support, and operational details to help keep our properties and communities running efficiently.",
    photo: "/photos/team/tiffany-aral.jpg",
  },
  {
    slug: "cricket-kennedy",
    name: "Cricket Kennedy",
    role: "Administrative Support",
    bio: "Provides dependable administrative assistance, document preparation, organization, and behind-the-scenes support that keeps our operations running smoothly.",
    photo: "/photos/team/cricket-kennedy.jpg",
  },
  {
    slug: "katrina-schlumpf",
    name: "Katrina Schlumpf",
    role: "Customer Service",
    bio: "Keeps everything on track with expert organization, customer service, and data entry support. Ensures our clients receive timely, accurate information and a high level of service.",
    photo: "/photos/team/katrina-schlumpf.jpg",
  },
];

export const getTeamMember = (slug: string) => team.find((m) => m.slug === slug);
