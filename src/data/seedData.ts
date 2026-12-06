import {
  BarrierReport,
  CampaignItem,
  EventItem,
  ResourceItem,
  StoryItem,
} from '../types';
import damGroupEvent from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.16 PM.jpeg';
import damGroupMeeting from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.16 PM (1).jpeg';
import damCommunityGathering from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.16 PM (2).jpeg';
import damCommunitySpeaker from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.15 PM (2).jpeg';
import damCommunitySupport from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.15 PM.jpeg';
import damCommunityCollage from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/WhatsApp Image 2026-12-06 at 4.03.15 PM (1).jpeg';
import accessibleStreetPhoto from '../assets/images/WhatsApp Unknown 2026-12-06 at 5.20.20 PM/pexels-safari-consoler-3290243-11742875.jpg';

export const DAM_IMAGES = {
  logo: '/assets/dam-logo-mark.jpg',
  homeHero: accessibleStreetPhoto,
  heroCommunity: damGroupEvent,
  memberQuote: damGroupMeeting,
  storyFeatured: damCommunityGathering,
  storyRadio: damCommunitySpeaker,
  storySignLanguage: damCommunitySupport,
  storyInclusiveSchool: damCommunityCollage,
};

export const INITIAL_STORIES: StoryItem[] = [
  {
    id: 'accra-step-free-routes',
    format: 'story',
    formatLabel: 'Story',
    title: 'Accra residents map step-free routes across twelve neighborhoods',
    excerpt:
      'Over sixty wheelchair users, blind commuters, and local planners walked key bus corridors to document broken curbs and push for immediate repairs.',
    author: 'Akosua Frimpong',
    chapter: 'Greater Accra Chapter',
    date: 'Dec 1, 2026',
    readTime: '5 min read',
    metaNote: 'Includes audio narration and Easy Read summary',
    imageUrl: DAM_IMAGES.storyFeatured,
    imageAlt:
      'DAM members with disabilities gathered at an indoor community event.',
    imageCaption: 'DAM members attending a community event. Photo supplied by DAM.',
    audioLabel: 'English & Twi narration · 4 min 30 sec',
    paragraphs: [
      'Over sixty wheelchair users, blind commuters, and municipal planners spent three Saturdays walking Accra’s busiest bus corridors. Together, they recorded every broken curb, open drain, and inaccessible trotro stop across twelve neighborhoods.',
      'Instead of waiting for distant reports, teams marked exact GPS locations and took clear street-level photos. Within two weeks, the Greater Accra chapter handed a plain-language priority list to three district assemblies.',
    ],
    subheading: 'What changed first',
    subParagraphs: [
      'Four high-traffic intersections near Kaneshie Market and Ridge Hospital now have concrete ramps and tactile paving strips. Bus drivers on Route 14 also completed a two-hour workshop led by Deaf and blind commuters on clear stop announcements.',
      'The full neighborhood map is available in plain text, high-contrast PDF, and screen-reader-friendly street lists so every commuter can plan a safer trip.',
    ],
    easyReadBullets: [
      '60 people with disabilities checked 12 neighborhoods in Accra.',
      'They marked broken paths and high bus steps on a map.',
      '4 busy crossings now have new ramps and safe walkways.',
    ],
    relatedCampaignId: 'transport-access',
    language: 'English (Plain language)',
    isFeatured: true,
  },
  {
    id: 'community-radio-twi-ga',
    format: 'audio',
    formatLabel: 'Audio',
    title: 'Community radio brings health updates in Twi and Ga',
    excerpt:
      'Weekly broadcasts with full transcripts help blind and low-vision listeners stay informed on clinic hours and assistive device clinics.',
    author: 'Kofi Owusu',
    chapter: 'Greater Accra & Eastern Radio Desk',
    date: 'Nov 28, 2026',
    readTime: '6 min listen',
    metaNote: 'Transcript included',
    imageUrl: DAM_IMAGES.storyRadio,
    imageAlt: 'A community member with a white cane speaks into a microphone at a DAM event.',
    imageCaption: 'A community member speaking at a DAM event. Photo supplied by DAM.',
    audioLabel: 'Twi & Ga broadcast with English transcript · 6 min 15 sec',
    paragraphs: [
      'Every Tuesday at 6:00 PM, four community radio stations across Greater Accra and Eastern Region air a thirty-minute plain-language bulletin created by blind and low-vision broadcasters.',
      'Each episode covers clinic schedules, District Assembly Common Fund deadlines, and neighborhood mobile repair clinics for wheelchairs and white canes.',
    ],
    subheading: 'Full transcripts in three formats',
    subParagraphs: [
      'Within one hour of every broadcast, DAM volunteers upload a plain-text transcript, an audio MP3 under 3 MB for low-bandwidth phones, and a Braille-ready summary sheet.',
      'Listeners can also send voice questions by WhatsApp to have local nurses and disability rights advocates answer live the following week.',
    ],
    easyReadBullets: [
      'Weekly radio shows share clinic and rights news in Twi and Ga.',
      'Every show comes with a written transcript and small audio file.',
      'Listeners can send questions by voice note.',
    ],
    relatedCampaignId: 'regional-clinics',
    language: 'Twi',
  },
  {
    id: 'gsl-classes-takoradi',
    format: 'video',
    formatLabel: 'Video',
    title: 'Free Ghana Sign Language classes open in Takoradi',
    excerpt:
      'Deaf youth leaders train clinic nurses and teachers with captioned video lessons and weekly in-person practice circles.',
    author: 'Esi Tetteh',
    chapter: 'Western Region Chapter',
    date: 'Nov 24, 2026',
    readTime: '4 min watch',
    metaNote: 'Captions & GSL',
    imageUrl: DAM_IMAGES.storySignLanguage,
    imageAlt: 'A DAM member assists another attendee at a community event.',
    imageCaption: 'DAM members supporting one another at a community event. Photo supplied by DAM.',
    audioLabel: 'Captioned GSL lesson with spoken English & Fante audio · 4 min 10 sec',
    paragraphs: [
      'Deaf youth leaders in Sekondi-Takoradi have opened free evening Ghana Sign Language (GSL) classes designed specifically for clinic nurses, pharmacists, and primary school teachers.',
      'Over 140 frontline workers completed the first six-week module covering medical intake, classroom instructions, and emergency greetings.',
    ],
    subheading: 'Short captioned videos for busy staff',
    subParagraphs: [
      'Every class pairs in-person roleplay with two-minute captioned video clips so nurses can review key signs between shifts on any smartphone.',
      'Western Region clinics that complete the training receive tactile appointment cards and a GSL-ready front desk badge.',
    ],
    easyReadBullets: [
      'Free Ghana Sign Language classes are running in Takoradi.',
      'Nurses and teachers learn how to welcome Deaf patients and students.',
      'Short videos include large captions for easy review.',
    ],
    relatedCampaignId: 'regional-clinics',
    language: 'English (Plain language)',
  },
  {
    id: 'easy-read-disability-act',
    format: 'report',
    formatLabel: 'Report',
    title: 'Easy Read guide to Ghana’s Disability Act',
    excerpt:
      'Our new plain-language booklet explains workplace, school, and voting rights in clear, everyday sentences for families and advocates.',
    author: 'DAM Policy Team',
    chapter: 'National Policy Unit',
    date: 'Nov 19, 2026',
    readTime: '7 min read',
    metaNote: 'Easy Read',
    imageUrl: DAM_IMAGES.storyInclusiveSchool,
    imageAlt: 'Collage of DAM members taking part in community events.',
    imageCaption: 'DAM members at community events. Photo supplied by DAM.',
    audioLabel: 'English plain-language audio edition · 7 min 00 sec',
    paragraphs: [
      'Legal language should never keep people from claiming their rights. DAM’s Policy Team worked with 25 self-advocates with intellectual disabilities to rewrite key sections of Ghana’s Persons with Disability Act (Act 715) in short, active sentences.',
      'The booklet explains your right to step-free public buildings, free healthcare access, inclusive education support, and fair hiring without complicated legal terms.',
    ],
    subheading: 'How chapters use the booklet',
    subParagraphs: [
      'All 16 regional chapters keep printed large-print copies for community workshops, parent meetings, and local assembly visits.',
      'You can read each section online, listen to the audio narration, or download a screen-reader tagged copy.',
    ],
    easyReadBullets: [
      'Act 715 protects the rights of persons with disabilities in Ghana.',
      'This Easy Read guide uses short sentences and clear examples.',
      'It covers schools, jobs, buses, hospitals, and voting.',
    ],
    relatedCampaignId: 'inclusive-schools',
    language: 'English (Plain language)',
  },
  {
    id: 'kumasi-market-step-free-stalls',
    format: 'story',
    formatLabel: 'Story',
    title: 'Kumasi market traders add step-free stalls',
    excerpt:
      'Local market associations partnered with DAM chapter members to widen aisles and install gentle ramps at three entrances.',
    author: 'Yaw Boateng',
    chapter: 'Ashanti Chapter',
    date: 'Nov 12, 2026',
    readTime: '4 min read',
    metaNote: 'Ashanti Chapter',
    imageUrl: DAM_IMAGES.heroCommunity,
    imageAlt: 'DAM members with disabilities at a community event.',
    imageCaption: 'DAM members taking part in a community event. Photo supplied by DAM.',
    audioLabel: 'English & Twi audio summary · 3 min 50 sec',
    paragraphs: [
      'Traders and customers using wheelchairs or walking frames often struggled with steep drainage slabs at busy markets in Kumasi. Working together, the Ashanti Chapter and market leaders surveyed three main entrances.',
      'Within four weeks, local masons built gentle concrete ramps with non-slip grooves and lowered counter shelves at twenty produce stalls.',
    ],
    subheading: 'Better access lifts everyone',
    subParagraphs: [
      'Parents pushing strollers and older shoppers immediately noticed how much safer the widened aisles became on market days.',
      'Two neighboring districts have already asked the Ashanti Chapter for the simple ramp measurements.',
    ],
    easyReadBullets: [
      'Market leaders and DAM members worked together in Kumasi.',
      'Three entrances now have safe ramps without steep steps.',
      'Twenty stalls added lower counters for wheelchair users.',
    ],
    relatedCampaignId: 'transport-access',
    language: 'Twi',
  },
  {
    id: 'parent-voices-inclusive-schools',
    format: 'audio',
    formatLabel: 'Audio',
    title: 'Parent voices: navigating inclusive primary schools',
    excerpt:
      'Three mothers in Cape Coast share practical steps for requesting classroom accommodations and District Common Fund support.',
    author: 'Efua Mensah',
    chapter: 'Central Region Chapter',
    date: 'Nov 6, 2026',
    readTime: '14 min audio',
    metaNote: '14 min audio',
    imageUrl: DAM_IMAGES.memberQuote,
    imageAlt: 'DAM members gathered at an indoor community event.',
    imageCaption: 'DAM members taking part in a community gathering. Photo supplied by DAM.',
    audioLabel: 'Parent roundtable recording · 14 min 00 sec',
    paragraphs: [
      'In this recorded conversation, three mothers from Cape Coast and Elmina talk honestly about enrolling their children in neighborhood primary schools and securing Braille slates and seating support.',
      'They walk through the exact letters they wrote to headteachers and how joining a local DAM parent circle helped speed up District Assembly Common Fund disbursements.',
    ],
    subheading: 'Practical templates ready to use',
    subParagraphs: [
      'Listeners can copy our one-page accommodation request checklist from the Resources directory and adapt it for their own school.',
      'Full written notes in English and Fante accompany the audio recording.',
    ],
    easyReadBullets: [
      'Three mothers share how they got school support for their children.',
      'They explain how to ask headteachers for Braille and seating help.',
      'Free request templates are listed in our Resources page.',
    ],
    relatedCampaignId: 'inclusive-schools',
    language: 'English (Plain language)',
  },
  {
    id: 'regional-clinic-accessibility-audit',
    format: 'report',
    formatLabel: 'Report',
    title: '2026 Regional Clinic Accessibility Audit',
    excerpt:
      'Findings from 48 district health centers covering step-free entrances, tactile signage, and sign language interpreter availability.',
    author: 'DAM Research',
    chapter: 'National Health Access Team',
    date: 'Oct 30, 2026',
    readTime: '8 min read',
    metaNote: 'PDF & Plain Text',
    imageUrl: DAM_IMAGES.storyInclusiveSchool,
    imageAlt: 'Collage of DAM members taking part in community events.',
    imageCaption: 'DAM members at community events. Photo supplied by DAM.',
    audioLabel: 'Executive summary narration · 5 min 20 sec',
    paragraphs: [
      'Between July and October 2026, DAM chapter teams visited 48 district clinics across all 16 regions using a plain-language 12-point accessibility checklist.',
      'While 34 clinics had ground-floor entrances, fewer than one in four offered a trained Ghana Sign Language interpreter or large-print prescription instructions.',
    ],
    subheading: 'Turning audit scores into clinic pledges',
    subParagraphs: [
      'Since sharing the findings directly with regional health directors, 42 clinics have already signed on to our 2026 interpreter and tactile signage pledge.',
      'The complete dataset and clinic-by-clinic action tracker are published in accessible HTML tables and plain-text downloads.',
    ],
    easyReadBullets: [
      'DAM teams checked 48 clinics across all 16 regions in Ghana.',
      'Most clinics have ground-floor doors, but few have sign language help.',
      '42 clinics have now joined our plan to train staff.',
    ],
    relatedCampaignId: 'regional-clinics',
    language: 'English (Plain language)',
  },
];

