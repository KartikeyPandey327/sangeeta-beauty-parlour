export type Language = "en" | "hi" | "hinglish";

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "EN",
  hi: "हिन्दी",
  hinglish: "Hinglish",
};

export interface Translations {
  openNow: string;
  closed: string;
  inQueue: string;
  minWait: string;
  navServices: string;
  navBook: string;
  navHistory: string;
  navArcade: string;
  navReviews: string;
  customerLogin: string;
  owner: string;
  heroTitlePrefix: string;
  heroDesc: string;
  bookYourVisit: string;
  exploreServices: string;
  howItWorks: string;
  liveStatusTitle: string;
  weAreOpen: string;
  currentlyClosed: string;
  todaysQueue: string;
  estWaitTime: string;
  visits: string;
  paused: string;
  menuSubtitle: string;
  availableServicesHeading: string;
  available: string;
  unavailable: string;
  selectForBooking: string;
  selectedForBooking: string;
  currentlyUnavailable: string;
  bookingSubtitle: string;
  bookingHeading: string;
  bookingDesc: string;
  selectedServicesLabel: string;
  estimatedTotal: string;
  preferredDate: string;
  customerName: string;
  specialNotes: string;
  sendRequestBtn: string;
  sendingRequest: string;
  historySubtitle: string;
  historyHeading: string;
  activeUpcoming: string;
  pastVisitHistory: string;
  cancelRequest: string;
  arcadeBadge: string;
  arcadeHeading: string;
  arcadeDesc: string;
  lookbookSubtitle: string;
  lookbookHeading: string;
  reviewsSubtitle: string;
  reviewsHeading: string;
  shareExperience: string;
  publishReview: string;
  loginToReview: string;
  chatWhatsApp: string;
  signIn: string;
  createAccount: string;
  ownerTitle: string;
  ownerLiveSynced: string;
  customerSite: string;
  activeOrders: string;
  orderHistory: string;
  todaySchedule: string;
  clientProfiles: string;
  servicesTab: string;
  reviewsTab: string;
  assignAndConfirm: string;
  markCompleted: string;
  cancel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    openNow: "OPEN NOW",
    closed: "CLOSED",
    inQueue: "in queue",
    minWait: "min wait",
    navServices: "Services",
    navBook: "Book",
    navHistory: "My History",
    navArcade: "Arcade",
    navReviews: "Reviews",
    customerLogin: "Customer Login",
    owner: "Owner",
    heroTitlePrefix: "Glow With Confidence at",
    heroDesc:
      "Check live parlour availability, send your appointment request, receive a personalized time slot directly from our team, track your beauty history, and unwind with classic games while you wait.",
    bookYourVisit: "Book Your Visit",
    exploreServices: "Explore Services",
    howItWorks: "How it works",
    liveStatusTitle: "Live Parlour Status",
    weAreOpen: "WE ARE OPEN",
    currentlyClosed: "CURRENTLY CLOSED",
    todaysQueue: "Today's Queue",
    estWaitTime: "Est. Wait Time",
    visits: "Visits",
    paused: "Paused",
    menuSubtitle: "Menu & Live Availability",
    availableServicesHeading: "Available Parlour Services",
    available: "Available",
    unavailable: "Unavailable",
    selectForBooking: "+ Select for Booking",
    selectedForBooking: "✓ Selected for Booking",
    currentlyUnavailable: "Currently Unavailable",
    bookingSubtitle: "Appointment Request",
    bookingHeading: "Send Your Request to the Parlour",
    bookingDesc:
      "Choose your services and preferred date. Once submitted, Sangeeta Ji will review your request and assign an exact time slot according to the parlour's schedule.",
    selectedServicesLabel: "Selected Services",
    estimatedTotal: "Estimated Total",
    preferredDate: "Preferred Date",
    customerName: "Customer Name",
    specialNotes: "Special Notes / Preferences (optional)",
    sendRequestBtn: "Send Appointment Request",
    sendingRequest: "Sending Request...",
    historySubtitle: "Personal Timeline",
    historyHeading: "My Appointments & Visit History",
    activeUpcoming: "Active & Upcoming",
    pastVisitHistory: "Past Visit History",
    cancelRequest: "Cancel Request",
    arcadeBadge: "Waiting-Room Arcade",
    arcadeHeading: "Pass Time While You Wait",
    arcadeDesc:
      "Enjoy classic Snake or Tetris right here while waiting for your turn—purely for fun and relaxation!",
    lookbookSubtitle: "Our Signature Craft",
    lookbookHeading: "Parlour Lookbook",
    reviewsSubtitle: "Visible to Everyone",
    reviewsHeading: "Customer Reviews",
    shareExperience: "Share Your Experience",
    publishReview: "Publish Public Review",
    loginToReview: "Log In to Post Review",
    chatWhatsApp: "Chat on WhatsApp",
    signIn: "Sign In",
    createAccount: "Create Account",
    ownerTitle: "Owner",
    ownerLiveSynced: "Live synced with customers",
    customerSite: "Customer Site",
    activeOrders: "Active Orders",
    orderHistory: "Order History",
    todaySchedule: "Today's Schedule & Walk-Ins",
    clientProfiles: "Client Profiles",
    servicesTab: "Services",
    reviewsTab: "Reviews",
    assignAndConfirm: "Assign & Confirm",
    markCompleted: "Mark Completed",
    cancel: "Cancel",
  },
  hi: {
    openNow: "अभी खुला है",
    closed: "अभी बंद है",
    inQueue: "कतार में",
    minWait: "मिनट प्रतीक्षा",
    navServices: "सेवाएँ",
    navBook: "बुकिंग",
    navHistory: "मेरा इतिहास",
    navArcade: "गेम्स",
    navReviews: "समीक्षाएँ",
    customerLogin: "ग्राहक लॉगिन",
    owner: "ओनर",
    heroTitlePrefix: "आत्मविश्वास के साथ निखरें —",
    heroDesc:
      "पार्लर की लाइव स्थिति देखें, अपॉइंटमेंट अनुरोध भेजें, हमारी टीम से अपना सटीक समय प्राप्त करें, अपनी पिछली सेवाओं का इतिहास देखें और इंतज़ार के समय क्लासिक गेम्स खेलें।",
    bookYourVisit: "अपॉइंटमेंट बुक करें",
    exploreServices: "सेवाएँ देखें",
    howItWorks: "यह कैसे काम करता है",
    liveStatusTitle: "पार्लर की लाइव स्थिति",
    weAreOpen: "पार्लर खुला है",
    currentlyClosed: "अभी बंद है",
    todaysQueue: "आज की बुकिंग",
    estWaitTime: "अनुमानित प्रतीक्षा",
    visits: "विज़िट",
    paused: "रुका हुआ",
    menuSubtitle: "मेनू और लाइव उपलब्धता",
    availableServicesHeading: "उपलब्ध पार्लर सेवाएँ",
    available: "उपलब्ध",
    unavailable: "अनुपलब्ध",
    selectForBooking: "+ बुकिंग के लिए चुनें",
    selectedForBooking: "✓ बुकिंग के लिए चुना गया",
    currentlyUnavailable: "फ़िलहाल अनुपलब्ध",
    bookingSubtitle: "अपॉइंटमेंट अनुरोध",
    bookingHeading: "पार्लर को अपना अनुरोध भेजें",
    bookingDesc:
      "अपनी पसंदीदा सेवाएँ और तारीख चुनें। अनुरोध भेजने के बाद संगीता जी अपने समय के अनुसार आपको सटीक टाइम स्लॉट देंगी।",
    selectedServicesLabel: "चुनी गई सेवाएँ",
    estimatedTotal: "अनुमानित कुल राशि",
    preferredDate: "पसंदीदा तारीख",
    customerName: "ग्राहक का नाम",
    specialNotes: "विशेष नोट्स / पसंद (वैकल्पिक)",
    sendRequestBtn: "अपॉइंटमेंट अनुरोध भेजें",
    sendingRequest: "अनुरोध भेजा जा रहा है...",
    historySubtitle: "व्यक्तिगत टाइमलाइन",
    historyHeading: "मेरे अपॉइंटमेंट और विज़िट इतिहास",
    activeUpcoming: "सक्रिय और आगामी",
    pastVisitHistory: "पिछला इतिहास",
    cancelRequest: "अनुरोध रद्द करें",
    arcadeBadge: "वेटिंग रूम आर्केड",
    arcadeHeading: "इंतज़ार के समय खेलें",
    arcadeDesc:
      "अपनी बारी का इंतज़ार करते हुए यहाँ स्नेक या टेट्रिस खेलें—सिर्फ़ मनोरंजन के लिए!",
    lookbookSubtitle: "हमारी विशेष कला",
    lookbookHeading: "पार्लर लुकबुक",
    reviewsSubtitle: "सभी के लिए दृश्यमान",
    reviewsHeading: "ग्राहक समीक्षाएँ",
    shareExperience: "अपना अनुभव साझा करें",
    publishReview: "समीक्षा प्रकाशित करें",
    loginToReview: "समीक्षा के लिए लॉगिन करें",
    chatWhatsApp: "WhatsApp पर बात करें",
    signIn: "साइन इन",
    createAccount: "नया खाता बनाएँ",
    ownerTitle: "ओनर डैशबोर्ड",
    ownerLiveSynced: "ग्राहकों के साथ लाइव सिंक",
    customerSite: "ग्राहक साइट",
    activeOrders: "सक्रिय ऑर्डर",
    orderHistory: "ऑर्डर इतिहास",
    todaySchedule: "आज का शेड्यूल और वॉक-इन",
    clientProfiles: "ग्राहक प्रोफ़ाइल",
    servicesTab: "सेवाएँ",
    reviewsTab: "समीक्षाएँ",
    assignAndConfirm: "समय दें और कन्फ़र्म करें",
    markCompleted: "पूर्ण चिह्नित करें",
    cancel: "रद्द करें",
  },
  hinglish: {
    openNow: "ABHI KHULA HAI",
    closed: "ABHI BAND HAI",
    inQueue: "line mein",
    minWait: "min wait",
    navServices: "Services",
    navBook: "Book Karein",
    navHistory: "Meri History",
    navArcade: "Games",
    navReviews: "Reviews",
    customerLogin: "Customer Login",
    owner: "Owner",
    heroTitlePrefix: "Apni Beauty Nikharein —",
    heroDesc:
      "Live check karein ki parlour khula hai ya band, apna appointment request bhejein, owner se exact time slot paayein, apni purani history dekhein, aur wait karte waqt games khelein!",
    bookYourVisit: "Visit Book Karein",
    exploreServices: "Services Dekhein",
    howItWorks: "Kaise use karein",
    liveStatusTitle: "Live Parlour Status",
    weAreOpen: "PARLOUR KHULA HAI",
    currentlyClosed: "ABHI BAND HAI",
    todaysQueue: "Aaj Ki Line",
    estWaitTime: "Approx Wait",
    visits: "Visits",
    paused: "Band Hai",
    menuSubtitle: "Menu & Live Availability",
    availableServicesHeading: "Parlour Mein Available Services",
    available: "Available Hai",
    unavailable: "Abhi Band Hai",
    selectForBooking: "+ Booking Ke Liye Chunein",
    selectedForBooking: "✓ Booking Mein Added",
    currentlyUnavailable: "Abhi Available Nahi Hai",
    bookingSubtitle: "Appointment Request",
    bookingHeading: "Parlour Ko Request Bhejein",
    bookingDesc:
      "Apni services aur date select karein. Request bhejne ke baad Sangeeta Ji apne schedule ke hisaab se aapko exact time slot dengi.",
    selectedServicesLabel: "Chuni Hui Services",
    estimatedTotal: "Total Estimate",
    preferredDate: "Kaunsi Date Chahiye",
    customerName: "Customer Ka Naam",
    specialNotes: "Koi Khaas Note / Choice (optional)",
    sendRequestBtn: "Appointment Request Bhejein",
    sendingRequest: "Request Bhej Rahe Hain...",
    historySubtitle: "Aapki Timeline",
    historyHeading: "Mere Appointments & Visit History",
    activeUpcoming: "Active & Aane Wale",
    pastVisitHistory: "Purani Visit History",
    cancelRequest: "Request Cancel Karein",
    arcadeBadge: "Waiting-Room Games",
    arcadeHeading: "Time Pass Ke Liye Khelein",
    arcadeDesc:
      "Apne turn ka wait karte waqt Snake ya Tetris khelein—sirf fun aur time-pass ke liye!",
    lookbookSubtitle: "Hamara Best Kaam",
    lookbookHeading: "Parlour Lookbook",
    reviewsSubtitle: "Sabko Dikhega",
    reviewsHeading: "Customer Reviews",
    shareExperience: "Apna Experience Batayein",
    publishReview: "Public Review Post Karein",
    loginToReview: "Review Dene Ke Liye Login Karein",
    chatWhatsApp: "WhatsApp Pe Baat Karein",
    signIn: "Sign In Karein",
    createAccount: "Naya Account Banayein",
    ownerTitle: "Owner",
    ownerLiveSynced: "Customers ke saath live synced",
    customerSite: "Customer Site",
    activeOrders: "Active Orders",
    orderHistory: "Order History",
    todaySchedule: "Aaj Ka Schedule & Walk-Ins",
    clientProfiles: "Client Profiles",
    servicesTab: "Services",
    reviewsTab: "Reviews",
    assignAndConfirm: "Time Dein & Confirm",
    markCompleted: "Complete Karein",
    cancel: "Cancel",
  },
};
