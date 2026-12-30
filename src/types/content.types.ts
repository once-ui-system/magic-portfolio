import type { IconName } from "@/resources/icons";
import type { zones } from "tzdata";

/**
 * IANA time zone string (e.g., 'Asia/Calcutta', 'Europe/Vienna').
 * See: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
 */
export type IANATimeZone = Extract<keyof typeof zones, string>; // Narrow to string keys for React usage

/**
 * Represents a person featured in the portfolio.
 */
export type Person = {
  /** First name of the person */
  firstName: string;
  /** Last name of the person */
  lastName: string;
  /** The name you want to display, allows variations like nicknames */
  name: string;
  /** Role or job title */
  role: string;
  /** Path to avatar image */
  avatar: string;
  /** Email address */
  email: string;
  /** IANA time zone location */
  location: IANATimeZone;
  /** Languages spoken */
  languages?: string[];
  /**
   * BCP 47 language tag for the HTML lang attribute (e.g., 'en', 'ja', 'zh-TW').
   * Defaults to 'en' if not set.
   * See: https://www.iana.org/assignments/language-subtag-registry
   */
  locale?: string;
};

/**
 * Newsletter Section
 * @description The below information will be displayed on the Home page in Newsletter block
 */
export type Newsletter = {
  /** Whether to display the newsletter section */
  display: boolean;
  /** Title of the newsletter   */
  title: React.ReactNode;
  /** Description of the newsletter */
  description: React.ReactNode;
};

/**
 * Back-to-top button.
 * @description The floating button that scrolls back up; switch it with `features.backToTop`.
 */
export type BackToTop = {
  /** Its tooltip and accessible name. Default "Back to top" */
  label?: string;
};

/**
 * Command palette labels.
 * @description The ⌘K palette (`features.search`). Every label is optional, English by default.
 */
export type Search = {
  /** Accessible name of the palette and its header button. Default "Search" */
  label?: string;
  /** Group headings in the results. Posts and projects use `blog.label` and `work.label` */
  sections?: {
    /** Default "Pages" */
    pages?: string;
    /** Default "Actions" */
    actions?: string;
    /** Your social links. Default "Links" */
    links?: string;
  };
  /** Names of the built-in actions */
  actions?: {
    /** Default "Switch light or dark theme" */
    theme?: string;
    /** Default "Copy email address" */
    copyEmail?: string;
    /** Toast after copying. Default "Email address copied." */
    emailCopied?: string;
    /** Default "RSS feed" */
    rss?: string;
  };
};

/**
 * Social link configuration.
 */
export type Social = Array<{
  /** Name of the social platform */
  name: string;
  /** Icon for the social platform
   * The icons are a part of "src/resources/icons.ts" file.
   * If you need a different icon, import it there and reference it everywhere else
   */
  icon: IconName;
  /**
   * The link to the social platform
   *
   * The link is not validated by code, make sure it's correct
   */
  link: string;
  /** Whether this social link is essential and should be displayed on the about page */
  essential?: boolean;
}>;

/**
 * Footer configuration.
 * @description Pick the footer's layout. Every variant keeps the Once UI attribution line.
 */
export type Footer = {
  /**
   * `minimal`: one row with the copyright, the attribution and your social icons.
   * `columns`: your name and role, local time and link columns above that row.
   */
  variant: "minimal" | "columns";
  /** Show the time where you are (from `person.location`) in the columns footer */
  localTime?: boolean;
  /** The column of your enabled pages in the columns footer. Default: shown, titled "Pages" */
  pages?: {
    display?: boolean;
    title?: string;
  };
  /** The column of your social links in the columns footer. Default: shown, titled "Connect" */
  connect?: {
    display?: boolean;
    title?: string;
  };
  /** Extra link columns after Pages and Connect in the columns footer */
  columns?: Array<{
    title: string;
    links: Array<{ label: string; href: string }>;
  }>;
};

/**
 * Base interface for page configuration with common properties.
 */
export interface BasePageConfig {
  /** Path to the page
   *
   * The path should be relative to the public directory
   */
  path: `/${string}` | string;
  /** Label for navigation or display */
  label: string;
  /** Title of the page */
  title: string;
  /** Description for SEO and metadata */
  description: string;
  /** OG Image should be put inside `public/images` folder */
  image?: `/images/${string}` | string;
}

