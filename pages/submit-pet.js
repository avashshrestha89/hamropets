import { trackEvent, trackOnce } from '../lib/analytics'
import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import PhotoGuide from '../components/PhotoGuide'

const translations = {
  en: {
    welcome_title: "Submit a Pet for Adoption",
    welcome_subtitle: "Find a loving home for your pet — free, always.",
    step1_progress: "Let's start with your pet",
    step1_species_label: "What kind of pet are you rehoming?",
    step1_name_label: "What is your pet's name?",
    step1_name_placeholder: "e.g. Bruno, Luna, Milo",
    step1_age_label: "How old are they?",
    step1_age_placeholder: "e.g. 2 years, 6 months",
    step1_next: "Next →",
    step2_progress: (name) => `Show us ${name}'s best side 📸`,
    step2_photo_label: (name) => `Upload a clear photo of ${name}`,
    step2_photo_hint: "Photo required · JPG or PNG · Front facing photo works best",
    step2_upload_btn: "Click to upload photo",
    step2_replace: "Click to replace photo",
    step2_skip: "Skip for now →",
    step2_next: "Continue →",
    step3_progress: (name) => `Help us understand ${name}'s situation`,
    step3_reason_intro: (name) => `Life sometimes takes unexpected turns. What's making you look for a new home for ${name}?`,
    step3_reasons: {
      abroad: "🌍 I'm moving abroad",
      landlord: "🏠 Landlord / housing doesn't allow pets",
      family: "👨‍👩‍👧 Family situation changed",
      health: "🩺 Health or allergies in the family",
      financial: "💰 I can no longer afford their care",
      time: "⏰ I don't have enough time for them",
      behaviour: "🐕 Behavioural challenges I'm struggling with",
      rescued: "🐾 This isn't my pet — I found or rescued them",
      other: "✍️ I'd rather explain in my own words",
      prefer_not: "⏭️ Prefer not to say",
    },
    step3_other_placeholder: "Tell us in your own words...",
    step3_validation: (name) => `Thank you for trusting us with that. Let's make a good plan for ${name}.`,
    step3_next: "Continue →",
    step4_progress: (name) => `Getting to know ${name} 🐾`,
    step4_breed_label: "Breed",
    step4_breed_placeholder: "e.g. Labrador, Golden Retriever, Mixed breed",
    step4_vaccinated_label: "Vaccination status",
    step4_neutered_label: "Spayed / Neutered?",
    step4_yes: "Yes ✅",
    step4_no: "No ❌",
    step4_unknown: "Not sure",
    step4_next: "Continue →",
    step5_progress: (name) => `What is ${name} like?`,
    step5_children_label: (name) => `Is ${name} friendly with children?`,
    step5_dogs_label: (name) => `Is ${name} friendly with other dogs?`,
    step5_potty_label: (name) => `Is ${name} potty trained (toilet trained)?`,
    step5_description_label: (name) => `Describe ${name} in one honest sentence`,
    step5_description_placeholder: (name) => `e.g. ${name} is playful, loves fetch, good with kids...`,
    step5_description_hint: "One honest sentence beats a perfect paragraph.",
    step5_next: "Continue →",
    step6_progress: "Almost there — how can adopters reach you?",
    step6_name_label: "Your full name",
    step6_phone_label: "Your phone number",
    step6_phone_hint: "On the last screen you choose: show it on the pet page (free) or keep it private (paid)",
    step6_whatsapp_label: "WhatsApp number",
    step6_whatsapp_hint: "If different from phone",
    step6_email_label: "Email address",
    step6_address_label: "Your area / location",
    step6_next: (name) => `See ${name}'s profile →`,
    step7_generating: (name) => `Generating ${name}'s official profile...`,
    step7_ready: (name) => `${name}'s profile is ready.`,
    step7_launch: (name) => `Let's find ${name} a loving home. Choose how much help you'd like.`,
    step7_free_label: "🐾 Community Listing",
    step7_free_desc: "Free forever. No catch. Your pet will still be seen by thousands.",
    step7_boost_label: "🚀 Social Boost",
    step7_boost_desc: "TikTok + Instagram + Facebook video to 91K followers · Swor AI Nepali voiceover",
    step7_shield_label: "⭐ Priority Shield",
    step7_shield_desc: "Everything in Boost + Homepage featured 14 days + Phone privacy + 5-7 verified adopter profiles",
    step7_continue_free: "Continue with Free Listing",
    step7_reassurance: "Every tier — free or paid — gets the same care from our team. Paid options just reach further, faster.",
    terms_title: "Terms & Agreement",
    terms_free: "Adoption is 100% free. No money should exchange hands.",
    terms_agree: "I agree to these terms ✅",
    terms_contact: "I agree to be contacted by Adopt a Dog Nepal",
    back: "← Back",
    uploading: "Uploading...",
    submitting: "Publishing...",
    submitted_title: (name) => `${name} is live! 🎉`,
    submitted_desc: "Our team will review and approve shortly.",
  },
  ne: {
    welcome_title: "दत्तकको लागि पाल्तु जनावर पेश गर्नुहोस्",
    welcome_subtitle: "आफ्नो पाल्तु जनावरको लागि माया गर्ने घर खोज्नुहोस् — सधैं निःशुल्क।",
    step1_progress: "आफ्नो पाल्तु जनावरबारे बताउनुहोस्",
    step1_species_label: "तपाईं कस्तो पाल्तु जनावर दत्तक दिन चाहनुहुन्छ?",
    step1_name_label: "तपाईंको पाल्तु जनावरको नाम के हो?",
    step1_name_placeholder: "जस्तै: ब्रुनो, लुना, मिलो",
    step1_age_label: "उनीहरूको उमेर कति छ?",
    step1_age_placeholder: "जस्तै: २ वर्ष, ६ महिना",
    step1_next: "अर्को →",
    step2_progress: (name) => `${name} को सुन्दर फोटो देखाउनुहोस् 📸`,
    step2_photo_label: (name) => `${name} को स्पष्ट फोटो अपलोड गर्नुहोस्`,
    step2_photo_hint: "फोटो अनिवार्य · JPG वा PNG · अनुहार देखिने फोटो राम्रो हुन्छ",
    step2_upload_btn: "फोटो अपलोड गर्न क्लिक गर्नुहोस्",
    step2_replace: "फोटो फेर्न क्लिक गर्नुहोस्",
    step2_skip: "अहिलेलाई छोड्नुहोस् →",
    step2_next: "जारी राख्नुहोस् →",
    step3_progress: (name) => `${name} को अवस्था बुझ्न मद्दत गर्नुहोस्`,
    step3_reason_intro: (name) => `जीवनले कहिलेकाहीं अप्रत्याशित मोड लिन्छ। ${name} को लागि नयाँ घर किन खोज्दै हुनुहुन्छ?`,
    step3_reasons: {
      abroad: "🌍 म विदेश जाँदैछु",
      landlord: "🏠 घरधनी / आवासले पाल्तु जनावर राख्न दिँदैन",
      family: "👨‍👩‍👧 पारिवारिक अवस्था परिवर्तन भयो",
      health: "🩺 परिवारमा स्वास्थ्य समस्या वा एलर्जी",
      financial: "💰 अब उनीहरूको हेरचाह गर्न सक्दिनँ",
      time: "⏰ उनीहरूलाई पर्याप्त समय दिन सक्दिनँ",
      behaviour: "🐕 व्यवहार सम्बन्धी चुनौतीहरू",
      rescued: "🐾 यो मेरो पाल्तु जनावर होइन — मैले भेट्टाएँ वा उद्धार गरेँ",
      other: "✍️ म आफ्नै शब्दमा बताउन चाहन्छु",
      prefer_not: "⏭️ नबताउन चाहन्छु",
    },
    step3_other_placeholder: "आफ्नै शब्दमा बताउनुहोस्...",
    step3_validation: (name) => `हामीलाई विश्वास गर्नुभएकोमा धन्यवाद। ${name} को लागि राम्रो योजना बनाऔं।`,
    step3_next: "जारी राख्नुहोस् →",
    step4_progress: (name) => `${name} लाई चिन्दैछौं 🐾`,
    step4_breed_label: "नस्ल",
    step4_breed_placeholder: "जस्तै: ल्याब्राडोर, गोल्डेन रिट्रिभर, मिश्रित",
    step4_vaccinated_label: "खोपको अवस्था",
    step4_neutered_label: "बन्ध्याकरण गरिएको छ?",
    step4_yes: "छ ✅",
    step4_no: "छैन ❌",
    step4_unknown: "थाहा छैन",
    step4_next: "जारी राख्नुहोस् →",
    step5_progress: (name) => `${name} कस्तो छ?`,
    step5_children_label: (name) => `${name} बच्चाहरूसँग मिल्छ?`,
    step5_dogs_label: (name) => `${name} अन्य कुकुरहरूसँग मिल्छ?`,
    step5_potty_label: (name) => `${name} शौच तालिम प्राप्त (potty trained) छ?`,
    step5_description_label: (name) => `${name} लाई एक इमानदार वाक्यमा वर्णन गर्नुहोस्`,
    step5_description_placeholder: (name) => `जस्तै: ${name} खेल्न मन पराउँछ, बच्चाहरूसँग राम्रो छ...`,
    step5_description_hint: "एक इमानदार वाक्य उत्तम अनुच्छेदभन्दा राम्रो हुन्छ।",
    step5_next: "जारी राख्नुहोस् →",
    step6_progress: "लगभग भयो — दत्तककर्ताले तपाईंलाई कसरी सम्पर्क गर्न सक्छन्?",
    step6_name_label: "तपाईंको पूरा नाम",
    step6_phone_label: "तपाईंको फोन नम्बर",
    step6_phone_hint: "अन्तिम पेजमा तपाईं छान्नुहुन्छ: पेजमा देखाउने (निःशुल्क) वा गोप्य राख्ने (शुल्क)",
    step6_whatsapp_label: "WhatsApp नम्बर",
    step6_whatsapp_hint: "फोनभन्दा फरक भएमा",
    step6_email_label: "इमेल ठेगाना",
    step6_address_label: "तपाईंको क्षेत्र / स्थान",
    step6_next: (name) => `${name} को प्रोफाइल हेर्नुहोस् →`,
    step7_generating: (name) => `${name} को आधिकारिक प्रोफाइल तयार गर्दैछौं...`,
    step7_ready: (name) => `${name} को प्रोफाइल तयार छ।`,
    step7_launch: (name) => `${name} लाई माया गर्ने परिवार खोजौँ। कति सहयोग चाहिन्छ, छान्नुहोस्।`,
    step7_free_label: "🐾 सामुदायिक लिस्टिङ",
    step7_free_desc: "सधैं निःशुल्क। कुनै शर्त छैन। तपाईंको पाल्तु जनावर हजारौंले देख्नेछन्।",
    step7_boost_label: "🚀 सोसल बुस्ट",
    step7_boost_desc: "९१ हजार+ फलोअरलाई TikTok + Instagram + Facebook भिडियो · Swor AI नेपाली भ्वाइसओभर",
    step7_shield_label: "⭐ प्रायोरिटी शिल्ड",
    step7_shield_desc: "बुस्टका सबै सुविधा + १४ दिन होमपेजमा + फोन गोपनीयता + ५-७ प्रमाणित दत्तककर्ता",
    step7_continue_free: "निःशुल्क सूचीकरणसँग जारी राख्नुहोस्",
    step7_reassurance: "निःशुल्क होस् वा सशुल्क — हाम्रो टोलीले समान हेरचाह गर्छ। सशुल्क विकल्पले थप टाढासम्म, छिटो पुग्छ।",
    terms_title: "सर्तहरू र सहमति",
    terms_free: "दत्तक प्रक्रिया १००% निःशुल्क छ। पैसाको कुनै लेनदेन हुनु हुँदैन।",
    terms_agree: "म यी सर्तहरूमा सहमत छु ✅",
    terms_contact: "म Adopt a Dog Nepal द्वारा सम्पर्क गर्न सहमत छु",
    back: "← पछि",
    uploading: "अपलोड हुँदैछ...",
    submitting: "प्रकाशन हुँदैछ...",
    submitted_title: (name) => `${name} लाइभ छ! 🎉`,
    submitted_desc: "हाम्रो टोलीले छिट्टै समीक्षा गरी स्वीकृत गर्नेछ।",
  }
}

