import { About, Blog, Gallery, Home, Newsletter, Person, Social, Work } from "@/types";
import { Line, Row, Text } from "@once-ui-system/core";

const person: Person = {
  firstName: "Blaise",
  lastName: "Akonwie",
  name: `Blaise Akonwie`,
  role: "Machine Learning Engineer",
  // Placeholder monogram: replace with a photo (square, at least 512px) when available
  avatar: "/images/avatar-blaise.png",
  email: "blaise.akonwie@gmail.com",
  location: "America/Chicago", // Expecting the IANA time zone identifier, e.g., 'Europe/Vienna'
  locationLabel: "Plymouth, Minnesota", // optional: shown instead of the time zone name
  languages: [], // optional: Leave the array empty if you don't want to display languages
  locale: "en", // BCP 47 language tag for the HTML lang attribute, e.g., 'en', 'ja', 'zh-TW'
};

const newsletter: Newsletter = {
  display: false,
  title: <>Subscribe to {person.firstName}'s Newsletter</>,
  description: <>Notes on machine learning, LLM evaluation and data quality</>,
};

const social: Social = [
  // Links are automatically displayed; entries with an empty link are hidden.
  // Import new icons in /once-ui/icons.ts
  // Set essentials: true for links you want to show on the about page
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "", // add the LinkedIn profile URL
    essential: true,
  },
  {
    name: "GitHub",
    icon: "github",
    link: "", // add the GitHub profile URL
    essential: true,
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
    essential: true,
  },
];

const home: Home = {
  path: "/",
  image: "/images/og/home-blaise.jpg",
  label: "Home",
  title: `${person.name} – ${person.role}`,
  description: `Portfolio of ${person.name}, a ${person.role.toLowerCase()} focused on AI model evaluation, large language models and data quality.`,
  headline: <>Making AI systems more accurate and reliable</>,
  featured: {
    display: true,
    title: (
      <Row gap="12" vertical="center">
        <strong className="ml-4">Model &amp; LLM evaluation</strong>{" "}
        <Line background="brand-alpha-strong" vert height="20" />
        <Text marginRight="4" onBackground="brand-medium">
          Featured work
        </Text>
      </Row>
    ),
    href: "/work/machine-learning-and-llm-evaluation",
  },
  subline: (
    <>
      I'm {person.firstName}, a {person.role.toLowerCase()} in Minnesota. I build and evaluate AI
      models, from LLM response assessment and RLHF to the data quality underneath.
    </>
  ),
};

