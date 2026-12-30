import {
  BorderStyle,
  NeutralColor,
  ScalingSize,
  Schemes,
  SolidStyle,
  SolidType,
  SurfaceStyle,
  Theme,
  TransitionStyle,
} from "@once-ui-system/core";
import type { ChartMode, ChartVariant } from "@once-ui-system/core/data";
import type { HomeSection } from "./aesthetic.types";

/**
 * Display configuration for UI elements.
 */
export type DisplayConfig = {
  location: boolean;
  time: boolean;
  themeSwitcher: boolean;
  aestheticSwitcher: boolean;
  /** Slide the header away while scrolling down; it returns on scroll up. Off in the sample. */
  hideHeaderOnScroll: boolean;
};

/**
 * Route configuration for enabled/disabled routes.
 */
export type RoutesConfig = Record<`/${string}`, boolean>;

/**
 * Protected route configuration.
 */
export type ProtectedRoutesConfig = Record<`/${string}`, boolean>;

/**
 * Style customization for main layout.
 */
export type StyleConfig = {
  theme: Theme;
  neutral: NeutralColor;
  brand: Schemes;
  accent: Schemes;
  solid: SolidType;
  solidStyle: SolidStyle;
  border: BorderStyle;
  surface: SurfaceStyle;
  transition: TransitionStyle;
  scaling: ScalingSize;
};

/**
 * Data style configuration for charts.
 */
export type DataStyleConfig = {
  variant: ChartVariant;
  mode: ChartMode;
  height: number;
  axis: {
    stroke: string;
  };
  tick: {
    fill: string;
    fontSize: number;
    line: boolean;
  };
};

/**
 * Effects configuration for UI visuals.
 */
export type EffectsConfig = {
  mask: {
    cursor: boolean;
    x: number;
    y: number;
    radius: number;
  };
  gradient: {
    display: boolean;
    opacity: number;
    x: number;
    y: number;
    width: number;
    height: number;
    tilt: number;
    colorStart: string;
    colorEnd: string;
  };
  dots: {
    display: boolean;
    opacity: number;
    size: string;
    color: string;
  };
  grid: {
    display: boolean;
    opacity: number;
    color: string;
    width: string;
    height: string;
  };
  lines: {
    display: boolean;
    opacity: number;
    color: string;
    size: string;
    thickness: number;
    angle: number;
  };
};

/**
 * Newsletter signup form, backed by an Aveiro embed form.
 */
export type NewsletterFormConfig = {
  aveiroEmbedId: string;
  effects: EffectsConfig;
};

/**
 * Schema data for SEO/meta tags.
 */
export type SchemaConfig = {
  logo: string;
  type: string;
  name: string;
  description: string;
  email: string;
};

/**
 * Social links for organization.
 */
export type SameAsConfig = {
  threads: string;
  linkedin: string;
  discord: string;
};

/**
 * Social sharing configuration for blog posts.
 */
export type SocialSharingConfig = {
  display: boolean;
  platforms: {
    x: boolean;
    linkedin: boolean;
    facebook: boolean;
    pinterest: boolean;
    whatsapp: boolean;
    reddit: boolean;
    telegram: boolean;
    email: boolean;
    copyLink: boolean;
  };
};

