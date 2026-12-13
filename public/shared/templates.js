// Ready-made sites people can start from, then change by chatting.
// Names are examples; details people must fill in are in [square brackets].

const wa = (label = "Chat on WhatsApp") => ({ label, link: "whatsapp" });

export const TEMPLATES = [
  {
    id: "restaurant",
    label: "Restaurant",
    blurb: "Menu, orders on WhatsApp, hours and map",
    site: {
      name: "Mama Ekaette Kitchen", tagline: "Home-style Nigerian food", description: "Home-style Nigerian dishes cooked fresh every morning, with orders on WhatsApp.",
      preset: "warm", colors: { brand: "#d9622b", accent: "#f3b03d" },
      contact: { whatsapp: "[Your WhatsApp number]", phone: "[Your phone number]", address: "[Your address]", hours: "Mon to Sat, 9am to 9pm" },
      pages: [
        { title: "Home", sections: [
          { type: "hero", kicker: "Fresh every morning", heading: "Soups and rice that taste like home", text: "Afang, edikang ikong and smoky party jollof, cooked the way Mama taught us.", button: wa("Order on WhatsApp"), button2: { label: "See the menu", link: "menu.html" }, image: "nigerian food table" },
          { type: "showcase", kicker: "Our kitchen", heading: "Made the slow way", items: [
            { title: "Soups with real depth", text: "Our afang and edikang ikong are cooked low and slow with fresh leaves, periwinkle and assorted meat.", image: "nigerian soup bowl" },
            { title: "Jollof for every party", text: "From family lunch to 200-guest weddings, we cook, pack and deliver.", image: "jollof rice party" },
          ] },
          { type: "highlight", heading: "No shortcuts. No stock cubes in the soup. Just good food.", text: "[A line on what makes your kitchen different.]" },
          { type: "testimonials", heading: "What customers say", items: [{ quote: "[Customer review]", name: "[Customer name]" }, { quote: "[Customer review]", name: "[Customer name]" }] },
          { type: "cta", heading: "Hungry already?", text: "Send your order on WhatsApp and we'll confirm the time.", button: wa("Order now") },
        ] },
        { title: "Menu", sections: [
          { type: "menu", heading: "Our menu", text: "Prices are per plate.", categories: [
            { name: "Soups", items: [{ name: "Afang soup", description: "With fufu or garri", price: "[Price]" }, { name: "Edikang ikong", description: "With pounded yam", price: "[Price]" }] },
            { name: "Rice", items: [{ name: "Party jollof", description: "With chicken and plantain", price: "[Price]" }, { name: "Fried rice", description: "With turkey", price: "[Price]" }] },
          ] },
          { type: "products", heading: "Party trays", text: "Order two days ahead.", items: [{ name: "Small tray", description: "Feeds 10", price: "[Price]", image: "catering food tray" }, { name: "Big tray", description: "Feeds 25", price: "[Price]", image: "buffet food trays" }] },
        ] },
        { title: "Contact", sections: [
          { type: "hours", heading: "Opening hours", items: [{ day: "Monday to Saturday", time: "9am to 9pm" }, { day: "Sunday", time: "Closed" }] },
          { type: "location", heading: "Find us", address: "[Your address]" },
          { type: "contact", heading: "Send us a message", form: true },
        ] },
      ],
    },
  },
  {
    id: "salon",
    label: "Salon",
    blurb: "Services, prices, bookings and gallery",
    site: {
      name: "Glow Hair Studio", tagline: "Hair, nails and lashes", description: "A calm studio for braids, wigs, nails and lashes. Book on WhatsApp.",
      preset: "fresh", colors: { brand: "#b5577a", accent: "#e9b872" },
      contact: { whatsapp: "[Your WhatsApp number]", address: "[Your address]" },
      pages: [
        { title: "Home", sections: [
          { type: "hero", kicker: "Book your slot", heading: "Leave looking like your best day", text: "Braids, wig installs, nails and lashes by stylists who listen.", button: wa("Book on WhatsApp"), image: "black woman hair salon" },
          { type: "services", heading: "Services", items: [
            { title: "Knotless braids", text: "Neat, light and long-lasting.", price: "[Price]", image: "knotless braids" },
            { title: "Wig install", text: "Frontal or closure, styled your way.", price: "[Price]", image: "wig styling" },
            { title: "Nails", text: "Gel, acrylic and simple manicures.", price: "[Price]", image: "manicure nails pink" },
          ] },
          { type: "gallery", heading: "Recent work", images: [{ image: "braided hairstyle" }, { image: "hair styling salon" }, { image: "nail art" }, { image: "eyelash extensions" }] },
          { type: "steps", heading: "How booking works", items: [{ title: "Message us", text: "Tell us the style and the day you want." }, { title: "Pay a deposit", text: "[How deposits work.]" }, { title: "Come in and relax", text: "Tea is on us." }] },
          { type: "hours", heading: "Opening hours", items: [{ day: "Tuesday to Saturday", time: "[Hours]" }, { day: "Sunday", time: "[Hours]" }] },
          { type: "cta", heading: "Ready for a fresh look?", button: wa("Book now") },
        ] },
      ],
    },
  },
  {
    id: "church",
    label: "Church",
    blurb: "Service times, ministries, events and giving",
    site: {
      name: "Grace Assembly", tagline: "A family of faith", description: "A welcoming church family. Join us on Sundays.",
      preset: "classic", colors: { brand: "#3b4a8c", accent: "#c9a14a" },
      contact: { phone: "[Your phone number]", email: "[Your email]", address: "[Your address]" },
      pages: [
        { title: "Home", sections: [
          { type: "hero", kicker: "You are welcome here", heading: "Come as you are", text: "Join us this Sunday for worship, the Word and warm fellowship.", button: { label: "Service times", link: "#service-times" }, image: "church worship" },
          { type: "schedule", heading: "Service times", items: [{ time: "Sunday 8am", title: "First service" }, { time: "Sunday 10am", title: "Second service" }, { time: "Wednesday 6pm", title: "Bible study" }] },
          { type: "features", heading: "Ministries", items: [{ title: "Children", text: "[About your children's church.]", icon: "heart" }, { title: "Youth", text: "[About your youth group.]", icon: "users" }, { title: "Choir", text: "[About your choir.]", icon: "star" }] },
          { type: "video", heading: "Watch last Sunday's message", text: "Paste a YouTube link here.", url: "" },
          { type: "highlight", heading: "\"For where two or three gather in my name, there am I with them.\"", text: "Matthew 18:20" },
          { type: "location", heading: "Find us", address: "[Your address]" },
        ] },
      ],
    },
  },
  {
    id: "shop",
    label: "Online shop",
    blurb: "Products with prices, order on WhatsApp",
    site: {
      name: "Adire Lane", tagline: "Handmade adire fashion", description: "Hand-dyed adire dresses, shirts and fabric, made in Abeokuta.",
      preset: "vibrant", colors: { brand: "#1f4e9c", accent: "#e8743b" },
      contact: { whatsapp: "[Your WhatsApp number]", email: "[Your email]" },
      pages: [
        { title: "Home", sections: [
          { type: "hero-split", kicker: "New drop", heading: "Hand-dyed adire for everyday wear", text: "Every piece is dyed by hand, so no two are the same.", button: { label: "Shop now", link: "#shop" }, button2: wa(), image: "african print fashion model" },
          { type: "products", heading: "Shop", text: "Tap a product to order on WhatsApp.", items: [
            { name: "Adire shirt dress", description: "Cotton, sizes S to XL", price: "[Price]", image: "african print dress" },
            { name: "Men's adire shirt", description: "Short sleeve", price: "[Price]", image: "african print shirt man" },
            { name: "Adire fabric (6 yards)", description: "For your tailor", price: "[Price]", image: "indigo dyed fabric" },
          ] },
          { type: "features", heading: "Why Adire Lane", items: [{ title: "Handmade", text: "Dyed by artisans in Abeokuta.", icon: "heart" }, { title: "Nationwide delivery", text: "[Delivery times and costs.]", icon: "gift" }, { title: "Easy exchange", text: "[Your exchange policy.]", icon: "shield" }] },
          { type: "testimonials", heading: "Customers", items: [{ quote: "[Customer review]", name: "[Customer name]" }] },
          { type: "faq", heading: "Questions", items: [{ question: "How do I pay?", answer: "[How customers pay.]" }, { question: "How long is delivery?", answer: "[Delivery times.]" }] },
        ] },
      ],
    },
  },
  {
    id: "school",
    label: "School or tutor",
    blurb: "Courses, results, fees and enrolment",
    site: {
      name: "Bright Minds Academy", tagline: "WAEC, JAMB and coding classes", description: "Small classes for WAEC, JAMB and beginner coding.",
      preset: "modern", colors: { brand: "#2456d6", accent: "#13b38b" },
      contact: { phone: "[Your phone number]", whatsapp: "[Your WhatsApp number]", address: "[Your address]" },
      pages: [
        { title: "Home", sections: [
          { type: "hero", kicker: "Enrolment open", heading: "Pass your exams with confidence", text: "Small classes, patient teachers and weekly practice tests.", button: wa("Enrol on WhatsApp"), button2: { label: "See courses", link: "#courses" } },
          { type: "stats", items: [{ value: "[Number]", label: "Students taught" }, { value: "[Number]", label: "Average JAMB score" }, { value: "[Number]", label: "Years teaching" }] },
          { type: "services", heading: "Courses", items: [{ title: "WAEC prep", text: "Maths, English and sciences.", price: "[Fee]" }, { title: "JAMB prep", text: "CBT practice every week.", price: "[Fee]" }, { title: "Coding for beginners", text: "HTML, CSS and Python.", price: "[Fee]" }] },
          { type: "team", heading: "Teachers", items: [{ name: "[Name]", role: "[Subject]", image: "african teacher classroom" }, { name: "[Name]", role: "[Subject]", image: "teacher portrait" }] },
          { type: "testimonials", heading: "Students say", items: [{ quote: "[Student review]", name: "[Student name]" }] },
          { type: "contact", heading: "Ask about a class", form: true },
        ] },
      ],
    },
  },
  {
    id: "agency",
    label: "Tech studio",
    blurb: "Services, projects and a strong call to action",
    site: {
      name: "Kali Labs", tagline: "Websites and apps for growing businesses", description: "We design and build websites, apps and brands.",
      preset: "night", colors: { brand: "#22d3ee", accent: "#a78bfa" },
      contact: { email: "[Your email]", whatsapp: "[Your WhatsApp number]" },
      pages: [
        { title: "Home", sections: [
          { type: "hero", kicker: "Design + code", heading: "We build products people love to use", text: "Websites, mobile apps and brands for ambitious African businesses.", button: { label: "Start a project", link: "#contact" }, button2: { label: "See our work", link: "#projects" } },
          { type: "logos", heading: "Trusted by", items: [{ name: "[Client]" }, { name: "[Client]" }, { name: "[Client]" }] },
          { type: "features", heading: "What we do", items: [{ title: "Web design", text: "Fast sites that turn visitors into customers.", icon: "star" }, { title: "Mobile apps", text: "Android and iOS from one codebase.", icon: "bolt" }, { title: "Branding", text: "Logos, colours and voice.", icon: "heart" }] },
          { type: "projects", heading: "Selected work", items: [{ title: "[Project]", text: "[What you built and the result.]", image: "mobile app design" }, { title: "[Project]", text: "[What you built and the result.]", image: "website design laptop" }] },
          { type: "steps", heading: "How we work", items: [{ title: "Discover", text: "We learn your goals." }, { title: "Design", text: "You see it before we build it." }, { title: "Launch", text: "We ship, then keep improving." }] },
          { type: "contact", heading: "Tell us about your project", form: true },
        ] },
      ],
    },
  },
];
