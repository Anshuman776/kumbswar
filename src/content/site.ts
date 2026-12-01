export const site = {
  name: "श्री कुम्भेश्वर महादेव धाम",
  nameEn: "Shri Kumbheshwar Mahadev Dham",
  address: "अमिलिया, दंडूपुर, प्रयागराज, उत्तर प्रदेश",
  descriptionHi:
    "श्री कुम्भेश्वर महादेव धाम, प्रयागराज — आध्यात्मिक जागरण, सनातन संस्कृति के संरक्षण, शिक्षा, संस्कार एवं मानव सेवा के लिए समर्पित।",
  descriptionEn:
    "Shri Kumbheshwar Mahadev Dham, Prayagraj — a spiritual and social welfare organisation devoted to Sanatan culture, education, values and service.",
} as const;

/** Labels and order are fixed by the project brief. */
export const navItems = [
  { label: "Home", href: "/" },
  { label: "Photo Gallery", href: "/gallery" },
  { label: "About Us", href: "/about" },
  { label: "Member Details", href: "/members" },
  { label: "Contact Us", href: "/contact" },
  { label: "Member Login", href: "/login" },
  { label: "Become a Member", href: "/register" },
] as const;

export const objectives = [
  "सनातन धर्म का प्रचार-प्रसार",
  "श्री राधा-कृष्ण एवं भगवान शिव की भक्ति का प्रचार",
  "बच्चों एवं युवाओं में श्रेष्ठ संस्कारों का विकास",
  "शिक्षा, स्वास्थ्य एवं जनकल्याण कार्य",
  "गौ सेवा एवं पर्यावरण संरक्षण",
  "नशामुक्त एवं संस्कारित समाज का निर्माण",
] as const;

export const aboutParagraphs = [
  "श्री कुम्भेश्वर महादेव धाम एक आध्यात्मिक एवं सामाजिक संस्था है जो समाज के सर्वांगीण विकास हेतु कार्यरत है।",
  "हम मानते हैं कि शिक्षा, संस्कार और अध्यात्म का समन्वय ही एक आदर्श समाज की स्थापना कर सकता है।",
  "इसी उद्देश्य से विभिन्न धार्मिक, सामाजिक, शैक्षिक एवं सेवा कार्यक्रमों का आयोजन किया जाता है।",
] as const;

export const activities = [
  { title: "संस्कार एवं शिक्षा", image: "/images/gallery/sanskar-1.jpg", items: ["बाल संस्कार केंद्र", "नैतिक शिक्षा कार्यक्रम", "आध्यात्मिक प्रशिक्षण"] },
  { title: "धार्मिक कार्यक्रम", image: "/images/gallery/ganga-aarti.jpg", items: ["शिव महापुराण कथा", "श्रीमद्भागवत कथा", "सत्संग एवं कीर्तन", "भजन संध्या"] },
  { title: "पर्यावरण सेवा", image: "/images/gallery/vriksharopan-1.jpg", items: ["वृक्षारोपण अभियान", "स्वच्छता अभियान", "जल संरक्षण जागरूकता"] },
  { title: "गौ सेवा", image: "/images/gallery/gau-seva-1.jpg", items: ["गौ संरक्षण", "गौशाला सहयोग", "गौ सेवा अभियान"] },
  { title: "सामाजिक सेवा", image: "/images/gallery/chikitsa.jpg", items: ["गरीब सहायता", "वस्त्र वितरण", "चिकित्सा शिविर", "आपदा राहत कार्य"] },
] as const;

export const donationCategories = [
  { id: "bal-shiksha", label: "बाल शिक्षा" },
  { id: "gau-seva", label: "गौ सेवा" },
  { id: "vriksharopan", label: "वृक्षारोपण" },
  { id: "dharmik-aayojan", label: "धार्मिक आयोजन" },
  { id: "garib-sahayata", label: "गरीब सहायता" },
] as const;