/** Opt-in quality-of-life features. Each key switches one feature on or off. */
export type FeaturesConfig = {
  /** Briefly highlight the heading or element a #link lands on. Default true. */
  hashHighlight?: boolean;
  /** Set the browser's theme-color from the page background of the chosen theme. Default true. */
  themeColor?: boolean;
  /** Thin progress bar at the top of blog posts and project pages. Default true. */
  readingProgress?: boolean;
  /** "On this page" list that folds open above posts and projects on phones. Default true. */
  mobileToc?: boolean;
  /** Interactive figures in MDX (`<Figure>`, `<DoublePendulum />`). Off renders nothing. Default false. */
  interactiveFigures?: boolean;
  /** "On this page" sidebar on project pages, like the one on blog posts. Default true. */
  projectToc?: boolean;
  /** Offers to jump back to where a reader stopped in a post or project. Default true. */
  resumeReading?: boolean;
  /** Select text in a post or project to copy or share it as a quote. Default true. */
  quoteShare?: boolean;
  /** Topic chips above the blog listing that filter posts by their tag. Default true. */
  tagFilter?: boolean;
  /** Floating button that scrolls back to the top of long pages. Default true. */
  backToTop?: boolean;
  /** ⌘K / Ctrl+K palette: pages, posts, projects, actions and social links. Default true. */
  search?: boolean;
  /** Serve a web app manifest and icons, so browsers can install the site as an app. Default true. */
  installable?: boolean;
  /** Thin bar at the top of the window while a page loads. Default true. */
  navigationProgress?: boolean;
  /** Short fade of the page content after each navigation. Default true. */
  routeTransition?: boolean;
  /** "5 min read" next to the date on blog posts. Default true. */
  readingTime?: boolean;
  /**
   * "Related writing" on project pages, from the project's front matter `related: [post slugs]`,
   * and a "From the project" card back on those posts. Default true.
   */
  relatedWriting?: boolean;
  /** Previous and next project cards at the end of project pages, in /work order. Default true. */
  projectNavigation?: boolean;
  /**
   * Read counts on posts and projects, stored in Upstash Redis (see .env.example). Default false.
   * Without Redis env it renders nothing, except in `next dev`, which counts in memory.
   */
  viewCounts?: boolean;
  /**
   * Like button on posts and projects, stored in Upstash Redis (see .env.example). Default false.
   * Without Redis env it renders nothing, except in `next dev`, which keeps likes in memory.
   */
  likes?: boolean;
  /** Images in posts and projects open in the photo viewer, with the other images of the page. Default true. */
  imageZoom?: boolean;
  /** `<Video>` in MDX: a looping clip with a poster and pause button, or one with controls. Default true. */
  video?: boolean;
  /** Serve copies of public/images made at build time, not the host's image optimiser. Default false. */
  smallImages?: boolean;
  /** A photo's `title` and `year` over it in the gallery, on hover and keyboard focus. Default true. */
  galleryCaptions?: boolean;
  /** "Nº 07" on posts and projects, counted from the oldest. Default false. */
  numbering?: boolean;
  /**
   * On the work page, the cover of a project with three `story` panels in its front matter splits
   * and turns into them on scroll, in place of the carousel. Default true.
   */
  projectStory?: boolean;
  /**
   * Keep posts and projects with a future `publishedAt` hidden until that date. While one is waiting,
   * pages are regenerated every few minutes so it appears without a redeploy. Default true.
   */
  scheduledPosts?: boolean;
  /** Pick the posts at the end of a post by shared topic, then closest date. Default true. */
  readNext?: boolean;
  /** "2 of 5" and the next post on posts that belong to a series in `blog.series`. Default true. */
  readingSeries?: boolean;
  /** The command palette also searches the body of posts and projects. Needs `search`. Default true. */
  fullTextSearch?: boolean;
  /** The header's light and dark control as a switch instead of an icon button. Default false. */
  themeSwitch?: boolean;
  /** Buttons on the 404 page leading to home and the enabled pages. Default false. */
  notFoundLinks?: boolean;
};

/**
 * What the site tells search engines and AI tools beyond meta tags.
 */
export type SeoConfig = {
  /** Serve /sitemap-images.xml with the gallery photos and list it in robots.txt. Off makes it 404. */
  imageSitemap: boolean;
  /** Describe the gallery as an ImageGallery in JSON-LD, with creator, credit and copyright per photo. */
  galleryStructuredData: boolean;
  /** Plain-text guides to the site for AI assistants (https://llmstxt.org). */
  llmsTxt: {
    /** Serve /llms.txt: your pages, projects and posts with their summaries. Off makes it 404. */
    enabled: boolean;
    /** Also serve /llms-full.txt with the full text of every project and post. Needs `enabled`. */
    fullText: boolean;
  };
  /** Which AI crawlers robots.txt lets in. Regular search engines are always allowed. */
  aiCrawlers: {
    /** Let in bots that fetch pages to answer a question or build an AI search index. */
    search: boolean;
    /** Let in bots that collect text to train AI models. */
    training: boolean;
    /** User agents `search` covers. Defaults to `aiSearchBots` in src/resources/aiCrawlers.ts. */
    searchBots?: string[];
    /** User agents `training` covers. Defaults to `aiTrainingBots` in src/resources/aiCrawlers.ts. */
    trainingBots?: string[];
  };
};

/**
 * Top-level config types for once-ui.config.js
 */
export type OnceUIConfig = {
  display: DisplayConfig;
  newsletterForm: NewsletterFormConfig;
  routes: RoutesConfig;
  protectedRoutes: ProtectedRoutesConfig;
  baseURL: string;
  aesthetic: string;
  homeSections: HomeSection[];
  style: StyleConfig;
  schema: SchemaConfig;
  sameAs: SameAsConfig;
  socialSharing: SocialSharingConfig;
  dataStyle: DataStyleConfig;
  seo: SeoConfig;
  features: FeaturesConfig;
};