const getAdaptivePitch = (reason, name, lang) => {
  const pitches = {
    en: {
      abroad: `Moving soon? Priority Shield finds a verified family for ${name} within days — we handle everything.`,
      landlord: `Need help finding ${name} a new home quickly? Priority Shield gives you faster posting and hands-on support.`,
      family: `Many families go through this. Let us find the right family for ${name} fast.`,
      health: `We understand. Social Boost puts ${name} in front of 100K+ animal lovers within 24 hours.`,
      financial: `You've already done so much for ${name}. Let's help more people see them.`,
      time: `Social Boost means ${name} finds the right home faster — less time managing inquiries for you.`,
      behaviour: `${name} needs the right match. Priority Shield helps us find verified, experienced adopters.`,
      rescued: `You've already given ${name} a second chance. Let us find them a forever home fast.`,
      other: `${name} can reach 100K+ animal lovers across TikTok, Instagram, and Facebook.`,
      prefer_not: `${name} can reach 100K+ animal lovers across TikTok, Instagram, and Facebook.`,
    },
    ne: {
      abroad: `विदेश जाँदै हुनुहुन्छ? Priority Shield ले ${name} का लागि केही दिनभित्रै योग्य नयाँ परिवार खोज्छ — झन्झट सबै हाम्रो।`,
      landlord: `${name} को लागि छिट्टै नयाँ घर खोज्न मद्दत चाहिन्छ? Priority Shield मा छिटो पोस्ट र व्यक्तिगत सहयोग पाउनुहुन्छ।`,
      family: `धेरै परिवारले यस्तो अवस्था सामना गर्छन्। ${name} का लागि सही परिवार छिटो खोजौँ।`,
      health: `हामी बुझ्छौँ। Social Boost ले ${name} लाई २४ घण्टाभित्र १ लाख+ पशु प्रेमीसामु पुर्‍याउँछ।`,
      financial: `तपाईंले ${name} को लागि धेरै गर्नुभएको छ। अब उहाँलाई अझ धेरै मानिससम्म पुर्‍याउन सँगै लागौँ।`,
      time: `Social Boost मार्फत ${name} ले छिटो सही घर पाउनेछ — अनावश्यक फोन र सोधपुछको झन्झट पनि कम हुनेछ।`,
      behaviour: `${name} लाई सही परिवार चाहिन्छ। Priority Shield ले अनुभवी र योग्य परिवार खोज्छ।`,
      rescued: `तपाईंले ${name} लाई दोस्रो मौका दिनुभयो। अब हामी सही घर खोज्छौँ — छिटो।`,
      other: `${name} TikTok, Instagram र Facebook मार्फत १ लाख+ पशु प्रेमीसम्म पुग्न सक्छ।`,
      prefer_not: `${name} TikTok, Instagram र Facebook मार्फत १ लाख+ पशु प्रेमीसम्म पुग्न सक्छ।`,
    }
  }
  return (pitches[lang]?.[reason]) || (lang === 'ne'
    ? `${name} TikTok, Instagram र Facebook मार्फत १ लाख+ पशु प्रेमीसम्म पुग्न सक्छ।`
    : `${name} can reach 100K+ animal lovers across TikTok, Instagram, and Facebook.`)
}
const LOGO_URL = "https://media.hamropets.com/ChatGPT%20Image%20Sep%209,%202026,%2012_25_32%20PM.png"

// Shows the Private Contact card at checkout. Set to false to hide it (admins can still switch
// Private Contact on for a listing from the admin page).
const ENABLE_PRIVATE_CONTACT_TIER = true

const TIERS = {
  free: { name: 'Free', price: 'NPR 0', priceNe: 'NPR ०' },
  private: { name: 'Private Contact', price: 'NPR 199', priceNe: 'NPR १९९' },
  boost: { name: 'Social Boost', price: 'NPR 299', priceNe: 'NPR २९९' },
  boost_private: { name: 'Social Boost + Private Contact', price: 'NPR 349', priceNe: 'NPR ३४९' },
  shield: { name: 'Priority Shield', price: 'NPR 599', priceNe: 'NPR ५९९' },
}

export default function SubmitPet() {
  const [lang, setLang] = useState(null)
  const [step, setStep] = useState(0)
  // GA funnel: step 1 = owner chose a language and started; later steps counted once each per visit.
  useEffect(() => {
    if (step >= 1) trackOnce(`submit_step_${step}`, step === 1 ? 'submit_pet_start' : 'submit_pet_step', { step })
  }, [step])
  const [submitted, setSubmitted] = useState(false)
  const [paidSubmitted, setPaidSubmitted] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showGenerating, setShowGenerating] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageFile, setImageFile] = useState([])
  const [imageUrl, setImageUrl] = useState(null)
  const [boostTier, setBoostTier] = useState('free')
  const [isMobile, setIsMobile] = useState(false)
  const [form, setForm] = useState({
species: '', petName: '', petAge: '', petAgeYears: '', petAgeMonths: '', reason: '', reasonOther: '',
    breed: '', gender: '', vaccinated: '', neutered: '', friendlyChildren: '',
    friendlyDogs: '', pottyTrained: '', description: '', reasonForAdoption: '',
    ownerName: '', ownerPhone: '', ownerWhatsapp: '', ownerEmail: '',
    ownerAddress: '', agreeTerms: false, agreeContact: false, agreePublicPhone: false,
  })

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const t = (key, ...args) => {
    const dict = translations[lang || 'en']
    const val = dict[key]
    if (typeof val === 'function') return val(...args)
    return val || key
  }

  const petName = form.petName || (lang === 'ne' ? 'तपाईंको पाल्तु जनावर' : 'your pet')

  const compressImage = (file) => new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const maxSize = 1000
      let w = img.width, h = img.height
      if (w > maxSize || h > maxSize) {
        if (w > h) { h = (h / w) * maxSize; w = maxSize }
        else { w = (w / h) * maxSize; h = maxSize }
      }
      canvas.width = w; canvas.height = h
      canvas.getContext('2d').drawImage(img, 0, 0, w, h)
      canvas.toBlob(blob => resolve(new File([blob], file.name, { type: 'image/jpeg' })), 'image/jpeg', 0.7)
      URL.revokeObjectURL(url)
    }
    img.src = url
  })

