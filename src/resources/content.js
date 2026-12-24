const person = {
  firstName: "Ho Viet",
  lastName: "Duc Luong",
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: "Computer Science Lecturer, Researcher, MSc.",
  avatar: "/images/avatar2.jpeg",
  email: "luonghvd@soict.hust.edu.vn",
  location: "Asia/Ho_Chi_Minh", // Expecting the IANA time zone identifier, e.g., 'Europe/Vienna'
  locationreal: "Hanoi, Vietnam",     // For internal time functions
  languages: ["English", "Vietnamese"], // optional: Leave the array empty if you don't want to display languages
};

const newsletter = {
  display: true,
  title: <>Donate to {person.lastName}&apos;s Work</>,
  description: (
    <>
      If you appreciate my work and want to support my research, consider donating.
      Your contributions will help me continue my research and share my findings with the
      community.
    </>
  ),
  account: "Through Internet banking at BIDV, account number 0853788995.",
  qr: {
    src: "/images/gallery/bidv-qr.jpg",
    alt: "BIDV donation QR",
  },
};

const social = [
  // Links are automatically displayed.
  // To use a new icon, add it to src/components/Icon.tsx
  {
    name: "Scholar",
    icon: "scholar",
    link: "https://scholar.google.com/citations?user=ljqNhTYAAAAJ&hl=en&oi=ao",
  },
  {
    name: "Orcid",
    icon: "orcid",
    link: "https://orcid.org/0000-0001-6690-5222",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/%C4%91%E1%BB%A9c-l%C6%B0%C6%A1ng-h%E1%BB%93-vi%E1%BA%BFt-7660742b9/",
  },
  {
    name: "Facebook",
    icon: "facebook",
    link: "https://www.facebook.com/luonghvd810",
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
  },
  {
    name: "SoICT, HUST",
    icon: "home",
    link: "https://soict.hust.edu.vn/en/m-s-ho-viet-duc-luong.html",
  },
];

const home = {
  path: "/",
  label: "Home",
  title: `${person.name}’s Portfolio`,
  description: `Portfolio website showcasing my work as a ${person.role}`,
  headline: <>Struggling means you are learning</>,
  subline: (
    <>
      I&apos;m {person.name}, currently a Junior Lecturer at SoICT, HUST, focusing on AI-powered optimization.
    </>
  ),
};