/**
 * Home page configuration.
 */
export interface Home extends BasePageConfig {
  /** The image to be displayed in metadata
   *
   * The image needs to be put inside `/public/images/` directory
   */
  image: `/images/${string}` | string;
  /** The headline of the home page */
  headline: React.ReactNode;
  /** Featured badge, which appears above the headline */
  featured: {
    display: boolean;
    title: React.ReactNode;
    href: string;
  };
  /** The sub text which appears below the headline */
  subline: React.ReactNode;
  /** A status line shown by the statement and split heroes, e.g. "Open to new projects". Leave empty to hide it. */
  availability?: string;
  /** Words for the ticker section and the terminal hero, e.g. what you do or tools you use */
  ticker?: string[];
  /** The contact section: a short invitation plus buttons for your social links */
  contact?: {
    title: React.ReactNode;
    description?: React.ReactNode;
    /** Names from `social` to show as buttons, in this order. Leave empty to show the essential ones. */
    links?: string[];
  };
  /** Heading of the gallery section. Defaults: `gallery.label`, link "All photos" */
  galleryMarquee?: {
    title?: string;
    /** The link to /gallery */
    linkLabel?: string;
  };
  /** Heading of the "featured" posts section. Defaults: "Writing", link "All posts" */
  featuredPosts?: {
    title?: string;
    /** The link to /blog */
    linkLabel?: string;
  };
}

/**
 * About page configuration.
 * @description Configuration for the About page, including sections for table of contents, avatar, calendar, introduction, work experience, studies, and technical skills.
 */
export interface About extends BasePageConfig {
  /** Table of contents configuration */
  tableOfContent: {
    /** Whether to display the table of contents */
    display: boolean;
    /** Whether to show sub-items in the table of contents */
    subItems: boolean;
  };
  /** Avatar section configuration */
  avatar: {
    /** Whether to display the avatar */
    display: boolean;
  };
  /** Calendar section configuration */
  calendar: {
    /** Whether to display the calendar */
    display: boolean;
    /** Link to the calendar */
    link: string;
  };
  /** Introduction section */
  intro: {
    /** Whether to display the introduction */
    display: boolean;
    /** Title of the introduction section */
    title: string;
    /** Description of the introduction section */
    description: React.ReactNode;
  };
  /** Awards section, shown above work experience. Switch: features.awards */
  awards?: {
    /** Whether to display awards */
    display: boolean;
    /** Title for the awards section */
    title: string;
    /** List of awards */
    items: Array<{
      /** Award or competition name */
      event: string;
      /** When it was, e.g. "2024" */
      timeframe: string;
      /** What you won, one line each */
      results: string[];
      /** A few words about it */
      description?: React.ReactNode;
      /** Where to read more */
      link?: {
        label: string;
        href: string;
      };
    }>;
  };
  /** Work experience section */
  work: {
    /** Whether to display work experience */
    display: boolean;
    /** Title for the work experience section */
    title: string;
    /** List of work experiences */
    experiences: Array<{
      /** Company name */
      company: string;
      /** Timeframe of employment */
      timeframe: string;
      /** Role or job title */
      role: string;
      /** Achievements at the company */
      achievements: React.ReactNode[];
      /** Images related to the experience */
      images?: Array<{
        /** Image source path */
        src: string;
        /** Image alt text */
        alt: string;
        /** Image width ratio */
        width: number;
        /** Image height ratio */
        height: number;
      }>;
    }>;
  };
  /** Studies/education section */
  studies: {
    /** Whether to display studies section */
    display: boolean;
    /** Title for the studies section */
    title: string;
    /** List of institutions attended */
    institutions: Array<{
      /** Institution name */
      name: string;
      /** Description of studies */
      description: React.ReactNode;
    }>;
  };
  /** Technical skills section */
  technical: {
    /** Whether to display technical skills section */
    display: boolean;
    /** Title for the technical skills section */
    title: string;
    /** List of technical skills */
    skills: Array<{
      /** Skill title */
      title: string;
      /** Skill description */
      description?: React.ReactNode;
      /** Skill tags */
      tags?: Array<{
        name: string;
        icon?: IconName;
      }>;
      /** Images related to the skill */
      images?: Array<{
        /** Image source path */
        src: string;
        /** Image alt text */
        alt: string;
        /** Image width ratio */
        width: number;
        /** Image height ratio */
        height: number;
      }>;
    }>;
  };
}