export const INITIAL_CAMPAIGNS: CampaignItem[] = [
  {
    id: 'transport-access',
    category: 'Transport access',
    icon: 'directions_bus',
    badgeColor: 'green',
    homeBadgeStyle: 'alt-green',
    title: 'Step-free buses on twelve Accra routes',
    description:
      'We are asking the transport ministry to fund ramps and audio stop announcements on busy commuter lines.',
    currentCount: 3420,
    targetCount: 5000,
    progressLabel: '3,420 of 5,000 signatures',
    progressRightLabel: '68%',
    ctaLabel: 'Sign the petition',
    barColor: 'green',
  },
  {
    id: 'inclusive-schools',
    category: 'Inclusive schools',
    icon: 'school',
    badgeColor: 'orange',
    homeBadgeStyle: 'solid-orange',
    title: 'Braille & audio textbooks for every district',
    description:
      'Helping public primary schools stock accessible learning kits before the new term starts across all 16 regions.',
    currentCount: 18,
    targetCount: 24,
    progressLabel: '18 of 24 districts funded',
    progressRightLabel: '75%',
    ctaLabel: 'Back this campaign',
    barColor: 'orange',
  },
  {
    id: 'regional-clinics',
    category: 'Healthcare',
    icon: 'local_hospital',
    badgeColor: 'blue',
    homeBadgeStyle: 'alt-blue',
    title: 'Sign language interpreters in regional clinics',
    description:
      'Deaf patients deserve private, accurate medical care without relying on family members to translate.',
    currentCount: 42,
    targetCount: 60,
    progressLabel: '42 clinics joined',
    progressRightLabel: '42 / 60',
    ctaLabel: 'Contact your clinic',
    barColor: 'blue',
  },
];