const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files).slice(0, 5)
    if (!files.length) return
    setImagePreview(URL.createObjectURL(files[0]))
    setImageFile(files)
  }

  const uploadImage = async (file) => {
    const processed = await compressImage(file)
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file: e.target.result, folder: 'pets', resourceType: 'image' }),
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.error || 'Upload failed')
          resolve(data.url)
        } catch (err) { reject(err) }
      }
      reader.onerror = () => reject(new Error('File read failed'))
      reader.readAsDataURL(processed)
    })
  }

  const goToStep7 = () => {
    setShowGenerating(true)
    setTimeout(() => { setShowGenerating(false); setStep(7) }, 2000)
  }

  const handleSubmit = async () => {
    if (!form.agreeTerms || !form.agreeContact) {
      alert(lang === 'ne' ? 'कृपया दुवै सर्तहरूमा सहमत हुनुहोला।' : 'Please agree to both terms before submitting.')
      return
    }
    if ((boostTier === 'free' || boostTier === 'boost') && !form.agreePublicPhone) {
      alert(lang === 'ne' ? 'कृपया तपाईंको फोन नम्बर सार्वजनिक हुन्छ भन्ने कुरामा सहमत हुनुहोला।' : 'Please confirm that you understand your phone number will be public.')
      return
    }
    setSubmitting(true)
    try {
 let uploadedUrls = []
      if (imageFile && imageFile.length > 0) {
        setUploading(true)
        for (const file of imageFile) {
          try {
            const url = await uploadImage(file)
            uploadedUrls.push(url)
          } catch (err) {
            console.error('Upload error:', err)
          }
        }
        setUploading(false)
      }
      if (uploadedUrls.length === 0) {
        alert(lang === 'ne' ? 'फोटो अपलोड हुन सकेन। कृपया कम्तिमा एउटा फोटो राखेर फेरि प्रयास गर्नुहोस्।' : 'A photo is required and the upload did not work. Please add at least one photo and try again.')
        setSubmitting(false)
        return
      }
      const payload = {
        petName: form.petName, breed: form.breed, species: form.species,
        gender: form.gender, ageYears: '', ageMonths: '', petAge: form.petAgeYears && form.petAgeMonths ? `${form.petAgeYears} years ${form.petAgeMonths} months` : form.petAgeYears ? `${form.petAgeYears} years` : form.petAgeMonths ? `${form.petAgeMonths} months` : '',
        location: form.ownerAddress, vaccinated: form.vaccinated === 'yes',
        neutered: form.neutered === 'yes', friendlyChildren: form.friendlyChildren,
        friendlyDogs: form.friendlyDogs, pottyTrained: form.pottyTrained, description: form.description,
        reasonForAdoption: form.reasonForAdoption || form.reason,
        submitterName: form.ownerName, phone: form.ownerPhone,
        whatsapp: form.ownerWhatsapp, email: form.ownerEmail,
        address: form.ownerAddress, images: uploadedUrls,
        videoUrl: null, boostTier,
        status: boostTier !== 'free' ? 'pending_payment' : 'pending',
      }
      if (boostTier !== 'free') {
        const amount = TIERS[boostTier].price
        const tierName = TIERS[boostTier].name
        const msg = encodeURIComponent(`Hi HamroPets! I want to activate ${tierName} (${amount}) for ${petName}.\n\nSpecies: ${form.species}\nLocation: ${form.ownerAddress}\nContact: ${form.ownerName} — ${form.ownerPhone}\n\nSending payment to 9851405178 now.`)
        const res = await fetch('/api/submit-pet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (res.ok) { trackEvent('submit_pet', { boost_tier: boostTier }); setPaidSubmitted(true); window.open(`https://wa.me/9779851405178?text=${msg}`, '_blank') }
        else alert('Something went wrong. Please try again.')
      } else {
        const res = await fetch('/api/submit-pet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (res.ok) { trackEvent('submit_pet', { boost_tier: 'free' }); setSubmitted(true) }
        else alert('Something went wrong. Please try again.')
      }
    } catch (err) { alert('Error: ' + err.message) }
    setSubmitting(false)
  }

  const inputStyle = { width: '100%', padding: '14px 16px', borderRadius: 14, border: '2.5px solid #1A1A1A', fontSize: 15, fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none', background: '#fff' }
  const labelStyle = { fontSize: 13, fontWeight: 800, color: '#1A1A1A', display: 'block', marginBottom: 8 }

  const speciesEmoji = { Dog: '🐕', Cat: '🐈', Bird: '🐦', Rabbit: '🐇', Other: '🐾' }

  const progressLabels = {
    1: t('step1_progress'),
    2: typeof t('step2_progress') === 'function' ? t('step2_progress', petName) : t('step2_progress', petName),
    3: t('step3_progress', petName),
    4: t('step4_progress', petName),
    5: t('step5_progress', petName),
    6: t('step6_progress'),
    7: t('step7_ready', petName),
  }

  // STEP 0 — LANGUAGE SELECTION
  if (!lang) {
    return (
      <>
        <Head>
  <title>Submit a Pet for Adoption in Nepal — Free Pet Listing | HamroPets</title>
  <meta name="description" content="Submit your pet for adoption on HamroPets — Nepal's first dedicated pet platform. Free listing, reviewed within 24 hours. Presented by Adopt a Dog Nepal since 2018." />
  <meta httpEquiv="content-language" content="en-NP, ne-NP" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://www.hamropets.com/submit-pet" />
</Head>
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 48 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>
              <img src={LOGO_URL} alt="HamroPets" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 22, color: '#1A1A1A' }}>HamroPets</div>
              <div style={{ fontSize: 10, color: '#58CC02', fontWeight: 800 }}>NEPAL'S PET HOME</div>
            </div>
          </Link>
          <div style={{ textAlign: 'center', marginBottom: 40, maxWidth: 480 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🐾</div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1A1A1A', margin: '0 0 8px' }}>Welcome to HamroPets</h1>
            <p style={{ fontSize: 15, color: '#6B7280', margin: 0, fontWeight: 500 }}>हाम्रो पेट्समा स्वागत छ। हामी तपाईंलाई मद्दत गर्न यहाँ छौँ।</p>
            <p style={{ fontSize: 13, color: '#9CA3AF', marginTop: 8 }}>Basic rehoming is always completely free · निःशुल्क सूचीकरण सधैं उपलब्ध</p>
          </div>
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 16, width: '100%', maxWidth: 480 }}>
            <button onClick={() => { setLang('en'); setStep(1) }} style={{ flex: 1, background: '#fff', color: '#1A1A1A', padding: '20px 24px', borderRadius: 16, border: '3px solid #1A1A1A', fontSize: 16, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '4px 4px 0px #1A1A1A' }}>
              🇬🇧 Proceed in English
            </button>
            <button onClick={() => { setLang('ne'); setStep(1) }} style={{ flex: 1, background: '#58CC02', color: '#fff', padding: '20px 24px', borderRadius: 16, border: '3px solid #1A1A1A', fontSize: 16, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '4px 4px 0px #166534' }}>
              🇳🇵 नेपालीमा अगाडि बढ्नुहोस्
            </button>
          </div>
        </div>
      </>
    )
  }

  // SUBMITTED
if (paidSubmitted) {
    return (
      <>
        <Head><title>Payment Pending — HamroPets</title></Head>
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
          <div style={{ textAlign: 'center', maxWidth: 520 }}>
            <div style={{ fontSize: 80, marginBottom: 20 }}>💳</div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1A1A1A', marginBottom: 12 }}>
              {lang === 'ne' ? 'भुक्तानी पूरा गर्नुहोस्!' : 'Complete Your Payment!'}
            </h1>
            <p style={{ color: '#6B7280', fontSize: 15, marginBottom: 24, lineHeight: 1.7 }}>
              {lang === 'ne' 
                ? `${petName} को प्रोफाइल सेभ भयो। भुक्तानी पुष्टि भएपछि मात्र यो सार्वजनिक हुनेछ।`
                : `${petName}'s profile has been saved. It will go live only after we confirm your payment.`}
            </p>
            <div style={{ background: '#FFF9E6', borderRadius: 16, padding: '20px', border: '2px solid #FFD23F', marginBottom: 24, textAlign: 'left' }}>
              <div style={{ fontWeight: 900, fontSize: 14, color: '#1A1A1A', marginBottom: 10 }}>💳 {lang === 'ne' ? 'भुक्तानी विवरण' : 'Payment Details'}</div>
              <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.9 }}>
                {lang === 'ne' ? 'रकम' : 'Amount'}: <strong>{TIERS[boostTier]?.price}</strong><br />
                eSewa / Khalti: <strong>9851405178</strong><br />
                {lang === 'ne' ? 'भुक्तानी पछि WhatsApp मा screenshot पठाउनुहोस्' : 'After payment send screenshot to WhatsApp'}: <strong>9851405178</strong>
              </div>
            </div>
            <a href={`https://wa.me/9779851405178`} target="_blank" rel="noreferrer" style={{ background: '#25D366', color: '#fff', padding: '14px 32px', borderRadius: 12, fontSize: 15, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A', display: 'inline-block', marginBottom: 16 }}>
              💬 {lang === 'ne' ? 'WhatsApp मा भुक्तानी पठाउनुहोस्' : 'Send Payment on WhatsApp'}
            </a>
            <br />
            <Link href="/" style={{ color: '#9CA3AF', fontSize: 13, textDecoration: 'underline' }}>
              {lang === 'ne' ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to Home'}
            </Link>
            <p style={{ color: '#9CA3AF', fontSize: 12, marginTop: 16 }}>
              {lang === 'ne' ? 'भुक्तानी पुष्टि भएपछि २-४ घण्टाभित्र तपाईंको listing सक्रिय हुनेछ।' : 'Your listing will be activated within 2-4 hours after payment confirmation.'}
            </p>
          </div>
        </div>
      </>
    )
  }
  if (submitted) {
    return (
      <>
        <Head><title>Submitted — HamroPets</title></Head>
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
          <div style={{ textAlign: 'center', maxWidth: 520 }}>
            <div style={{ fontSize: 80, marginBottom: 20 }}>🎉</div>
            <h1 style={{ fontSize: 32, fontWeight: 900, color: '#1A1A1A', marginBottom: 12 }}>{t('submitted_title', petName)}</h1>
            <p style={{ color: '#6B7280', fontSize: 15, marginBottom: 32 }}>{t('submitted_desc')}</p>
            <Link href="/" style={{ background: '#58CC02', color: '#fff', padding: '14px 32px', borderRadius: 12, fontSize: 15, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A', display: 'inline-block' }}>← {lang === 'ne' ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to Home'}</Link>
          </div>
        </div>
      </>
    )
  }

  // GENERATING SCREEN
  if (showGenerating) {
    return (
      <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: 64, marginBottom: 24 }}>🐾</div>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#1A1A1A', textAlign: 'center', marginBottom: 20 }}>{t('step7_generating', petName)}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[0, 1, 2].map(i => <div key={i} style={{ width: 12, height: 12, borderRadius: 999, background: '#58CC02' }} />)}
        </div>
      </div>
    )
  }

  // PREVIEW CARD (inline, not a separate component)
  const previewCard = (
    <div style={{ background: '#fff', borderRadius: 20, border: '3px solid #1A1A1A', overflow: 'hidden', boxShadow: '6px 6px 0px #1A1A1A' }}>
      <div style={{ height: 200, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '3px solid #1A1A1A', position: 'relative' }}>
        {imagePreview ? (
          <img src={imagePreview} alt={petName} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#F9FAFB' }} />
        ) : (
          <div style={{ fontSize: 64 }}>{speciesEmoji[form.species] || '🐾'}</div>
        )}
        <div style={{ position: 'absolute', top: 10, left: 10, background: '#58CC02', color: '#fff', fontSize: 10, fontWeight: 900, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #1A1A1A' }}>
          {lang === 'ne' ? 'दत्तकको लागि उपलब्ध' : 'Available for Adoption'}
        </div>
      </div>
      <div style={{ padding: '16px' }}>
        <div style={{ fontWeight: 900, fontSize: 20, color: '#1A1A1A', marginBottom: 4 }}>{form.petName || (lang === 'ne' ? 'नाम...' : 'Name...')}</div>
        <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 8 }}>{[form.breed, form.species, form.petAge].filter(Boolean).join(' · ') || (lang === 'ne' ? 'विवरण आउँदैछ...' : 'Details coming...')}</div>
        {form.description && <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, marginBottom: 10, fontStyle: 'italic' }}>"{form.description}"</div>}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {form.vaccinated === 'yes' && <span style={{ background: '#E8F9ED', color: '#166534', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #166534' }}>💉 Vaccinated</span>}
          {form.neutered === 'yes' && <span style={{ background: '#E8F9ED', color: '#166534', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #166534' }}>✂️ Neutered</span>}
          {form.friendlyChildren === 'yes' && <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #1D4ED8' }}>👶 Kid-friendly</span>}
          {form.pottyTrained === 'yes' && <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #1D4ED8' }}>🚽 Potty trained</span>}
        </div>
        <div style={{ marginTop: 12, padding: '10px 14px', background: '#F9FAFB', borderRadius: 10, fontSize: 12, color: '#6B7280' }}>
          📍 {form.ownerAddress || (lang === 'ne' ? 'स्थान...' : 'Location...')}
        </div>
      </div>
    </div>
  )

  const btnPrimary = { background: '#58CC02', color: '#fff', padding: '14px', borderRadius: 14, border: '2.5px solid #1A1A1A', fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #166534', width: '100%' }
  const btnSecondary = { background: '#fff', color: '#1A1A1A', padding: '14px', borderRadius: 14, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', width: '100%' }
  const yesNoButtons = (field, value) => (
    <div style={{ display: 'flex', gap: 10 }}>
      {[['yes', t('step4_yes')], ['no', t('step4_no')], ['unknown', t('step4_unknown')]].map(([val, label]) => (
        <button key={val} onClick={() => update(field, val)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: `2px solid ${value === val ? '#1A1A1A' : '#E5E7EB'}`, background: value === val ? '#1A1A1A' : '#fff', color: value === val ? '#fff' : '#6B7280', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
          {label}
        </button>
      ))}
    </div>
  )

  return (
    <>
      <Head><title>Submit a Pet for Adoption — HamroPets</title><meta name="viewport" content="width=device-width, initial-scale=1" /></Head>
      <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'system-ui, sans-serif' }}>

        {/* NAV */}
        <nav style={{ background: '#fff', borderBottom: '3px solid #1A1A1A', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '0 16px' : '0 28px', height: isMobile ? 60 : 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{ width: isMobile ? 34 : 42, height: isMobile ? 34 : 42, borderRadius: 10, overflow: 'hidden', border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>
                <img src={LOGO_URL} alt="HamroPets" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <div style={{ fontWeight: 900, fontSize: isMobile ? 16 : 22, color: '#1A1A1A' }}>HamroPets</div>
                <div style={{ fontSize: 9, color: '#58CC02', fontWeight: 800 }}>NEPAL'S PET HOME</div>
              </div>
            </Link>
            <div style={{ display: 'flex', gap: 4, background: '#F3F4F6', borderRadius: 999, padding: 4, border: '1.5px solid #1A1A1A' }}>
              {['en', 'ne'].map(l => (
                <button key={l} onClick={() => setLang(l)} style={{ padding: '5px 12px', borderRadius: 999, border: 'none', background: lang === l ? '#1A1A1A' : 'transparent', color: lang === l ? '#fff' : '#6B7280', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {l === 'en' ? 'EN' : 'ने'}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* PROGRESS */}
        <div style={{ background: '#fff', borderBottom: '2px solid #E5E7EB', padding: isMobile ? '12px 16px' : '14px 28px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1A1A', marginBottom: 8 }}>{progressLabels[step] || ''}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {[1,2,3,4,5,6,7].map(s => (
                <div key={s} style={{ flex: 1, height: 4, borderRadius: 999, background: step >= s ? '#58CC02' : '#E5E7EB', transition: 'background 0.3s' }} />
              ))}
            </div>
          </div>
        </div>

        {/* MAIN */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '24px 16px 60px' : '40px 28px 80px' }}>
          {!isMobile && step >= 1 && step <= 6 ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 48, alignItems: 'start' }}>
              <div style={{ background: '#fff', borderRadius: 20, border: '2px solid #1A1A1A', padding: '32px', boxShadow: '4px 4px 0px #1A1A1A' }}>
                {/* FORM STEPS INLINE */}
                {step === 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div>
                      <label style={labelStyle}>{t('step1_species_label')}</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                        {Object.entries(speciesEmoji).map(([val, emoji]) => (
                          <button key={val} onClick={() => update('species', val)} style={{ padding: '14px', borderRadius: 14, border: `2.5px solid ${form.species === val ? '#58CC02' : '#E5E7EB'}`, background: form.species === val ? '#E8F9ED' : '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, boxShadow: form.species === val ? '3px 3px 0px #166534' : 'none' }}>
                            <span style={{ fontSize: 28 }}>{emoji}</span><span>{val}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step1_name_label')}</label>
                      <input value={form.petName} onChange={e => update('petName', e.target.value)} placeholder={t('step1_name_placeholder')} style={inputStyle} autoFocus />
                    </div>
                    <div>
                   <label style={labelStyle}>{t('step1_age_label')}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <select value={form.petAgeYears} onChange={e => update('petAgeYears', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                        <option value="">{lang === 'ne' ? 'वर्ष छान्नुहोस्' : 'Select years'}</option>
                        {['0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15+'].map(y => (
                          <option key={y} value={y}>{y} {lang === 'ne' ? 'वर्ष' : 'year(s)'}</option>
                        ))}
                      </select>
                      <select value={form.petAgeMonths} onChange={e => update('petAgeMonths', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                        <option value="">{lang === 'ne' ? 'महिना छान्नुहोस्' : 'Select months'}</option>
                        {['0','1','2','3','4','5','6','7','8','9','10','11'].map(m => (
                          <option key={m} value={m}>{m} {lang === 'ne' ? 'महिना' : 'month(s)'}</option>
                        ))}
                      </select>
                    </div>
                    </div>
                    <button onClick={() => { if (!form.species || !form.petName) { alert(lang === 'ne' ? 'कृपया प्रजाति र नाम भर्नुहोस्।' : 'Please select a species and enter a name.'); return } setStep(2) }} style={btnPrimary}>{t('step1_next')}</button>
                  </div>
                )}

                {step === 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ fontSize: 15, color: '#374151', fontWeight: 500, lineHeight: 1.6, padding: '14px', background: '#FFF9E6', borderRadius: 12, border: '1.5px solid #FFD23F' }}>
                      {lang === 'ne' ? `${petName} को फोटो अपलोड गर्दा दत्तककर्ताले उनीहरूलाई तुरुन्त माया गर्छन्। 📸` : `A photo of ${petName} helps adopters fall in love immediately. 📸`}
                    </div>
                    <PhotoGuide lang={lang} isMobile={false} />
                    <div style={{ position: 'relative', border: `3px dashed ${imagePreview ? '#58CC02' : '#1A1A1A'}`, borderRadius: 16, padding: '32px', textAlign: 'center', background: imagePreview ? '#E8F9ED' : '#FAFAFA', cursor: 'pointer' }}>
                      <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
                      {imagePreview ? (
                        <div>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 8 }}>
                            {Array.isArray(imageFile) && imageFile.map((f, i) => (
                              <img key={i} src={URL.createObjectURL(f)} alt={`${petName} ${i+1}`} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #1A1A1A' }} />
                            ))}
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 800, color: '#58CC02', marginBottom: 8 }}>{imageFile.length} {lang === 'ne' ? 'फोटो ✅' : 'photo(s) uploaded ✅'}</div>
                          {imageFile.length < 5 && (
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <input type="file" accept="image/*" onChange={(e) => {
                                const newFiles = Array.from(e.target.files)
                                setImageFile(prev => [...prev, ...newFiles].slice(0, 5))
                              }} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
                              <div style={{ background: '#fff', border: '2px solid #1A1A1A', borderRadius: 10, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                                + {lang === 'ne' ? 'थप फोटो थप्नुहोस्' : 'Add More Photos'} ({imageFile.length}/5)
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontSize: 48, marginBottom: 12 }}>📷</div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#1A1A1A', marginBottom: 4 }}>{t('step2_upload_btn')}</div>
                          <div style={{ fontSize: 13, color: '#9CA3AF' }}>{t('step2_photo_hint')}</div>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setStep(1)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                      <button onClick={() => { if (!imageFile || imageFile.length === 0) { alert(lang === 'ne' ? 'कृपया कम्तिमा एउटा फोटो अपलोड गर्नुहोस्।' : 'Please upload at least one photo to continue.'); return } setStep(3) }} style={{ ...btnPrimary, flex: 2 }}>{t('step2_next')}</button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ fontSize: 15, color: '#374151', fontWeight: 500, lineHeight: 1.7, padding: '16px', background: '#FFF9E6', borderRadius: 14, border: '1.5px solid #FFD23F' }}>
                      {t('step3_reason_intro', petName)}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {Object.entries(translations[lang].step3_reasons).map(([key, label]) => (
                        <button key={key} onClick={() => update('reason', key)} style={{ padding: '14px 16px', borderRadius: 14, border: `2px solid ${form.reason === key ? '#1A1A1A' : '#E5E7EB'}`, background: form.reason === key ? '#F9FAFB' : '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: form.reason === key ? 800 : 500, textAlign: 'left', boxShadow: form.reason === key ? '3px 3px 0px #1A1A1A' : 'none' }}>
                          {label}
                        </button>
                      ))}
                    </div>
                    {form.reason === 'other' && (
                      <textarea rows={3} value={form.reasonOther} onChange={e => update('reasonOther', e.target.value)} placeholder={t('step3_other_placeholder')} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                    )}
                    {form.reason && (
                      <div style={{ background: '#E8F9ED', borderRadius: 12, padding: '14px 16px', border: '1.5px solid #58CC02', fontSize: 14, color: '#166534', fontWeight: 600, lineHeight: 1.6 }}>
                        ❤️ {t('step3_validation', petName)}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setStep(2)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                      <button onClick={() => { if (!form.reason) { alert(lang === 'ne' ? 'कृपया एउटा विकल्प छान्नुहोस्।' : 'Please select a reason.'); return } setStep(4) }} style={{ ...btnPrimary, flex: 2 }}>{t('step3_next')}</button>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={labelStyle}>{t('step4_breed_label')}</label>
                      <input value={form.breed} onChange={e => update('breed', e.target.value)} placeholder={t('step4_breed_placeholder')} style={inputStyle} />
                           <div>
                      <label style={labelStyle}>{lang === 'ne' ? 'लिङ्ग / Gender' : 'Gender'}</label>
                      <div style={{ display: 'flex', gap: 10 }}>
                        {[['Male', lang === 'ne' ? '♂ नर' : '♂ Male'], ['Female', lang === 'ne' ? '♀ मादा' : '♀ Female'], ['Unknown', lang === 'ne' ? 'थाहा छैन' : 'Unknown']].map(([val, label]) => (
                          <button key={val} onClick={() => update('gender', val)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: `2px solid ${form.gender === val ? '#1A1A1A' : '#E5E7EB'}`, background: form.gender === val ? '#1A1A1A' : '#fff', color: form.gender === val ? '#fff' : '#6B7280', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>                                                                                    
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step4_vaccinated_label')}</label>
                      {yesNoButtons('vaccinated', form.vaccinated)}
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step4_neutered_label')}</label>
                      {yesNoButtons('neutered', form.neutered)}
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setStep(3)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                      <button onClick={() => setStep(5)} style={{ ...btnPrimary, flex: 2 }}>{t('step4_next')}</button>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={labelStyle}>{t('step5_children_label', petName)}</label>
                      {yesNoButtons('friendlyChildren', form.friendlyChildren)}
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step5_dogs_label', petName)}</label>
                      {yesNoButtons('friendlyDogs', form.friendlyDogs)}
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step5_potty_label', petName)}</label>
                      {yesNoButtons('pottyTrained', form.pottyTrained)}
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step5_description_label', petName)}</label>
                      <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 6 }}>{t('step5_description_hint')}</div>
                      <textarea rows={3} value={form.description} onChange={e => update('description', e.target.value)} placeholder={t('step5_description_placeholder', petName)} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                    </div>
                    <div>
                      <label style={labelStyle}>{lang === 'ne' ? 'नयाँ घर किन खोज्दै हुनुहुन्छ? (ऐच्छिक)' : 'Additional context (optional)'}</label>
                      <textarea rows={2} value={form.reasonForAdoption} onChange={e => update('reasonForAdoption', e.target.value)} placeholder={lang === 'ne' ? 'थप जानकारी...' : 'Any additional details for adopters...'} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                    </div>
                    {form.description && (
                      <div style={{ background: '#EFF6FF', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#1D4ED8', fontWeight: 600 }}>
                        ✨ {lang === 'ne' ? `${petName} एकदम राम्रो साथी लाग्छ। कोही बाहिर उनीहरूलाई खोज्दैछन्।` : `Sounds like a wonderful companion. Someone out there is looking for exactly this.`}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setStep(4)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                      <button onClick={() => { if (!form.description) { alert(lang === 'ne' ? `कृपया ${petName} को बारेमा एक वाक्य लेख्नुहोस्।` : `Please describe ${petName} in one sentence.`); return } setStep(6) }} style={{ ...btnPrimary, flex: 2 }}>{t('step5_next')}</button>
                    </div>
                  </div>
                )}

                {step === 6 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={labelStyle}>{t('step6_name_label')}</label>
                      <input value={form.ownerName} onChange={e => update('ownerName', e.target.value)} placeholder="Full name" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step6_phone_label')}</label>
                      <input type="tel" value={form.ownerPhone} onChange={e => update('ownerPhone', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                      <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{t('step6_phone_hint')}</div>
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step6_whatsapp_label')}</label>
                      <input type="tel" value={form.ownerWhatsapp} onChange={e => update('ownerWhatsapp', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                      <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{t('step6_whatsapp_hint')}</div>
                    </div>
                    <div>
                      <label style={labelStyle}>{t('step6_email_label')}</label>
                      <input type="email" value={form.ownerEmail} onChange={e => update('ownerEmail', e.target.value)} placeholder="your@email.com" style={inputStyle} />
                    </div>
                    <div>
                     <label style={labelStyle}>{t('step6_address_label')}</label>
                    <select value={form.ownerAddress} onChange={e => update('ownerAddress', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                      <option value="">{lang === 'ne' ? 'क्षेत्र छान्नुहोस्' : 'Select your area'}</option>
                      {[
                        'Kathmandu — Thamel', 'Kathmandu — Naxal', 'Kathmandu — Lazimpat',
                        'Kathmandu — Baluwatar', 'Kathmandu — Baneshwor', 'Kathmandu — Koteshwor',
                        'Kathmandu — Bouddha', 'Kathmandu — Kapan', 'Kathmandu — Maharajgunj',
                        'Kathmandu — Tokha', 'Kathmandu — Sitapaila', 'Kathmandu — Kalanki',
                        'Lalitpur — Jhamsikhel', 'Lalitpur — Kupondole', 'Lalitpur — Patan',
                        'Lalitpur — Sanepa', 'Lalitpur — Jawalakhel', 'Lalitpur — Bhaisepati',
                        'Lalitpur — Imadol', 'Lalitpur — Thaiba', 'Lalitpur — Lubhu',
                        'Bhaktapur — Bhaktapur Durbar', 'Bhaktapur — Suryabinayak', 'Bhaktapur — Thimi',
                        'Outside Valley — Please specify in description',
                      ].map(area => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => setStep(5)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                      <button onClick={() => { if (!form.ownerName || !form.ownerPhone) { alert(lang === 'ne' ? 'कृपया नाम र फोन नम्बर भर्नुहोस्।' : 'Please enter your name and phone number.'); return } goToStep7() }} style={{ ...btnPrimary, flex: 2, background: '#1A1A1A', color: '#FFD23F', boxShadow: '3px 3px 0px #555' }}>
                        {t('step6_next', petName)}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* DESKTOP PREVIEW */}
              <div style={{ position: 'sticky', top: 100 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                  {lang === 'ne' ? `${petName} को प्रोफाइल` : `${petName}'s Profile Preview`}
                </div>
                {previewCard}
                <div style={{ marginTop: 12, fontSize: 12, color: '#9CA3AF', textAlign: 'center', fontStyle: 'italic' }}>
                  {lang === 'ne' ? 'तपाईं भर्दा प्रोफाइल अपडेट हुन्छ' : 'Updates as you fill in details'}
                </div>
              </div>
            </div>
          ) : (
            /* MOBILE OR STEP 7 */
            <div style={{ maxWidth: step === 7 ? 680 : 560, margin: '0 auto', background: step === 7 ? '#F7F4EC' : '#fff', borderRadius: 20, border: step === 7 ? '1px solid #E2E5DE' : '2px solid #1A1A1A', padding: isMobile ? '20px 16px' : '32px', boxShadow: step === 7 ? '0 2px 16px rgba(36,75,56,0.07)' : '4px 4px 0px #1A1A1A' }}>

              {/* MOBILE STEPS */}
              {isMobile && step === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div>
                    <label style={labelStyle}>{t('step1_species_label')}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                      {Object.entries(speciesEmoji).map(([val, emoji]) => (
                        <button key={val} onClick={() => update('species', val)} style={{ padding: '12px', borderRadius: 14, border: `2.5px solid ${form.species === val ? '#58CC02' : '#E5E7EB'}`, background: form.species === val ? '#E8F9ED' : '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, fontWeight: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, boxShadow: form.species === val ? '3px 3px 0px #166534' : 'none' }}>
                          <span style={{ fontSize: 24 }}>{emoji}</span><span>{val}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step1_name_label')}</label>
                    <input value={form.petName} onChange={e => update('petName', e.target.value)} placeholder={t('step1_name_placeholder')} style={inputStyle} />
                  </div>
                  <div>
                   <label style={labelStyle}>{t('step1_age_label')}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <select value={form.petAgeYears} onChange={e => update('petAgeYears', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                        <option value="">{lang === 'ne' ? 'वर्ष छान्नुहोस्' : 'Select years'}</option>
                        {['0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15+'].map(y => (
                          <option key={y} value={y}>{y} {lang === 'ne' ? 'वर्ष' : 'year(s)'}</option>
                        ))}
                      </select>
                      <select value={form.petAgeMonths} onChange={e => update('petAgeMonths', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                        <option value="">{lang === 'ne' ? 'महिना छान्नुहोस्' : 'Select months'}</option>
                        {['0','1','2','3','4','5','6','7','8','9','10','11'].map(m => (
                          <option key={m} value={m}>{m} {lang === 'ne' ? 'महिना' : 'month(s)'}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button onClick={() => { if (!form.species || !form.petName) { alert(lang === 'ne' ? 'कृपया प्रजाति र नाम भर्नुहोस्।' : 'Please select a species and enter a name.'); return } setStep(2) }} style={btnPrimary}>{t('step1_next')}</button>
                </div>
              )}

              {isMobile && step === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div style={{ fontSize: 14, color: '#374151', fontWeight: 500, lineHeight: 1.6, padding: '12px', background: '#FFF9E6', borderRadius: 12, border: '1.5px solid #FFD23F' }}>
                    {lang === 'ne' ? `${petName} को फोटो अपलोड गर्दा दत्तककर्ताले उनीहरूलाई तुरुन्त माया गर्छन्। 📸` : `A photo of ${petName} helps adopters fall in love immediately. 📸`}
                  </div>
                  <PhotoGuide lang={lang} isMobile={true} />
                  <div style={{ position: 'relative', border: `3px dashed ${imagePreview ? '#58CC02' : '#1A1A1A'}`, borderRadius: 16, padding: '24px', textAlign: 'center', background: imagePreview ? '#E8F9ED' : '#FAFAFA', cursor: 'pointer' }}>
                    <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
                    {imagePreview ? (
                      <div>
                        <img src={imagePreview} alt={petName} style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 12, border: '3px solid #1A1A1A', marginBottom: 8 }} />
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#58CC02' }}>{petName} {lang === 'ne' ? 'को फोटो राम्रो छ!' : 'looks great!'} ✅</div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: 40, marginBottom: 8 }}>📷</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: '#1A1A1A' }}>{t('step2_upload_btn')}</div>
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setStep(1)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                    <button onClick={() => { if (!imageFile || imageFile.length === 0) { alert(lang === 'ne' ? 'कृपया कम्तिमा एउटा फोटो अपलोड गर्नुहोस्।' : 'Please upload at least one photo to continue.'); return } setStep(3) }} style={{ ...btnPrimary, flex: 2 }}>{t('step2_next')}</button>
                  </div>
                </div>
              )}

              {isMobile && step === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 14, color: '#374151', fontWeight: 500, lineHeight: 1.7, padding: '14px', background: '#FFF9E6', borderRadius: 12, border: '1.5px solid #FFD23F' }}>
                    {t('step3_reason_intro', petName)}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {Object.entries(translations[lang].step3_reasons).map(([key, label]) => (
                      <button key={key} onClick={() => update('reason', key)} style={{ padding: '12px 14px', borderRadius: 12, border: `2px solid ${form.reason === key ? '#1A1A1A' : '#E5E7EB'}`, background: form.reason === key ? '#F9FAFB' : '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: form.reason === key ? 800 : 500, textAlign: 'left', boxShadow: form.reason === key ? '2px 2px 0px #1A1A1A' : 'none' }}>
                        {label}
                      </button>
                    ))}
                  </div>
                  {form.reason === 'other' && (
                    <textarea rows={3} value={form.reasonOther} onChange={e => update('reasonOther', e.target.value)} placeholder={t('step3_other_placeholder')} style={{ ...inputStyle, resize: 'vertical' }} />
                  )}
                  {form.reason && (
                    <div style={{ background: '#E8F9ED', borderRadius: 12, padding: '12px 14px', border: '1.5px solid #58CC02', fontSize: 13, color: '#166534', fontWeight: 600 }}>
                      ❤️ {t('step3_validation', petName)}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setStep(2)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                    <button onClick={() => { if (!form.reason) { alert(lang === 'ne' ? 'कृपया एउटा विकल्प छान्नुहोस्।' : 'Please select a reason.'); return } setStep(4) }} style={{ ...btnPrimary, flex: 2 }}>{t('step3_next')}</button>
                  </div>
                </div>
              )}

    {isMobile && step === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  
                  {/* Breed Section */}
                  <div>
                    <label style={labelStyle}>{t('step4_breed_label')}</label>
                    <input value={form.breed} onChange={e => update('breed', e.target.value)} placeholder={t('step4_breed_placeholder')} style={inputStyle} />
                  </div>
                  
                  {/* Gender Section */}
                  <div>
                    <label style={labelStyle}>{lang === 'ne' ? 'लिङ्ग / Gender' : 'Gender'}</label>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {[['Male', lang === 'ne' ? '♂ नर' : '♂ Male'], ['Female', lang === 'ne' ? '♀ मादा' : '♀ Female'], ['Unknown', lang === 'ne' ? 'थाहा छैन' : 'Unknown']].map(([val, label]) => (
                        <button key={val} onClick={() => update('gender', val)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: `2px solid ${form.gender === val ? '#1A1A1A' : '#E5E7EB'}`, background: form.gender === val ? '#1A1A1A' : '#fff', color: form.gender === val ? '#fff' : '#6B7280', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit' }}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Vaccinated Section */}
                  <div>
                    <label style={labelStyle}>{t('step4_vaccinated_label')}</label>
                    {yesNoButtons('vaccinated', form.vaccinated)}
                  </div>
                  
                  {/* Neutered Section */}
                  <div>
                    <label style={labelStyle}>{t('step4_neutered_label')}</label>
                    {yesNoButtons('neutered', form.neutered)}
                  </div>
                  
                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setStep(3)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                    <button onClick={() => setStep(5)} style={{ ...btnPrimary, flex: 2 }}>{t('step4_next')}</button>
                  </div>
                  
                </div>
              )}

              {isMobile && step === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={labelStyle}>{t('step5_children_label', petName)}</label>
                    {yesNoButtons('friendlyChildren', form.friendlyChildren)}
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step5_dogs_label', petName)}</label>
                    {yesNoButtons('friendlyDogs', form.friendlyDogs)}
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step5_potty_label', petName)}</label>
                    {yesNoButtons('pottyTrained', form.pottyTrained)}
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step5_description_label', petName)}</label>
                    <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 6 }}>{t('step5_description_hint')}</div>
                    <textarea rows={3} value={form.description} onChange={e => update('description', e.target.value)} placeholder={t('step5_description_placeholder', petName)} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                  </div>
                  {form.description && (
                    <div style={{ background: '#EFF6FF', borderRadius: 12, padding: '12px', fontSize: 13, color: '#1D4ED8', fontWeight: 600 }}>
                      ✨ {lang === 'ne' ? `${petName} एकदम राम्रो साथी लाग्छ।` : `Sounds like a wonderful companion.`}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setStep(4)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                    <button onClick={() => { if (!form.description) { alert(lang === 'ne' ? `कृपया ${petName} को बारेमा एक वाक्य लेख्नुहोस्।` : `Please describe ${petName}.`); return } setStep(6) }} style={{ ...btnPrimary, flex: 2 }}>{t('step5_next')}</button>
                  </div>
                </div>
              )}

              {isMobile && step === 6 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={labelStyle}>{t('step6_name_label')}</label>
                    <input value={form.ownerName} onChange={e => update('ownerName', e.target.value)} placeholder="Full name" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step6_phone_label')}</label>
                    <input type="tel" value={form.ownerPhone} onChange={e => update('ownerPhone', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                    <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{t('step6_phone_hint')}</div>
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step6_whatsapp_label')}</label>
                    <input type="tel" value={form.ownerWhatsapp} onChange={e => update('ownerWhatsapp', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>{t('step6_email_label')}</label>
                    <input type="email" value={form.ownerEmail} onChange={e => update('ownerEmail', e.target.value)} placeholder="your@email.com" style={inputStyle} />
                  </div>
                  <div>
                   <label style={labelStyle}>{t('step6_address_label')}</label>
                    <select value={form.ownerAddress} onChange={e => update('ownerAddress', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                      <option value="">{lang === 'ne' ? 'क्षेत्र छान्नुहोस्' : 'Select your area'}</option>
                      {[
                        'Kathmandu — Thamel', 'Kathmandu — Naxal', 'Kathmandu — Lazimpat',
                        'Kathmandu — Baluwatar', 'Kathmandu — Baneshwor', 'Kathmandu — Koteshwor',
                        'Kathmandu — Bouddha', 'Kathmandu — Kapan', 'Kathmandu — Maharajgunj',
                        'Kathmandu — Tokha', 'Kathmandu — Sitapaila', 'Kathmandu — Kalanki',
                        'Lalitpur — Jhamsikhel', 'Lalitpur — Kupondole', 'Lalitpur — Patan',
                        'Lalitpur — Sanepa', 'Lalitpur — Jawalakhel', 'Lalitpur — Bhaisepati',
                        'Lalitpur — Imadol', 'Lalitpur — Thaiba', 'Lalitpur — Lubhu',
                        'Bhaktapur — Bhaktapur Durbar', 'Bhaktapur — Suryabinayak', 'Bhaktapur — Thimi',
                        'Outside Valley — Please specify in description',
                      ].map(area => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setStep(5)} style={{ ...btnSecondary, flex: 1 }}>{t('back')}</button>
                    <button onClick={() => { if (!form.ownerName || !form.ownerPhone) { alert(lang === 'ne' ? 'कृपया नाम र फोन नम्बर भर्नुहोस्।' : 'Please enter your name and phone.'); return } goToStep7() }} style={{ ...btnPrimary, flex: 2, background: '#1A1A1A', color: '#FFD23F', boxShadow: '3px 3px 0px #555' }}>
                      {t('step6_next', petName)}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 7 — works for both mobile and desktop */}
              {step === 7 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0, background: '#F7F4EC', borderRadius: 16, margin: isMobile ? '-20px -16px' : '-32px', padding: isMobile ? '24px 16px' : '36px 40px' }}>

                  {/* Heading section */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                    {imagePreview && (
                      <div style={{ width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '2px solid #E2E5DE', boxShadow: '0 2px 8px rgba(36,75,56,0.10)' }}>
                        <img src={imagePreview} alt={petName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: isMobile ? 20 : 24, color: '#202923', lineHeight: 1.3 }}>{t('step7_ready', petName)}</div>
                      <div style={{ fontSize: 14, color: '#667067', marginTop: 4, lineHeight: 1.5 }}>{t('step7_launch', petName)}</div>
                    </div>
                  </div>

                  {/* Adaptive pitch callout */}
                  <div style={{ background: '#E4EBDD', borderRadius: 12, padding: '12px 16px', marginBottom: 24, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>💡</span>
                    <div style={{ fontSize: 13, color: '#244B38', fontWeight: 500, lineHeight: 1.6 }}>{getAdaptivePitch(form.reason, petName, lang)}</div>
                  </div>

                  {/* Tier cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {[
                      {
                        id: 'free',
                        label: t('step7_free_label'),
                        desc: `${petName} gets listed on HamroPets.com. People looking to adopt can find them by browsing the site. No extra promotion — the right family has to find them on their own.`,
                        descEn: `${petName}'s profile will be listed on HamroPets.com, where people looking to adopt can find them.`,
                        descNe: `HamroPets.com मा ${petName} को प्रोफाइल राखिन्छ, जहाँ जनावर पाल्न चाहनेले उहाँलाई भेट्टाउन सक्छन्।`,
                        price: 'NPR 0',
                        priceColor: '#244B38',
                      },
                      ...(ENABLE_PRIVATE_CONTACT_TIER ? [{
                        id: 'private',
                        label: lang === 'ne' ? 'प्राइभेट सम्पर्क' : 'Private Contact',
                        price: 'NPR 199',
                        priceColor: '#244B38',
                      }] : []),
                      {
                        id: 'boost',
                        label: t('step7_boost_label'),
                        desc: `${petName} deserves to be seen by more people. Within 24 hours, we'll create a promotional video for ${petName} with Nepali and English voiceovers, then share it across our social media platforms and 7 adoption groups.\n📱 TikTok · 70K views a month\n📸 Instagram · 245K views a month\n👥 Facebook · 90K views a month\n➕ 7 adoption groups · 100K+ combined followers\n🌐 hamropets.com · 45K page views a month`,
                        descEn: `${petName} deserves to be seen by more people. Within 24 hours, we'll create a promotional video for ${petName} with Nepali and English voiceovers, then share it across our social media platforms and 7 adoption groups.`,
                        descNe: `${petName} को कुरा धेरैभन्दा धेरै मानिससम्म पुर्‍याऔँ। २४ घण्टाभित्र हामी नेपाली र अंग्रेजी आवाजसहित ${petName} को प्रचार भिडियो बनाउँछौँ र आफ्ना सामाजिक सञ्जालका साथै ७ वटा दत्तक समूहमा शेयर गर्छौँ।`,
                        price: 'NPR 299',
                        priceColor: '#244B38',
                        badge: lang === 'ne' ? '🌟 उत्कृष्ट छनोट' : '🌟 Best Value',
                        stats: [
                          { platform: 'TikTok', stat: lang === 'ne' ? '७०K मासिक भ्यूज' : '70K views a month' },
                          { platform: 'Instagram', stat: lang === 'ne' ? '२४५K मासिक भ्यूज' : '245K views a month' },
                          { platform: 'Facebook', stat: lang === 'ne' ? '९०K मासिक भ्यूज' : '90K views a month' },
                          { platform: lang === 'ne' ? '७ दत्तक समूह' : '7 adoption groups', stat: lang === 'ne' ? '१ लाख+ फलोअर' : '100K+ combined followers' },
                          { platform: 'hamropets.com', stat: lang === 'ne' ? '४५K मासिक पेज भ्यूज' : '45K page views a month', sub: lang === 'ne' ? '६.५K+ भिजिट · Google Analytics' : '6.5K+ visits · Google Analytics' },
                        ],
                        statsNote: lang === 'ne' ? 'पछिल्लो ३० दिन · हाम्रो आफ्नै Insights र Google Analytics बाट' : 'Last 30 days · from our own Insights and Google Analytics',
                      },
                      {
                        id: 'shield',
                        label: t('step7_shield_label'),
                        desc: `Everything in Social Boost, plus extra help when you need it most. We publish ${petName}'s adoption appeal within 2 hours. ${petName} stays pinned at the top of our homepage as Super Urgent for 14 days. Your phone number stays private. We handle calls and inquiries, shortlist 2–3 suitable families, and consult you before any decision. You focus on ${petName}. We'll help you find the right family.`,
                        descEn: `Everything in Social Boost, plus extra help when you need it most.\n\nWe publish ${petName}'s adoption appeal within 2 hours. ${petName} stays pinned at the top of our homepage as Super Urgent for 14 days.\n\nYour phone number stays private. We handle calls and inquiries, shortlist 2–3 suitable families, and consult you before any decision.\n\nYou focus on ${petName}. We'll help you find the right family.`,
                        descNe: `Social Boost का सबै सुविधा, साथै तपाईंलाई अझ बढी सहयोग।\n\nहामी २ घण्टाभित्र ${petName} को दत्तक अपील पोस्ट गर्छौँ। ${petName} को प्रोफाइल १४ दिनसम्म हाम्रो होमपेजको सबैभन्दा माथि Super Urgent भनेर राखिन्छ।\n\nतपाईंको फोन नम्बर गोप्य रहन्छ। फोन र सोधपुछ हामी सम्हाल्छौँ, २–३ वटा उपयुक्त परिवार छान्छौँ र निर्णय गर्नुअघि तपाईंसँग सल्लाह गर्छौँ।\n\n${petName} को ख्याल तपाईं राख्नुस्, सही परिवार खोज्न हामी साथ दिन्छौँ।`,
                        price: 'NPR 599',
                        priceColor: '#244B38',
                        benefits: lang === 'ne'
                          ? ['२ घण्टाभित्र पोस्ट', '१४ दिन होमपेज पिन', 'फोन नम्बर गोप्य', 'फोन र सोधपुछ व्यवस्थापन', '२–३ परिवार छनोट', 'निर्णयमा सल्लाह']
                          : ['Posted within 2 hours', 'Homepage pinned for 14 days', 'Your phone stays private', 'Calls & inquiries handled for you', '2–3 suitable families shortlisted', 'Consultation before any decision'],
                      },
                    ].map(tier => {
                      const isSelected = boostTier === tier.id || (tier.id === 'boost' && boostTier === 'boost_private')
                      const isBoost = tier.id === 'boost'
                      const isShield = tier.id === 'shield'
                      const isPrivate = tier.id === 'private'
                      // Boost gets a sage tint when selected OR when it's the recommended option
                      const cardBg = isSelected
                        ? (isBoost ? '#EDF4E8' : '#F2F7F0')
                        : (isBoost ? '#F5FAF2' : '#FFFFFF')
                      const cardBorder = isSelected
                        ? (isBoost ? '#244B38' : '#244B38')
                        : (isBoost ? '#B8D4B0' : '#E2E5DE')
                      return (
                        <div
                          key={tier.id}
                          onClick={() => setBoostTier(tier.id === 'boost' && boostTier === 'boost_private' ? 'boost_private' : tier.id)}
                          role="radio"
                          aria-checked={isSelected}
                          tabIndex={0}
                          onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && setBoostTier(tier.id === 'boost' && boostTier === 'boost_private' ? 'boost_private' : tier.id)}
                          style={{
                            background: cardBg,
                            borderRadius: 16,
                            padding: isMobile ? '16px' : '20px 24px',
                            border: `${isBoost ? '2px' : '1.5px'} solid ${cardBorder}`,
                            cursor: 'pointer',
                            boxShadow: isSelected ? '0 4px 16px rgba(36,75,56,0.12)' : isBoost ? '0 2px 8px rgba(36,75,56,0.07)' : '0 1px 4px rgba(36,75,56,0.04)',
                            position: 'relative',
                            transition: 'all 0.18s ease',
                            outline: 'none',
                            marginTop: isBoost ? 8 : 0,
                          }}
                        >
                          {/* Best Value badge */}
                          {tier.badge && (
                            <div style={{
                              position: 'absolute', top: -12, left: 18,
                              background: '#244B38', color: '#F7F4EC',
                              fontSize: 11, fontWeight: 700,
                              padding: '3px 14px', borderRadius: 999,
                              letterSpacing: 0.3,
                            }}>
                              {tier.badge}
                            </div>
                          )}

                          {/* Card header */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {/* Tier illustration */}
                              {isPrivate ? (
                                <div style={{ width: isMobile ? 44 : 52, height: isMobile ? 44 : 52, flexShrink: 0, borderRadius: 12, background: '#E4EBDD', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>🔒</div>
                              ) : (
                              <img
                                src={
                                  tier.id === 'free'
                                    ? 'https://media.hamropets.com/Payment%20tier%20logo/community.png'
                                    : tier.id === 'boost'
                                    ? 'https://media.hamropets.com/Payment%20tier%20logo/social.png'
                                    : 'https://media.hamropets.com/Payment%20tier%20logo/Priority.png'
                                }
                                alt={tier.id === 'free' ? 'Community' : tier.id === 'boost' ? 'Social Boost' : 'Priority Shield'}
                                style={{ width: isMobile ? 44 : 52, height: isMobile ? 44 : 52, flexShrink: 0, objectFit: 'contain' }}
                              />
                              )}
                              <span style={{ fontWeight: 700, fontSize: 15, color: '#202923' }}>{tier.label}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span style={{ fontWeight: 700, fontSize: 15, color: '#244B38' }}>{tier.price}</span>
                              <div style={{
                                width: 20, height: 20, borderRadius: '50%',
                                border: `2px solid ${isSelected ? '#244B38' : '#C4C9BF'}`,
                                background: isSelected ? '#244B38' : '#fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                              }}>
                                {isSelected && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                              </div>
                            </div>
                          </div>

                          {/* Boost card */}
                          {isPrivate ? (
                            // Private Contact: step-by-step, English and Nepali, written for first-time readers
                            <div>
                              <div style={{ fontSize: 14, color: '#202923', fontWeight: 700, lineHeight: 1.6, marginBottom: 2 }}>
                                Your phone number stays hidden. Nobody can call you directly.
                              </div>
                              <div style={{ fontSize: 14, color: '#202923', fontWeight: 700, lineHeight: 1.7, marginBottom: 10 }}>
                                तपाईंको फोन नम्बर गोप्य रहन्छ। कसैले सीधै फोन गर्न सक्दैन।
                              </div>
                              <div style={{ background: '#FFF4E5', border: '1px solid #E9B96E', borderRadius: 10, padding: '10px 12px', marginBottom: 14 }}>
                                <div style={{ fontSize: 13, color: '#92400E', fontWeight: 700, lineHeight: 1.6 }}>
                                  Protect yourself from unwanted calls: spam and people who are not serious.
                                </div>
                                <div style={{ fontSize: 13, color: '#92400E', fontWeight: 700, lineHeight: 1.7, marginBottom: 6 }}>
                                  अनावश्यक फोनबाट आफूलाई जोगाउनुहोस्: स्प्याम र गम्भीर नभएका मानिसबाट।
                                </div>
                                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>
                                  When your number is public, anyone can call you. That includes spammers and people who are not serious, sometimes again and again.
                                </div>
                                <div style={{ fontSize: 13, color: '#4A5A4D', lineHeight: 1.7 }}>
                                  नम्बर सार्वजनिक भएपछि जो कोहीले फोन गर्न सक्छ। स्प्यामर र गम्भीर नभएका मानिसले पनि, कहिलेकाहीँ बारम्बार।
                                </div>
                              </div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: '#667067', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 8 }}>
                                {lang === 'ne' ? 'यसरी काम गर्छ' : 'How it works'} / यसरी काम गर्छ
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {[
                                  ['Your phone and WhatsApp number are NOT shown on the page.', 'तपाईंको फोन र WhatsApp नम्बर पेजमा देखिँदैन।'],
                                  [`People who want ${petName} fill out a short form instead.`, `${petName} लिन चाहनेले सानो फारम भर्छन्।`],
                                  ['We read every form and pick the best 3 families.', 'हामी सबै फारम पढेर सबैभन्दा राम्रा ३ परिवार छान्छौं।'],
                                  ['We send you those 3 families. You choose one.', 'ती ३ परिवारको विवरण हामी तपाईंलाई पठाउँछौं। तपाईं एक जना छान्नुहोस्।'],
                                  ['Only the family you choose gets your phone number.', 'तपाईंले छानेको परिवारलाई मात्र तपाईंको फोन नम्बर दिइन्छ।'],
                                ].map(([en, ne], i) => (
                                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#244B38', color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
                                    <div>
                                      <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>{en}</div>
                                      <div style={{ fontSize: 13, color: '#4A5A4D', lineHeight: 1.6 }}>{ne}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <div style={{ marginTop: 12, background: '#FFFFFF', border: '1px solid #D4E8CC', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: '#374151', lineHeight: 1.6 }}>
                                Good for you if you do not want many phone calls.<br />
                                धेरै फोन आउन नचाहनुहुन्छ भने यो तपाईंका लागि राम्रो हो।
                              </div>
                            </div>
                          ) : isBoost ? (
                            <div>
                              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, marginBottom: 6 }}>{tier.descEn}</div>
                              <div style={{ fontSize: 13, color: '#4A5A4D', lineHeight: 1.7, marginBottom: 10 }}>{tier.descNe}</div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                                {tier.stats.map((s, i) => {
                                  const isTikTok = s.platform === 'TikTok'
                                  const isInsta = s.platform === 'Instagram'
                                  const isFB = s.platform === 'Facebook'
                                  const isSite = s.platform === 'hamropets.com'
                                  const isCommunity = !isTikTok && !isInsta && !isFB && !isSite
                                  const iconSrc = isTikTok
                                    ? 'https://cdn.simpleicons.org/tiktok/000000'
                                    : isInsta
                                    ? 'https://cdn.simpleicons.org/instagram/E4405F'
                                    : isFB
                                    ? 'https://cdn.simpleicons.org/facebook/1877F2'
                                    : null
                                  return (
                                    <div key={i} style={{ background: '#FFFFFF', borderRadius: 10, padding: '8px 10px', border: '1px solid #D4E8CC', gridColumn: isSite ? '1 / -1' : undefined }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                                        {iconSrc && (
                                          <img src={iconSrc} width="13" height="13" alt="" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }} />
                                        )}
                                        {isSite && (
                                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#244B38" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                                            <circle cx="12" cy="12" r="9" />
                                            <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
                                          </svg>
                                        )}
                                        {isCommunity && (
                                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                                            <circle cx="9" cy="7" r="3.5" fill="#244B38"/>
                                            <circle cx="17" cy="8" r="2.5" fill="#244B38" opacity="0.6"/>
                                            <path d="M2 19c0-3.87 3.13-7 7-7s7 3.13 7 7H2z" fill="#244B38"/>
                                            <path d="M17 12c2.21 0 4 1.79 4 4v3h-4.5c.32-.62.5-1.29.5-2 0-1.85-.9-3.49-2.29-4.51A4.95 4.95 0 0 1 17 12z" fill="#244B38" opacity="0.6"/>
                                          </svg>
                                        )}
                                        <span style={{ fontSize: 11, color: '#667067', fontWeight: 500 }}>{s.platform}</span>
                                      </div>
                                      <div style={{ fontSize: 13, color: '#202923', fontWeight: 700 }}>{s.stat}</div>
                                      {s.sub && <div style={{ fontSize: 11, color: '#667067', fontWeight: 500, marginTop: 2 }}>{s.sub}</div>}
                                    </div>
                                  )
                                })}
                              </div>
                              {tier.statsNote && <div style={{ marginTop: 8, fontSize: 11, color: '#667067', lineHeight: 1.5 }}>{tier.statsNote}</div>}
                              {/* Optional add-on */}
                              <div
                                onClick={e => e.stopPropagation()}
                                style={{ marginTop: 14, background: boostTier === 'boost_private' ? '#EDF4E8' : '#FFFFFF', border: `1.5px solid ${boostTier === 'boost_private' ? '#244B38' : '#D4E8CC'}`, borderRadius: 12, padding: '12px 14px' }}
                              >
                                <div style={{ fontSize: 11, fontWeight: 700, color: '#667067', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 8 }}>
                                  Add-on (optional) / थप सुविधा (ऐच्छिक)
                                </div>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={boostTier === 'boost_private'}
                                    onChange={e => setBoostTier(e.target.checked ? 'boost_private' : 'boost')}
                                    style={{ width: 18, height: 18, accentColor: '#244B38', marginTop: 2, flexShrink: 0 }}
                                  />
                                  <span style={{ flex: 1 }}>
                                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontWeight: 700, fontSize: 14, color: '#202923' }}>
                                      <span>🔒 Private Contact</span>
                                      <span style={{ color: '#244B38' }}>{lang === 'ne' ? '+ NPR ५०' : '+ NPR 50'}</span>
                                    </span>
                                    <span style={{ display: 'block', fontSize: 13, color: '#374151', lineHeight: 1.6, marginTop: 4 }}>
                                      Your phone number stays hidden. Nobody can call you directly. Protect yourself from unwanted calls (spam or people who are not serious).
                                    </span>
                                    <span style={{ display: 'block', fontSize: 13, color: '#4A5A4D', lineHeight: 1.7, marginTop: 2 }}>
                                      तपाईंको फोन नम्बर गोप्य रहन्छ। कसैले सीधै फोन गर्न सक्दैन। अनावश्यक फोन (स्प्याम वा गम्भीर नभएका मानिस) बाट आफूलाई जोगाउनुहोस्।
                                    </span>
                                  </span>
                                </label>
                              </div>
                            </div>
                          ) : isShield ? (
                            // Shield: compact — checklist only, Nepali label per item
                            <div>
                              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, marginBottom: 10 }}>
                                {lang === 'ne'
                                  ? `Social Boost + प्राइभेट सम्पर्क, साथै ${petName} को लागि अझ बढी व्यक्तिगत सहयोग:`
                                  : `Social Boost + Private Contact, plus hands-on support for ${petName}:`}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                {tier.benefits.map((b, i) => (
                                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                                      <circle cx="8" cy="8" r="8" fill="#E4EBDD" />
                                      <path d="M4.5 8l2.5 2.5 4.5-5" stroke="#244B38" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>{b}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            // Free tier
                            <div>
                              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{tier.descEn}</div>
                              <div style={{ fontSize: 13, color: '#4A5A4D', marginTop: 5, lineHeight: 1.6 }}>{tier.descNe}</div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Payment block */}
                  {boostTier !== 'free' && (
                    <div style={{ background: '#FBF3E3', borderRadius: 12, padding: '16px 18px', border: '1px solid #E9B96E', marginBottom: 20 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#202923', marginBottom: 8 }}>💳 {lang === 'ne' ? 'भुक्तानी' : 'Payment'}</div>
                      <div style={{ fontSize: 13, color: '#374151', lineHeight: 2 }}>
                        {lang === 'ne' ? 'रकम' : 'Amount'}: <strong>{TIERS[boostTier]?.price}</strong><br />
                        eSewa / Khalti: <strong>9851405178</strong><br />
                        WhatsApp: <strong>9851405178</strong><br />
                        <span style={{ fontSize: 12, color: '#667067' }}>{lang === 'ne' ? 'भुक्तानी पछि screenshot पठाउनुहोस्। हामी २-४ घण्टाभित्र activate गर्छौं।' : 'Send payment screenshot to WhatsApp. We activate within 2-4 hours.'}</span>
                      </div>
                    </div>
                  )}

                  {/* Public phone notice (free and Social Boost show the phone number on the page) */}
                  {(boostTier === 'free' || boostTier === 'boost') && (
                    <div style={{ background: '#FFF4E5', borderRadius: 14, padding: '16px 18px', border: '1.5px solid #E9B96E', marginBottom: 12 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#92400E', marginBottom: 8 }}>
                        ⚠️ Your phone number will be public / तपाईंको फोन नम्बर सार्वजनिक हुन्छ
                      </div>
                      <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, marginBottom: 4 }}>
                        Your phone number will be shown to everyone on {petName}'s page. Anyone can call or WhatsApp you. Some owners get many calls, even after saying no.
                        {ENABLE_PRIVATE_CONTACT_TIER ? ' If you do not want this, choose Private Contact (NPR 199).' : ' If you do not want this, choose Priority Shield (NPR 599) to keep your number private.'}
                      </div>
                      <div style={{ fontSize: 13, color: '#4A5A4D', lineHeight: 1.8, marginBottom: 12 }}>
                        {petName} को पेजमा तपाईंको फोन नम्बर सबैले देख्छन्। जो कोहीले फोन वा WhatsApp गर्न सक्छन्। केही मालिकलाई 'नाइँ' भनेपछि पनि धेरै फोन आउँछ।
                        {ENABLE_PRIVATE_CONTACT_TIER ? ' यो चाहनुहुन्न भने प्राइभेट सम्पर्क (NPR १९९) छान्नुहोस्।' : ' यो चाहनुहुन्न भने नम्बर गोप्य राख्न प्रायोरिटी शिल्ड (NPR ५९९) छान्नुहोस्।'}
                      </div>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                        <input type="checkbox" checked={form.agreePublicPhone} onChange={e => update('agreePublicPhone', e.target.checked)} style={{ width: 18, height: 18, accentColor: '#244B38', marginTop: 2, flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, fontWeight: 600 }}>
                          I understand my phone number will be public. / मेरो फोन नम्बर सार्वजनिक हुन्छ भन्ने मैले बुझेँ।
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Terms & consent */}
                  <div style={{ background: '#FFFFFF', borderRadius: 14, padding: '16px 18px', border: '1px solid #E2E5DE', marginBottom: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#202923', marginBottom: 10 }}>{t('terms_title')}</div>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginBottom: 10 }}>
                      <input type="checkbox" checked={form.agreeTerms} onChange={e => update('agreeTerms', e.target.checked)} style={{ width: 18, height: 18, accentColor: '#244B38', marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{t('terms_free')} — {t('terms_agree')}</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.agreeContact} onChange={e => update('agreeContact', e.target.checked)} style={{ width: 18, height: 18, accentColor: '#244B38', marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{t('terms_contact')} ✅</span>
                    </label>
                  </div>

                  {/* Comparison link + reassurance in one row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 6 }}>
                    <div style={{ fontSize: 12, color: '#667067' }}>{t('step7_reassurance')}</div>
                    <a href="https://hamropets.vercel.app/boost-tiers" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#244B38', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3, flexShrink: 0 }}>
                      {lang === 'ne' ? 'पूर्ण तुलना →' : 'Compare tiers →'}
                    </a>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
                    <button
                      onClick={() => setStep(6)}
                      style={{
                        flex: isMobile ? '1 1 100%' : '0 0 auto',
                        minWidth: 90,
                        background: '#FFFFFF', color: '#202923',
                        padding: '14px 20px', borderRadius: 12,
                        border: '1.5px solid #C4C9BF',
                        fontSize: 14, fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'inherit',
                        transition: 'border-color 0.15s',
                      }}
                    >
                      {t('back')}
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      style={{
                        flex: 1,
                        background: submitting ? '#667067' : '#244B38',
                        color: '#FFFFFF',
                        padding: '14px 20px', borderRadius: 12,
                        border: 'none',
                        fontSize: 15, fontWeight: 700,
                        cursor: submitting ? 'not-allowed' : 'pointer',
                        fontFamily: 'inherit',
                        boxShadow: submitting ? 'none' : '0 6px 18px rgba(36,75,56,0.28)',
                        opacity: submitting ? 0.7 : 1,
                        transition: 'all 0.15s',
                        letterSpacing: 0.1,
                      }}
                    >
                      {submitting
                        ? t('submitting')
                        : boostTier === 'free'
                          ? (lang === 'ne' ? `${petName} को प्रोफाइल प्रकाशित गर्नुहोस् — निःशुल्क` : `Publish ${petName}'s Profile — Free`)
                          : lang === 'ne'
                            ? `${TIERS[boostTier].name} सक्रिय गर्नुहोस् — ${TIERS[boostTier].priceNe}`
                            : `Activate ${TIERS[boostTier].name} — ${TIERS[boostTier].price}`
                      }
                    </button>
                  </div>

                  {/* Downgrade link */}
                  {boostTier !== 'free' && (
                    <button
                      onClick={() => setBoostTier('free')}
                      style={{
                        background: 'none', border: 'none',
                        color: '#9CA3AF', fontSize: 13,
                        cursor: 'pointer', fontFamily: 'inherit',
                        textDecoration: 'underline', textAlign: 'center', width: '100%',
                        marginTop: 10,
                      }}
                    >
                      {t('step7_continue_free')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