/**
 * Blog page configuration.
 * @description Configuration for the Blog page, including metadata and navigation label.
 */
export interface Blog extends BasePageConfig {
  /** The contents list above posts and projects on phones (`features.mobileToc`) */
  mobileToc?: {
    /** Title of the folded list. Default "On this page" */
    title?: string;
  };
  /** The offer to jump back on posts and project pages (`features.resumeReading`) */
  resumeReading?: {
    /** The question in the toast. Default "Pick up where you left off?" */
    prompt?: string;
    /** The button that jumps back. Default "Continue" */
    action?: string;
  };
  /** The toolbar for sharing a selected passage on posts and project pages (`features.quoteShare`) */
  quoteShare?: {
    /** Name of the toolbar for screen readers. Default "Share quote" */
    toolbar?: string;
    /** Tooltip of a platform's button. Default: platform => `Share quote on ${platform}` */
    shareOn?: (platform: string) => string;
    /** Tooltip of the copy button. Default "Copy quote" */
    copy?: string;
    /** Toast after copying. Default "Quote copied to clipboard" */
    copied?: string;
    /** Toast when copying fails. Default "Couldn't copy the quote" */
    copyFailed?: string;
    /** Announced to screen readers when a passage is selected */
    hint?: string;
  };
  /** The topic chips above the blog listing (`features.tagFilter`) */
  tagFilter?: {
    /** The chip that shows every post. Default "All" */
    all?: string;
    /** Name of the chip row for screen readers. Default "Filter posts by topic" */
    label?: string;
    /** Announced to screen readers after picking a topic. Default: "3 posts about Design" */
    results?: (count: number, tag: string) => string;
  };
  /** A post's number (`features.numbering`). Default: number => "Nº 07" */
  numberLabel?: (number: number) => string;
  /** The posts suggested at the end of a post (`features.readNext`) */
  readNext?: {
    /** Heading above them. Default "Read next" */
    title?: string;
  };
  /** Posts meant to be read in order (`features.readingSeries`) */
  series?: Array<{
    title: string;
    /** Post slugs (file names without .mdx), first to last. A post belongs to one series */
    posts: string[];
  }>;
  /** Text shown on posts in a series */
  seriesLabels?: {
    /** Default: (position, total, title) => `${position} of ${total} in ${title}` */
    position?: (position: number, total: number, title: string) => string;
    /** Label of the card for the next post. Default "Next in this series" */
    next?: string;
    /** Shown on the last post. Default "That was the last post in this series." */
    end?: string;
  };
  /** The line under a post's title, next to its date */
  postMeta?: {
    /** Before the date of the last revision (front matter `updatedAt`). Default "Updated" */
    updated?: string;
    /** Reading time (`features.readingTime`). Default: minutes => `${minutes} min read` */
    readingTime?: (minutes: number) => string;
  };
  /** Read counts beside the date on posts and project pages (`features.viewCounts`) */
  viewCounts?: {
    /** The count, already shortened ("1.2k"), and the exact number. Default: "12 reads" */
    reads?: (formatted: string, count: number) => string;
  };
  /** The like button on posts and project pages (`features.likes`) */
  likes?: {
    /** Its accessible name. Default: "Like this post, 3 likes" */
    label?: (count: number, kind: "post" | "project") => string;
  };
  /** Images in posts and projects that open in the photo viewer (`features.imageZoom`) */
  imageZoom?: {
    /** Name of an image's button. Default: alt => (alt ? `View larger: ${alt}` : "View image larger") */
    open?: (alt: string) => string;
  };
}

/**
 * Work/projects page configuration.
 * @description Configuration for the Work/Projects page, including metadata and navigation label.
 */