const about = {
  path: "/about",
  label: "About",
  title: `About – ${person.name}`,
  description: `Meet ${person.name}, ${person.role} from ${person.locationreal}`,
  metrics: {
    display: true,
    items: [
      {
        value: "202",
        label: "Citations",
      },
      {
        value: "9",
        label: "h-index",
      },
      {
        value: "30+",
        label: "Publications",
      },
      {
        value: "30+",
        label: "Research mentees",
      },
      {
        value: "5",
        label: "Books",
      },
    ],
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
      Ho Viet Duc Luong is a junior lecturer who graduated with an excellent MSc. degree (CPA: 4.0/4.0) in Data Science at SoICT, HUST. He received the BPA in the Thesis Defense Committee Optimization 2024 at SoICT, the Second Prize in VMO 2020, and a Gold Medal in the National Mathematical Olympiad for Students 2018. His research interests include evolutionary computation and AI applications in optimization for wireless communications and autonomous systems. 
        </>
    ),
  },
  researchInterests: {
    display: true,
    title: "Research Interests",
    topics: [
      "Artificial Intelligence",
      "Optimization",
      "Evolutionary Computation",
      "Wireless Communications",
      "Health Informatics",
      "Applied Agentic AI",
    ],
  },
  work: {
    display: true,
    title: "Work Experience",
    experiences: [
      {
        company: "Computer Science Department, SoICT, HUST",
        timeframe: "2025 – Present",
        role: "Junior Lecturer",
        achievements: [
          <>A lecturer in training.</>,
        ],
      },
      {
        company: "Computational Intelligence and Optimization Lab, International Research Center on Artificial Intelligence (BKAI), SoICT, HUST",
        timeframe: "2022 – Present",
        role: "Research Assistant & Researcher",
        achievements: [
          <>Optimization algorithms theory and applications.</>,
          <>My instructor: <a href="https://users.soict.hust.edu.vn/binhht"> Prof. Huynh Thi Thanh Binh</a></>
        ],
      },
      {
        company: "Modern Computer Networks and Communications Technology Lab, HUST",
        timeframe: "2023 – Present",
        role: "Research Assistant & Researcher",
        achievements: [
          <>Algorithms for resource management in beyond-5G communication systems.</>,
          <>My instructor: <a href="https://sites.google.com/site/chientrinhvn/home"> Dr. Trinh Van Chien</a></>
        ],
      },
    ],
  },   
  studies: {
    display: true,
    title: "Studies",
    institutions: [
      {
        name: "Hanoi University of Science and Technology",
        description: <>Master of Data Science (Elitech Program), 2024 – 2026. <br /> I was supported by the Master, PhD Scholarship Programme
of Vingroup Innovation Foundation (VINIF), code VINIF.2024.ThS.32. </>,
      },
      {
        name: "Hanoi University of Science and Technology",
        description: <>Bachelor of Computer Science (Talent Program), 2020 – 2024.</>,
      },
      {
        name: "Phan Boi Chau High School for the Gifted",
        description: <>Mathematics specialized class, 2017 – 2020.</>,
      },
    ],
  },
  technical: {
    display: true, // set to false to hide this section
    title: "Courses I am teaching at HUST",
    skills: [
      {
        title: "Applied Algorithms",
        description: <>Introduction to algorithms and data structures, with a focus on practical applications and problem-solving techniques.</>,
      },
      {
        title: "Object-Oriented Programming",
        description: <>Introduction to object-oriented programming concepts, including classes, inheritance, and polymorphism.</>,
      },
      // {
      //   title: "Discrete Math",
      //   description: <>Introduction to discrete mathematical structures and reasoning, including logic, sets, relations, functions, combinatorics, graph theory, and proof techniques.</>,
      // },
      {
        title: "Programming Technique",
        description: <>Introduction to programming techniques in C/C++ languages.</>,
      },
      {
        title: "Database",
        description: <>Practice with relational DBMS.</>,
      },
      {
        title: "Introduction to Programming",
        description: <>Introduction to programming concepts, including variables, control structures, and basic algorithms.</>,
      },
    ],
  },
  trainingMaterials: {
    display: true,
    title: "Training Materials",
    items: [
      { title: "Machine Learning", 
        description: <>Introduction to machine learning, covering regression, classification, model evaluation, cross-validation, clustering, dimensionality reduction, and ensemble methods.</>,        link: "https://drive.google.com/file/d/1gviZmBaJyFJBLt9AAZD3Q4i1QWNy2HR_/view?usp=drive_link" },
      { title: "Deep Learning Foundation", 
        description: <>Introduction to deep learning, covering neural networks, CNNs, sequence models, Transformers, transfer learning, generative models, graph neural networks, and foundation models.</>,
        link: "https://drive.google.com/drive/folders/1TJEqCH0OWDvXYkS1clSRw_R7_zad7kL8?usp=drive_link" },
      { title: "Optimization and Metaheuristics", 
        description: <>Introduction to optimization, covering gradient-based methods, evolutionary algorithms, swarm intelligence, multi-objective optimization, hybrid methods, constraint handling, and LLM-based heuristic design.</>,
        link: "https://drive.google.com/drive/folders/1o4N7UOru4ittp7pk3aYULxdAKfo3OdZ9?usp=drive_link" },
      { title: "Wireless Communications Engineering", 
        description: <>Introduction to wireless communications, covering signal representation, modulation, wireless channels, noise, signal detection, SNR and SINR, data rates, and applications of AI and optimization.</>,
        link: "https://drive.google.com/drive/folders/1gbw84_fIKf3RgcEY-yPmEo6Ln707cRHh?usp=drive_link" },
      ],
  },
  students: {
    display: true,
    title: "Excellent Members of My Research Group",
    people: [
      {
        name: "Lang Hong Nguyet Anh",
        avatar: "/images/students/LangHongNguyetAnh.jpg",
        description: <>ICT K68. Best Paper Award Nomination at GECCO 2026. President of the SoICT Students&apos; Association </>,
      },
      {
        name: "Tran Le Dung",
        avatar: "/images/students/TranLeDung.png",
        description: <>IT1 K67. First student I supervise Graduation Project. Best Presentation Award at Optimization Thesis Defense Committee.</>,
      },
      {
        name: "Pham Cong Hoang",
        avatar: "/images/students/PhamCongHoang.png",
        description: <>DSAI K69. Vibe President. 1st author of a paper accepted at ICLR 2027 with an absolute score of 4.</>,
      },
      {
        name: "Vu Van An",
        avatar: "/images/students/VuVanAn.jpeg",
        description: <>IT1 K69. Best Paper Award Nomination at GECCO 2026. Have research at WACV 2027</>,
      },
      {
        name: "Nguyen Tran Minh Nhat",
        avatar: "/images/students/NguyenTranMinhNhat.jpg",
        description: <>ICT K68.</>,
      },
      {
        name: "Dang Huu Khanh",
        avatar: "/images/students/DangHuuKhanh.jpg",
        description: <>IT1 K68. 1st author of a paper accepted at ICLR 2027.</>,
      },
    ],
  },
  enemies: {
    display: false,
    title: "Enemies",
    people: [],
  },
};

const blog = {
  path: "/blog",
  label: "Books ",
  title: "Books that I published...",
  description: `Read what ${person.name} has been up to recently`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};

