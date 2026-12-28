export const work = [
  {
    title: "PRDock",
    slug: "prdock",
    scene: "prdock",
    category: "Developer platform",
    year: 2026,
    role: "Full-stack",
    team: "Personal project",
    desc: "Reading a pull request rarely shows whether the change works. PRDock gives each one a live link and its own database, and can review the code and test it in a browser.",
    tech: ["TypeScript", "PostgreSQL", "Docker", "Playwright", "Claude API"],
    stack: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Prisma",
      "Redis (BullMQ)",
      "Docker",
      "Traefik",
      "Playwright",
      "Claude API",
      "Gitleaks",
    ],
    number: "18",
    unit: "public repos tested",
    art: "prdock",
    approach:
      "PRDock keeps comparing what should be running with what is. GitHub webhooks and the dashboard record the desired state in PostgreSQL, a BullMQ queue hands out the work, and a Docker worker builds each preview behind Traefik. Every pull request gets its own copy of a migrated, seeded database, so only the new migrations run, against tables that already hold data.",
    result:
      "Previews recover from crashes and remove themselves when a pull request closes. I tested PRDock without configuration across 18 public repos. It also hosts live apps from the main branch. New migrations are tried on a copy of the data first, and each app has daily backups and a one-version rollback.",
  },
  {
    title: "Deployment Control Center",
    slug: "deployment-control-center",
    scene: "deploy",
    category: "Developer tools",
    year: 2026,
    role: "Full-stack",
    team: "Sifars",
    desc: "Checking a release meant opening Azure DevOps, Linode and AWS. I brought pipeline status and live logs into a single dashboard.",
    tech: ["React", "TypeScript", "Node.js", "Docker"],
    number: "10+",
    unit: "projects monitored",
    art: "deploy",
    approach:
      "I designed the database and REST APIs, then connected Azure DevOps webhooks to a WebSocket stream. The React dashboard updates as the pipeline runs. Opening a service reveals its pipeline and container logs side by side.",
    result:
      "Developers and managers can follow the same release across more than ten projects. I separated access into three roles so managers can watch a rollout while developers and admins can start one.",
  },
  {
    title: "Shopping Rewards",
    slug: "shopping-rewards",
    scene: "rewards",
    category: "Commerce",
    year: 2026,
    role: "Admin portal & backend",
    team: "Sifars",
    desc: "The mobile app shipped with three stores built into its code. I built a portal that lets the team add a retailer without releasing an app update.",
    tech: ["TypeScript", "React", "PostgreSQL", "Firebase"],
    number: "3 → 24",
    unit: "stores supported",
    art: "rewards",
    approach:
      "After comparing retailer APIs, I prototyped a way to load store rules on demand. I built the stores API and an admin form for product URLs, price and image selectors, logos and visibility. I also implemented prize draws in Firebase Cloud Functions.",
    result:
      "The team added 21 retailers through configuration alone. I also fixed a timing issue so shoppers see a confirmation only after the server has registered their entry.",
  },
  {
    title: "CookEasy",
    slug: "cookeasy",
    scene: "cook",
    category: "Recipe platform",
    year: 2025,
    role: "Full-stack",
    team: "Personal project",
    desc: "Finding a new dinner idea is easy. Finding that same recipe a week later is harder. I built a place to publish, search and save dishes.",
    tech: ["React", "Express", "MongoDB", "Cloudinary"],
    number: "100+",
    unit: "recipes published",
    art: "cook",
    approach:
      "I designed the recipe, comment and favorites models in MongoDB. Express handles search and filtering, Cloudinary stores the photos and protected routes check who can edit each recipe.",
    result:
      "The catalog grew to over a hundred recipes. Cooks can share a dish, talk about it in the comments and keep a personal list of favorites. I deployed CookEasy on Render with a custom domain.",
    links: [
      {
        label: "Frontend on GitHub",
        href: "https://github.com/vishalsharma21803/CookEasy-Frontend",
      },
      {
        label: "Backend on GitHub",
        href: "https://github.com/vishalsharma21803/CookEasy-Backend",
      },
    ],
  },
  {
    title: "Accounting Portal",
    slug: "accounting-portal",
    scene: "records",
    category: "Business software",
    year: 2026,
    role: "Full-stack",
    team: "Sifars",
    desc: "An accounting team tracked filing deadlines across thousands of spreadsheet rows. I built record views that put the most urgent work first.",
    tech: ["React", "Node.js", "PostgreSQL"],
    number: "5,000+",
    unit: "records organized",
    art: "records",
    approach:
      "I built modules for creating and updating records with permissions based on staff roles. Priority reflects the deadline, and each status shows whether documents have arrived or been filed.",
    result:
      "More than twelve staff use the platform. It replaced over 5,000 spreadsheet records, and each one now shows its deadline, whether documents have arrived and its filing status.",
  },
  {
    title: "Cloud Deployment",
    slug: "cloud-deployment",
    scene: "cloud",
    category: "Infrastructure",
    year: 2026,
    role: "DevOps",
    team: "Sifars",
    desc: "A team needed to deploy its AI sales platform and release changes consistently across four services.",
    tech: ["Docker Compose", "Nginx", "Azure Pipelines", "Linode"],
    approach:
      "I deployed the team’s web app, API, AI service and PostgreSQL database on Linode. I set up Nginx as a reverse proxy and configured Azure Pipelines to publish images to Azure Container Registry.",
    result:
      "A merge now triggers the deployment pipeline. I resolved a download timeout in the pipeline and verified that the services came up together in production.",
  },
  {
    title: "Campus Docs",
    slug: "campus-docs",
    scene: "campus",
    category: "Documentation",
    year: 2025,
    role: "Full-stack",
    team: "Macbease",
    desc: "The documentation for a college community platform was scattered across Markdown files. Readers had to work out which file came next.",
    tech: ["React", "Express", "Node.js", "MongoDB"],
    approach:
      "I built a documentation site with a persistent sidebar and a heading hierarchy for each page. I added previous and next controls so readers could move through a topic in order.",
    result:
      "Readers can now jump directly to a section or follow the documentation from start to finish in one place.",
  },
  {
    title: "Electronics Store",
    slug: "electronics-store",
    scene: "store",
    category: "E-commerce",
    year: 2024,
    role: "Full-stack",
    team: "Personal project",
    desc: "A catalog of hundreds of electronics needed two views, one for shoppers browsing by category and one for the people managing the store.",
    tech: ["React", "MongoDB", "Express", "Bootstrap"],
    approach:
      "I built REST endpoints for the product catalog, added category filters to the storefront and connected the admin dashboard to the same data.",
    result:
      "The dashboard supports managing over 500 products and tracking sales. Changes to the catalog flow through to the storefront.",
  },
];

export const pathFor = (p) => "/works/" + p.slug + "/";
