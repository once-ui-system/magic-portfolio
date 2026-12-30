import {
  Aesthetic,
  DataStyleConfig,
  DisplayConfig,
  FeaturesConfig,
  HomeSection,
  NewsletterFormConfig,
  ProtectedRoutesConfig,
  RoutesConfig,
  SameAsConfig,
  SchemaConfig,
  SeoConfig,
  SocialSharingConfig,
  StyleConfig,
} from "@/types";
import { home, person, social } from "./content";
import { aesthetics, type AestheticName } from "./aesthetics";
import { aiSearchBots, aiTrainingBots } from "./aiCrawlers";

// IMPORTANT: Replace with your own domain address - it's used for SEO in meta tags and schema
const baseURL: string = "https://magic-portfolio-demo.vercel.app";

const routes: RoutesConfig = {
  "/": true,
  "/about": true,
  "/work": true,
  "/blog": true,
  "/gallery": true,
  // A "now page": what you're focused on at the moment, written in `now` in content.tsx
  "/now": false,
};

const display: DisplayConfig = {
  location: true,
  time: true,
  themeSwitcher: true,
  // Shows a picker that lets visitors try every aesthetic. Handy for a demo,
  // usually off on a real portfolio.
  aestheticSwitcher: true,
  // Slides the header away while scrolling down a page and brings it back on scroll up.
  // Default: false
  hideHeaderOnScroll: false,
};

// Enable password protection on selected routes
// Set password in the .env file, refer to .env.example
const protectedRoutes: ProtectedRoutesConfig = {
  "/work/automate-design-handovers-with-a-figma-to-code-pipeline": true,
};

// The look of the whole site: classic | editorial | swiss | aurora | terminal
// Each one sets colors, fonts, background and home page layout (see aesthetics.ts).
const aesthetic: AestheticName = "editorial";

// Fine-tune the aesthetic: anything set here wins over its choices.
const styleOverrides: Partial<StyleConfig> = {
  theme: "system", // dark | light | system
  // neutral: "gray", // sand | gray | slate | mint | rose | dusk
  // brand: "cyan", // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan
  // accent: "red", // same options as brand
  // solid: "contrast", // color | contrast | inverse
  // solidStyle: "flat", // flat | plastic
  // border: "playful", // rounded | playful | conservative | sharp
  // surface: "translucent", // filled | translucent
  // transition: "all", // all | micro | macro | none
  // scaling: "100", // 90 | 95 | 100 | 105 | 110
};

// Reorder, remove or swap home page sections. Leave empty to use the aesthetic's own.
// Example: [{ type: "hero", variant: "split" }, { type: "work", variant: "index" }]
const homeSections: HomeSection[] = [];

const activeAesthetic: Aesthetic = aesthetics[aesthetic];

const style: StyleConfig = {
  theme: "system",
  ...activeAesthetic.style,
  ...styleOverrides,
};

const dataStyle: DataStyleConfig = {
  variant: "gradient", // flat | gradient | outline
  mode: "categorical", // categorical | divergent | sequential
  height: 24, // default chart height
  axis: {
    stroke: "var(--neutral-alpha-weak)",
  },
  tick: {
    fill: "var(--neutral-on-background-weak)",
    fontSize: 11,
    line: false,
  },
};

// Newsletter signups go straight into your Aveiro audience (https://www.aveiro.app),
// where you can write and send the newsletter too. In Aveiro, open Audience → Embed,
// create a form, add this site's domain to its allowed sites and paste the form's public ID here.
const newsletterForm: NewsletterFormConfig = {
  aveiroEmbedId: "",
  effects: {
    mask: {
      cursor: true,
      x: 50,
      y: 0,
      radius: 100,
    },
    gradient: {
      display: true,
      opacity: 90,
      x: 50,
      y: 0,
      width: 50,
      height: 50,
      tilt: 0,
      colorStart: "accent-background-strong",
      colorEnd: "static-transparent",
    },
    dots: {
      display: true,
      opacity: 20,
      size: "2",
      color: "brand-on-background-weak",
    },
    grid: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      width: "0.25rem",
      height: "0.25rem",
    },
    lines: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      size: "16",
      thickness: 1,
      angle: 90,
    },
  },
};

// default schema data — pulls from content.tsx so there's one source of truth
const schema: SchemaConfig = {
  logo: "",
  type: "Person",
  name: person.name,
  description: home.description,
  email: person.email,
};

// social links — derived from the social array in content.tsx to avoid duplication
const sameAs: SameAsConfig = {
  threads: social.find((s) => s.name === "Threads")?.link ?? "",
  linkedin: social.find((s) => s.name === "LinkedIn")?.link ?? "",
  discord: social.find((s) => s.name === "Discord")?.link ?? "",
};

// social sharing configuration for blog posts
const socialSharing: SocialSharingConfig = {
  display: true,
  platforms: {
    x: true,
    linkedin: true,
    facebook: false,
    pinterest: false,
    whatsapp: false,
    reddit: false,
    telegram: false,
    email: true,
    copyLink: true,
  },
};