export interface Work extends BasePageConfig {
  /** A project's number (`features.numbering`). Default: number => "Nº 07" */
  numberLabel?: (number: number) => string;
  /** Posts a project lists under `related` in its front matter (`features.relatedWriting`) */
  relatedWriting?: {
    /** Heading above them on the project page. Default "Related writing" */
    title?: string;
    /** Label of the card on each of those posts that links back. Default "From the project" */
    fromProject?: string;
  };
  /** Previous and next project at the end of a project page (`features.projectNavigation`) */
  projectNavigation?: {
    /** Name of the links for screen readers. Default "More projects" */
    label?: string;
    /** Default "Previous project" */
    previous?: string;
    /** Default "Next project" */
    next?: string;
  };
}

/**
 * Now page configuration (`/now`, switched on in `routes`).
 * @description What you're working on at the moment. See https://nownownow.com/about
 */
export interface Now extends BasePageConfig {
  /** When you last rewrote the page, "YYYY-MM-DD". Shown on it and used in the sitemap */
  updatedAt: string;
  /** Label before that date. Default "Last updated" */
  updatedLabel?: string;
  /** A short paragraph above the sections */
  intro?: React.ReactNode;
  /** Groups such as "Building" or "Reading". A section without items isn't shown */
  sections: Array<{
    title: string;
    items: Array<{
      text: string;
      /** A page of yours ("/work/...") or a full address */
      href?: string;
      /** A second, quieter line */
      note?: string;
    }>;
  }>;
}

/**
 * Gallery page configuration.
 * @description Configuration for the Gallery page, including metadata, navigation label, and image list.
 */
export interface Gallery extends BasePageConfig {
  /** List of images in the gallery */
  images: Array<{
    /** Image source path */
    src: string;
    /** Image alt text */
    alt: string;
    /**
     * Crop the thumbnail to 16 / 9 ("horizontal") or 3 / 4 ("vertical"). Optional: without it,
     * the thumbnail keeps the photo's own proportions, read from the file in /public.
     */
    orientation?: string;
    /**
     * Name of the photo, for its caption (`features.galleryCaptions`), the viewer and search engines
     * (`seo.galleryStructuredData`, which defaults to the alt text)
     */
    title?: string;
    /** Year the photo was taken, e.g. "2024". Shown beside the title, and used for its date and copyright notice */
    year?: string;
  }>;
  /**
   * Copyright notice search engines show with each photo (`seo.galleryStructuredData`).
   * Default: year => `© ${year} ${person.name}`, with the photo's year or the current one
   */
  copyrightNotice?: (year: string) => string;
  /** The full-screen photo viewer that opens when a photo is clicked or tapped */
  viewer?: PhotoViewerConfig;
}

/**
 * The full-screen photo viewer (`gallery.viewer`).
 * @description Swipe, pinch and double-tap zoom, keyboard arrows, and Back to close.
 */
export interface PhotoViewerConfig {
  /** Open photos in the viewer. When false, a click enlarges the single photo, as before. Default true */
  display: boolean;
  /** Put the open photo in the address bar (`?photo=<file name>`) so a link opens it. Default true */
  deepLink?: boolean;
  /** Name of that address bar parameter. Default "photo" */
  deepLinkParam?: string;
  /**
   * Serve the viewer's photos through Next.js image optimization (resized for each screen).
   * Set to false to serve the original files instead, e.g. to stay inside Vercel's free image
   * quota; then keep the files in /public already resized and compressed. Default true
   */
  optimizeImages?: boolean;
  /** Text of the viewer's controls and screen reader announcements */
  labels?: PhotoViewerLabels;
}

/** Text of the photo viewer. Each one is optional and falls back to the English default. */
export interface PhotoViewerLabels {
  /** Name of the viewer for screen readers. Default "Photo viewer" */
  dialog?: string;
  /** Name of a photo's button in the gallery. Default: alt => `View ${alt}` */
  open?: (alt: string) => string;
  /** Default "Close photo viewer" */
  close?: string;
  /** Default "Previous photo" */
  previous?: string;
  /** Default "Next photo" */
  next?: string;
  /** Announced on every photo. Default: (current, total) => `Photo ${current} of ${total}` */
  counter?: (current: number, total: number) => string;
  /** Shown when a photo fails to load. Default "Couldn't load this photo" */
  error?: string;
  /** Button that loads it again. Default "Try again" */
  retry?: string;
}