export const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'town-hall',
    dateLabel: 'Dec 10 · 10:00 AM',
    selectLabel: 'National Disability Rights Town Hall (Dec 10)',
    accessible: true,
    title: 'National Disability Rights Town Hall',
    location: 'Accra Conference Centre & Online',
    locationIcon: 'location_on',
    accessInfo:
      'Access info: Step-free hall, Ghana Sign Language, live captions, quiet room, and Braille agendas.',
    ctaLabel: 'Register to attend',
    ctaVariant: 'primary',
  },
  {
    id: 'caregiver-circle',
    dateLabel: 'Dec 14 · 2:00 PM',
    selectLabel: 'Caregiver Support Circle (Dec 14)',
    accessible: true,
    title: 'Caregiver Support Circle',
    location: 'Kumasi Community Library, Room 2',
    locationIcon: 'location_on',
    accessInfo:
      'Access info: Ground-floor entrance, accessible restroom, Twi interpretation, and Easy Read handouts.',
    ctaLabel: 'Save your seat',
    ctaVariant: 'outline',
  },
  {
    id: 'publishing-workshop',
    dateLabel: 'Dec 19 · 11:00 AM',
    selectLabel: 'Accessible Publishing Workshop (Dec 19)',
    accessible: true,
    title: 'Accessible Publishing Workshop',
    location: 'Online (Low-bandwidth audio option)',
    locationIcon: 'videocam',
    accessInfo:
      'Access info: Screen-reader tested slides, live human captions, and full transcript sent afterward.',
    ctaLabel: 'Join workshop',
    ctaVariant: 'outline',
  },
];

