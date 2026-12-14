import type { LanguageCode } from '../types';

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو' },
];

export interface TranslationBundle {
  brandName: string;
  brandSubtitle: string;
  nav: {
    home: string;
    track: string;
    contacts: string;
    safety: string;
    profile: string;
  };
  hero: {
    title: string;
    subtitle: string;
    sosButton: string;
    sosCaption: string;
    gettingLocation: string;
    sirenStart: string;
    sirenStop: string;
    sirenActiveBanner: string;
    quickShare: string;
    findPolice: string;
    call112: string;
    call181: string;
    sosCountdownLabel: string;
    cancelSos: string;
    triggerNow: string;
    autoSirenHint: string;
  };
  dashboard: {
    quickActionsTitle: string;
    quickActionsDesc: string;
    safetyOverviewTitle: string;
    contactsSaved: string;
    gpsStatusReady: string;
    gpsStatusIdle: string;
    gpsStatusError: string;
    recentSosTitle: string;
    viewAllHistory: string;
    noHistory: string;
  };
  sosModal: {
    title: string;
    subtitle: string;
    gpsSuccess: string;
    gpsUnavailable: string;
    coordinatesLabel: string;
    addressLabel: string;
    accuracyLabel: string;
    mapsLinkLabel: string;
    messageLabel: string;
    sendSmsAll: string;
    noContactsWarning: string;
    addContactsNow: string;
    callPrimary: string;
    callPolice100: string;
    callWomen181: string;
    shareNative: string;
    copyMessage: string;
    copied: string;
    markDispatched: string;
    close: string;
    browserNote: string;
  };
  track: {
    title: string;
    subtitle: string;
    startTracking: string;
    stopTracking: string;
    centerOnMe: string;
    shareLocation: string;
    trackingActive: string;
    trackingPaused: string;
    latLabel: string;
    lngLabel: string;
    addressLabel: string;
    resolvingAddress: string;
    accuracyLabel: string;
    updatedLabel: string;
    waitingGps: string;
    policeTitle: string;
    policeSubtitle: string;
    policeEmergencyBar: string;
    stationsFoundCount: string;
    searchPolice: string;
    searchingPolice: string;
    radiusLabel: string;
    noPoliceFound: string;
    policeError: string;
    distanceLabel: string;
    directionsBtn: string;
    callStation: string;
    phoneUnavailable: string;
    refreshGps: string;
    preciseGpsBadge: string;
    approxGpsBadge: string;
    manualGpsBadge: string;
    approxGpsNotice: string;
    manualLocationTitle: string;
    manualLocationPlaceholder: string;
    setExactBtn: string;
    useDeviceGpsBtn: string;
    dragPinHint: string;
    exactSearchNotFound: string;
    labelCurrentSpotBtn: string;
  };
  contacts: {
    title: string;
    subtitle: string;
    addContact: string;
    editContact: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    relationLabel: string;
    relationPlaceholder: string;
    primaryToggle: string;
    saveBtn: string;
    cancelBtn: string;
    callBtn: string;
    smsBtn: string;
    whatsappBtn: string;
    editBtn: string;
    deleteBtn: string;
    primaryTag: string;
    emptyTitle: string;
    emptyDesc: string;
    cloudSyncNote: string;
    localModeNote: string;
    invalidError: string;
  };
  helplines: {
    title: string;
    subtitle: string;
    callNow: string;
    items: {
      national: { title: string; desc: string };
      women: { title: string; desc: string };
      police: { title: string; desc: string };
      fire: { title: string; desc: string };
      ambulance: { title: string; desc: string };
      child: { title: string; desc: string };
      cyber: { title: string; desc: string };
    };
  };
  safetyTips: {
    title: string;
    subtitle: string;
    categories: {
      all: string;
      personal: string;
      travel: string;
      online: string;
      emergency: string;
      selfDefense: string;
    };
    cards: {
      personal: { title: string; summary: string; points: string[] };
      travel: { title: string; summary: string; points: string[] };
      online: { title: string; summary: string; points: string[] };
      emergency: { title: string; summary: string; points: string[] };
      selfDefense: { title: string; summary: string; points: string[] };
    };
  };
  history: {
    title: string;
    subtitle: string;
    markResolved: string;
    openMap: string;
    deleteEntry: string;
    statusLabels: {
      prepared: string;
      dispatched: string;
      resolved: string;
    };
    triggerLabels: {
      sos_button: string;
      siren: string;
      quick_share: string;
    };
    contactsNotified: string;
    gpsUnavailable: string;
  };
  profile: {
    title: string;
    subtitle: string;
    signInGoogle: string;
    signOut: string;
    signedInAs: string;
    guestBanner: string;
    fullName: string;
    email: string;
    phone: string;
    bloodGroup: string;
    address: string;
    medicalNotes: string;
    preferredLang: string;
    saveProfile: string;
    profileSaved: string;
    privacyTitle: string;
    privacyDesc: string;
    limitationsTitle: string;
    limitationsList: string[];
  };
  pwa: {
    installBtn: string;
    iosBtn: string;
    iosTitle: string;
    iosSteps: string;
    close: string;
    offlineNotice: string;
  };
  policeConnect: {
    title: string;
    subtitle: string;
    callControl100: string;
    callNational112: string;
    callWomenPolice1091: string;
    callWomen181: string;
    sms112: string;
    callNearestStation: string;
    routeNearestStation: string;
    nearestPrefix: string;
    noNearestYet: string;
    browserNote: string;
  };
  safeRoute: {
    title: string;
    subtitle: string;
    destinationLabel: string;
    destinationPlaceholder: string;
    findSafeRoute: string;
    searchingRoute: string;
    routeToNearestPolice: string;
    clearRoute: string;
    safestBadge: string;
    alternateBadge: string;
    safetyScoreLabel: string;
    policeNearbyLabel: string;
    safeSpotsLabel: string;
    litRoadsLabel: string;
    openGoogleMaps: string;
    needGps: string;
    noResults: string;
    errorPrefix: string;
    disclaimer: string;
  };
  fakeCall: {
    title: string;
    subtitle: string;
    quickTriggerLabel: string;
    callerLabel: string;
    callerPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    delayLabel: string;
    nowLabel: string;
    startBtn: string;
    cancelCountdown: string;
    scheduledIn: string;
    presets: { label: string; name: string; phone: string; script: string }[];
    incomingTitle: string;
    mobileNetwork: string;
    acceptBtn: string;
    declineBtn: string;
    endCallBtn: string;
    speakerBtn: string;
    muteBtn: string;
    activeCallStatus: string;
    voiceFallbackNote: string;
    howToUseTitle: string;
    howToUseSubtitle: string;
    howToUseSteps: string[];
    browserNote: string;
  };
  aiDanger: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    quickScenariosLabel: string;
    quickScenarios: string[];
    attachPhoto: string;
    recordAudio: string;
    stopRecording: string;
    recordingNow: string;
    clearMedia: string;
    photoAttached: string;
    audioAttached: string;
    includeLocationLabel: string;
    analyzeBtn: string;
    analyzingBtn: string;
    riskScoreLabel: string;
    summaryLabel: string;
    immediateStepsLabel: string;
    riskLevels: {
      safe: string;
      caution: string;
      high: string;
      critical: string;
    };
    escalateSos: string;
    escalatePolice: string;
    escalateFakeCall: string;
    escalateSafeRoute: string;
    disclaimer: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brandName: 'WomenSafe',
    brandSubtitle: 'Women Safety & Emergency Alert System',
    nav: {
      home: 'Home',
      track: 'Live Map',
      contacts: 'Contacts',
      safety: 'Safety & Help',
      profile: 'Profile',
    },
    hero: {
      title: 'Immediate protection and real-time GPS help in one tap',
      subtitle: 'Alert trusted contacts with your exact Google Maps location, sound a loud emergency siren, locate nearby police stations, and dial Indian emergency helplines.',
      sosButton: 'SOS EMERGENCY',
      sosCaption: 'Tap to capture live GPS and open instant call & SMS alert options',
      gettingLocation: 'Acquiring GPS location...',
      sirenStart: 'Start Siren',
      sirenStop: 'Stop Siren',
      sirenActiveBanner: 'Emergency Siren Active — Loud audio alarm is playing',
      quickShare: 'Share Live GPS',
      findPolice: 'Nearby Police',
      call112: 'Call 112',
      call181: 'Call 181',
      sosCountdownLabel: 'SOS & Loud Siren in',
      cancelSos: 'Cancel SOS',
      triggerNow: 'Send Now',
      autoSirenHint: '5s countdown · Triggers loud alarm + GPS alert automatically',
    },
    dashboard: {
      quickActionsTitle: 'Rapid Emergency Options',
      quickActionsDesc: 'Every control connects directly to your device dialer, SMS app, Web Audio alarm, or real-time GPS.',
      safetyOverviewTitle: 'Readiness Summary',
      contactsSaved: 'Trusted Contacts',
      gpsStatusReady: 'GPS Ready',
      gpsStatusIdle: 'GPS Standby',
      gpsStatusError: 'GPS Permission Needed',
      recentSosTitle: 'Recent SOS Activity',
      viewAllHistory: 'Open Full History',
      noHistory: 'No SOS alerts triggered yet. Any emergency activation will appear here with coordinates and timestamps.',
    },
    sosModal: {
      title: 'SOS Emergency Alert Ready',
      subtitle: 'Use the buttons below to place emergency calls or open your messaging app with your prefilled GPS alert.',
      gpsSuccess: 'Live GPS coordinates locked',
      gpsUnavailable: 'GPS unavailable — sending alert without coordinates',
      coordinatesLabel: 'Coordinates',
      addressLabel: 'Current Address',
      accuracyLabel: 'Accuracy',
      mapsLinkLabel: 'Google Maps Link',
      messageLabel: 'Prepared Emergency Message',
      sendSmsAll: 'Send SMS to All Contacts',
      noContactsWarning: 'No emergency contacts saved yet. Add trusted family or friends so SMS alerts can be prefilled.',
      addContactsNow: 'Add Emergency Contacts',
      callPrimary: 'Call Primary Contact',
      callPolice100: 'Call Police (100)',
      callWomen181: 'Women Helpline (181)',
      shareNative: 'Share via Apps',
      copyMessage: 'Copy Alert Text',
      copied: 'Copied to Clipboard',
      markDispatched: 'Mark as Dispatched',
      close: 'Close',
      browserNote: 'Browser limitation: Web apps open your phone dialer and SMS app for final tap confirmation rather than sending calls or texts silently in the background.',
    },
    track: {
      title: 'Live GPS Tracking & Police Locator',
      subtitle: 'Track your real-time movement on OpenStreetMap and discover nearby police stations via OpenStreetMap Overpass.',
      startTracking: 'Start Tracking',
      stopTracking: 'Stop Tracking',
      centerOnMe: 'Center Map',
      shareLocation: 'Share Location',
      trackingActive: 'Live GPS Tracking Active',
      trackingPaused: 'Tracking Stopped',
      latLabel: 'Latitude',
      lngLabel: 'Longitude',
      addressLabel: 'Live Street Address',
      resolvingAddress: 'Resolving street address name...',
      accuracyLabel: 'Accuracy',
      updatedLabel: 'Last Updated',
      waitingGps: 'Press Start Tracking or Search Police to read your current GPS location and street address.',
      policeTitle: 'All Nearby Police Stations',
      policeSubtitle: 'All mapped police stations around your GPS location with station phone & emergency numbers.',
      policeEmergencyBar: 'Police Emergency Numbers',
      stationsFoundCount: 'stations found nearby',
      searchPolice: 'Find Nearby Police',
      searchingPolice: 'Searching OpenStreetMap...',
      radiusLabel: 'Search Radius',
      noPoliceFound: 'No police stations mapped within this radius. Try expanding the radius to 10 km or 20 km.',
      policeError: 'Unable to fetch nearby police stations right now. Check internet access or retry.',
      distanceLabel: 'Distance',
      directionsBtn: 'Google Maps Directions',
      callStation: 'Call Station',
      phoneUnavailable: 'Direct landline not listed in OpenStreetMap — call Police 100 or 112 below',
      refreshGps: 'Refresh Precise GPS',
      preciseGpsBadge: 'Precise GPS',
      approxGpsBadge: 'Approximate Network Location',
      manualGpsBadge: 'Exact Pin Set',
      approxGpsNotice: 'Your browser is using coarse Wi-Fi/cell-tower location, which can show a neighboring area instead of your building. Move near a window and tap Refresh Precise GPS, or drag the pink pin / search your exact area below.',
      manualLocationTitle: 'Set Exact Location (if network GPS shows wrong area)',
      manualLocationPlaceholder: 'Search your college, road, or landmark (e.g., Janwada Road Bidar)...',
      setExactBtn: 'Lock Spot',
      useDeviceGpsBtn: 'Use Device GPS',
      dragPinHint: 'Tip: You can also drag the pink marker on the map to your exact building.',
      exactSearchNotFound: 'No matching place found. Try typing your road, colony, or nearby landmark with city name, or drag the pink marker directly on the map.',
      labelCurrentSpotBtn: 'Save my current GPS spot as this place',
    },
    contacts: {
      title: 'Emergency Contacts',
      subtitle: 'Save trusted family members and friends for one-tap calling and GPS-prefilled SMS alerts.',
      addContact: 'Add Contact',
      editContact: 'Edit Contact',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., Amma, Priya Sharma',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g., +91 98765 43210',
      relationLabel: 'Relationship',
      relationPlaceholder: 'e.g., Mother, Sister, Friend',
      primaryToggle: 'Set as Primary Emergency Contact',
      saveBtn: 'Save Contact',
      cancelBtn: 'Cancel',
      callBtn: 'Call',
      smsBtn: 'SMS with GPS',
      whatsappBtn: 'WhatsApp',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      primaryTag: 'Primary Contact',
      emptyTitle: 'No Emergency Contacts Added',
      emptyDesc: 'Add at least 2 trusted contacts so your SOS button can prefill emergency SMS messages and dial immediately.',
      cloudSyncNote: 'Synced securely with your private Firebase account.',
      localModeNote: 'Saved locally on this device. Sign in under Profile to back up and sync across devices.',
      invalidError: 'Please enter a valid name and phone number (digits, +, spaces, or hyphens).',
    },
    helplines: {
      title: 'Indian Emergency Helpline Numbers',
      subtitle: 'Tap Call Now to dial official emergency services immediately via your phone.',
      callNow: 'Call Now',
      items: {
        national: { title: 'National Emergency', desc: 'Single pan-India emergency response number for police, fire, and medical aid.' },
        women: { title: 'Women Helpline', desc: '24/7 toll-free support for women in distress, domestic violence, or harassment.' },
        police: { title: 'Police Control Room', desc: 'Direct emergency dispatch to nearest state police control room.' },
        fire: { title: 'Fire Brigade', desc: 'Immediate fire rescue and hazardous incident emergency service.' },
        ambulance: { title: 'Ambulance Service', desc: 'Free emergency medical transport and trauma response.' },
        child: { title: 'Child Helpline', desc: '24-hour emergency outreach for children needing care and protection.' },
        cyber: { title: 'Cyber Crime Helpline', desc: 'Report online harassment, financial fraud, stalking, or blackmail immediately.' },
      },
    },
    safetyTips: {
      title: 'Safety Guides & Awareness',
      subtitle: 'Practical guidance for personal security, commuting, digital privacy, emergency readiness, and self-defence.',
      categories: {
        all: 'All Guides',
        personal: 'Personal Safety',
        travel: 'Travelling',
        online: 'Online Safety',
        emergency: 'Emergency',
        selfDefense: 'Self-Defence',
      },
      cards: {
        personal: {
          title: 'Personal Safety Habits',
          summary: 'Stay aware of your surroundings and keep emergency tools one tap away.',
          points: [
            'Keep your phone charged above 20% and carry a compact power bank when out late.',
            'Walk in well-lit, populated streets and face oncoming traffic when walking on roads without footpaths.',
            'Trust your instincts—step into a busy shop, bank, or pharmacy if you feel followed.',
          ],
        },
        travel: {
          title: 'Safe Commuting & Travel',
          summary: 'Verify rides before boarding and share live GPS progress with family.',
          points: [
            'Match the vehicle registration plate and driver photo before entering any cab or auto-rickshaw.',
            'Share your live GPS link using WomenSafe Live Map as soon as you begin a late commute.',
            'Prefer women-reserved metro coaches or seats near the driver/conductor on buses.',
          ],
        },
        online: {
          title: 'Online & Digital Safety',
          summary: 'Protect your identity, accounts, and location privacy online.',
          points: [
            'Enable two-factor authentication on messaging, banking, and social accounts.',
            'Avoid posting real-time check-ins or visible home landmarks publicly.',
            'Preserve screenshots of threats or harassment and dial 1930 or report at cybercrime.gov.in.',
          ],
        },
        emergency: {
          title: 'Emergency Readiness',
          summary: 'Act decisively in the first 30 seconds of an unsafe situation.',
          points: [
            'Trigger the WomenSafe SOS Siren to draw immediate public attention and deter threats.',
            'Call 112 or 181 directly—share clear landmarks alongside your GPS coordinates.',
            'Keep emergency contacts updated and verify your medical/blood group notes in Profile.',
          ],
        },
        selfDefense: {
          title: 'Self-Defence Awareness',
          summary: 'Focus on creating distance and escaping to a safe, populated area.',
          points: [
            'Maintain a balanced stance with hands up near chest level to protect your space and project confidence.',
            'Target vulnerable areas—eyes, nose bridge, throat, groin, or knees—using your palm heel, elbow, or knee to break a hold.',
            'Use loud, firm verbal commands ("STOP! STAY BACK!") while moving immediately toward crowd or security.',
          ],
        },
      },
    },
    history: {
      title: 'SOS Activation History',
      subtitle: 'Audit trail of previous SOS triggers, GPS coordinates, and resolution status.',
      markResolved: 'Mark Resolved',
      openMap: 'View on Map',
      deleteEntry: 'Delete',
      statusLabels: {
        prepared: 'Prepared',
        dispatched: 'Dispatched',
        resolved: 'Resolved',
      },
      triggerLabels: {
        sos_button: 'SOS Button',
        siren: 'Emergency Siren',
        quick_share: 'Quick GPS Share',
      },
      contactsNotified: 'contacts ready',
      gpsUnavailable: 'No GPS lock recorded',
    },
    profile: {
      title: 'User Profile & Account',
      subtitle: 'Sign in with Google to protect and sync your personal safety card, emergency contacts, and SOS history.',
      signInGoogle: 'Sign In / Register with Google',
      signOut: 'Sign Out',
      signedInAs: 'Signed in as',
      guestBanner: 'You are currently using local device storage. Sign in with Google to register your cloud profile and sync contacts securely.',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Mobile Number',
      bloodGroup: 'Blood Group',
      address: 'City / Home Area',
      medicalNotes: 'Allergies or Emergency Medical Notes',
      preferredLang: 'Preferred Language',
      saveProfile: 'Save Profile',
      profileSaved: 'Profile saved securely.',
      privacyTitle: 'Data Privacy & Protection',
      privacyDesc: 'Your profile, emergency contacts, and SOS history are stored privately under your authenticated account using strict owner-only Firestore security rules. Your GPS location is never broadcast publicly and is only shared when you explicitly tap Share or Send SMS.',
      limitationsTitle: 'Important Browser & Web App Limitations',
      limitationsList: [
        'Calls & SMS: Browsers cannot place silent phone calls or send automatic background SMS. Clicking SOS, Call, or Send SMS opens your device dialer or SMS app with the message and numbers prefilled for your confirmation.',
        'GPS Accuracy: Location accuracy depends on device GPS hardware, Wi-Fi/mobile tower signals, browser location permission, and HTTPS.',
        'Background Tracking: Web browsers pause continuous GPS tracking and audio alarms if the phone screen is locked or the browser tab is closed.',
        'Police Station Data: Nearby police stations are fetched live from community-maintained OpenStreetMap Overpass data; station coverage and phone numbers vary by region—always use 112 or 100 in immediate danger.',
      ],
    },
    pwa: {
      installBtn: 'Install App',
      iosBtn: 'Install on iPhone',
      iosTitle: 'Install WomenSafe on iOS',
      iosSteps: 'Tap the Share icon in Safari, then scroll down and select "Add to Home Screen" for quick one-tap emergency access.',
      close: 'Close',
      offlineNotice: 'Offline mode — cached helplines, contacts, siren, and safety guides remain available.',
    },
    policeConnect: {
      title: 'Direct Connect with Police Control Room',
      subtitle: 'Instant 1-tap dialing to Police Control Room (100), National ERSS (112), Women Police (1091), and GPS-prefilled SMS dispatch.',
      callControl100: 'Police Control 100',
      callNational112: 'Emergency 112',
      callWomenPolice1091: 'Women Police 1091',
      callWomen181: 'Women Helpline 181',
      sms112: 'SMS Location to 112',
      callNearestStation: 'Call Nearest Station',
      routeNearestStation: 'Route to Nearest Station',
      nearestPrefix: 'Nearest Police',
      noNearestYet: 'Open Live Map or enable GPS to locate nearest police station landline.',
      browserNote: 'Opens your phone dialer or SMS app with your GPS coordinates and street address prefilled.',
    },
    safeRoute: {
      title: 'Safe Route Suggestion',
      subtitle: 'Compares real OpenStreetMap walking & road routes by proximity to police stations, lit main roads, and 24/7 hospitals or public safe spots.',
      destinationLabel: 'Where are you heading?',
      destinationPlaceholder: 'Enter destination landmark, street, or station...',
      findSafeRoute: 'Suggest Safe Route',
      searchingRoute: 'Evaluating route safety...',
      routeToNearestPolice: 'Safest Route to Nearest Police Station',
      clearRoute: 'Clear Route',
      safestBadge: 'Safest Recommended',
      alternateBadge: 'Alternate Route',
      safetyScoreLabel: 'Safety Score',
      policeNearbyLabel: 'Police nearby',
      safeSpotsLabel: 'Hospitals / Safe spots',
      litRoadsLabel: 'Lit main roads',
      openGoogleMaps: 'Navigate in Google Maps',
      needGps: 'Please allow GPS access first to calculate routes from your live location.',
      noResults: 'Destination not found nearby. Try adding your city or area name.',
      errorPrefix: 'Route check error',
      disclaimer: 'Safety scores analyze OpenStreetMap police stations, street lighting tags, and public medical/fuel landmarks. Always prefer main busy streets at night.',
    },
    fakeCall: {
      title: 'Fake Call Safety Escape & Guide',
      subtitle: 'Simulate a realistic incoming phone call with ringtone, vibration, and live spoken voice to safely exit uncomfortable situations.',
      quickTriggerLabel: 'Fake Call Escape',
      callerLabel: 'Caller Name',
      callerPlaceholder: 'e.g., Mom, Dad, Inspector',
      phoneLabel: 'Displayed Number',
      phonePlaceholder: '+91 98765 43210',
      delayLabel: 'Trigger Delay',
      nowLabel: 'Instant (0s)',
      startBtn: 'Start Fake Call',
      cancelCountdown: 'Cancel Scheduled Call',
      scheduledIn: 'Incoming fake call in',
      presets: [
        {
          label: 'Mom',
          name: 'Amma (Home)',
          phone: '+91 98201 44510',
          script: 'Hello? Where have you reached right now? I am waiting near the main gate with your brother. Stay on the line with me until you reach the main road.',
        },
        {
          label: 'Dad',
          name: 'Papa',
          phone: '+91 98112 77320',
          script: 'Hi beta, I have pulled the car over right outside the corner shop. Keep talking to me and walk straight toward the main street lights, I see you coming.',
        },
        {
          label: 'Police Officer',
          name: 'Inspector Verma (PCR)',
          phone: '112 · Police Patrol',
          script: 'Police Control Room speaking. Our patrol vehicle is two minutes away from your shared GPS location. Stay on the call and tell me the nearest shop or landmark.',
        },
        {
          label: 'Cab Driver',
          name: 'Verified Pick-up',
          phone: '+91 99001 55218',
          script: 'Madam, I have arrived at the main junction pickup point with hazard lights on. Walk toward the main road entrance, I am waiting right there.',
        },
      ],
      incomingTitle: 'Incoming voice call...',
      mobileNetwork: 'HD Voice · India Mobile',
      acceptBtn: 'Accept',
      declineBtn: 'Decline',
      endCallBtn: 'End Call',
      speakerBtn: 'Speaker',
      muteBtn: 'Mute',
      activeCallStatus: 'Connected',
      voiceFallbackNote: 'Spoken script plays aloud via device voice synthesis when accepted.',
      howToUseTitle: 'How to Use Fake Call Safely',
      howToUseSubtitle: 'Follow these 4 practical steps when someone makes you uncomfortable or follows you:',
      howToUseSteps: [
        '1. Set a 5s or 15s delay and pick "Amma" or "Inspector Verma", then tap Start Fake Call while keeping your phone in hand.',
        '2. When the realistic ringtone & vibration start, glance at the screen naturally so nearby people notice you are receiving an urgent call.',
        '3. Tap Accept — speak aloud ("Yes, I am outside the main gate right now, coming in two minutes!") while our simulated voice responds.',
        '4. Walk briskly toward a crowded shop, lit main road, or security desk. If you are still followed, immediately tap SOS or Call 100/112.',
      ],
      browserNote: 'Works directly inside your active browser/PWA screen with real Web Audio ringtone & SpeechSynthesis voice.',
    },
    aiDanger: {
      title: 'AI Danger Detection',
      subtitle: 'Powered by Gemini AI — describe what is happening or attach a photo / short ambient audio clip to assess immediate threat level and safety actions.',
      inputLabel: 'Describe your situation',
      inputPlaceholder: 'e.g., A stranger has been following me for two streets and the road ahead has no streetlights...',
      quickScenariosLabel: 'Quick scenarios',
      quickScenarios: [
        'Someone has been following me on foot for 5 minutes',
        'Cab driver took an unexpected dark detour and ignored my stop request',
        'I am stranded alone near a dimly lit bus stop late at night',
        'Two people are arguing aggressively outside my apartment gate',
      ],
      attachPhoto: 'Attach Photo',
      recordAudio: 'Record 8s Audio',
      stopRecording: 'Stop Audio',
      recordingNow: 'Recording ambient audio...',
      clearMedia: 'Remove attachment',
      photoAttached: 'Photo attached for AI inspection',
      audioAttached: 'Audio clip recorded for AI inspection',
      includeLocationLabel: 'Live GPS, street address & nearest police context attached automatically',
      analyzeBtn: 'Analyze Danger Level',
      analyzingBtn: 'Analyzing situation...',
      riskScoreLabel: 'Risk Score',
      summaryLabel: 'AI Risk Assessment',
      immediateStepsLabel: 'Recommended Immediate Steps',
      riskLevels: {
        safe: 'Low Risk / Safe',
        caution: 'Caution Advised',
        high: 'High Danger Risk',
        critical: 'Critical Emergency',
      },
      escalateSos: 'Trigger SOS + Siren',
      escalatePolice: 'Call Police 100 / 112',
      escalateFakeCall: 'Start Fake Call',
      escalateSafeRoute: 'Open Safe Route',
      disclaimer: 'AI assessment assists rapid decision-making—never wait for analysis if you feel physically threatened; dial 112 or 100 immediately.',
    },
  },
  hi: {
    brandName: 'वुमनसेफ (WomenSafe)',
    brandSubtitle: 'महिला सुरक्षा एवं आपातकालीन अलर्ट प्रणाली',
    nav: {
      home: 'होम',
      track: 'लाइव मैप',
      contacts: 'संपर्क',
      safety: 'सुरक्षा मदद',
      profile: 'प्रोफ़ाइल',
    },
    hero: {
      title: 'एक टैप में त्वरित सुरक्षा और रीयल-टाइम GPS सहायता',
      subtitle: 'अपने विश्वसनीय संपर्कों को सटीक Google Maps लोकेशन भेजें, तेज़ आपातकालीन सायरन बजाएं, नज़दीकी पुलिस स्टेशन खोजें और भारतीय हेल्पलाइन पर कॉल करें।',
      sosButton: 'SOS आपातकाल',
      sosCaption: 'लाइव GPS लेने और तुरंत कॉल व SMS अलर्ट खोलने के लिए दबाएं',
      gettingLocation: 'GPS लोकेशन प्राप्त की जा रही है...',
      sirenStart: 'सायरन चालू करें',
      sirenStop: 'सायरन बंद करें',
      sirenActiveBanner: 'आपातकालीन सायरन चालू है — तेज़ अलार्म बज रहा है',
      quickShare: 'लाइव GPS साझा करें',
      findPolice: 'नज़दीकी पुलिस',
      call112: '112 पर कॉल',
      call181: '181 पर कॉल',
      sosCountdownLabel: 'SOS और तेज़ सायरन शुरू होने में',
      cancelSos: 'SOS रद्द करें',
      triggerNow: 'अभी भेजें',
      autoSirenHint: '5 सेकंड काउंटडाउन · स्वतः तेज़ सायरन और GPS अलर्ट चालू होगा',
    },
    dashboard: {
      quickActionsTitle: 'त्वरित आपातकालीन विकल्प',
      quickActionsDesc: 'प्रत्येक बटन सीधे आपके फ़ोन के डायलर, SMS ऐप, सायरन और असली GPS से जुड़ा है।',
      safetyOverviewTitle: 'सुरक्षा स्थिति',
      contactsSaved: 'विश्वसनीय संपर्क',
      gpsStatusReady: 'GPS तैयार',
      gpsStatusIdle: 'GPS प्रतीक्षा में',
      gpsStatusError: 'GPS अनुमति आवश्यक',
      recentSosTitle: 'हाल की SOS गतिविधि',
      viewAllHistory: 'पूरा इतिहास देखें',
      noHistory: 'अभी तक कोई SOS अलर्ट दर्ज नहीं हुआ है। किसी भी आपातकालीन उपयोग का रिकॉर्ड यहाँ दिखेगा।',
    },
    sosModal: {
      title: 'SOS आपातकालीन अलर्ट तैयार है',
      subtitle: 'तुरंत कॉल करने या अपनी GPS लोकेशन के साथ तैयार SMS भेजने के लिए नीचे दिए बटन दबाएं।',
      gpsSuccess: 'लाइव GPS लोकेशन प्राप्त हो गई',
      gpsUnavailable: 'GPS उपलब्ध नहीं — बिना लोकेशन के अलर्ट तैयार किया गया',
      coordinatesLabel: 'निर्देशांक',
      addressLabel: 'वर्तमान पता',
      accuracyLabel: 'सटीकता',
      mapsLinkLabel: 'Google Maps लिंक',
      messageLabel: 'तैयार आपातकालीन संदेश',
      sendSmsAll: 'सभी संपर्कों को SMS भेजें',
      noContactsWarning: 'अभी कोई आपातकालीन संपर्क नहीं जुड़ा है। कृपया परिवार या मित्रों के नंबर जोड़ें।',
      addContactsNow: 'संपर्क जोड़ें',
      callPrimary: 'मुख्य संपर्क को कॉल करें',
      callPolice100: 'पुलिस को कॉल (100)',
      callWomen181: 'महिला हेल्पलाइन (181)',
      shareNative: 'अन्य ऐप से साझा करें',
      copyMessage: 'संदेश कॉपी करें',
      copied: 'कॉपी हो गया',
      markDispatched: 'भेजा गया चिह्नित करें',
      close: 'बंद करें',
      browserNote: 'ब्राउज़र सीमा: वेब ऐप बैकग्राउंड में चुपचाप कॉल या SMS नहीं भेज सकते—यह बटन आपके फ़ोन का डायलर या SMS ऐप तैयार संदेश के साथ खोलते हैं।',
    },
    track: {
      title: 'लाइव GPS ट्रैकिंग और नज़दीकी पुलिस',
      subtitle: 'OpenStreetMap पर अपनी लाइव लोकेशन देखें और आसपास के वास्तविक पुलिस स्टेशन खोजें।',
      startTracking: 'ट्रैकिंग शुरू करें',
      stopTracking: 'ट्रैकिंग रोकें',
      centerOnMe: 'मैप केंद्रित करें',
      shareLocation: 'लोकेशन साझा करें',
      trackingActive: 'लाइव GPS ट्रैकिंग चालू है',
      trackingPaused: 'ट्रैकिंग रुकी हुई है',
      latLabel: 'अक्षांश (Lat)',
      lngLabel: 'देशांतर (Lng)',
      addressLabel: 'वर्तमान सड़क व क्षेत्र का पता',
      resolvingAddress: 'पता खोजा जा रहा है...',
      accuracyLabel: 'सटीकता',
      updatedLabel: 'अंतिम अपडेट',
      waitingGps: 'अपनी GPS लोकेशन और पता देखने के लिए ट्रैकिंग शुरू करें या पुलिस खोजें।',
      policeTitle: 'आसपास के सभी पुलिस स्टेशन',
      policeSubtitle: 'आपकी लोकेशन के आसपास के सभी पुलिस स्टेशन और उनके आपातकालीन फ़ोन नंबर।',
      policeEmergencyBar: 'पुलिस आपातकालीन नंबर',
      stationsFoundCount: 'पुलिस स्टेशन मिले',
      searchPolice: 'नज़दीकी पुलिस खोजें',
      searchingPolice: 'OpenStreetMap पर खोज जारी...',
      radiusLabel: 'खोज दायरा',
      noPoliceFound: 'इस दायरे में कोई पुलिस स्टेशन नहीं मिला। कृपया दायरा 10 किमी या 20 किमी तक बढ़ाएं।',
      policeError: 'पुलिस स्टेशन की जानकारी प्राप्त करने में समस्या आई। इंटरनेट जांचें और पुनः प्रयास करें।',
      distanceLabel: 'दूरी',
      directionsBtn: 'Google Maps दिशा',
      callStation: 'स्टेशन पर कॉल',
      phoneUnavailable: 'स्टेशन का सीधा नंबर दर्ज नहीं — नीचे 100 या 112 पर कॉल करें',
      refreshGps: 'सटीक GPS रीफ़्रेश करें',
      preciseGpsBadge: 'सटीक GPS',
      approxGpsBadge: 'अनुमानित नेटवर्क लोकेशन',
      manualGpsBadge: 'सटीक पिन सेट है',
      approxGpsNotice: 'आपका ब्राउज़र अभी Wi-Fi/मोबाइल टावर से अनुमानित लोकेशन दिखा रहा है, जिससे पास का दूसरा क्षेत्र दिख सकता है। खिड़की के पास जाकर "सटीक GPS रीफ़्रेश करें" दबाएं या नीचे अपना सटीक स्थान सेट करें।',
      manualLocationTitle: 'सटीक स्थान सेट करें (यदि नेटवर्क गलत क्षेत्र दिखाए)',
      manualLocationPlaceholder: 'अपना कॉलेज, सड़क या क्षेत्र खोजें (जैसे: Janwada Road Bidar)...',
      setExactBtn: 'स्थान सेट करें',
      useDeviceGpsBtn: 'डिवाइस GPS उपयोग करें',
      dragPinHint: 'सुझाव: आप मैप पर गुलाबी पिन को खींचकर भी अपनी सही इमारत पर रख सकती हैं।',
      exactSearchNotFound: 'कोई स्थान नहीं मिला। कृपया अपनी सड़क या नज़दीकी क्षेत्र का नाम शहर के साथ लिखें या मैप पर गुलाबी पिन खींचें।',
      labelCurrentSpotBtn: 'मेरी वर्तमान GPS लोकेशन को इस नाम से सहेजें',
    },
    contacts: {
      title: 'आपातकालीन संपर्क',
      subtitle: 'एक टैप में कॉल और GPS-युक्त SMS भेजने के लिए विश्वसनीय संपर्कों को सहेजें।',
      addContact: 'संपर्क जोड़ें',
      editContact: 'संपर्क संपादित करें',
      nameLabel: 'पूरा नाम',
      namePlaceholder: 'जैसे: माँ, प्रिया शर्मा',
      phoneLabel: 'फ़ोन नंबर',
      phonePlaceholder: 'जैसे: +91 98765 43210',
      relationLabel: 'संबंध',
      relationPlaceholder: 'जैसे: माता, बहन, मित्र',
      primaryToggle: 'मुख्य आपातकालीन संपर्क बनाएं',
      saveBtn: 'सहेजें',
      cancelBtn: 'रद्द करें',
      callBtn: 'कॉल',
      smsBtn: 'GPS SMS',
      whatsappBtn: 'WhatsApp',
      editBtn: 'संपादित',
      deleteBtn: 'हटाएं',
      primaryTag: 'मुख्य संपर्क',
      emptyTitle: 'कोई आपातकालीन संपर्क नहीं जुड़ा है',
      emptyDesc: 'तुरंत SOS अलर्ट भेजने के लिए कम से कम 2 विश्वसनीय संपर्क जोड़ें।',
      cloudSyncNote: 'आपके निजी Firebase खाते से सुरक्षित रूप से सिंक है।',
      localModeNote: 'यह इस डिवाइस पर सहेजा गया है। क्लाउड बैकअप के लिए प्रोफ़ाइल में लॉग इन करें।',
      invalidError: 'कृपया सही नाम और फ़ोन नंबर दर्ज करें।',
    },
    helplines: {
      title: 'भारतीय आपातकालीन हेल्पलाइन नंबर',
      subtitle: 'तुरंत आधिकारिक सहायता के लिए "कॉल करें" बटन दबाएं।',
      callNow: 'कॉल करें',
      items: {
        national: { title: 'राष्ट्रीय आपातकाल', desc: 'पुलिस, अग्निशमन और चिकित्सा सहायता के लिए एकीकृत नंबर।' },
        women: { title: 'महिला हेल्पलाइन', desc: 'संकट या उत्पीड़न की स्थिति में महिलाओं के लिए 24x7 सहायता।' },
        police: { title: 'पुलिस नियंत्रण कक्ष', desc: 'नज़दीकी राज्य पुलिस नियंत्रण कक्ष से सीधा संपर्क।' },
        fire: { title: 'अग्निशमन सेवा', desc: 'आग और बचाव संबंधी आपातकालीन सेवा।' },
        ambulance: { title: 'एम्बुलेंस सेवा', desc: 'निःशुल्क आपातकालीन चिकित्सा परिवहन।' },
        child: { title: 'चाइल्ड हेल्पलाइन', desc: 'बच्चों की सुरक्षा और सहायता के लिए 24 घंटे सेवा।' },
        cyber: { title: 'साइबर क्राइम हेल्पलाइन', desc: 'ऑनलाइन ठगी, धमकी या उत्पीड़न की तुरंत रिपोर्ट करें।' },
      },
    },
    safetyTips: {
      title: 'सुरक्षा सुझाव एवं जागरूकता',
      subtitle: 'व्यक्तिगत सुरक्षा, यात्रा, ऑनलाइन सुरक्षा, आपातकाल और आत्मरक्षा के उपयोगी नियम।',
      categories: {
        all: 'सभी सुझाव',
        personal: 'व्यक्तिगत सुरक्षा',
        travel: 'यात्रा सुरक्षा',
        online: 'ऑनलाइन सुरक्षा',
        emergency: 'आपातकाल',
        selfDefense: 'आत्मरक्षा',
      },
      cards: {
        personal: {
          title: 'व्यक्तिगत सुरक्षा आदतें',
          summary: 'आसपास के वातावरण के प्रति सजग रहें और सुरक्षा उपकरण तैयार रखें।',
          points: [
            'बाहर जाते समय फ़ोन की बैटरी 20% से ऊपर रखें और छोटा पावर बैंक साथ रखें।',
            'रोशनी वाली और भीड़-भाड़ वाली सड़कों का चयन करें।',
            'असहज महसूस होने पर तुरंत किसी खुली दुकान, बैंक या फार्मेसी में चले जाएं।',
          ],
        },
        travel: {
          title: 'सुरक्षित यात्रा एवं आवागमन',
          summary: 'वाहन में बैठने से पहले विवरण जांचें और लाइव GPS साझा करें।',
          points: [
            'कैब या ऑटो में बैठने से पहले नंबर प्लेट और ड्राइवर की जानकारी मिलान करें।',
            'देर शाम यात्रा शुरू करते समय WomenSafe लाइव मैप से लोकेशन साझा करें।',
            'मेट्रो में महिला कोच या बस में ड्राइवर के पास की सीट चुनें।',
          ],
        },
        online: {
          title: 'ऑनलाइन एवं डिजिटल सुरक्षा',
          summary: 'अपनी पहचान, खातों और लोकेशन गोपनीयता को सुरक्षित रखें।',
          points: [
            'सभी खातों में टू-फैक्टर ऑथेंटिकेशन (2FA) चालू रखें।',
            'सोशल मीडिया पर लाइव चेक-इन या घर के पते की तस्वीरें साझा न करें।',
            'किसी भी धमकी के स्क्रीनशॉट सुरक्षित रखें और तुरंत 1930 पर कॉल करें।',
          ],
        },
        emergency: {
          title: 'आपातकालीन तैयारी',
          summary: 'खतरे के पहले 30 सेकंड में तेज़ और निर्णायक कदम उठाएं।',
          points: [
            'आसपास के लोगों का ध्यान खींचने के लिए WomenSafe SOS सायरन बजाएं।',
            '112 या 181 पर कॉल करें और अपने आसपास की पहचान स्पष्ट बताएं।',
            'प्रोफ़ाइल में अपना ब्लड ग्रुप और आपातकालीन संपर्क अपडेट रखें।',
          ],
        },
        selfDefense: {
          title: 'आत्मरक्षा जागरूकता',
          summary: 'मुख्य लक्ष्य पकड़ छुड़ाकर सुरक्षित स्थान की ओर निकलना है।',
          points: [
            'संतुलित मुद्रा में खड़े रहें और हाथ छाती के स्तर पर रखकर दूरी बनाएं।',
            'खतरे में हथेली, कोहनी या घुटने से आंख, नाक, गले या घुटने पर वार कर पकड़ छुड़ाएं।',
            'ज़ोर से "रुकें! दूर हटें!" बोलें और तुरंत सुरक्षित भीड़ या सुरक्षाकर्मी के पास जाएं।',
          ],
        },
      },
    },
    history: {
      title: 'SOS अलर्ट इतिहास',
      subtitle: 'पिछले SOS अलर्ट, GPS निर्देशांक और स्थिति का विवरण।',
      markResolved: 'सुरक्षित चिह्नित करें',
      openMap: 'मैप पर देखें',
      deleteEntry: 'हटाएं',
      statusLabels: {
        prepared: 'तैयार',
        dispatched: 'भेजा गया',
        resolved: 'समाधान हो गया',
      },
      triggerLabels: {
        sos_button: 'SOS बटन',
        siren: 'आपातकालीन सायरन',
        quick_share: 'त्वरित GPS साझा',
      },
      contactsNotified: 'संपर्क तैयार',
      gpsUnavailable: 'GPS लॉक दर्ज नहीं',
    },
    profile: {
      title: 'उपयोगकर्ता प्रोफ़ाइल एवं खाता',
      subtitle: 'अपना सुरक्षा कार्ड, संपर्क और SOS इतिहास सुरक्षित रखने के लिए Google से साइन इन करें।',
      signInGoogle: 'Google से साइन इन / रजिस्टर करें',
      signOut: 'साइन आउट',
      signedInAs: 'लॉग इन खाता',
      guestBanner: 'आप अभी लोकल स्टोरेज का उपयोग कर रहे हैं। क्लाउड बैकअप और सिंक के लिए Google से साइन इन करें।',
      fullName: 'पूरा नाम',
      email: 'ईमेल पता',
      phone: 'मोबाइल नंबर',
      bloodGroup: 'ब्लड ग्रुप',
      address: 'शहर / क्षेत्र',
      medicalNotes: 'चिकित्सा नोट्स या एलर्जी',
      preferredLang: 'पसंदीदा भाषा',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      profileSaved: 'प्रोफ़ाइल सुरक्षित रूप से सहेजी गई।',
      privacyTitle: 'डेटा गोपनीयता एवं सुरक्षा',
      privacyDesc: 'आपकी प्रोफ़ाइल, संपर्क और SOS इतिहास केवल आपके प्रमाणित खाते में निजी Firestore नियमों द्वारा सुरक्षित रहते हैं। आपकी लोकेशन कभी सार्वजनिक रूप से साझा नहीं होती।',
      limitationsTitle: 'ब्राउज़र की महत्वपूर्ण सीमाएं',
      limitationsList: [
        'कॉल और SMS: वेब ब्राउज़र बैकग्राउंड में चुपचाप कॉल या SMS नहीं भेज सकते—यह आपके फ़ोन के डायलर और SMS ऐप को आपकी पुष्टि के लिए खोलते हैं।',
        'GPS सटीकता: लोकेशन की सटीकता डिवाइस के GPS, इंटरनेट/नेटवर्क, HTTPS और अनुमति पर निर्भर करती है।',
        'बैकग्राउंड ट्रैकिंग: स्क्रीन लॉक होने या टैब बंद होने पर ब्राउज़र लाइव GPS और सायरन रोक सकता है।',
        'पुलिस स्टेशन डेटा: नज़दीकी पुलिस स्टेशन OpenStreetMap से लिए जाते हैं; तुरंत आपात स्थिति में हमेशा 112 या 100 डायल करें।',
      ],
    },
    pwa: {
      installBtn: 'ऐप इंस्टॉल करें',
      iosBtn: 'iPhone पर इंस्टॉल',
      iosTitle: 'iPhone / iPad पर इंस्टॉल करें',
      iosSteps: 'Safari में Share बटन दबाएं और "Add to Home Screen" चुनें।',
      close: 'बंद करें',
      offlineNotice: 'ऑफ़लाइन मोड — सहेजे गए संपर्क, हेल्पलाइन, सायरन और सुरक्षा सुझाव उपलब्ध हैं।',
    },
    policeConnect: {
      title: 'पुलिस नियंत्रण कक्ष से सीधा संपर्क',
      subtitle: 'पुलिस कंट्रोल रूम (100), राष्ट्रीय आपातकाल (112), महिला पुलिस (1091) पर 1-टैप कॉल और लाइव पते के साथ SMS।',
      callControl100: 'पुलिस कंट्रोल 100',
      callNational112: 'आपातकाल 112',
      callWomenPolice1091: 'महिला पुलिस 1091',
      callWomen181: 'महिला हेल्पलाइन 181',
      sms112: '112 पर लोकेशन SMS',
      callNearestStation: 'नज़दीकी थाने पर कॉल',
      routeNearestStation: 'नज़दीकी थाने का रास्ता',
      nearestPrefix: 'नज़दीकी पुलिस',
      noNearestYet: 'नज़दीकी थाने का नंबर खोजने के लिए लाइव मैप खोलें या GPS चालू करें।',
      browserNote: 'आपकी GPS लोकेशन और पते के साथ फ़ोन का डायलर या SMS ऐप खोलता है।',
    },
    safeRoute: {
      title: 'सुरक्षित मार्ग सुझाव (Safe Route)',
      subtitle: 'आसपास के पुलिस स्टेशनों, रोशनी वाली मुख्य सड़कों और अस्पतालों के आधार पर सबसे सुरक्षित पैदल/सड़क मार्ग चुनता है।',
      destinationLabel: 'आप कहाँ जाना चाहती हैं?',
      destinationPlaceholder: 'गंतव्य स्थान, सड़क या स्टेशन का नाम लिखें...',
      findSafeRoute: 'सुरक्षित मार्ग खोजें',
      searchingRoute: 'मार्ग सुरक्षा की जांच जारी...',
      routeToNearestPolice: 'नज़दीकी पुलिस स्टेशन का सुरक्षित मार्ग',
      clearRoute: 'मार्ग हटाएं',
      safestBadge: 'सबसे सुरक्षित अनुशंसित',
      alternateBadge: 'वैकल्पिक मार्ग',
      safetyScoreLabel: 'सुरक्षा स्कोर',
      policeNearbyLabel: 'रास्ते में पुलिस',
      safeSpotsLabel: 'अस्पताल / सुरक्षित स्थान',
      litRoadsLabel: 'रोशनी वाली मुख्य सड़कें',
      openGoogleMaps: 'Google Maps में खोलें',
      needGps: 'मार्ग निकालने के लिए पहले अपनी लाइव GPS अनुमति दें।',
      noResults: 'यह स्थान आसपास नहीं मिला। कृपया शहर या क्षेत्र का नाम जोड़ें।',
      errorPrefix: 'मार्ग त्रुटि',
      disclaimer: 'सुरक्षा स्कोर OpenStreetMap डेटा पर आधारित है। रात में हमेशा रोशनी वाली भीड़-भाड़ वाली मुख्य सड़क चुनें।',
    },
    fakeCall: {
      title: 'फेक कॉल सुरक्षा और उपयोग गाइड',
      subtitle: 'असहज स्थिति से सुरक्षित निकलने के लिए असली जैसी रिंगटोन, वाइब्रेशन और बोलती आवाज़ के साथ इनकमिंग कॉल सिमुलेट करें।',
      quickTriggerLabel: 'फेक कॉल मदद',
      callerLabel: 'कॉल करने वाले का नाम',
      callerPlaceholder: 'जैसे: माँ, पापा, इंस्पेक्टर',
      phoneLabel: 'दिखने वाला नंबर',
      phonePlaceholder: '+91 98765 43210',
      delayLabel: 'कॉल आने का समय',
      nowLabel: 'तुरंत (0s)',
      startBtn: 'फेक कॉल शुरू करें',
      cancelCountdown: 'फेक कॉल रद्द करें',
      scheduledIn: 'फेक कॉल आने में',
      presets: [
        {
          label: 'माँ',
          name: 'अम्मा (घर)',
          phone: '+91 98201 44510',
          script: 'हेलो? कहाँ पहुँची हो? मैं और तुम्हारे भैया मुख्य गेट पर खड़े हैं। जब तक मुख्य सड़क पर न आ जाओ फ़ोन पर बात करती रहो।',
        },
        {
          label: 'पापा',
          name: 'पापा',
          phone: '+91 98112 77320',
          script: 'बेटा, मैंने कोने की दुकान के बाहर गाड़ी खड़ी कर दी है। फ़ोन पर बात करते हुए सीधे रोशनी वाली मुख्य सड़क की तरफ आओ।',
        },
        {
          label: 'पुलिस अधिकारी',
          name: 'इंस्पेक्टर वर्मा (PCR)',
          phone: '112 · पुलिस पेट्रोल',
          script: 'पुलिस कंट्रोल रूम से बोल रहे हैं। हमारी पेट्रोल गाड़ी आपकी GPS लोकेशन से दो मिनट दूर है। कॉल पर बनी रहें और पास की दुकान बताएं।',
        },
        {
          label: 'कैब पिकअप',
          name: 'वेरिफाइड पिकअप',
          phone: '+91 99001 55218',
          script: 'मैडम, मैं मुख्य चौक पिकअप पॉइंट पर खड़ा हूँ। कृपया भीड़ वाली मुख्य सड़क की तरफ आ जाएं।',
        },
      ],
      incomingTitle: 'इनकमिंग वॉयस कॉल...',
      mobileNetwork: 'HD वॉयस · भारत मोबाइल',
      acceptBtn: 'उठाएं',
      declineBtn: 'काटें',
      endCallBtn: 'कॉल समाप्त',
      speakerBtn: 'स्पीकर',
      muteBtn: 'म्यूट',
      activeCallStatus: 'कॉल जुड़ा हुआ है',
      voiceFallbackNote: 'कॉल उठाने पर डिवाइस की आवाज़ से संवाद सुनाई देता है।',
      howToUseTitle: 'फेक कॉल का सुरक्षित उपयोग कैसे करें',
      howToUseSubtitle: 'पीछा होने या असहज महसूस होने पर इन 4 चरणों का पालन करें:',
      howToUseSteps: [
        '1. 5 या 15 सेकंड का टाइमर चुनें और "अम्मा" या "इंस्पेक्टर वर्मा" चुनकर "फेक कॉल शुरू करें" दबाएं।',
        '2. रिंगटोन और वाइब्रेशन बजने पर स्वाभाविक रूप से स्क्रीन देखें ताकि आसपास के लोगों को लगे कि कोई ज़रूरी कॉल आ रहा है।',
        '3. कॉल उठाएं और ज़ोर से बोलें ("हाँ, मैं बस मेन गेट के बाहर पहुँच रही हूँ!") जबकि दूसरी तरफ से आवाज़ सुनाई देगी।',
        '4. तेज़ी से किसी खुली दुकान, भीड़ या पुलिस चौकी की ओर बढ़ें। खतरा बना रहे तो तुरंत SOS या 100/112 दबाएं।',
      ],
      browserNote: 'खुले ब्राउज़र/PWA में असली Web Audio रिंगटोन और स्पीच सिंथेसिस के साथ काम करता है।',
    },
    aiDanger: {
      title: 'AI खतरा पहचान प्रणाली',
      subtitle: 'Gemini AI द्वारा संचालित — अपनी स्थिति लिखें या फोटो / 8 सेकंड का ऑडियो जोड़कर तुरंत खतरे का स्तर और सुरक्षा कदम जानें।',
      inputLabel: 'अपनी स्थिति बताएं',
      inputPlaceholder: 'जैसे: कोई व्यक्ति दो गलियों से मेरा पीछा कर रहा है और आगे सड़क पर अंधेरा है...',
      quickScenariosLabel: 'त्वरित स्थितियाँ',
      quickScenarios: [
        'कोई व्यक्ति 5 मिनट से पैदल मेरा पीछा कर रहा है',
        'कैब ड्राइवर ने बिना बताए सुनसान रास्ता ले लिया है',
        'मैं रात में कम रोशनी वाले बस स्टॉप के पास अकेली हूँ',
        'मेरे घर के गेट के बाहर दो लोग आक्रामक बहस कर रहे हैं',
      ],
      attachPhoto: 'फोटो जोड़ें',
      recordAudio: '8s ऑडियो रिकॉर्ड करें',
      stopRecording: 'रिकॉर्डिंग रोकें',
      recordingNow: 'आसपास की आवाज़ रिकॉर्ड हो रही है...',
      clearMedia: 'मीडिया हटाएं',
      photoAttached: 'AI जांच के लिए फोटो जुड़ा है',
      audioAttached: 'AI जांच के लिए ऑडियो क्लिप जुड़ा है',
      includeLocationLabel: 'लाइव GPS, सड़क पता और नज़दीकी पुलिस विवरण स्वतः शामिल हैं',
      analyzeBtn: 'खतरे का स्तर जांचें',
      analyzingBtn: 'स्थिति का विश्लेषण जारी...',
      riskScoreLabel: 'खतरा स्कोर',
      summaryLabel: 'AI जोखिम आकलन',
      immediateStepsLabel: 'तुरंत करने योग्य कदम',
      riskLevels: {
        safe: 'कम जोखिम / सुरक्षित',
        caution: 'सावधानी बरतें',
        high: 'उच्च खतरा',
        critical: 'अत्यंत गंभीर आपातकाल',
      },
      escalateSos: 'SOS + सायरन चलाएं',
      escalatePolice: 'पुलिस 100 / 112 कॉल',
      escalateFakeCall: 'फेक कॉल शुरू करें',
      escalateSafeRoute: 'सुरक्षित मार्ग देखें',
      disclaimer: 'AI जांच त्वरित मदद के लिए है — शारीरिक खतरे में तुरंत 112 या 100 पर कॉल करें।',
    },
  },
  kn: {
    brandName: 'ವುಮೆನ್‌ಸೇಫ್ (WomenSafe)',
    brandSubtitle: 'ಮಹಿಳಾ ಸುರಕ್ಷತೆ ಮತ್ತು ತುರ್ತು ಎಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆ',
    nav: {
      home: 'ಮುಖಪುಟ',
      track: 'ಲೈವ್ ಮ್ಯಾಪ್',
      contacts: 'ಸಂಪರ್ಕಗಳು',
      safety: 'ಸುರಕ್ಷತೆ',
      profile: 'ಪ್ರೊಫೈಲ್',
    },
    hero: {
      title: 'ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ತಕ್ಷಣದ ರಕ್ಷಣೆ ಮತ್ತು ಲೈವ್ GPS ನೆರವು',
      subtitle: 'ನಿಮ್ಮ ನಂಬಿಕಸ್ಥರಿಗೆ ನಿಖರ Google Maps ಸ್ಥಳವನ್ನು ಕಳುಹಿಸಿ, ತುರ್ತು ಸೈರನ್ ಮೊಳಗಿಸಿ, ಹತ್ತಿರದ ಪೊಲೀಸ್ ಠಾಣೆಗಳನ್ನು ಹುಡುಕಿ ಮತ್ತು ಭಾರತೀಯ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.',
      sosButton: 'SOS ತುರ್ತು',
      sosCaption: 'ಲೈವ್ GPS ಪಡೆಯಲು ಮತ್ತು ತಕ್ಷಣದ ಕರೆ ಹಾಗೂ SMS ಆಯ್ಕೆಗಳನ್ನು ತೆರೆಯಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
      gettingLocation: 'GPS ಸ್ಥಳವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
      sirenStart: 'ಸೈರನ್ ಪ್ರಾರಂಭಿಸಿ',
      sirenStop: 'ಸೈರನ್ ನಿಲ್ಲಿಸಿ',
      sirenActiveBanner: 'ತುರ್ತು ಸೈರನ್ ಸಕ್ರಿಯವಾಗಿದೆ — ಜೋರಾದ ಅಲಾರಾಂ ಮೊಳಗುತ್ತಿದೆ',
      quickShare: 'ಲೈವ್ GPS ಹಂಚಿಕೊಳ್ಳಿ',
      findPolice: 'ಹತ್ತಿರದ ಪೊಲೀಸ್',
      call112: '112 ಕರೆ ಮಾಡಿ',
      call181: '181 ಕರೆ ಮಾಡಿ',
      sosCountdownLabel: 'SOS ಮತ್ತು ಜೋರಾದ ಸೈರನ್',
      cancelSos: 'SOS ರದ್ದುಮಾಡಿ',
      triggerNow: 'ಈಗಲೇ ಕಳುಹಿಸಿ',
      autoSirenHint: '5 ಸೆಕೆಂಡ್ ಕೌಂಟ್‌ಡೌನ್ · ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಜೋರಾದ ಸೈರನ್ ಮತ್ತು GPS ಎಚ್ಚರಿಕೆ',
    },
    dashboard: {
      quickActionsTitle: 'ತ್ವರಿತ ತುರ್ತು ಆಯ್ಕೆಗಳು',
      quickActionsDesc: 'ಪ್ರತಿಯೊಂದು ಬಟನ್ ನಿಮ್ಮ ಫೋನ್ ಡಯಲರ್, SMS ಆ್ಯಪ್, ಸೈರನ್ ಮತ್ತು ನೈಜ GPS ಜೊತೆ ಸಂಪರ್ಕ ಹೊಂದಿದೆ.',
      safetyOverviewTitle: 'ಸುರಕ್ಷತಾ ಸಿದ್ಧತೆ',
      contactsSaved: 'ನಂಬಿಕಸ್ಥ ಸಂಪರ್ಕಗಳು',
      gpsStatusReady: 'GPS ಸಿದ್ಧವಾಗಿದೆ',
      gpsStatusIdle: 'GPS ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ',
      gpsStatusError: 'GPS ಅನುಮತಿ ಅಗತ್ಯ',
      recentSosTitle: 'ಇತ್ತೀಚಿನ SOS ಚಟುವಟಿಕೆ',
      viewAllHistory: 'ಸಂಪೂರ್ಣ ಇತಿಹಾಸ ನೋಡಿ',
      noHistory: 'ಇನ್ನೂ ಯಾವುದೇ SOS ಎಚ್ಚರಿಕೆ ದಾಖಲಾಗಿಲ್ಲ. ತುರ್ತು ಬಳಕೆಯ ವಿವರಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    },
    sosModal: {
      title: 'SOS ತುರ್ತು ಎಚ್ಚರಿಕೆ ಸಿದ್ಧವಾಗಿದೆ',
      subtitle: 'ತುರ್ತು ಕರೆ ಮಾಡಲು ಅಥವಾ ನಿಮ್ಮ GPS ಲಿಂಕ್ ಇರುವ SMS ಕಳುಹಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಬಳಸಿ.',
      gpsSuccess: 'ಲೈವ್ GPS ಸ್ಥಳ ಲಭ್ಯವಾಗಿದೆ',
      gpsUnavailable: 'GPS ಲಭ್ಯವಿಲ್ಲ — ಸ್ಥಳವಿಲ್ಲದೆ ಎಚ್ಚರಿಕೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ',
      coordinatesLabel: 'ನಿರ್ದೇಶಾಂಕಗಳು',
      addressLabel: 'ಪ್ರಸ್ತುತ ವಿಳಾಸ',
      accuracyLabel: 'ನಿಖರತೆ',
      mapsLinkLabel: 'Google Maps ಲಿಂಕ್',
      messageLabel: 'ಸಿದ್ಧಪಡಿಸಿದ ತುರ್ತು ಸಂದೇಶ',
      sendSmsAll: 'ಎಲ್ಲಾ ಸಂಪರ್ಕಗಳಿಗೆ SMS ಕಳುಹಿಸಿ',
      noContactsWarning: 'ಯಾವುದೇ ತುರ್ತು ಸಂಪರ್ಕಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಕುಟುಂಬ ಅಥವಾ ಸ್ನೇಹಿತರನ್ನು ಸೇರಿಸಿ.',
      addContactsNow: 'ಸಂಪರ್ಕಗಳನ್ನು ಸೇರಿಸಿ',
      callPrimary: 'ಮುಖ್ಯ ಸಂಪರ್ಕಕ್ಕೆ ಕರೆ ಮಾಡಿ',
      callPolice100: 'ಪೊಲೀಸ್ ಕರೆ (100)',
      callWomen181: 'ಮಹಿಳಾ ಸಹಾಯವಾಣಿ (181)',
      shareNative: 'ಆ್ಯಪ್ ಮೂಲಕ ಹಂಚಿ',
      copyMessage: 'ಸಂದೇಶ ನಕಲಿಸಿ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ',
      markDispatched: 'ಕಳುಹಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      close: 'ಮುಚ್ಚಿ',
      browserNote: 'ಬ್ರೌಸರ್ ಮಿತಿ: ವೆಬ್ ಆ್ಯಪ್‌ಗಳು ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕರೆ ಅಥವಾ SMS ಕಳುಹಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ—ನಿಮ್ಮ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಫೋನ್ ಡಯಲರ್/SMS ಆ್ಯಪ್ ತೆರೆಯುತ್ತವೆ.',
    },
    track: {
      title: 'ಲೈವ್ GPS ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ಪೊಲೀಸ್ ಠಾಣೆ',
      subtitle: 'OpenStreetMap ನಲ್ಲಿ ನಿಮ್ಮ ಲೈವ್ ಚಲನೆಯನ್ನು ನೋಡಿ ಮತ್ತು ಹತ್ತಿರದ ಪೊಲೀಸ್ ಠಾಣೆಗಳನ್ನು ಹುಡುಕಿ.',
      startTracking: 'ಟ್ರ್ಯಾಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ',
      stopTracking: 'ಟ್ರ್ಯಾಕಿಂಗ್ ನಿಲ್ಲಿಸಿ',
      centerOnMe: 'ಮ್ಯಾಪ್ ಕೇಂದ್ರಿಸಿ',
      shareLocation: 'ಸ್ಥಳ ಹಂಚಿಕೊಳ್ಳಿ',
      trackingActive: 'ಲೈವ್ GPS ಟ್ರ್ಯಾಕಿಂಗ್ ಸಕ್ರಿಯ',
      trackingPaused: 'ಟ್ರ್ಯಾಕಿಂಗ್ ನಿಂತಿದೆ',
      latLabel: 'ಅಕ್ಷಾಂಶ (Lat)',
      lngLabel: 'ರೇಖಾಂಶ (Lng)',
      addressLabel: 'ಪ್ರಸ್ತುತ ಬೀದಿ ವಿಳಾಸ',
      resolvingAddress: 'ವಿಳಾಸವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
      accuracyLabel: 'ನಿಖರತೆ',
      updatedLabel: 'ಕೊನೆಯ ನವೀಕರಣ',
      waitingGps: 'ನಿಮ್ಮ GPS ಸ್ಥಳ ಮತ್ತು ವಿಳಾಸ ನೋಡಲು ಟ್ರ್ಯಾಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ ಅಥವಾ ಪೊಲೀಸ್ ಹುಡುಕಿ.',
      policeTitle: 'ಹತ್ತಿರದ ಎಲ್ಲಾ ಪೊಲೀಸ್ ಠಾಣೆಗಳು',
      policeSubtitle: 'ನಿಮ್ಮ GPS ಸುತ್ತಲಿನ ಎಲ್ಲಾ ಪೊಲೀಸ್ ಠಾಣೆಗಳು ಮತ್ತು ತುರ್ತು ಫೋನ್ ಸಂಖ್ಯೆಗಳು.',
      policeEmergencyBar: 'ಪೊಲೀಸ್ ತುರ್ತು ಸಂಖ್ಯೆಗಳು',
      stationsFoundCount: 'ಪೊಲೀಸ್ ಠಾಣೆಗಳು ಸಿಕ್ಕಿವೆ',
      searchPolice: 'ಹತ್ತಿರದ ಪೊಲೀಸ್ ಹುಡುಕಿ',
      searchingPolice: 'OpenStreetMap ಹುಡುಕುತ್ತಿದೆ...',
      radiusLabel: 'ಹುಡುಕಾಟ ವ್ಯಾಪ್ತಿ',
      noPoliceFound: 'ಈ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ಪೊಲೀಸ್ ಠಾಣೆ ಸಿಗಲಿಲ್ಲ. 10 ಕಿಮೀ ಅಥವಾ 20 ಕಿಮೀ ಪ್ರಯತ್ನಿಸಿ.',
      policeError: 'ಪೊಲೀಸ್ ಠಾಣೆ ವಿವರ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      distanceLabel: 'ದೂರ',
      directionsBtn: 'Google Maps ಮಾರ್ಗ',
      callStation: 'ಠಾಣೆಗೆ ಕರೆ',
      phoneUnavailable: 'ನೇರ ಸಂಖ್ಯೆ ಲಭ್ಯವಿಲ್ಲ — ಕೆಳಗೆ 100 ಅಥವಾ 112 ಬಳಸಿ',
      refreshGps: 'ನಿಖರ GPS ರಿಫ್ರೆಶ್ ಮಾಡಿ',
      preciseGpsBadge: 'ನಿಖರ GPS',
      approxGpsBadge: 'ಅಂದಾಜು ನೆಟ್‌ವರ್ಕ್ ಸ್ಥಳ',
      manualGpsBadge: 'ನಿಖರ ಪಿನ್ ಹೊಂದಿಸಲಾಗಿದೆ',
      approxGpsNotice: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಪ್ರಸ್ತುತ ಅಂದಾಜು Wi-Fi/ಟವರ್ ಸ್ಥಳವನ್ನು ಬಳಸುತ್ತಿದೆ, ಆದ್ದರಿಂದ ಹತ್ತಿರದ ಬೇರೆ ಪ್ರದೇಶ ಕಾಣಿಸಬಹುದು. ಕಿಟಕಿಯ ಬಳಿ ನಿಂತು GPS ರಿಫ್ರೆಶ್ ಮಾಡಿ ಅಥವಾ ಕೆಳಗೆ ನಿಮ್ಮ ನಿಖರ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      manualLocationTitle: 'ನಿಖರ ಸ್ಥಳ ಹೊಂದಿಸಿ (ನೆಟ್‌ವರ್ಕ್ ಸ್ಥಳ ತಪ್ಪಾಗಿದ್ದರೆ)',
      manualLocationPlaceholder: 'ನಿಮ್ಮ ಕಾಲೇಜು, ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶ ಹುಡುಕಿ (ಉದಾ: Janwada Road Bidar)...',
      setExactBtn: 'ಸ್ಥಳ ಹೊಂದಿಸಿ',
      useDeviceGpsBtn: 'ಡಿವೈಸ್ GPS ಬಳಸಿ',
      dragPinHint: 'ಸಲಹೆ: ನೀವು ಮ್ಯಾಪ್‌ನಲ್ಲಿರುವ ಗುಲಾಬಿ ಪಿನ್ ಅನ್ನು ಎಳೆದು ನಿಮ್ಮ ಕಟ್ಟಡದ ಮೇಲೆ ಇರಿಸಬಹುದು.',
      exactSearchNotFound: 'ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶದ ಹೆಸರನ್ನು ನಗರದ ಹೆಸರಿನೊಂದಿಗೆ ನಮೂದಿಸಿ ಅಥವಾ ಮ್ಯಾಪ್‌ನಲ್ಲಿ ಪಿನ್ ಎಳೆಯಿರಿ.',
      labelCurrentSpotBtn: 'ನನ್ನ ಪ್ರಸ್ತುತ GPS ಸ್ಥಳವನ್ನು ಈ ಹೆಸರಿನಲ್ಲಿ ಉಳಿಸಿ',
    },
    contacts: {
      title: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
      subtitle: 'ಒಂದು ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಕರೆ ಮಾಡಲು ಮತ್ತು GPS SMS ಕಳುಹಿಸಲು ನಂಬಿಕಸ್ಥರನ್ನು ಉಳಿಸಿ.',
      addContact: 'ಸಂಪರ್ಕ ಸೇರಿಸಿ',
      editContact: 'ಸಂಪರ್ಕ ತಿದ್ದುಪಡಿ',
      nameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
      namePlaceholder: 'ಉದಾ: ಅಮ್ಮ, ಪ್ರಿಯಾ ಶರ್ಮಾ',
      phoneLabel: 'ಫೋನ್ ಸಂಖ್ಯೆ',
      phonePlaceholder: 'ಉದಾ: +91 98765 43210',
      relationLabel: 'ಸಂಬಂಧ',
      relationPlaceholder: 'ಉದಾ: ತಾಯಿ, ಸಹೋದರಿ, ಸ್ನೇಹಿತೆ',
      primaryToggle: 'ಮುಖ್ಯ ತುರ್ತು ಸಂಪರ್ಕವಾಗಿ ಹೊಂದಿಸಿ',
      saveBtn: 'ಉಳಿಸಿ',
      cancelBtn: 'ರದ್ದು',
      callBtn: 'ಕರೆ',
      smsBtn: 'GPS SMS',
      whatsappBtn: 'WhatsApp',
      editBtn: 'ತಿದ್ದಿ',
      deleteBtn: 'ಅಳಿಸಿ',
      primaryTag: 'ಮುಖ್ಯ ಸಂಪರ್ಕ',
      emptyTitle: 'ಯಾವುದೇ ತುರ್ತು ಸಂಪರ್ಕಗಳಿಲ್ಲ',
      emptyDesc: 'SOS ಸಂದೇಶ ಸಿದ್ಧಪಡಿಸಲು ಕನಿಷ್ಠ 2 ನಂಬಿಕಸ್ಥ ಸಂಪರ್ಕಗಳನ್ನು ಸೇರಿಸಿ.',
      cloudSyncNote: 'ನಿಮ್ಮ ಖಾಸಗಿ Firebase ಖಾತೆಯೊಂದಿಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಸಿಂಕ್ ಆಗಿದೆ.',
      localModeNote: 'ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಕ್ಲೌಡ್ ಬ್ಯಾಕಪ್‌ಗಾಗಿ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      invalidError: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    },
    helplines: {
      title: 'ಭಾರತೀಯ ತುರ್ತು ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆಗಳು',
      subtitle: 'ತಕ್ಷಣ ಅಧಿಕೃತ ಸಹಾಯಕ್ಕಾಗಿ "ಕರೆ ಮಾಡಿ" ಬಟನ್ ಒತ್ತಿ.',
      callNow: 'ಕರೆ ಮಾಡಿ',
      items: {
        national: { title: 'ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸಂಖ್ಯೆ', desc: 'ಪೊಲೀಸ್, ಅಗ್ನಿಶಾಮಕ ಮತ್ತು ವೈದ್ಯಕೀಯ ಸಹಾಯಕ್ಕಾಗಿ ಏಕೀಕೃತ ಸಂಖ್ಯೆ.' },
        women: { title: 'ಮಹಿಳಾ ಸಹಾಯವಾಣಿ', desc: 'ಸಂಕಷ್ಟದಲ್ಲಿರುವ ಮಹಿಳೆಯರಿಗಾಗಿ 24/7 ಉಚಿತ ನೆರವು.' },
        police: { title: 'ಪೊಲೀಸ್ ನಿಯಂತ್ರಣ ಕೊಠಡಿ', desc: 'ಹತ್ತಿರದ ರಾಜ್ಯ ಪೊಲೀಸ್ ನಿಯಂತ್ರಣಕ್ಕೆ ನೇರ ಸಂಪರ್ಕ.' },
        fire: { title: 'ಅಗ್ನಿಶಾಮಕ ದಳ', desc: 'ಬೆಂಕಿ ಅನಾಹುತ ಮತ್ತು ರಕ್ಷಣಾ ತುರ್ತು ಸೇವೆ.' },
        ambulance: { title: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ಸೇವೆ', desc: 'ತುರ್ತು ವೈದ್ಯಕೀಯ ಸಾರಿಗೆ ಸೇವೆ.' },
        child: { title: 'ಮಕ್ಕಳ ಸಹಾಯವಾಣಿ', desc: 'ಮಕ್ಕಳ ರಕ್ಷಣೆಗಾಗಿ 24 ಗಂಟೆಗಳ ತುರ್ತು ಸೇವೆ.' },
        cyber: { title: 'ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ', desc: 'ಆನ್‌ಲೈನ್ ವಂಚನೆ, ಬೆದರಿಕೆ ಅಥವಾ ಕಿರುಕುಳವನ್ನು ತಕ್ಷಣ ವರದಿ ಮಾಡಿ.' },
      },
    },
    safetyTips: {
      title: 'ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ ಮತ್ತು ಜಾಗೃತಿ',
      subtitle: 'ವೈಯಕ್ತಿಕ ಸುರಕ್ಷತೆ, ಪ್ರಯಾಣ, ಆನ್‌ಲೈನ್ ಸುರಕ್ಷತೆ, ತುರ್ತು ಸಿದ್ಧತೆ ಮತ್ತು ಸ್ವಯಂ ರಕ್ಷಣಾ ಸಲಹೆಗಳು.',
      categories: {
        all: 'ಎಲ್ಲಾ ಸಲಹೆಗಳು',
        personal: 'ವೈಯಕ್ತಿಕ',
        travel: 'ಪ್ರಯಾಣ',
        online: 'ಆನ್‌ಲೈನ್',
        emergency: 'ತುರ್ತು',
        selfDefense: 'ಸ್ವಯಂ ರಕ್ಷಣೆ',
      },
      cards: {
        personal: {
          title: 'ವೈಯಕ್ತಿಕ ಸುರಕ್ಷತಾ ಅಭ್ಯಾಸಗಳು',
          summary: 'ಸುತ್ತಮುತ್ತಲಿನ ಬಗ್ಗೆ ಎಚ್ಚರವಿರಲಿ ಮತ್ತು ತುರ್ತು ಸಾಧನಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.',
          points: [
            'ಹೊರಗೆ ಹೋಗುವಾಗ ಫೋನ್ ಬ್ಯಾಟರಿ 20% ಕ್ಕಿಂತ ಹೆಚ್ಚಿರುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
            'ಬೆಳಕು ಮತ್ತು ಜನಸಂಚಾರವಿರುವ ರಸ್ತೆಗಳಲ್ಲಿ ನಡೆದಾಡಿ.',
            'ಯಾರಾದರೂ ಹಿಂಬಾಲಿಸುತ್ತಿದ್ದಾರೆ ಅನಿಸಿದರೆ ತಕ್ಷಣ ತೆರೆದ ಅಂಗಡಿ ಅಥವಾ ಔಷಧಾಲಯಕ್ಕೆ ಪ್ರವೇಶಿಸಿ.',
          ],
        },
        travel: {
          title: 'ಸುರಕ್ಷಿತ ಪ್ರಯಾಣ',
          summary: 'ವಾಹನ ಹತ್ತುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಲೈವ್ GPS ಹಂಚಿಕೊಳ್ಳಿ.',
          points: [
            'ಕ್ಯಾಬ್ ಅಥವಾ ಆಟೋ ಹತ್ತುವ ಮೊದಲು ವಾಹನ ಸಂಖ್ಯೆ ಮತ್ತು ಚಾಲಕರ ವಿವರ ಪರಿಶೀಲಿಸಿ.',
            'ರಾತ್ರಿ ಪ್ರಯಾಣದ ವೇಳೆ WomenSafe ಲೈವ್ ಮ್ಯಾಪ್ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ.',
            'ಮೆಟ್ರೋದಲ್ಲಿ ಮಹಿಳಾ ಬೋಗಿ ಅಥವಾ ಬಸ್‌ನಲ್ಲಿ ಚಾಲಕರ ಹತ್ತಿರದ ಸೀಟು ಆಯ್ಕೆ ಮಾಡಿ.',
          ],
        },
        online: {
          title: 'ಆನ್‌ಲೈನ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಸುರಕ್ಷತೆ',
          summary: 'ನಿಮ್ಮ ಖಾತೆಗಳು ಮತ್ತು ಸ್ಥಳ ಗೌಪ್ಯತೆಯನ್ನು ರಕ್ಷಿಸಿ.',
          points: [
            'ಪ್ರಮುಖ ಖಾತೆಗಳಿಗೆ ಟು-ಫ್ಯಾಕ್ಟರ್ ದೃಢೀಕರಣ (2FA) ಸಕ್ರಿಯಗೊಳಿಸಿ.',
            'ಸಾಮಾಜಿಕ ಜಾಲತಾಣದಲ್ಲಿ ಲೈವ್ ಸ್ಥಳ ಅಥವಾ ಮನೆಯ ವಿಳಾಸ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
            'ಬೆದರಿಕೆಗಳ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          ],
        },
        emergency: {
          title: 'ತುರ್ತು ಸಿದ್ಧತೆ',
          summary: 'ಅಪಾಯದ ಮೊದಲ 30 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ದೃಢವಾಗಿ ಪ್ರತಿಕ್ರಿಯಿಸಿ.',
          points: [
            'ಜನರ ಗಮನ ಸೆಳೆಯಲು WomenSafe SOS ಸೈರನ್ ಮೊಳಗಿಸಿ.',
            '112 ಅಥವಾ 181 ಗೆ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಸುತ್ತಲಿನ ಗುರುತುಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ.',
            'ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ರಕ್ತದ ಗುಂಪು ಮತ್ತು ತುರ್ತು ಸಂಪರ್ಕಗಳನ್ನು ನವೀಕರಿಸಿ.',
          ],
        },
        selfDefense: {
          title: 'ಸ್ವಯಂ ರಕ್ಷಣಾ ಜಾಗೃತಿ',
          summary: 'ಹಿಡಿತದಿಂದ ಬಿಡಿಸಿಕೊಂಡು ಸುರಕ್ಷಿತ ಸ್ಥಳಕ್ಕೆ ತಲುಪುವುದೇ ಮುಖ್ಯ ಗುರಿ.',
          points: [
            'ಸಮತೋಲನದಿಂದ ನಿಂತು ಕೈಗಳನ್ನು ಎದೆಯ ಮಟ್ಟದಲ್ಲಿರಿಸಿ ಸುರಕ್ಷಿತ ಅಂತರ ಕಾಯ್ದುಕೊಳ್ಳಿ.',
            'ಅಪಾಯದಲ್ಲಿ ಅಂಗೈ, ಮೊಣಕೈ ಅಥವಾ ಮೊಣಕಾಲಿನಿಂದ ಕಣ್ಣು, ಮೂಗು ಅಥವಾ ಮೊಣಕಾಲಿಗೆ ಹೊಡೆದು ತಪ್ಪಿಸಿಕೊಳ್ಳಿ.',
            'ಜೋರಾಗಿ "ನಿಲ್ಲು! ದೂರ ಸರಿ!" ಎಂದು ಕೂಗಿ ಜನರತ್ತ ಓಡಿ.',
          ],
        },
      },
    },
    history: {
      title: 'SOS ಎಚ್ಚರಿಕೆ ಇತಿಹಾಸ',
      subtitle: 'ಹಿಂದಿನ SOS ಬಳಕೆಗಳು, GPS ಸ್ಥಳ ಮತ್ತು ಸ್ಥಿತಿಗತಿ.',
      markResolved: 'ಸುರಕ್ಷಿತ ಎಂದು ಗುರುತಿಸಿ',
      openMap: 'ಮ್ಯಾಪ್‌ನಲ್ಲಿ ನೋಡಿ',
      deleteEntry: 'ಅಳಿಸಿ',
      statusLabels: {
        prepared: 'ಸಿದ್ಧ',
        dispatched: 'ಕಳುಹಿಸಲಾಗಿದೆ',
        resolved: 'ಪರಿಹಾರವಾಗಿದೆ',
      },
      triggerLabels: {
        sos_button: 'SOS ಬಟನ್',
        siren: 'ತುರ್ತು ಸೈರನ್',
        quick_share: 'ತ್ವರಿತ GPS ಹಂಚಿಕೆ',
      },
      contactsNotified: 'ಸಂಪರ್ಕಗಳು ಸಿದ್ಧ',
      gpsUnavailable: 'GPS ದಾಖಲಾಗಿಲ್ಲ',
    },
    profile: {
      title: 'ಬಳಕೆದಾರ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಖಾತೆ',
      subtitle: 'ನಿಮ್ಮ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ, ಸಂಪರ್ಕಗಳು ಮತ್ತು SOS ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲು Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      signInGoogle: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ / ನೋಂದಣಿ',
      signOut: 'ಸೈನ್ ಔಟ್',
      signedInAs: 'ಸೈನ್ ಇನ್ ಖಾತೆ',
      guestBanner: 'ನೀವು ಪ್ರಸ್ತುತ ಸ್ಥಳೀಯ ಸಾಧನ ಸಂಗ್ರಹಣೆಯನ್ನು ಬಳಸುತ್ತಿದ್ದೀರಿ. ಕ್ಲೌಡ್ ಸಿಂಕ್‌ಗಾಗಿ Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      email: 'ಇಮೇಲ್ ವಿಳಾಸ',
      phone: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      bloodGroup: 'ರಕ್ತದ ಗುಂಪು',
      address: 'ನಗರ / ಪ್ರದೇಶ',
      medicalNotes: 'ವೈದ್ಯಕೀಯ ಸೂಚನೆಗಳು',
      preferredLang: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
      saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
      profileSaved: 'ಪ್ರೊಫೈಲ್ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      privacyTitle: 'ಮಾಹಿತಿ ಗೌಪ್ಯತೆ ಮತ್ತು ರಕ್ಷಣೆ',
      privacyDesc: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್, ತುರ್ತು ಸಂಪರ್ಕಗಳು ಮತ್ತು SOS ಇತಿಹಾಸ ಕಟ್ಟುನಿಟ್ಟಾದ Firestore ನಿಯಮಗಳಡಿ ನಿಮ್ಮ ಖಾತೆಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿರುತ್ತವೆ.',
      limitationsTitle: 'ಬ್ರೌಸರ್ ಮಿತಿಗಳ ಮಾಹಿತಿ',
      limitationsList: [
        'ಕರೆ ಮತ್ತು SMS: ವೆಬ್ ಬ್ರೌಸರ್‌ಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕರೆ ಅಥವಾ SMS ಕಳುಹಿಸಲಾರವು; ನಿಮ್ಮ ಫೋನ್ ಡಯಲರ್ ಮತ್ತು SMS ಆ್ಯಪ್ ತೆರೆಯುತ್ತವೆ.',
        'GPS ನಿಖರತೆ: ಇದು ಸಾಧನದ GPS ಹಾರ್ಡ್‌ವೇರ್, ನೆಟ್‌ವರ್ಕ್ ಮತ್ತು HTTPS ಅನುಮತಿಯ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ.',
        'ಹಿನ್ನೆಲೆ ಟ್ರ್ಯಾಕಿಂಗ್: ಫೋನ್ ಸ್ಕ್ರೀನ್ ಲಾಕ್ ಆದಾಗ ಅಥವಾ ಟ್ಯಾಬ್ ಮುಚ್ಚಿದಾಗ ಬ್ರೌಸರ್ GPS ಮತ್ತು ಸೈರನ್ ನಿಲ್ಲಿಸಬಹುದು.',
        'ಪೊಲೀಸ್ ಠಾಣೆ ಡೇಟಾ: OpenStreetMap ನಿಂದ ಪಡೆಯಲಾಗುತ್ತದೆ; ತಕ್ಷಣದ ಅಪಾಯದಲ್ಲಿ ಯಾವಾಗಲೂ 112 ಅಥವಾ 100 ಗೆ ಕರೆ ಮಾಡಿ.',
      ],
    },
    pwa: {
      installBtn: 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್',
      iosBtn: 'iPhone ಇನ್‌ಸ್ಟಾಲ್',
      iosTitle: 'iPhone ನಲ್ಲಿ WomenSafe ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
      iosSteps: 'Safari ನಲ್ಲಿ Share ಬಟನ್ ಒತ್ತಿ ಮತ್ತು "Add to Home Screen" ಆಯ್ಕೆಮಾಡಿ.',
      close: 'ಮುಚ್ಚಿ',
      offlineNotice: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ — ಉಳಿಸಿದ ಸಂಪರ್ಕಗಳು, ಸಹಾಯವಾಣಿಗಳು ಮತ್ತು ಸೈರನ್ ಲಭ್ಯವಿದೆ.',
    },
    policeConnect: {
      title: 'ಪೊಲೀಸ್ ನಿಯಂತ್ರಣ ಕೊಠಡಿಯೊಂದಿಗೆ ನೇರ ಸಂಪರ್ಕ',
      subtitle: 'ಪೊಲೀಸ್ ಕಂಟ್ರೋಲ್ ರೂಮ್ (100), ರಾಷ್ಟ್ರೀಯ ತುರ್ತು (112), ಮಹಿಳಾ ಪೊಲೀಸ್ (1091) ಮತ್ತು ಲೈವ್ ವಿಳಾಸದೊಂದಿಗೆ SMS.',
      callControl100: 'ಪೊಲೀಸ್ ಕಂಟ್ರೋಲ್ 100',
      callNational112: 'ತುರ್ತು 112',
      callWomenPolice1091: 'ಮಹಿಳಾ ಪೊಲೀಸ್ 1091',
      callWomen181: 'ಮಹಿಳಾ ಸಹಾಯವಾಣಿ 181',
      sms112: '112 ಗೆ ಸ್ಥಳ SMS',
      callNearestStation: 'ಹತ್ತಿರದ ಠಾಣೆಗೆ ಕರೆ',
      routeNearestStation: 'ಹತ್ತಿರದ ಠಾಣೆಗೆ ದಾರಿ',
      nearestPrefix: 'ಹತ್ತಿರದ ಪೊಲೀಸ್',
      noNearestYet: 'ಹತ್ತಿರದ ಪೊಲೀಸ್ ಠಾಣೆ ಸಂಖ್ಯೆ ಹುಡುಕಲು ಲೈವ್ ಮ್ಯಾಪ್ ತೆರೆಯಿರಿ.',
      browserNote: 'ನಿಮ್ಮ GPS ಸ್ಥಳ ಮತ್ತು ವಿಳಾಸದೊಂದಿಗೆ ಫೋನ್ ಡಯಲರ್ ಅಥವಾ SMS ಆ್ಯಪ್ ತೆರೆಯುತ್ತದೆ.',
    },
    safeRoute: {
      title: 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ ಸಲಹೆ (Safe Route)',
      subtitle: 'ಪೊಲೀಸ್ ಠಾಣೆಗಳು, ದೀಪವಿರುವ ಮುಖ್ಯ ರಸ್ತೆಗಳು ಮತ್ತು ಆಸ್ಪತ್ರೆಗಳ ಆಧಾರದ ಮೇಲೆ ಸುರಕ್ಷಿತ ಮಾರ್ಗಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.',
      destinationLabel: 'ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?',
      destinationPlaceholder: 'ಸ್ಥಳ, ರಸ್ತೆ ಅಥವಾ ನಿಲ್ದಾಣದ ಹೆಸರು ನಮೂದಿಸಿ...',
      findSafeRoute: 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ ಹುಡುಕಿ',
      searchingRoute: 'ಮಾರ್ಗದ ಸುರಕ್ಷತೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      routeToNearestPolice: 'ಹತ್ತಿರದ ಪೊಲೀಸ್ ಠಾಣೆಗೆ ಸುರಕ್ಷಿತ ಮಾರ್ಗ',
      clearRoute: 'ಮಾರ್ಗ ತೆರವುಗೊಳಿಸಿ',
      safestBadge: 'ಅತ್ಯಂತ ಸುರಕ್ಷಿತ ಮಾರ್ಗ',
      alternateBadge: 'ಪರ್ಯಾಯ ಮಾರ್ಗ',
      safetyScoreLabel: 'ಸುರಕ್ಷತಾ ಅಂಕ',
      policeNearbyLabel: 'ಹತ್ತಿರದ ಪೊಲೀಸ್',
      safeSpotsLabel: 'ಆಸ್ಪತ್ರೆ / ಸುರಕ್ಷಿತ ಸ್ಥಳ',
      litRoadsLabel: 'ಬೆಳಕಿರುವ ಮುಖ್ಯ ರಸ್ತೆಗಳು',
      openGoogleMaps: 'Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ',
      needGps: 'ಮಾರ್ಗ ಹುಡುಕಲು ದಯವಿಟ್ಟು ಮೊದಲು GPS ಅನುಮತಿ ನೀಡಿ.',
      noResults: 'ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಗರ ಅಥವಾ ಪ್ರದೇಶದ ಹೆಸರನ್ನು ಸೇರಿಸಿ.',
      errorPrefix: 'ಮಾರ್ಗ ದೋಷ',
      disclaimer: 'ಸುರಕ್ಷತಾ ಅಂಕಗಳು OpenStreetMap ಮಾಹಿತಿಯನ್ನು ಆಧರಿಸಿವೆ. ರಾತ್ರಿ ವೇಳೆ ಜನಸಂಚಾರವಿರುವ ಮುಖ್ಯ ರಸ್ತೆಯನ್ನು ಬಳಸಿ.',
    },
    fakeCall: {
      title: 'ಫೇಕ್ ಕಾಲ್ ಸುರಕ್ಷತೆ ಮತ್ತು ಬಳಕೆ ಮಾರ್ಗದರ್ಶಿ',
      subtitle: 'ಅಸಹಜ ಪರಿಸ್ಥಿತಿಯಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಹೊರಬರಲು ನಿಜವಾದ ರಿಂಗ್‌ಟೋನ್, ವೈಬ್ರೇಶನ್ ಮತ್ತು ಧ್ವನಿಯೊಂದಿಗೆ ಫೇಕ್ ಕಾಲ್ ಪಡೆಯಿರಿ.',
      quickTriggerLabel: 'ಫೇಕ್ ಕಾಲ್ ನೆರವು',
      callerLabel: 'ಕರೆ ಮಾಡುವವರ ಹೆಸರು',
      callerPlaceholder: 'ಉದಾ: ಅಮ್ಮ, ಅಪ್ಪ, ಇನ್‌ಸ್ಪೆಕ್ಟರ್',
      phoneLabel: 'ಫೋನ್ ಸಂಖ್ಯೆ',
      phonePlaceholder: '+91 98765 43210',
      delayLabel: 'ಕರೆ ಬರುವ ಸಮಯ',
      nowLabel: 'ತಕ್ಷಣ (0s)',
      startBtn: 'ಫೇಕ್ ಕಾಲ್ ಪ್ರಾರಂಭಿಸಿ',
      cancelCountdown: 'ಕರೆ ರದ್ದುಮಾಡಿ',
      scheduledIn: 'ಫೇಕ್ ಕಾಲ್ ಬರುವ ಸಮಯ',
      presets: [
        {
          label: 'ಅಮ್ಮ',
          name: 'ಅಮ್ಮ (ಮನೆ)',
          phone: '+91 98201 44510',
          script: 'ಹಲೋ? ಎಲ್ಲಿಗೆ ತಲುಪಿದೆ? ನಾನು ಮತ್ತು ನಿನ್ನ ಅಣ್ಣ ಮುಖ್ಯ ಗೇಟ್ ಬಳಿ ಕಾಯುತ್ತಿದ್ದೇವೆ. ಮುಖ್ಯ ರಸ್ತೆ ತಲುಪುವವರೆಗೆ ಕರೆಯಲ್ಲಿರು.',
        },
        {
          label: 'ಅಪ್ಪ',
          name: 'ಅಪ್ಪ',
          phone: '+91 98112 77320',
          script: 'ಮಗಳೇ, ನಾನು ಮುಂದಿನ ಅಂಗಡಿಯ ಹೊರಗೆ ಕಾರು ನಿಲ್ಲಿಸಿದ್ದೇನೆ. ಮಾತನಾಡುತ್ತಾ ನೇರವಾಗಿ ಬೆಳಕಿರುವ ಮುಖ್ಯ ರಸ್ತೆಗೆ ಬಾ.',
        },
        {
          label: 'ಪೊಲೀಸ್ ಅಧಿಕಾರಿ',
          name: 'ಇನ್‌ಸ್ಪೆಕ್ಟರ್ ವರ್ಮಾ (PCR)',
          phone: '112 · ಪೊಲೀಸ್ ಗಸ್ತು',
          script: 'ಪೊಲೀಸ್ ನಿಯಂತ್ರಣ ಕೊಠಡಿಯಿಂದ ಕರೆ. ನಮ್ಮ ಗಸ್ತು ವಾಹನ ನಿಮ್ಮ GPS ಸ್ಥಳದಿಂದ ಎರಡು ನಿಮಿಷದ ದೂರದಲ್ಲಿದೆ.',
        },
        {
          label: 'ಕ್ಯಾಬ್ ಪಿಕಪ್',
          name: 'ವೆರಿಫೈಡ್ ಪಿಕಪ್',
          phone: '+91 99001 55218',
          script: 'ಮೇಡಮ್, ನಾನು ಮುಖ್ಯ ಜಂಕ್ಷನ್ ಬಳಿ ಕಾಯುತ್ತಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಜನಸಂದಣಿ ಇರುವ ಮುಖ್ಯ ರಸ್ತೆಯ ಕಡೆ ಬನ್ನಿ.',
        },
      ],
      incomingTitle: 'ಒಳಬರುವ ವಾಯ್ಸ್ ಕಾಲ್...',
      mobileNetwork: 'HD ವಾಯ್ಸ್ · ಇಂಡಿಯಾ ಮೊಬೈಲ್',
      acceptBtn: 'ಸ್ವೀಕರಿಸಿ',
      declineBtn: 'ತಿರಸ್ಕರಿಸಿ',
      endCallBtn: 'ಕರೆ ಮುಗಿಸಿ',
      speakerBtn: 'ಸ್ಪೀಕರ್',
      muteBtn: 'ಮ್ಯೂಟ್',
      activeCallStatus: 'ಸಂಪರ್ಕದಲ್ಲಿದೆ',
      voiceFallbackNote: 'ಕರೆ ಸ್ವೀಕರಿಸಿದಾಗ ಸಾಧನದ ಧ್ವನಿ ಸಂಶ್ಲೇಷಣೆ ಮೂಲಕ ಮಾತು ಕೇಳಿಸುತ್ತದೆ.',
      howToUseTitle: 'ಫೇಕ್ ಕಾಲ್ ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಬಳಸುವುದು ಹೇಗೆ',
      howToUseSubtitle: 'ಯಾರಾದರೂ ಹಿಂಬಾಲಿಸಿದರೆ ಅಥವಾ ಅಸುರಕ್ಷಿತ ಅನಿಸಿದರೆ ಈ 4 ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ:',
      howToUseSteps: [
        '1. 5 ಅಥವಾ 15 ಸೆಕೆಂಡ್ ಸಮಯ ಹೊಂದಿಸಿ "ಅಮ್ಮ" ಅಥವಾ "ಇನ್‌ಸ್ಪೆಕ್ಟರ್" ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು "ಫೇಕ್ ಕಾಲ್ ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿ.',
        '2. ರಿಂಗ್‌ಟೋನ್ ಮತ್ತು ವೈಬ್ರೇಶನ್ ಬಂದಾಗ ಸುತ್ತಮುತ್ತಲಿನವರಿಗೆ ನಿಜವಾದ ತುರ್ತು ಕರೆ ಬಂದಂತೆ ಫೋನ್ ನೋಡಿ.',
        '3. ಕರೆ ಸ್ವೀಕರಿಸಿ ಗಟ್ಟಿಯಾಗಿ ಮಾತನಾಡಿ ("ಹೌದು, ನಾನು ಮುಖ್ಯ ಗೇಟ್ ಹೊರಗೇ ಇದ್ದೇನೆ, ಎರಡು ನಿಮಿಷದಲ್ಲಿ ಬಂದೆ!").',
        '4. ತಕ್ಷಣ ತೆರೆದ ಅಂಗಡಿ, ಜನಸಂದಣಿ ಅಥವಾ ಪೊಲೀಸ್ ಸಹಾಯ ಕೇಂದ್ರದ ಕಡೆ ನಡೆಯಿರಿ; ಅಪಾಯ ಮುಂದುವರಿದರೆ SOS ಅಥವಾ 112 ಒತ್ತಿ.',
      ],
      browserNote: 'ತೆರೆದ ಬ್ರೌಸರ್/PWA ಒಳಗೆ ನೈಜ Web Audio ರಿಂಗ್‌ಟೋನ್ ಮತ್ತು ಧ್ವನಿಯೊಂದಿಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
    },
    aiDanger: {
      title: 'AI ಅಪಾಯ ಪತ್ತೆ ವ್ಯವಸ್ಥೆ',
      subtitle: 'Gemini AI ಚಾಲಿತ — ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ ಅಥವಾ ಫೋಟೋ / 8 ಸೆಕೆಂಡ್ ಆಡಿಯೋ ಸೇರಿಸಿ ತಕ್ಷಣದ ಅಪಾಯ ಮಟ್ಟ ತಿಳಿಯಿರಿ.',
      inputLabel: 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ',
      inputPlaceholder: 'ಉದಾ: ಯಾರೋ ಎರಡು ಬೀದಿಗಳಿಂದ ನನ್ನನ್ನು ಹಿಂಬಾಲಿಸುತ್ತಿದ್ದಾರೆ ಮತ್ತು ಮುಂದೆ ರಸ್ತೆಯಲ್ಲಿ ಕತ್ತಲಿದೆ...',
      quickScenariosLabel: 'ತ್ವರಿತ ಸನ್ನಿವೇಶಗಳು',
      quickScenarios: [
        'ಯಾರೋ 5 ನಿಮಿಷಗಳಿಂದ ನನ್ನನ್ನು ನಡೆದುಕೊಂಡು ಹಿಂಬಾಲಿಸುತ್ತಿದ್ದಾರೆ',
        'ಕ್ಯಾಬ್ ಚಾಲಕ ಕತ್ತಲೆಯ ಬೇರೆ ದಾರಿಯಲ್ಲಿ ಹೋಗುತ್ತಿದ್ದಾನೆ',
        'ರಾತ್ರಿ ಕಡಿಮೆ ಬೆಳಕಿರುವ ಬಸ್ ನಿಲ್ದಾಣದಲ್ಲಿ ನಾನು ಒಬ್ಬಳೇ ಇದ್ದೇನೆ',
        'ನನ್ನ ಮನೆಯ ಗೇಟ್ ಹೊರಗೆ ಇಬ್ಬರು ಜೋರಾಗಿ ಜಗಳವಾಡುತ್ತಿದ್ದಾರೆ',
      ],
      attachPhoto: 'ಫೋಟೋ ಸೇರಿಸಿ',
      recordAudio: '8s ಆಡಿಯೋ ರೆಕಾರ್ಡ್',
      stopRecording: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
      recordingNow: 'ಸುತ್ತಮುತ್ತಲಿನ ಶಬ್ದ ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ...',
      clearMedia: 'ತೆಗೆದುಹಾಕಿ',
      photoAttached: 'AI ಪರಿಶೀಲನೆಗೆ ಫೋಟೋ ಲಗತ್ತಿಸಲಾಗಿದೆ',
      audioAttached: 'AI ಪರಿಶೀಲನೆಗೆ ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಆಗಿದೆ',
      includeLocationLabel: 'ಲೈವ್ GPS, ವಿಳಾಸ ಮತ್ತು ಹತ್ತಿರದ ಪೊಲೀಸ್ ಮಾಹಿತಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೇರುತ್ತದೆ',
      analyzeBtn: 'ಅಪಾಯ ಮಟ್ಟ ಪರಿಶೀಲಿಸಿ',
      analyzingBtn: 'ಪರಿಸ್ಥಿತಿ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
      riskScoreLabel: 'ಅಪಾಯ ಅಂಕ',
      summaryLabel: 'AI ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ',
      immediateStepsLabel: 'ತಕ್ಷಣದ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು',
      riskLevels: {
        safe: 'ಕಡಿಮೆ ಅಪಾಯ / ಸುರಕ್ಷಿತ',
        caution: 'ಎಚ್ಚರಿಕೆ ಅಗತ್ಯ',
        high: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
        critical: 'ತೀವ್ರ ತುರ್ತು ಅಪಾಯ',
      },
      escalateSos: 'SOS + ಸೈರನ್ ಪ್ರಾರಂಭಿಸಿ',
      escalatePolice: 'ಪೊಲೀಸ್ 100 / 112 ಕರೆ',
      escalateFakeCall: 'ಫೇಕ್ ಕಾಲ್ ಪ್ರಾರಂಭಿಸಿ',
      escalateSafeRoute: 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ ತೆರೆಯಿರಿ',
      disclaimer: 'AI ಸಲಹೆ ವೇಗದ ನಿರ್ಧಾರಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ — ದೈಹಿಕ ಅಪಾಯವಿದ್ದರೆ ತಕ್ಷಣ 112 ಅಥವಾ 100 ಕ್ಕೆ ಕರೆ ಮಾಡಿ.',
    },
  },
  ur: {
    brandName: 'وومن سیف (WomenSafe)',
    brandSubtitle: 'خواتین کی حفاظت اور ہنگامی الرٹ سسٹم',
    nav: {
      home: 'ہوم',
      track: 'لائیو میپ',
      contacts: 'رابطے',
      safety: 'حفاظت و مدد',
      profile: 'پروفائل',
    },
    hero: {
      title: 'ایک کلک میں فوری تحفظ اور لائیو GPS مدد',
      subtitle: 'اپنے قابلِ اعتماد رابطوں کو درست Google Maps لوکیشن بھیجیں، تیز ہنگامی سائرن بجائیں، قریبی پولیس اسٹیشن تلاش کریں اور ہندوستانی ہیلپ لائن پر کال کریں۔',
      sosButton: 'SOS ایمرجنسی',
      sosCaption: 'لائیو GPS حاصل کرنے اور فوری کال و SMS اختیارات کھولنے کے لیے دبائیں',
      gettingLocation: 'GPS لوکیشن حاصل کی جا رہی ہے...',
      sirenStart: 'سائرن چلائیں',
      sirenStop: 'سائرن بند کریں',
      sirenActiveBanner: 'ہنگامی سائرن فعال ہے — تیز الارم بج رہا ہے',
      quickShare: 'لائیو GPS شیئر کریں',
      findPolice: 'قریبی پولیس',
      call112: '112 پر کال',
      call181: '181 پر کال',
      sosCountdownLabel: 'SOS اور تیز سائرن شروع ہونے میں',
      cancelSos: 'SOS منسوخ کریں',
      triggerNow: 'ابھی بھیجیں',
      autoSirenHint: '5 سیکنڈ کاؤنٹ ڈاؤن · خودکار تیز سائرن اور GPS الرٹ',
    },
    dashboard: {
      quickActionsTitle: 'فوری ہنگامی اختیارات',
      quickActionsDesc: 'ہر بٹن براہِ راست آپ کے فون کے ڈائلر، SMS ایپ، سائرن اور حقیقی GPS سے جڑا ہوا ہے۔',
      safetyOverviewTitle: 'حفاظتی تیاری',
      contactsSaved: 'محفوظ رابطے',
      gpsStatusReady: 'GPS تیار ہے',
      gpsStatusIdle: 'GPS منتظر ہے',
      gpsStatusError: 'GPS اجازت درکار ہے',
      recentSosTitle: 'حالیہ SOS سرگرمی',
      viewAllHistory: 'مکمل تاریخ دیکھیں',
      noHistory: 'ابھی تک کوئی SOS الرٹ درج نہیں ہوا۔ کسی بھی ہنگامی استعمال کی تفصیل یہاں نظر آئے گی۔',
    },
    sosModal: {
      title: 'SOS ہنگامی الرٹ تیار ہے',
      subtitle: 'فوری کال کرنے یا اپنی GPS لوکیشن کے ساتھ تیار SMS بھیجنے کے لیے نیچے دیے گئے بٹن استعمال کریں۔',
      gpsSuccess: 'لائیو GPS لوکیشن موصول ہو گئی',
      gpsUnavailable: 'GPS دستیاب نہیں — لوکیشن کے بغیر الرٹ تیار کیا گیا',
      coordinatesLabel: 'کوآرڈینیٹس',
      addressLabel: 'موجودہ پتہ',
      accuracyLabel: 'درستگی',
      mapsLinkLabel: 'Google Maps لنک',
      messageLabel: 'تیار کردہ ہنگامی پیغام',
      sendSmsAll: 'تمام رابطوں کو SMS بھیجیں',
      noContactsWarning: 'ابھی کوئی ہنگامی رابطہ محفوظ نہیں ہے۔ براہِ کرم خاندان یا دوستوں کے نمبر شامل کریں۔',
      addContactsNow: 'رابطے شامل کریں',
      callPrimary: 'بنیادی رابطے کو کال کریں',
      callPolice100: 'پولیس کو کال (100)',
      callWomen181: 'خواتین ہیلپ لائن (181)',
      shareNative: 'دیگر ایپس سے شیئر کریں',
      copyMessage: 'پیغام کاپی کریں',
      copied: 'کاپی ہو گیا',
      markDispatched: 'بھیجا گیا نشان زد کریں',
      close: 'بند کریں',
      browserNote: 'براؤزر کی حد: ویب ایپس پس منظر میں خاموشی سے کال یا SMS نہیں بھیج سکتیں — یہ بٹن تصدیق کے لیے آپ کے فون کا ڈائلر یا SMS ایپ کھولتے ہیں۔',
    },
    track: {
      title: 'لائیو GPS ٹریکنگ اور قریبی پولیس',
      subtitle: 'OpenStreetMap پر اپنی لائیو لوکیشن دیکھیں اور قریب ترین حقیقی پولیس اسٹیشن تلاش کریں۔',
      startTracking: 'ٹریکنگ شروع کریں',
      stopTracking: 'ٹریکنگ روکیں',
      centerOnMe: 'میپ مرکز کریں',
      shareLocation: 'لوکیشن شیئر کریں',
      trackingActive: 'لائیو GPS ٹریکنگ جاری ہے',
      trackingPaused: 'ٹریکنگ رکی ہوئی ہے',
      latLabel: 'عرض بلد (Lat)',
      lngLabel: 'طول بلد (Lng)',
      addressLabel: 'موجودہ سڑک اور علاقے کا پتہ',
      resolvingAddress: 'پتہ معلوم کیا جا رہا ہے...',
      accuracyLabel: 'درستگی',
      updatedLabel: 'آخری اپڈیٹ',
      waitingGps: 'اپنی GPS لوکیشن اور پتہ دیکھنے کے لیے ٹریکنگ شروع کریں یا پولیس تلاش کریں۔',
      policeTitle: 'قریب ترین تمام پولیس اسٹیشن',
      policeSubtitle: 'آپ کی لوکیشن کے اردگرد کے تمام پولیس اسٹیشن اور ان کے ہنگامی فون نمبرز۔',
      policeEmergencyBar: 'پولیس ہنگامی نمبرز',
      stationsFoundCount: 'پولیس اسٹیشن ملے',
      searchPolice: 'قریبی پولیس تلاش کریں',
      searchingPolice: 'OpenStreetMap پر تلاش جاری ہے...',
      radiusLabel: 'تلاش کا دائرہ',
      noPoliceFound: 'اس دائرے میں کوئی پولیس اسٹیشن نہیں ملا۔ براہِ کرم دائرہ 10 یا 20 کلومیٹر تک بڑھائیں۔',
      policeError: 'پولیس اسٹیشن کی معلومات حاصل کرنے میں دشواری ہوئی۔ انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔',
      distanceLabel: 'فاصلہ',
      directionsBtn: 'Google Maps راستہ',
      callStation: 'اسٹیشن پر کال',
      phoneUnavailable: 'اسٹیشن کا نمبر درج نہیں — نیچے 100 یا 112 پر کال کریں',
      refreshGps: 'درست GPS ریفریش کریں',
      preciseGpsBadge: 'درست GPS',
      approxGpsBadge: 'تخمینی نیٹ ورک لوکیشن',
      manualGpsBadge: 'درست پن مقرر ہے',
      approxGpsNotice: 'آپ کا براؤزر اس وقت Wi-Fi/ٹاور کی تخمینی لوکیشن استعمال کر رہا ہے جس سے قریب کا دوسرا علاقہ دکھائی دے سکتا ہے۔ کھڑکی کے قریب جا کر GPS ریفریش کریں یا نیچے اپنا درست مقام منتخب کریں۔',
      manualLocationTitle: 'درست مقام مقرر کریں (اگر نیٹ ورک غلط علاقہ دکھائے)',
      manualLocationPlaceholder: 'اپنا کالج، سڑک یا علاقہ تلاش کریں (مثلاً: Janwada Road Bidar)...',
      setExactBtn: 'مقام مقرر کریں',
      useDeviceGpsBtn: 'ڈیوائس GPS استعمال کریں',
      dragPinHint: 'مشورہ: آپ میپ پر گلابی پن کو کھینچ کر بھی اپنی درست عمارت پر رکھ سکتی ہیں۔',
      exactSearchNotFound: 'کوئی مقام نہیں ملا۔ براہِ کرم سڑک یا علاقے کا نام شہر کے ساتھ لکھیں یا میپ پر پن کھینچیں۔',
      labelCurrentSpotBtn: 'میری موجودہ GPS لوکیشن کو اس نام سے محفوظ کریں',
    },
    contacts: {
      title: 'ہنگامی رابطے',
      subtitle: 'ایک کلک میں کال اور GPS کے ساتھ SMS بھیجنے کے لیے قابلِ اعتماد رابطے محفوظ کریں۔',
      addContact: 'رابطہ شامل کریں',
      editContact: 'رابطہ ترمیم کریں',
      nameLabel: 'پورا نام',
      namePlaceholder: 'مثلاً: امی، پریا شرما',
      phoneLabel: 'فون نمبر',
      phonePlaceholder: 'مثلاً: +91 98765 43210',
      relationLabel: 'رشتہ',
      relationPlaceholder: 'مثلاً: والدہ، بہن، دوست',
      primaryToggle: 'بنیادی ہنگامی رابطہ مقرر کریں',
      saveBtn: 'محفوظ کریں',
      cancelBtn: 'منسوخ کریں',
      callBtn: 'کال',
      smsBtn: 'GPS SMS',
      whatsappBtn: 'WhatsApp',
      editBtn: 'ترمیم',
      deleteBtn: 'حذف',
      primaryTag: 'بنیادی رابطہ',
      emptyTitle: 'کوئی ہنگامی رابطہ شامل نہیں',
      emptyDesc: 'فوری SOS پیغامات تیار کرنے کے لیے کم از کم 2 قابلِ اعتماد رابطے شامل کریں۔',
      cloudSyncNote: 'آپ کے نجی Firebase اکاؤنٹ سے محفوظ طور پر ہم آہنگ ہے۔',
      localModeNote: 'اس ڈیوائس پر محفوظ ہے۔ کلاؤڈ بیک اپ کے لیے پروفائل میں سائن ان کریں۔',
      invalidError: 'براہِ کرم درست نام اور فون نمبر درج کریں۔',
    },
    helplines: {
      title: 'ہندوستانی ہنگامی ہیلپ لائن نمبرز',
      subtitle: 'فوری سرکاری مدد کے لیے "کال کریں" بٹن دبائیں۔',
      callNow: 'کال کریں',
      items: {
        national: { title: 'قومی ایمرجنسی', desc: 'پولیس، فائر اور طبی مدد کے لیے مشترکہ قومی نمبر۔' },
        women: { title: 'خواتین ہیلپ لائن', desc: 'مشکل یا ہراسانی کی صورت میں خواتین کے لیے 24 گھنٹے مفت مدد۔' },
        police: { title: 'پولیس کنٹرول روم', desc: 'قریبی ریاستی پولیس کنٹرول روم سے براہِ راست رابطہ۔' },
        fire: { title: 'فائر بریگیڈ', desc: 'آگ اور ہنگامی بچاؤ کی سروس۔' },
        ambulance: { title: 'ایمبولینس سروس', desc: 'ہنگامی طبی امداد اور اسپتال منتقلی۔' },
        child: { title: 'چائلڈ ہیلپ لائن', desc: 'بچوں کے تحفظ اور مدد کے لیے 24 گھنٹے ہیلپ لائن۔' },
        cyber: { title: 'سائبر کرائم ہیلپ لائن', desc: 'آن لائن دھوکہ دہی، دھمکی یا ہراسانی کی فوری اطلاع دیں۔' },
      },
    },
    safetyTips: {
      title: 'حفاظتی رہنمائی اور آگاہی',
      subtitle: 'ذاتی تحفظ، سفر، آن لائن حفاظت، ہنگامی تیاری اور خود دفاع کے مفید مشورے۔',
      categories: {
        all: 'تمام مشورے',
        personal: 'ذاتی حفاظت',
        travel: 'سفر',
        online: 'آن لائن حفاظت',
        emergency: 'ہنگامی تیاری',
        selfDefense: 'خود دفاع',
      },
      cards: {
        personal: {
          title: 'ذاتی حفاظت کی عادات',
          summary: 'اپنے اردگرد سے باخبر رہیں اور ہنگامی ذرائع تیار رکھیں۔',
          points: [
            'باہر نکلتے وقت فون کی بیٹری 20 فیصد سے زیادہ رکھیں اور پاور بینک ساتھ رکھیں۔',
            'روشن اور پرہجوم سڑکوں کا انتخاب کریں۔',
            'اگر خطرہ محسوس ہو تو فوراً کسی کھلی دکان، بینک یا میڈیکل اسٹور میں چلی جائیں۔',
          ],
        },
        travel: {
          title: 'محفوظ سفر اور آمدورفت',
          summary: 'سواری میں بیٹھنے سے پہلے تفصیلات چیک کریں اور لائیو GPS شیئر کریں۔',
          points: [
            'کیب یا آٹو میں بیٹھنے سے پہلے نمبر پلیٹ اور ڈرائیور کی تفصیل کی تصدیق کریں۔',
            'رات کے سفر کے دوران WomenSafe لائیو میپ سے اپنی لوکیشن شیئر کریں۔',
            'میٹرو میں خواتین کے مخصوص کوچ یا بس میں ڈرائیور کے قریب نشست منتخب کریں۔',
          ],
        },
        online: {
          title: 'آن لائن اور ڈیجیٹل حفاظت',
          summary: 'اپنی شناخت، اکاؤنٹس اور لوکیشن پرائیویسی محفوظ رکھیں۔',
          points: [
            'تمام اہم اکاؤنٹس پر ٹو فیکٹر تصدیق (2FA) فعال رکھیں۔',
            'سوشل میڈیا پر لائیو چیک ان یا گھر کے پتے کی تصاویر شیئر نہ کریں۔',
            'کسی بھی دھمکی کے اسکرین شاٹ محفوظ رکھیں اور فوراً 1930 پر کال کریں۔',
          ],
        },
        emergency: {
          title: 'ہنگامی حالات کی تیاری',
          summary: 'خطرے کے پہلے 30 سیکنڈ میں فوری اور مضبوط قدم اٹھائیں۔',
          points: [
            'اردگرد کے لوگوں کی توجہ مبذول کرنے کے لیے WomenSafe SOS سائرن چلائیں۔',
            '112 یا 181 پر کال کریں اور اپنی قریبی علامات واضح طور پر بتائیں۔',
            'پروفائل میں اپنا بلڈ گروپ اور ہنگامی رابطے اپڈیٹ رکھیں۔',
          ],
        },
        selfDefense: {
          title: 'خود دفاع کی آگاہی',
          summary: 'اصل مقصد گرفت سے آزاد ہو کر محفوظ جگہ تک پہنچنا ہے۔',
          points: [
            'متوازن انداز میں کھڑے رہیں اور فاصلہ رکھنے کے لیے ہاتھ سینے کی سطح پر رکھیں۔',
            'خطرے کی صورت میں ہتھیلی، کہنی یا گھٹنے سے آنکھ، ناک یا گھٹنے پر وار کر کے گرفت چھڑائیں۔',
            'بلند آواز میں "رکو! پیچھے ہٹو!" کہیں اور فوراً ہجوم یا سیکیورٹی کی طرف بڑھیں۔',
          ],
        },
      },
    },
    history: {
      title: 'SOS الرٹ تاریخ',
      subtitle: 'پچھلے SOS الرٹس، GPS کوآرڈینیٹس اور موجودہ صورتحال۔',
      markResolved: 'محفوظ نشان زد کریں',
      openMap: 'میپ پر دیکھیں',
      deleteEntry: 'حذف کریں',
      statusLabels: {
        prepared: 'تیار',
        dispatched: 'بھیجا گیا',
        resolved: 'حل ہو گیا',
      },
      triggerLabels: {
        sos_button: 'SOS بٹن',
        siren: 'ہنگامی سائرن',
        quick_share: 'فوری GPS شیئر',
      },
      contactsNotified: 'رابطے تیار',
      gpsUnavailable: 'GPS درج نہیں',
    },
    profile: {
      title: 'صارف پروفائل اور اکاؤنٹ',
      subtitle: 'اپنا حفاظتی کارڈ، رابطے اور SOS تاریخ محفوظ رکھنے کے لیے Google سے سائن ان کریں۔',
      signInGoogle: 'Google سے سائن ان / رجسٹر کریں',
      signOut: 'سائن آؤٹ',
      signedInAs: 'سائن ان اکاؤنٹ',
      guestBanner: 'آپ فی الحال مقامی ڈیوائس اسٹوریج استعمال کر رہے ہیں۔ کلاؤڈ بیک اپ کے لیے Google سے سائن ان کریں۔',
      fullName: 'پورا نام',
      email: 'ای میل پتہ',
      phone: 'موبائل نمبر',
      bloodGroup: 'بلڈ گروپ',
      address: 'شہر / علاقہ',
      medicalNotes: 'طبی نوٹس یا الرجی',
      preferredLang: 'پسندیدہ زبان',
      saveProfile: 'پروفائل محفوظ کریں',
      profileSaved: 'پروفائل محفوظ طریقے سے سیو ہو گئی۔',
      privacyTitle: 'ڈیٹا کی رازداری اور تحفظ',
      privacyDesc: 'آپ کی پروفائل، ہنگامی رابطے اور SOS تاریخ سخت Firestore سیکیورٹی قوانین کے تحت صرف آپ کے تصدیق شدہ اکاؤنٹ تک محدود ہیں۔',
      limitationsTitle: 'براؤزر کی اہم حدود',
      limitationsList: [
        'کال اور SMS: ویب براؤزرز پس منظر میں خودکار کال یا SMS نہیں بھیج سکتے — یہ آپ کی تصدیق کے لیے فون ڈائلر اور SMS ایپ کھولتے ہیں۔',
        'GPS درستگی: لوکیشن کی درستگی ڈیوائس کے GPS ہارڈویئر، نیٹ ورک اور HTTPS اجازت پر منحصر ہے۔',
        'پس منظر ٹریکنگ: اسکرین لاک یا ٹیب بند ہونے پر براؤزر لائیو GPS اور سائرن روک سکتا ہے۔',
        'پولیس اسٹیشن ڈیٹا: قریبی پولیس اسٹیشن OpenStreetMap سے حاصل کیے جاتے ہیں؛ فوری خطرے میں ہمیشہ 112 یا 100 ڈائل کریں۔',
      ],
    },
    pwa: {
      installBtn: 'ایپ انسٹال کریں',
      iosBtn: 'iPhone پر انسٹال',
      iosTitle: 'iPhone پر WomenSafe انسٹال کریں',
      iosSteps: 'Safari میں Share بٹن دبائیں اور "Add to Home Screen" منتخب کریں۔',
      close: 'بند کریں',
      offlineNotice: 'آف لائن موڈ — محفوظ رابطے، ہیلپ لائنز اور سائرن دستیاب ہیں۔',
    },
    policeConnect: {
      title: 'پولیس کنٹرول روم سے براہِ راست رابطہ',
      subtitle: 'پولیس کنٹرول روم (100)، نیشنل ایمرجنسی (112)، خواتین پولیس (1091) پر فوری کال اور لائیو پتے کے ساتھ SMS۔',
      callControl100: 'پولیس کنٹرول 100',
      callNational112: 'ایمرجنسی 112',
      callWomenPolice1091: 'خواتین پولیس 1091',
      callWomen181: 'خواتین ہیلپ لائن 181',
      sms112: '112 پر لوکیشن SMS',
      callNearestStation: 'قریبی تھانے پر کال',
      routeNearestStation: 'قریبی تھانے کا راستہ',
      nearestPrefix: 'قریبی پولیس',
      noNearestYet: 'قریبی تھانے کا نمبر معلوم کرنے کے لیے لائیو میپ کھولیں یا GPS چلائیں۔',
      browserNote: 'آپ کی GPS لوکیشن اور پتے کے ساتھ فون ڈائلر یا SMS ایپ کھولتا ہے۔',
    },
    safeRoute: {
      title: 'محفوظ راستہ تجویز (Safe Route)',
      subtitle: 'قریبی پولیس اسٹیشنز، روشن بڑی سڑکوں اور اسپتالوں کی بنیاد پر محفوظ ترین پیدل اور سڑک کا راستہ دکھاتا ہے۔',
      destinationLabel: 'آپ کہاں جانا چاہتی ہیں؟',
      destinationPlaceholder: 'منزل، سڑک یا اسٹیشن کا نام لکھیں...',
      findSafeRoute: 'محفوظ راستہ تلاش کریں',
      searchingRoute: 'راستے کی حفاظت کا جائزہ جاری ہے...',
      routeToNearestPolice: 'قریبی پولیس اسٹیشن کا محفوظ راستہ',
      clearRoute: 'راستہ صاف کریں',
      safestBadge: 'سب سے محفوظ راستہ',
      alternateBadge: 'متبادل راستہ',
      safetyScoreLabel: 'حفاظتی اسکور',
      policeNearbyLabel: 'راستے میں پولیس',
      safeSpotsLabel: 'اسپتال / محفوظ مقامات',
      litRoadsLabel: 'روشن بڑی سڑکیں',
      openGoogleMaps: 'Google Maps میں کھولیں',
      needGps: 'راستہ معلوم کرنے کے لیے پہلے لائیو GPS کی اجازت دیں۔',
      noResults: 'مقام قریب میں نہیں ملا۔ براہِ کرم شہر یا علاقے کا نام شامل کریں۔',
      errorPrefix: 'راستہ خرابی',
      disclaimer: 'حفاظتی اسکور OpenStreetMap ڈیٹا پر مبنی ہے — رات کو ہمیشہ روشن اور پرہجوم سڑک منتخب کریں۔',
    },
    fakeCall: {
      title: 'فیک کال حفاظت اور استعمال کا طریقہ',
      subtitle: 'ناخوشگوار صورتحال سے محفوظ نکلنے کے لیے حقیقی رنگ ٹون، وائبریشن اور آواز کے ساتھ انکمنگ کال کی نقل کریں۔',
      quickTriggerLabel: 'فیک کال مدد',
      callerLabel: 'کال کرنے والے کا نام',
      callerPlaceholder: 'مثلاً: امی، ابو، انسپکٹر',
      phoneLabel: 'دکھایا جانے والا نمبر',
      phonePlaceholder: '+91 98765 43210',
      delayLabel: 'کال آنے کا وقفہ',
      nowLabel: 'فوری (0s)',
      startBtn: 'فیک کال شروع کریں',
      cancelCountdown: 'فیک کال منسوخ کریں',
      scheduledIn: 'فیک کال آنے میں',
      presets: [
        {
          label: 'امی',
          name: 'امی (گھر)',
          phone: '+91 98201 44510',
          script: 'ہیلو؟ کہاں تک پہنچی ہو؟ میں اور تمہارا بھائی مین گیٹ کے باہر کھڑے ہیں۔ مین روڈ تک پہنچنے تک کال پر رہو۔',
        },
        {
          label: 'ابو',
          name: 'ابو',
          phone: '+91 98112 77320',
          script: 'بیٹا، میں نے کونے کی دکان کے باہر گاڑی روکی ہوئی ہے۔ مجھ سے بات کرتی رہو اور سیدھی روشن مین روڈ کی طرف آؤ۔',
        },
        {
          label: 'پولیس آفیسر',
          name: 'انسپکٹر ورما (PCR)',
          phone: '112 · پولیس گشت',
          script: 'پولیس کنٹرول روم سے بات ہو رہی ہے۔ ہماری گشتی گاڑی آپ کی GPS لوکیشن سے دو منٹ دور ہے۔ کال پر رہیں۔',
        },
        {
          label: 'کیب پک اپ',
          name: 'تصدیق شدہ پک اپ',
          phone: '+91 99001 55218',
          script: 'میڈم، میں مین چوک پک اپ پوائنٹ پر پہنچ چکا ہوں۔ براہِ کرم مین روڈ کی طرف آ جائیں۔',
        },
      ],
      incomingTitle: 'انکمنگ وائس کال...',
      mobileNetwork: 'HD وائس · انڈیا موبائل',
      acceptBtn: 'وصول کریں',
      declineBtn: 'کاٹیں',
      endCallBtn: 'کال ختم کریں',
      speakerBtn: 'اسپیکر',
      muteBtn: 'میوٹ',
      activeCallStatus: 'منسلک ہے',
      voiceFallbackNote: 'کال اٹھانے پر ڈیوائس کی آواز سے گفتگو سنائی دیتی ہے۔',
      howToUseTitle: 'فیک کال محفوظ طریقے سے کیسے استعمال کریں',
      howToUseSubtitle: 'اگر کوئی پیچھا کرے یا آپ غیر محفوظ محسوس کریں تو ان 4 اقدامات پر عمل کریں:',
      howToUseSteps: [
        '1. 5 یا 15 سیکنڈ کا ٹائمر منتخب کریں، "امی" یا "انسپکٹر" چنیں اور "فیک کال شروع کریں" دبائیں۔',
        '2. جب رنگ ٹون اور وائبریشن شروع ہو تو قدرتی انداز میں اسکرین دیکھیں تاکہ اردگرد کے لوگ دیکھیں کہ ضروری کال آ رہی ہے۔',
        '3. کال اٹھائیں اور واضح آواز میں بولیں ("جی ہاں، میں مین گیٹ کے باہر پہنچ رہی ہوں!") جبکہ دوسری طرف سے آواز سنائی دے گی۔',
        '4. فوراً کسی کھلی دکان، ہجوم یا پولیس پوسٹ کی طرف چلیں؛ اگر خطرہ برقرار رہے تو فوری SOS یا 100/112 دبائیں۔',
      ],
      browserNote: 'کھلے براؤزر/PWA میں حقیقی Web Audio رنگ ٹون اور اسپیچ سنتھیسس کے ساتھ کام کرتا ہے۔',
    },
    aiDanger: {
      title: 'AI خطرے کی شناخت',
      subtitle: 'Gemini AI کے ذریعے — اپنی صورتحال بیان کریں یا تصویر / 8 سیکنڈ آڈیو کلپ منسلک کر کے فوری خطرے کا درجہ اور اقدامات جانیں۔',
      inputLabel: 'اپنی صورتحال لکھیں',
      inputPlaceholder: 'مثلاً: کوئی شخص دو گلیوں سے میرا پیچھا کر رہا ہے اور آگے سڑک پر اندھیرا ہے...',
      quickScenariosLabel: 'فوری صورتحال',
      quickScenarios: [
        'کوئی شخص 5 منٹ سے پیدل میرا پیچھا کر رہا ہے',
        'کیب ڈرائیور نے اچانک تاریک راستے پر گاڑی موڑ لی ہے',
        'میں رات میں کم روشنی والے بس اسٹاپ کے پاس اکیلی ہوں',
        'میرے گھر کے گیٹ کے باہر دو لوگ جارحانہ جھگڑا کر رہے ہیں',
      ],
      attachPhoto: 'تصویر منسلک کریں',
      recordAudio: '8s آڈیو ریکارڈ کریں',
      stopRecording: 'ریکارڈنگ روکیں',
      recordingNow: 'اردگرد کی آواز ریکارڈ ہو رہی ہے...',
      clearMedia: 'ہٹائیں',
      photoAttached: 'AI جانچ کے لیے تصویر منسلک ہے',
      audioAttached: 'AI جانچ کے لیے آڈیو کلپ موجود ہے',
      includeLocationLabel: 'لائیو GPS، پتہ اور قریبی پولیس تفصیلات خودکار طور پر شامل ہیں',
      analyzeBtn: 'خطرے کا جائزہ لیں',
      analyzingBtn: 'صورتحال کا تجزیہ جاری ہے...',
      riskScoreLabel: 'خطرہ اسکور',
      summaryLabel: 'AI خطرے کا تجزیہ',
      immediateStepsLabel: 'فوری حفاظتی اقدامات',
      riskLevels: {
        safe: 'کم خطرہ / محفوظ',
        caution: 'احتیاط ضروری ہے',
        high: 'زیادہ خطرہ',
        critical: 'انتہائی سنگین ایمرجنسی',
      },
      escalateSos: 'SOS + سائرن چلائیں',
      escalatePolice: 'پولیس 100 / 112 کال',
      escalateFakeCall: 'فیک کال شروع کریں',
      escalateSafeRoute: 'محفوظ راستہ کھولیں',
      disclaimer: 'AI تجزیہ فوری فیصلے میں مدد کے لیے ہے — جسمانی خطرے کی صورت میں فوراً 112 یا 100 پر کال کریں۔',
    },
  },
};