// What the site tells search engines and AI tools. Password-protected and switched-off pages
// are never included.
const seo: SeoConfig = {
  // /sitemap-images.xml lists your gallery photos for image search, and robots.txt points to it
  imageSitemap: true,
  // Structured data on /gallery: each photo with its size, your name as creator and credit,
  // and a copyright notice (gallery.copyrightNotice in content.tsx)
  galleryStructuredData: true,
  // /llms.txt is a plain-text guide to your site for AI assistants. fullText adds
  // /llms-full.txt with the full text of every project and post. Set either to false to 404 it.
  llmsTxt: {
    enabled: true,
    fullText: true,
  },
  // Which AI crawlers robots.txt lets in. Search bots answer questions and link back to you;
  // training bots collect text to train models. Regular search engines are always allowed.
  aiCrawlers: {
    search: true,
    // true (the default) lets training bots in; false keeps them out
    training: true,
    // The user agents each switch covers. Add or remove names, e.g.
    // [...aiSearchBots, "YouBot"], or replace a list with your own.
    searchBots: aiSearchBots,
    trainingBots: aiTrainingBots,
  },
};

// Optional features. Each key switches one feature on or off; see the comment on each.
const features: FeaturesConfig = {
  // Briefly highlight the heading a #link lands on. Default: true
  hashHighlight: true,
  // Colours the browser's toolbar like the page, and follows the theme switcher. Default: true
  themeColor: true,
  // Thin progress bar at the top of blog posts and project pages. Default: true
  readingProgress: true,
  // "On this page" list that folds open above posts and projects on phones. Default: true
  mobileToc: true,
  // "On this page" sidebar on project pages, like the one on blog posts. Default: true
  projectToc: true,
  // Offers to jump back to where a reader stopped in a post or project. Default: true
  resumeReading: true,
  // Select text in a post or project to copy or share it as a quote. Default: true
  // Platforms follow socialSharing.platforms below.
  quoteShare: true,
  // Topic chips above the blog listing that filter posts by their tag. Default: true
  tagFilter: true,
  // Floating button that scrolls back to the top of long pages. Default: true
  backToTop: true,
  // In the installed app, keeps pages a visitor has opened readable without a connection, and lists
  // them on /offline. Ordinary browser tabs get no service worker. Switching it off again removes
  // the worker and its copies from devices that have them. Default: false
  offlineReading: false,
  // ⌘K / Ctrl+K command palette, with a search button in the header. Default: true
  search: true,
  // Lets visitors install the site as an app: serves /manifest.webmanifest, with icons made from
  // person.avatar at build time (a JPG or PNG; square works best). Default: true
  installable: true,
  // Thin bar at the top of the window while a page loads. It holds still with reduced motion.
  // Default: true
  navigationProgress: true,
  // Short fade of the page content after each navigation. Skipped with reduced motion, and
  // when style.transition is "none" or "micro". Default: true
  routeTransition: true,
  // "5 min read" next to the date on blog posts. Default: true
  readingTime: true,
  // "Related writing" on project pages and "From the project" on the posts they list. Default: true
  relatedWriting: true,
  // Previous / next project at the end of each project page. Default: true
  projectNavigation: true,
  // Read counts on posts and projects. Needs Upstash Redis: see .env.example and the README.
  // Default: false
  viewCounts: false,
  // Like button on posts and projects. Needs Upstash Redis: see .env.example and the README.
  // Default: false
  likes: false,
  // Images in posts and projects open in the photo viewer (gallery.viewer in content.tsx), with
  // the other images of the page. false enlarges one image at a time. Default: true
  imageZoom: true,
  // The <Video> component in posts and projects: a silent loop with a pause button, or a player with
  // controls. false leaves it out of the page. Default: true
  video: true,
  // Makes small WebP copies of the pictures in public/images when the site is built, and serves those
  // instead of the host's image optimisation, so pictures don't count against its quota. Makes the
  // build a little longer. Default: false
  smallImages: false,
  // A photo's title and year over it in the gallery, on hover and keyboard focus. Photos without
  // a title (gallery.images in content.tsx) show none. Default: true
  galleryCaptions: true,
  // "Nº 07" on posts and projects, on their cards and pages. The oldest is number 1, so a new one
  // never renumbers the rest. Default: false
  numbering: false,
  // On the work page, the cover of a project with three `story` panels in its front matter splits
  // and turns into them on scroll. Projects without a story keep the carousel. Default: true
  projectStory: true,
  // A post or project dated in the future (`publishedAt`) stays out of lists, RSS, the sitemap and
  // search until that date, then appears by itself: no redeploy needed on a Node or Vercel host.
  // A date without a time goes live at midnight UTC. Default: true
  scheduledPosts: true,
  // The two posts at the end of a post: same topic (`tag`) first, then closest in date, under
  // "Read next". false shows the two most recent posts. Default: true
  readNext: true,
  // Posts listed in a series (blog.series in content.tsx) show "2 of 5" and, at the end, the next
  // one. Default: true
  readingSeries: true,
  // The command palette (features.search) also searches the text of posts and projects, and shows
  // the matching line. The text is fetched only when the palette is opened. Default: true
  fullTextSearch: true,
  // Shows the header's theme button as a switch with a sliding knob. Needs display.themeSwitcher.
  // Default: false
  themeSwitch: false,
  // Buttons on the 404 page to home and your enabled pages, so a lost visitor has somewhere to go.
  // Default: false
  notFoundLinks: false,
};

export {
  display,
  newsletterForm,
  routes,
  protectedRoutes,
  baseURL,
  aesthetic,
  activeAesthetic,
  homeSections,
  styleOverrides,
  style,
  schema,
  sameAs,
  socialSharing,
  dataStyle,
  seo,
  features,
};