const work = {
  path: "/work",
  label: "Publications",
  title: `Publications – ${person.name}`,
  description: `List of research papers and conference publications by ${person.name}`,
  // Labels used to filter the papers. A paper can carry any number of them,
  // listed in the "topics" field of its .mdx file.
  topicGroups: [
    {
      label: "Methods",
      topics: [
        { id: "optimization", label: "Optimization" },
        { id: "evolutionary", label: "Evolutionary computation" },
        { id: "multi-objective", label: "Multi-objective" },
        { id: "multitask", label: "Multitask & transfer" },
        { id: "exact", label: "Exact & graph algorithms" },
        { id: "learning", label: "Machine learning" },
      ],
    },
    {
      label: "Applications",
      topics: [
        { id: "networks", label: "Wireless & IoT networks" },
        { id: "robotics", label: "Robotics & logistics" },
        { id: "health", label: "Health & molecules" },
      ],
    },
  ],
};

const gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `A photo collection by ${person.name}`,
  images: [
    {
      src: "/images/gallery/Hoitotnghiep.jpg",
      alt: "Friends around a graduate under the parabola gate",
    },
    {
      src: "/images/gallery/CIOtotnghiep.jpg",
      alt: "Large group photo at graduation under the parabola gate",
    },
    {
      src: "/images/gallery/svnckh26.jpg",
      alt: "Three people at the HUST student research conference 2026",
    },
    {
      src: "/images/gallery/Gecco26deadline.JPEG",
      alt: "Team dinner around the GECCO 2026 deadline",
    },
    {
      src: "/images/gallery/marinabay2025.jpg",
      alt: "Portrait in front of Marina Bay Sands, Singapore, 2025",
    },
    {
      src: "/images/gallery/Meta2026.jpg",
      alt: "Group photo behind the Meta sign, 2026",
    },
    {
      src: "/images/gallery/30soict-hopxuong.JPEG",
      alt: "Choir on stage at the 30th anniversary of SoICT",
    },
    {
      src: "/images/gallery/metaSGP2026.jpg",
      alt: "Collage from the Facebook Wall at Meta Singapore, 2026",
    },
    {
      src: "/images/gallery/ChangiCrown2026.jpg",
      alt: "Collage of a hotel stay at Changi, Singapore, 2026",
    },
    {
      src: "/images/gallery/MarinaBay2026.jpg",
      alt: "Collage of the Marina Bay skyline, Singapore, 2026",
    },
    {
      src: "/images/gallery/Professor2025.PNG",
      alt: "Three people with flowers and a certificate in a rose garden, 2025",
    },
    {
      src: "/images/gallery/camranh2025.jpg",
      alt: "Family photo on a lawn in Cam Ranh, 2025",
    },
    {
      src: "/images/gallery/soict2025.JPEG",
      alt: "Certificate ceremony on stage at SOICT 2025",
    },
    {
      src: "/images/gallery/SVNCKH2025.jpg",
      alt: "Three people at the HUST student research conference 2025",
    },
    {
      src: "/images/gallery/30soictprofBinh.JPEG",
      alt: "Three people at the SoICT 30th anniversary exhibition",
    },
    {
      src: "/images/gallery/DamCuoiThayChien.jpg",
      alt: "Group photo with the couple at a wedding",
    },
    {
      src: "/images/gallery/sinno-bd23.png",
      alt: "Listening from the audience at a 2023 event",
    },
    {
      src: "/images/gallery/haidilao.PNG",
      alt: "Celebration with flowers at a Haidilao restaurant",
    },
    {
      src: "/images/gallery/asiaccs1.png",
      alt: "Conference banquet table at AsiaCCS",
    },
    {
      src: "/images/gallery/sinno.jpg",
      alt: "Team portrait in white polo shirts on a dark backdrop",
    },
    {
      src: "/images/gallery/BPAThanksParty.jpg",
      alt: "Three people holding award certificates",
    },
    {
      src: "/images/gallery/MomGrandma.jpg",
      alt: "Family portrait of three generations",
    },
    {
      src: "/images/gallery/twochildren.jpg",
      alt: "The two-volume Toán THCS book set",
    },
    {
      src: "/images/gallery/KienGraduation.jpg",
      alt: "Friends with a graduate in front of building C1",
    },
    {
      src: "/images/gallery/graduation.jpg",
      alt: "Graduates with flowers on campus",
    },
    {
      src: "/images/gallery/nhoque.jpg",
      alt: "Portrait on a boat on the Nho Que river",
    },
    {
      src: "/images/gallery/VinhandMsLanThanh.jpg",
      alt: "Three people at the Cuu Phan 2024 reunion",
    },
    {
      src: "/images/gallery/Taxua.jpg",
      alt: "Sunrise over a sea of clouds in Ta Xua",
    },
    {
      src: "/images/gallery/cupPhan.JPG",
      alt: "Trophy and medals on a table",
    },
    {
      src: "/images/gallery/ChauinSonLa.jpg",
      alt: "Two people by a river in Son La",
    },
    {
      src: "/images/gallery/Champion.jpg",
      alt: "Volleyball teams on court after a tournament",
    },
  ],
};

export { person, social, newsletter, home, about, blog, work, gallery };
