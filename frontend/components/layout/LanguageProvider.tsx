"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppLocale = "en" | "hi" | "mr";

export const LOCALE_NAMES: Record<AppLocale, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
};

const TRANSLATIONS = {
  en: {
    // Common & Navigation
    navEcosystem: "Ecosystem",
    navPlatform: "Platform",
    navExchange: "Exchange",
    navMap: "Facility Map",
    navDashboard: "Dashboard",
    navAnalyser: "AI Analyser",
    navLedger: "Material Records",
    navImpact: "Impact Report",
    navMore: "More",
    navDemand: "Buyer Demand",
    navTransactions: "Transactions",
    navAdmin: "Admin Console",
    navArch: "System Architecture",
    signIn: "Sign In",
    signOut: "Sign Out",
    exploreCta: "Explore Platform",
    getStartedCta: "Get Started",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    close: "Close",
    details: "Details",
    advancedDetails: "Advanced Details",
    hideDetails: "Hide Details",
    passport: "Material Passport",
    openPassport: "View Passport",
    tonnes: "tonnes",
    perTonne: "/tonne",
    away: "away",
    allMaterials: "All Materials",

    // Landing Hero
    badge: "India's Circular C&D Waste Platform",
    heroTitleTop: "BUILDING A",
    heroTitleHighlight: "CIRCULAR FUTURE.",
    heroSubtitle: "Turning Construction Waste Into Tomorrow's Resources.",
    heroDesc:
      "CIRCUIT connects Indian construction sites, recycling facilities and buyers with AI waste identification, accurate quantity estimation and verified Material Passports.",
    footerTag:
      "Connecting Indian construction sites, recycling facilities and buyers for sustainable reuse.",
    ecosystemHint: "Click any glowing node to inspect that stage of the journey",
    liveNetwork: "Live Circular Network",
    recyclingRoute: "Recycling Route",
    directReuse: "Direct Reuse",

    // Roles
    roleSite: "Site Manager",
    roleRecycler: "Recycler",
    roleBuyer: "Buyer",
    roleAdmin: "Admin",
    roleSiteDesc: "Reports & tracks site waste",
    roleRecyclerDesc: "Collects & recycles waste",
    roleBuyerDesc: "Buys reusable & recycled materials",
    roleAdminDesc: "Manages platform & users",

    // Ecosystem Nodes
    ecoSite: "Construction Site",
    ecoAi: "Waste Identification",
    ecoSort: "Sorting",
    ecoRecycler: "Recycling Facility",
    ecoProducts: "Reusable Products",
    ecoBuyer: "Buyer",

    // Site Dashboard
    siteTitle: "Site Worker Dashboard",
    siteSub: "Report construction waste, analyse photos with AI, estimate quantity and track pickups.",
    siteReportedKpi: "Waste Reported",
    siteReadyKpi: "Ready for Collection",
    siteAttentionKpi: "Requests Pending",
    siteCollectedKpi: "Waste Collected",
    actReportWaste: "Report Waste",
    actAnalysePhoto: "Analyse Waste Photo",
    actRequestCollection: "Request Collection",
    actTrackCollection: "Track Collection",
    siteStep1: "Upload Photo",
    siteStep2: "Identify Material",
    siteStep3: "Estimate Quantity",
    siteStep4: "Confirm Record",
    siteStep5: "Request Collection",
    siteNearbyRecyclers: "Nearby Recyclers",
    siteOpenMap: "Open Map",
    siteCollectionRequests: "Collection Requests",
    siteAccept: "Accept",
    siteReject: "Reject",
    siteAccepted: "Accepted",
    siteRejected: "Rejected",
    siteAddTitle: "Report New Waste",
    siteRecordName: "Waste Title",
    siteLocation: "Site Location",
    siteMaterialType: "Material Type",
    siteCondition: "Condition",
    siteUploadPhoto: "Upload Photo",
    sitePhotoReady: "Photo Added",
    siteSaveRecord: "Save Waste Record",
    siteReportedList: "Reported Waste Records",

    // Recycler Dashboard (Simple, plain language)
    recTitle: "Recycler Dashboard",
    recSub: "View new pickup requests, accept jobs, update collection status and add recycled products.",
    recNewKpi: "New Collection Requests",
    recAcceptedKpi: "Accepted Collections",
    recProgressKpi: "Collections in Progress",
    recCompletedKpi: "Completed Collections",
    recViewRequests: "View New Requests",
    recAcceptJob: "Accept Collection",
    recRejectJob: "Reject Request",
    recUpdateStatus: "Update Collection Status",
    recAddProduct: "Add Recycled Product",
    recCollectionDate: "Collection Date",
    recQuantity: "Quantity",
    recDistance: "Distance",
    recLocation: "Site Location",
    recActualWeight: "Actual Weight (tonnes)",
    recLogWeight: "Save Weight",
    recProductName: "Product Name",
    recOutputQty: "Output (tonnes)",
    recProductPrice: "Price (₹/tonne)",
    recListed: "Listed for Buyers",
    recStageNew: "New Request",
    recStageAccepted: "Accepted",
    recStageWay: "On the Way",
    recStageCollected: "Collected",
    recStageDone: "Completed",

    // Buyer Dashboard
    buyTitle: "Material Marketplace",
    buySub: "Find recovered bricks, recycled concrete aggregates, steel and timber across India.",
    buySearch: "Search material or city...",
    buyLocation: "Location",
    buyMaterial: "Material",
    buyMaxPrice: "Max Price (₹/tonne)",
    buyQuality: "Quality Grade",
    buyRequestMaterial: "Request Material",
    buyMyOrders: "My Purchase Requests",
    buyConfirmUse: "Confirm Receipt & Use",
    buyVerifiedUse: "Confirmed in use",
    buyDirectReuse: "Direct Reuse",
    buyRecycledProd: "Recycled Product",
    buyAvailable: "Available",
    buyNoMatches: "No materials match your filters",
    buyResetFilters: "Reset Filters",

    // Admin Dashboard
    admTitle: "Platform Administration",
    admSub: "Monitor users, construction sites, recyclers, buyers, waste records and transactions.",
    admUsers: "Registered Users",
    admSites: "Construction Sites",
    admRecyclers: "Recycling Facilities",
    admBuyers: "Buyers",
    admWasteReported: "Waste Reported",
    admWasteRecovered: "Waste Recovered",
    admActiveRequests: "Active Requests",
    admCompletedTx: "Completed Deals",
    admApprove: "Approve",
    admReject: "Reject",
    admDisputes: "Disputes",
    admFlagged: "Flagged Listings",
    admDensities: "Density Values",

    // Auth & RBAC
    loginTitle: "Sign in to CIRCUIT",
    loginSub: "Sign in with your assigned work account to open your authorised dashboard.",
    loginEmail: "Work Email",
    loginPassword: "Password",
    loginButton: "Sign In",
    demoAccountsTitle: "Demo accounts (auto-routed by role)",
    accessDeniedTitle: "Permission Denied",
    accessDeniedDesc: "Your account cannot access that dashboard. Redirecting you back.",
  },
  hi: {
    navEcosystem: "इकोसिस्टम",
    navPlatform: "प्लेटफ़ॉर्म",
    navExchange: "एक्सचेंज",
    navMap: "केंद्र नक्शा",
    navDashboard: "डैशबोर्ड",
    navAnalyser: "एआई जांच",
    navLedger: "सामग्री रिकॉर्ड",
    navImpact: "प्रभाव रिपोर्ट",
    navMore: "अधिक",
    navDemand: "खरीदार मांग",
    navTransactions: "लेनदेन",
    navAdmin: "एडमिन पैनल",
    navArch: "सिस्टम संरचना",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    exploreCta: "प्लेटफ़ॉर्म देखें",
    getStartedCta: "शुरू करें",
    cancel: "रद्द करें",
    confirm: "पुष्टि करें",
    save: "सहेजें",
    close: "बंद करें",
    details: "विवरण",
    advancedDetails: "अतिरिक्त जानकारी",
    hideDetails: "जानकारी छिपाएं",
    passport: "मटेरियल पासपोर्ट",
    openPassport: "पासपोर्ट देखें",
    tonnes: "टन",
    perTonne: "/टन",
    away: "दूर",
    allMaterials: "सभी सामग्री",

    badge: "भारत का चक्रीय निर्माण कचरा प्लेटफ़ॉर्म",
    heroTitleTop: "एक चक्रीय",
    heroTitleHighlight: "भविष्य का निर्माण।",
    heroSubtitle: "निर्माण कचरे को कल के संसाधनों में बदलना।",
    heroDesc:
      "CIRCUIT भारतीय निर्माण स्थलों, रीसाइक्लिंग केंद्रों और खरीदारों को एआई पहचान, सही वजन अनुमान और सत्यापित मटेरियल पासपोर्ट से जोड़ता है।",
    footerTag:
      "टिकाऊ पुनर्उपयोग के लिए भारतीय निर्माण स्थलों, रीसाइक्लिंग केंद्रों और खरीदारों को जोड़ता है।",
    ecosystemHint: "पूरी प्रक्रिया देखने के लिए किसी भी चमकते बिंदु पर क्लिक करें",
    liveNetwork: "सजीव नेटवर्क",
    recyclingRoute: "रीसाइक्लिंग मार्ग",
    directReuse: "सीधा पुनर्उपयोग",

    roleSite: "साइट मैनेजर",
    roleRecycler: "रीसाइक्लर",
    roleBuyer: "खरीदार",
    roleAdmin: "एडमिन",
    roleSiteDesc: "साइट का कचरा दर्ज करता है",
    roleRecyclerDesc: "कचरा उठाता व रीसाइकिल करता है",
    roleBuyerDesc: "पुनर्उपयोगी सामग्री खरीदता है",
    roleAdminDesc: "प्लेटफ़ॉर्म व उपयोगकर्ता प्रबंधन",

    ecoSite: "निर्माण स्थल",
    ecoAi: "कचरा पहचान",
    ecoSort: "छँटाई",
    ecoRecycler: "रीसाइक्लिंग केंद्र",
    ecoProducts: "तैयार उत्पाद",
    ecoBuyer: "खरीदार",

    siteTitle: "साइट वर्कर डैशबोर्ड",
    siteSub: "कचरा दर्ज करें, फोटो से एआई जांच करें, वजन अनुमान लगाएं और पिकअप ट्रैक करें।",
    siteReportedKpi: "दर्ज किया गया कचरा",
    siteReadyKpi: "पिकअप के लिए तैयार",
    siteAttentionKpi: "लंबित अनुरोध",
    siteCollectedKpi: "उठाया गया कचरा",
    actReportWaste: "कचरा दर्ज करें",
    actAnalysePhoto: "फोटो की जांच करें",
    actRequestCollection: "पिकअप बुलाएं",
    actTrackCollection: "स्थिति देखें",
    siteStep1: "फोटो अपलोड",
    siteStep2: "सामग्री पहचान",
    siteStep3: "वजन अनुमान",
    siteStep4: "रिकॉर्ड पक्का करें",
    siteStep5: "पिकअप अनुरोध",
    siteNearbyRecyclers: "नज़दीकी रीसाइक्लर",
    siteOpenMap: "नक्शा खोलें",
    siteCollectionRequests: "पिकअप अनुरोध",
    siteAccept: "स्वीकार करें",
    siteReject: "अस्वीकार करें",
    siteAccepted: "स्वीकृत",
    siteRejected: "अस्वीकृत",
    siteAddTitle: "नया कचरा दर्ज करें",
    siteRecordName: "कचरे का नाम",
    siteLocation: "साइट का स्थान",
    siteMaterialType: "सामग्री का प्रकार",
    siteCondition: "स्थिति",
    siteUploadPhoto: "फोटो अपलोड करें",
    sitePhotoReady: "फोटो जुड़ गया",
    siteSaveRecord: "रिकॉर्ड सहेजें",
    siteReportedList: "दर्ज कचरा रिकॉर्ड",

    recTitle: "रीसाइक्लर डैशबोर्ड",
    recSub: "नए पिकअप अनुरोध देखें, काम स्वीकार करें, स्थिति बदलें और तैयार उत्पाद जोड़ें।",
    recNewKpi: "नए अनुरोध",
    recAcceptedKpi: "स्वीकार किए गए",
    recProgressKpi: "प्रगति पर",
    recCompletedKpi: "पूरे हुए",
    recViewRequests: "नए अनुरोध देखें",
    recAcceptJob: "पिकअप स्वीकार करें",
    recRejectJob: "अस्वीकार करें",
    recUpdateStatus: "स्थिति अपडेट करें",
    recAddProduct: "उत्पाद जोड़ें",
    recCollectionDate: "पिकअप तारीख",
    recQuantity: "मात्रा",
    recDistance: "दूरी",
    recLocation: "साइट स्थान",
    recActualWeight: "असली वजन (टन)",
    recLogWeight: "वजन सहेजें",
    recProductName: "उत्पाद का नाम",
    recOutputQty: "मात्रा (टन)",
    recProductPrice: "कीमत (₹/टन)",
    recListed: "खरीदारों के लिए उपलब्ध",
    recStageNew: "नया अनुरोध",
    recStageAccepted: "स्वीकृत",
    recStageWay: "रास्ते में",
    recStageCollected: "उठा लिया",
    recStageDone: "पूरा हुआ",

    buyTitle: "सामग्री बाज़ार",
    buySub: "भारत भर से सत्यापित ईंट, रीसाइक्ल्ड एग्रीगेट, स्टील और लकड़ी खरीदें।",
    buySearch: "सामग्री या शहर खोजें...",
    buyLocation: "स्थान",
    buyMaterial: "सामग्री",
    buyMaxPrice: "अधिकतम कीमत (₹/टन)",
    buyQuality: "गुणवत्ता",
    buyRequestMaterial: "सामग्री का अनुरोध करें",
    buyMyOrders: "मेरे खरीदारी अनुरोध",
    buyConfirmUse: "प्राप्ति व उपयोग पक्का करें",
    buyVerifiedUse: "उपयोग की पुष्टि हुई",
    buyDirectReuse: "सीधा पुनर्उपयोग",
    buyRecycledProd: "रीसाइक्ल्ड उत्पाद",
    buyAvailable: "उपलब्ध",
    buyNoMatches: "कोई सामग्री नहीं मिली",
    buyResetFilters: "फ़िल्टर रीसेट करें",

    admTitle: "प्लेटफ़ॉर्म प्रशासन",
    admSub: "उपयोगकर्ताओं, साइटों, रीसाइक्लरों, खरीदारों, रिकॉर्ड और लेनदेन की निगरानी करें।",
    admUsers: "पंजीकृत उपयोगकर्ता",
    admSites: "निर्माण स्थल",
    admRecyclers: "रीसाइक्लिंग केंद्र",
    admBuyers: "खरीदार",
    admWasteReported: "दर्ज कचरा",
    admWasteRecovered: "पुनर्प्राप्त कचरा",
    admActiveRequests: "सक्रिय अनुरोध",
    admCompletedTx: "पूर्ण सौदे",
    admApprove: "मंज़ूर करें",
    admReject: "अस्वीकार करें",
    admDisputes: "विवाद",
    admFlagged: "संदिग्ध सूची",
    admDensities: "घनत्व मान",

    loginTitle: "CIRCUIT में साइन इन करें",
    loginSub: "अपने अधिकृत डैशबोर्ड के लिए कार्य ईमेल दर्ज करें।",
    loginEmail: "कार्य ईमेल",
    loginPassword: "पासवर्ड",
    loginButton: "साइन इन",
    demoAccountsTitle: "डेमो खाते (भूमिका के अनुसार स्वतः खुलेंगे)",
    accessDeniedTitle: "अनुमति नहीं है",
    accessDeniedDesc: "आपका खाता उस डैशबोर्ड को नहीं खोल सकता। वापस भेजा जा रहा है।",
  },
  mr: {
    navEcosystem: "इकोसिस्टम",
    navPlatform: "प्लॅटफॉर्म",
    navExchange: "एक्सचेंज",
    navMap: "केंद्र नकाशा",
    navDashboard: "डॅशबोर्ड",
    navAnalyser: "एआय तपासणी",
    navLedger: "साहित्य नोंद",
    navImpact: "प्रभाव अहवाल",
    navMore: "अधिक",
    navDemand: "खरेदीदार मागणी",
    navTransactions: "व्यवहार",
    navAdmin: "प्रशासक पॅनेल",
    navArch: "सिस्टम रचना",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    exploreCta: "प्लॅटफॉर्म पहा",
    getStartedCta: "सुरू करा",
    cancel: "रद्द करा",
    confirm: "निश्चित करा",
    save: "जतन करा",
    close: "बंद करा",
    details: "तपशील",
    advancedDetails: "अधिक माहिती",
    hideDetails: "माहिती लपवा",
    passport: "मटेरियल पासपोर्ट",
    openPassport: "पासपोर्ट पहा",
    tonnes: "टन",
    perTonne: "/टन",
    away: "दूर",
    allMaterials: "सर्व साहित्य",

    badge: "भारताचे चक्रीय बांधकाम कचरा व्यासपीठ",
    heroTitleTop: "चक्रीय",
    heroTitleHighlight: "भविष्याची निर्मिती.",
    heroSubtitle: "बांधकाम कचऱ्याचे उद्याच्या संसाधनांमध्ये रूपांतर.",
    heroDesc:
      "CIRCUIT भारतीय बांधकाम स्थळे, रिसायकलिंग केंद्रे आणि खरेदीदारांना एआय ओळख, अचूक वजन अंदाज आणि सत्यापित मटेरियल पासपोर्टद्वारे जोडते.",
    footerTag:
      "शाश्वत पुनर्वापरासाठी भारतीय बांधकाम स्थळे, रिसायकलिंग केंद्रे आणि खरेदीदारांना जोडते.",
    ecosystemHint: "संपूर्ण प्रवास पाहण्यासाठी कोणत्याही बिंदूवर क्लिक करा",
    liveNetwork: "सजीव नेटवर्क",
    recyclingRoute: "रिसायकलिंग मार्ग",
    directReuse: "थेट पुनर्वापर",

    roleSite: "साइट व्यवस्थापक",
    roleRecycler: "रिसायकलर",
    roleBuyer: "खरेदीदार",
    roleAdmin: "प्रशासक",
    roleSiteDesc: "साइटचा कचरा नोंदवतो",
    roleRecyclerDesc: "कचरा संकलन व प्रक्रिया",
    roleBuyerDesc: "पुनर्वापरयोग्य साहित्य खरेदी",
    roleAdminDesc: "प्लॅटफॉर्म व वापरकर्ता व्यवस्थापन",

    ecoSite: "बांधकाम स्थळ",
    ecoAi: "कचरा ओळख",
    ecoSort: "वर्गवारी",
    ecoRecycler: "रिसायकलिंग केंद्र",
    ecoProducts: "तयार उत्पादने",
    ecoBuyer: "खरेदीदार",

    siteTitle: "साइट कामगार डॅशबोर्ड",
    siteSub: "कचरा नोंदवा, फोटोची एआय तपासणी करा, वजनाचा अंदाज घ्या आणि संकलन ट्रॅक करा.",
    siteReportedKpi: "नोंदवलेला कचरा",
    siteReadyKpi: "संकलनासाठी तयार",
    siteAttentionKpi: "प्रलंबित विनंत्या",
    siteCollectedKpi: "उचललेला कचरा",
    actReportWaste: "कचरा नोंदवा",
    actAnalysePhoto: "फोटो तपासा",
    actRequestCollection: "संकलन बोलवा",
    actTrackCollection: "स्थिती पहा",
    siteStep1: "फोटो अपलोड",
    siteStep2: "साहित्य ओळख",
    siteStep3: "वजन अंदाज",
    siteStep4: "नोंद निश्चित",
    siteStep5: "संकलन विनंती",
    siteNearbyRecyclers: "जवळचे रिसायकलर",
    siteOpenMap: "नकाशा उघडा",
    siteCollectionRequests: "संकलन विनंत्या",
    siteAccept: "स्वीकारा",
    siteReject: "नाकारा",
    siteAccepted: "स्वीकारले",
    siteRejected: "नाकारले",
    siteAddTitle: "नवीन कचरा नोंदवा",
    siteRecordName: "कचऱ्याचे नाव",
    siteLocation: "साइटचे ठिकाण",
    siteMaterialType: "साहित्याचा प्रकार",
    siteCondition: "स्थिती",
    siteUploadPhoto: "फोटो अपलोड करा",
    sitePhotoReady: "फोटो जोडला",
    siteSaveRecord: "नोंद जतन करा",
    siteReportedList: "नोंदवलेला कचरा",

    recTitle: "रिसायकलर डॅशबोर्ड",
    recSub: "नवीन संकलन विनंत्या पहा, काम स्वीकारा, स्थिती बदला आणि पुनर्निर्मित उत्पादने जोडा.",
    recNewKpi: "नवीन विनंत्या",
    recAcceptedKpi: "स्वीकारलेले",
    recProgressKpi: "सुरू असलेले",
    recCompletedKpi: "पूर्ण झालेले",
    recViewRequests: "नवीन विनंत्या पहा",
    recAcceptJob: "संकलन स्वीकारा",
    recRejectJob: "नाकारा",
    recUpdateStatus: "स्थिती अपडेट करा",
    recAddProduct: "उत्पादन जोडा",
    recCollectionDate: "संकलन तारीख",
    recQuantity: "प्रमाण",
    recDistance: "अंतर",
    recLocation: "साइट ठिकाण",
    recActualWeight: "प्रत्यक्ष वजन (टन)",
    recLogWeight: "वजन जतन करा",
    recProductName: "उत्पादनाचे नाव",
    recOutputQty: "प्रमाण (टन)",
    recProductPrice: "किंमत (₹/टन)",
    recListed: "खरेदीदारांसाठी उपलब्ध",
    recStageNew: "नवीन विनंती",
    recStageAccepted: "स्वीकारले",
    recStageWay: "मार्गावर",
    recStageCollected: "संकलित",
    recStageDone: "पूर्ण",

    buyTitle: "साहित्य बाजारपेठ",
    buySub: "संपूर्ण भारतातील सत्यापित विटा, रिसायकल्ड एग्रीगेट, स्टील आणि लाकूड खरेदी करा.",
    buySearch: "साहित्य किंवा शहर शोधा...",
    buyLocation: "ठिकाण",
    buyMaterial: "साहित्य",
    buyMaxPrice: "कमाल किंमत (₹/टन)",
    buyQuality: "दर्जा",
    buyRequestMaterial: "साहित्य विनंती करा",
    buyMyOrders: "माझ्या खरेदी विनंत्या",
    buyConfirmUse: "प्राप्ती व वापराची खात्री करा",
    buyVerifiedUse: "वापराची खात्री झाली",
    buyDirectReuse: "थेट पुनर्वापर",
    buyRecycledProd: "रिसायकल्ड उत्पादन",
    buyAvailable: "उपलब्ध",
    buyNoMatches: "कोणतेही साहित्य आढळले नाही",
    buyResetFilters: "फिल्टर रीसेट करा",

    admTitle: "प्लॅटफॉर्म प्रशासन",
    admSub: "वापरकर्ते, साइट्स, रिसायकलर, खरेदीदार, नोंदी आणि व्यवहार तपासा.",
    admUsers: "नोंदणीकृत वापरकर्ते",
    admSites: "बांधकाम स्थळे",
    admRecyclers: "रिसायकलिंग केंद्रे",
    admBuyers: "खरेदीदार",
    admWasteReported: "नोंदवलेला कचरा",
    admWasteRecovered: "पुनर्प्राप्त कचरा",
    admActiveRequests: "सक्रिय विनंत्या",
    admCompletedTx: "पूर्ण व्यवहार",
    admApprove: "मंजूर करा",
    admReject: "नाकारा",
    admDisputes: "वाद",
    admFlagged: "तपासणीसाठी",
    admDensities: "घनता मूल्ये",

    loginTitle: "CIRCUIT मध्ये साइन इन करा",
    loginSub: "तुमच्या अधिकृत डॅशबोर्डसाठी कार्य ईमेल प्रविष्ट करा.",
    loginEmail: "कार्य ईमेल",
    loginPassword: "पासवर्ड",
    loginButton: "साइन इन",
    demoAccountsTitle: "डेमो खाती (भूमिकेनुसार आपोआप उघडतील)",
    accessDeniedTitle: "परवानगी नाही",
    accessDeniedDesc: "तुमचे खाते तो डॅशबोर्ड उघडू शकत नाही. परत पाठवले जात आहे.",
  },
} as const;

export type TranslationDict = { [K in keyof (typeof TRANSLATIONS)["en"]]: string };

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (loc: AppLocale) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider />");
  return ctx;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("circuit-locale") as AppLocale | null;
      if (saved === "en" || saved === "hi" || saved === "mr") {
        setLocaleState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLocale = (next: AppLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem("circuit-locale", next);
    } catch {
      // ignore
    }
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: TRANSLATIONS[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function LanguageSelector({ className }: { className?: string }) {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-rule-strong bg-alabaster px-2.5 h-9 text-xs",
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-moss shrink-0" />
      <select
        aria-label="Select language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as AppLocale)}
        className="bg-transparent text-basalt font-medium focus:outline-none cursor-pointer pr-1"
      >
        {(Object.keys(LOCALE_NAMES) as AppLocale[]).map((code) => (
          <option key={code} value={code} className="bg-alabaster text-basalt">
            {LOCALE_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