export const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 'legal-aid',
    icon: 'gavel',
    iconColorClass: 'text-green-700 dark:text-dark-secondary',
    title: 'Legal aid & disability rights',
    description:
      'Free advice on workplace discrimination, District Assembly Common Fund applications, and Ghana’s Persons with Disability Act (Act 715).',
    highlight: 'Helpline: +233 30 200 4412 (Mon–Fri, 8 AM–5 PM)',
    details: [
      'Free confidential guidance on workplace accommodations and unfair dismissal.',
      'Step-by-step help filing District Assembly Common Fund (DACF) disability grant applications.',
      'Referral directory to pro-bono legal clinics in Accra, Kumasi, Tamale, Takoradi, and Ho.',
    ],
    contactOrAction: 'Call +233 30 200 4412 or email legal@dammovement.org',
  },
  {
    id: 'assistive-devices',
    icon: 'accessible',
    iconColorClass: 'text-blue-600 dark:text-dark-link',
    title: 'Assistive devices & mobility',
    description:
      'Directory of wheelchair repair workshops, white cane distribution centers, and hearing aid clinics in all 16 regions.',
    highlight: '16 regional partner workshops listed',
    details: [
      'Walk-in wheelchair tire, brake, and cushion fitting clinics every Wednesday and Friday.',
      'Free white cane sizing and orientation referrals for newly blind adults and students.',
      'Low-cost ear mold and hearing aid battery stations across regional capitals.',
    ],
    contactOrAction: 'Visit your regional chapter desk or request a mobile repair visit',
  },
  {
    id: 'inclusive-schools',
    icon: 'menu_book',
    iconColorClass: 'text-orange-600 dark:text-dark-accent',
    title: 'Inclusive schools & grants',
    description:
      'Step-by-step templates for requesting Braille textbooks, sign language support, and scholarship waivers at public schools.',
    highlight: 'Includes Twi, Ga, and Ewe audio guides',
    details: [
      'Plain-language letter templates for requesting classroom seating, large-print exams, and extra time.',
      'Contact list for Ghana Education Service Special Education coordinators by region.',
      'Audio walkthroughs in English, Twi, Ga, and Ewe for parents and guardians.',
    ],
    contactOrAction: 'Audio & template pack available via WhatsApp or chapter pickup',
  },
  {
    id: 'easy-read-library',
    icon: 'auto_stories',
    iconColorClass: 'text-green-700 dark:text-dark-secondary',
    title: 'Easy Read & audio library',
    description:
      'Short-sentence guides and spoken MP3 summaries covering healthcare rights, voting access, and community advocacy.',
    highlight: '40+ plain-language titles',
    details: [
      'Easy Read booklets on Act 715, clinic patient rights, and accessible voting booths.',
      'Low-bandwidth MP3 files under 3 MB designed for basic phones and slow connections.',
      'Every PDF and web guide is screen-reader tagged and high-contrast tested.',
    ],
    contactOrAction: 'Open any Easy Read story directly from Stories & News',
  },
];

export const INITIAL_BARRIER_REPORTS: BarrierReport[] = [
  {
    id: 'bar-1',
    location: 'Kaneshie Market Footbridge East Staircase',
    details: 'Broken handrail and missing tactile warning strip at bottom step.',
    submittedAt: 'Dec 2, 2026',
    status: 'open',
  },
  {
    id: 'bar-2',
    location: 'Tamale Central Polyclinic OPD Entrance',
    details: 'Temporary metal ramp blocked by parked motorbikes during morning clinic.',
    submittedAt: 'Dec 1, 2026',
    status: 'open',
  },
  {
    id: 'bar-3',
    location: 'Cape Coast Metro Bus Stop 4',
    details: 'Audio route announcement speaker is offline on afternoon buses.',
    submittedAt: 'Nov 29, 2026',
    status: 'open',
  },
];