const about: About = {
  path: "/about",
  label: "About",
  title: `About – ${person.name}`,
  description: `Meet ${person.name}, a ${person.role.toLowerCase()} based in ${person.locationLabel}`,
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: false,
    link: "",
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
        <Text>
          Blaise is a machine learning engineer based in {person.locationLabel}, working where AI
          training, LLM evaluation and data analytics meet. He specializes in AI model assessment,
          LLM response evaluation, Reinforcement Learning from Human Feedback (RLHF), data
          annotation and quality assurance, prompt engineering and generative AI.
        </Text>
        <Text>
          His approach is analytical and quality-focused: systematic evaluation, meaningful human
          feedback and careful attention to data, aimed at AI systems that are more accurate,
          reliable and effective. Before focusing on machine learning, he analyzed financial data at
          Fidelity Investments, solved customers' technical problems at Concentrix and built
          backend services at Wayfair.
        </Text>
      </>
    ),
  },
  work: {
    display: true, // set to false to hide this section
    title: "Work Experience",
    experiences: [
      {
        company: "Self-employed",
        timeframe: "Mar 2025 – Present",
        role: "Machine Learning Engineer",
        achievements: [
          <>
            Design, build and evaluate machine learning models for practical, data-driven problems,
            using Python, SQL and supervised, unsupervised and deep learning techniques.
          </>,
          <>
            Run model evaluation, performance testing and optimization to improve accuracy,
            reliability and efficiency.
          </>,
          <>
            Work with large language models and generative AI, including prompt engineering and AI
            model evaluation.
          </>,
          <>
            Build data cleaning, validation and quality assurance workflows that keep structured
            and unstructured datasets consistent.
          </>,
        ],
        images: [],
      },
      {
        company: "Concentrix",
        timeframe: "Jul 2023 – Sep 2024",
        role: "Technical Advisor",
        achievements: [
          <>
            Identified, investigated and resolved product and service issues for customers in a
            remote technical support role.
          </>,
          <>
            Applied structured problem-solving to troubleshoot problems and explain solutions
            clearly.
          </>,
          <>
            Documented troubleshooting steps and resolutions, and escalated complex issues through
            established procedures.
          </>,
          <>Worked with teammates to improve service quality, efficiency and customer satisfaction.</>,
        ],
        images: [],
      },
      {
        company: "Fidelity Investments",
        timeframe: "Jun 2022 – Jul 2023",
        role: "Data Analyst",
        achievements: [
          <>
            Analyzed large datasets to surface trends, patterns and business insights for financial
            services operations.
          </>,
          <>Used SQL and Python to extract, clean, transform and analyze structured data.</>,
          <>
            Built and maintained reports, dashboards and visualizations for tracking key
            performance indicators (KPIs).
          </>,
          <>
            Validated datasets, investigated inconsistencies and automated recurring analytical
            tasks to reduce manual reporting.
          </>,
          <>Presented findings and recommendations to stakeholders across teams.</>,
        ],
        images: [],
      },
      {
        company: "Wayfair",
        timeframe: "Nov 2019 – Apr 2020",
        role: "Senior Software Engineer",
        achievements: [
          <>
            Developed and maintained backend services for scalable e-commerce applications and
            online retail operations.
          </>,
          <>
            Designed and integrated RESTful APIs connecting application services, databases and
            internal platforms.
          </>,
          <>
            Improved performance, reliability and maintainability through optimization, debugging
            and testing.
          </>,
          <>
            Contributed to engineering best practices: version control, code reviews,
            documentation and testing.
          </>,
        ],
        images: [],
      },
    ],
  },
  studies: {
    display: true, // set to false to hide this section
    title: "Education",
    institutions: [
      {
        name: "Northeastern University",
        description: (
          <>MS, Mathematics and Computer Science, specializing in Artificial Intelligence · 2022</>
        ),
      },
      {
        name: "University of Massachusetts Boston, Honors College",
        description: (
          <>
            BS, Computer Science, concentration in Artificial Intelligence and Machine Learning ·
            2019
          </>
        ),
      },
      {
        name: "Bunker Hill Community College",
        description: <>AS, Computer Science · 2017</>,
      },
    ],
  },
  technical: {
    display: true, // set to false to hide this section
    title: "Skills",
    skills: [
      {
        title: "AI training & LLM evaluation",
        description: (
          <>
            Assessing large language model responses, Reinforcement Learning from Human Feedback
            (RLHF), data annotation, prompt engineering and human-in-the-loop evaluation of
            generative AI.
          </>
        ),
        tags: [
          { name: "LLMs", icon: "chat" },
          { name: "RLHF" },
          { name: "Prompt engineering" },
          { name: "Generative AI" },
        ],
        images: [],
      },
      {
        title: "Machine learning & deep learning",
        description: (
          <>
            Building and evaluating supervised, unsupervised and deep learning models, from data
            preprocessing and feature engineering to performance testing and optimization.
          </>
        ),
        tags: [
          { name: "Python", icon: "python" },
          { name: "Deep learning", icon: "brain" },
          { name: "Model evaluation" },
        ],
        images: [],
      },
      {
        title: "Data engineering & analytics",
        description: (
          <>
            Extracting, cleaning, transforming and validating data; exploratory and statistical
            analysis; KPI reporting, dashboards and visualizations.
          </>
        ),
        tags: [
          { name: "SQL", icon: "database" },
          { name: "Python", icon: "python" },
          { name: "Data quality" },
          { name: "Dashboards", icon: "chart" },
        ],
        images: [],
      },
      {
        title: "Software engineering",
        description: (
          <>
            Backend services and RESTful APIs, database-backed data processing, testing, code
            review and version control.
          </>
        ),
        tags: [{ name: "REST APIs", icon: "api" }, { name: "Git", icon: "git" }, { name: "Testing" }],
        images: [],
      },
    ],
  },
};

const blog: Blog = {
  path: "/blog",
  label: "Blog",
  title: "Writing about machine learning and AI evaluation",
  description: `Read what ${person.name} has been up to recently`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};

const work: Work = {
  path: "/work",
  label: "Work",
  title: `Projects – ${person.name}`,
  description: `Machine learning, data analytics and software engineering work by ${person.name}`,
  // Create new project pages by adding a new .mdx file to app/work/projects
  // All projects will be listed on the /home and /work routes
};

const gallery: Gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `A photo collection by ${person.name}`,
  // Images by https://lorant.one
  // These are placeholder images, replace with your own
  images: [
    {
      src: "/images/gallery/horizontal-1.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-4.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-3.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-1.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/vertical-2.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-2.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/horizontal-4.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-3.jpg",
      alt: "image",
      orientation: "vertical",
    },
  ],
};

export { person, social, newsletter, home, about, blog, work, gallery };
