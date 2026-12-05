import type { LanguageCode } from '../types';

export interface StepGuideInfo {
  stepNumber: number;
  badge: string;
  title: string;
  explanation: string;
  scientificInsight: string;
  actionPrompt: string;
}

export const LIVE_STEP_GUIDES: Record<string, Record<LanguageCode, StepGuideInfo[]>> = {
  exp_photosynthesis: {
    en: [
      {
        stepNumber: 1,
        badge: 'Step 1: Aquatic Plant & CO₂ Setup',
        title: 'Submerging Elodea Sprig in Bicarbonate Solution',
        explanation: 'We place freshly cut Elodea (Hydrilla) aquatic plant sprigs under an inverted glass funnel inside the beaker. Sodium bicarbonate (NaHCO₃) is dissolved in the water.',
        scientificInsight: 'Dissolved NaHCO₃ dissociates into sodium and bicarbonate ions, releasing dissolved Carbon Dioxide (CO₂) in water, which is the necessary inorganic substrate for the Calvin Cycle.',
        actionPrompt: 'Adjust the NaHCO₃ concentration slider (0.5% - 2.0%) and observe the ready status before turning on the illuminator.',
      },
      {
        stepNumber: 2,
        badge: 'Step 2: Optical Bench & Light Spectrum',
        title: 'Positioning Illuminator Distance & Color Filter',
        explanation: 'The lamp is placed at a known metric distance (10 cm to 80 cm) along the optical track. Color wavelength filters (White, Red, Blue, Green) can be inserted.',
        scientificInsight: 'Light intensity follows the Inverse Square Law: I ∝ 1/d². Chlorophyll-a and Chlorophyll-b have strong absorption peaks in the Blue (430-450nm) and Red (650-680nm) spectrum, but reflect Green (520nm) light.',
        actionPrompt: 'Slide the distance slider or choose Red/Blue/Green filters to see how the bubble generation rate responds in real time.',
      },
      {
        stepNumber: 3,
        badge: 'Step 3: Thermal & Acclimatization Buffer',
        title: 'Equilibrating Cellular Photosystem Kinetics',
        explanation: 'When changing light intensity or spectrum, plant cells require a brief stabilization period for photosynthetic enzymes and electron transport chains to reach steady state.',
        scientificInsight: 'Enzyme-driven dark reactions (RuBisCO) are temperature sensitive. A water buffer absorbs lamp heat to keep bath temperature steady at optimal ~22°C - 28°C.',
        actionPrompt: 'Click "Start 15s Stabilization" or proceed once the photosystem has stabilized to equilibrium.',
      },
      {
        stepNumber: 4,
        badge: 'Step 4: 60-Second Timed Oxygen Assay',
        title: 'Counting Oxygen Gas Bubbles & Measuring Gas Volume',
        explanation: 'A graduated test tube inverted over the funnel stem captures rising bubbles. Each bubble released from the cut stem represents photolytically generated Oxygen gas (O₂).',
        scientificInsight: 'Photolysis of water (2H₂O → 4H⁺ + 4e⁻ + O₂↑) in the Thylakoids releases molecular oxygen. The bubble count per minute directly quantifies the photochemical rate of photosynthesis.',
        actionPrompt: 'Click "Start 60s Assay" to measure bubbles produced, then click "Record in Notebook" to save trial data.',
      },
    ],
    hi: [
      {
        stepNumber: 1,
        badge: 'चरण 1: जलीय पादप एवं CO₂ माध्यम',
        title: 'इलोडिया (Hydrilla) पौधे को बाइकार्बोनेट घोल में स्थापित करना',
        explanation: 'ताजा कटी हुई इलोडिया की शाखा को उल्टी कीप (funnel) के नीचे बीकर में रखा गया है। जल में सोडियम बाइकार्बोनेट (NaHCO₃) घोला जाता है।',
        scientificInsight: 'घुलित NaHCO₃ जल में CO₂ मुक्त करता है, जो प्रकाश संश्लेषण (केल्विन चक्र) के लिए आवश्यक कच्चा माल (substrate) प्रदान करता है।',
        actionPrompt: 'NaHCO₃ की सांद्रता (0.5% - 2.0%) सेट करें और अगले चरण पर जाएं।',
      },
      {
        stepNumber: 2,
        badge: 'चरण 2: प्रकाश स्रोत व रंगीन फ़िल्टर समायोजन',
        title: 'लैम्प की दूरी एवं स्पेक्ट्रम तरंगदैर्घ्य चुनना',
        explanation: 'लैम्प को 10 सेमी से 80 सेमी की दूरी पर रखा जाता है। आवश्यकतानुसार श्वेत, लाल, नीला या हरा फ़िल्टर लगाया जा सकता है।',
        scientificInsight: 'प्रकाश की तीव्रता व्युत्क्रम वर्ग नियम (I ∝ 1/d²) का पालन करती है। क्लोरोफिल लाल व नीले प्रकाश को तीव्रता से अवशोषित करता है, जबकि हरे प्रकाश को परावर्तित करता है।',
        actionPrompt: 'लैम्प की दूरी बदलें या फ़िल्टर चुनें और देखें कि बुलबुलों की गति कैसे बदलती है।',
      },
      {
        stepNumber: 3,
        badge: 'चरण 3: तापीय संतुलन एवं स्थिरीकरण',
        title: 'प्रकाश-तंत्र (Photosystem) को स्थिर करना',
        explanation: 'प्रकाश या फ़िल्टर बदलने पर पादप कोशिकाओं के एन्जाइमों को नई दर पर स्थिर होने के लिए 15-30 सेकंड का समय चाहिए।',
        scientificInsight: 'जल का आवरण लैम्प की गर्मी को सोखता है ताकि तापमान 22°C-28°C पर स्थिर रहे और एन्जाइम निष्क्रिय न हों।',
        actionPrompt: 'स्थिरीकरण के बाद 60 सेकंड की गिनती शुरू करने के लिए तैयार रहें।',
      },
      {
        stepNumber: 4,
        badge: 'चरण 4: 60 सेकंड ऑक्सीजन बुलबुला मापन',
        title: 'ऑक्सीजन बुलबुलों की गिनती एवं गैस आयतन मापन',
        explanation: 'कीप की नली पर उल्टी परखनली में निकलने वाले बुलबुले इकट्ठे होते हैं। कटे तने से निकलने वाला प्रत्येक बुलबुला ऑक्सीजन (O₂) गैस है।',
        scientificInsight: 'जल के प्रकाश-अपघटन (2H₂O → 4H⁺ + 4e⁻ + O₂↑) से मुक्त ऑक्सीजन प्रकाश संश्लेषण की वास्तविक दर को दर्शाती है।',
        actionPrompt: '"60s मापन शुरू करें" पर क्लिक करें और पूरा होने पर "नोटबुक में दर्ज करें" दबाएं।',
      },
    ],
    

bn: [
  {
    stepNumber: 1,
    badge: 'ধাপ ১: জলজ উদ্ভিদ ও দ্রবণ প্রস্তুতি',
    title: 'ইলোডিয়া উদ্ভিদকে বাইকার্বনেট দ্রবণে স্থাপন',
    explanation: 'একটি বিকারে সোডিয়াম বাইকার্বনেট (NaHCO₃) দ্রবণ প্রস্তুত করুন। ইলোডিয়া উদ্ভিদকে উল্টানো কাচের ফানেলের নিচে এমনভাবে রাখুন যাতে কাটা ডাঁটার অংশটি উপরের দিকে থাকে।',
    scientificInsight: 'সোডিয়াম বাইকার্বনেট দ্রবীভূত কার্বনের উৎস হিসেবে কাজ করে। উদ্ভিদ সালোকসংশ্লেষণের সময় এই অজৈব কার্বন ব্যবহার করে খাদ্য তৈরি করে।',
    actionPrompt: 'উদ্ভিদ ও দ্রবণের ব্যবস্থা পরীক্ষা করে পরবর্তী ধাপের জন্য প্রস্তুত হন।'
  },
  {
    stepNumber: 2,
    badge: 'ধাপ ২: আলোর দূরত্ব ও রঙ নির্বাচন',
    title: 'আলোর তীব্রতা ও তরঙ্গদৈর্ঘ্যের প্রভাব পর্যবেক্ষণ',
    explanation: 'বাতিকে নির্দিষ্ট দূরত্বে রাখুন এবং সাদা, লাল, নীল অথবা সবুজ ফিল্টার নির্বাচন করুন। প্রতিটি অবস্থায় উদ্ভিদের বুদবুদ উৎপাদনের পরিবর্তন পর্যবেক্ষণ করুন।',
    scientificInsight: 'আদর্শ বিন্দু আলোর ক্ষেত্রে আলোর তীব্রতা দূরত্বের বর্গের ব্যস্তানুপাতিক (I ∝ 1/d²)। ক্লোরোফিল সাধারণত লাল ও নীল আলো বেশি শোষণ করে।',
    actionPrompt: 'দূরত্ব ও আলোর রঙ পরিবর্তন করে পর্যবেক্ষণ করুন।'
  },
  {
    stepNumber: 3,
    badge: 'ধাপ ৩: তাপমাত্রা স্থিতিশীলকরণ',
    title: 'পরীক্ষার পরিবেশ নিয়ন্ত্রণ',
    explanation: 'আলোর দূরত্ব বা রঙ পরিবর্তনের পর নির্দিষ্ট সময় অপেক্ষা করুন, যাতে উদ্ভিদ নতুন অবস্থার সঙ্গে সামঞ্জস্য স্থাপন করতে পারে।',
    scientificInsight: 'সালোকসংশ্লেষণের এনজাইমগুলির কার্যকারিতা তাপমাত্রার ওপর নির্ভরশীল। তাই তুলনামূলক পরীক্ষায় তাপমাত্রা অপরিবর্তিত রাখা জরুরি।',
    actionPrompt: 'তাপমাত্রা স্থিতিশীল হলে পর্যবেক্ষণ শুরু করুন।'
  },
  {
    stepNumber: 4,
    badge: 'ধাপ ৪: ৬০ সেকেন্ডের বুদবুদ গণনা',
    title: 'অক্সিজেন নির্গমনের আনুমানিক হার পর্যবেক্ষণ',
    explanation: '৬০ সেকেন্ডের টাইমার চালু করুন এবং উদ্ভিদ থেকে নির্গত বুদবুদের সংখ্যা গণনা করুন। বিভিন্ন আলোর অবস্থায় প্রাপ্ত সংখ্যা তুলনা করুন।',
    scientificInsight: 'সালোকসংশ্লেষণের আলোক-নির্ভর পর্যায়ে জলের আলোক-বিশ্লেষণের মাধ্যমে অক্সিজেন উৎপন্ন হয়। বুদবুদের সংখ্যা সালোকসংশ্লেষণের হারের একটি আনুমানিক নির্দেশক, সরাসরি অক্সিজেনের আয়তন নয়।',
    actionPrompt: '৬০ সেকেন্ডের পর্যবেক্ষণ সম্পন্ন করে বুদবুদের সংখ্যা নোটবুকে সংরক্ষণ করুন।'
  }
],


    mr: [
      {
        stepNumber: 1,
        badge: 'टप्पा १: वनस्पती व CO₂ द्रावण मांडणी',
        title: 'इलोडिया वनस्पती बायकार्बोनेट द्रावणात ठेवणे',
        explanation: 'उलट्या नरसाळ्याखाली इलोडिया वनस्पती ठेवून पाण्यात NaHCO₃ विरघळवले जाते.',
        scientificInsight: 'NaHCO₃ मुळे वनस्पतीला प्रकाशसंश्लेषणासाठी आवश्यक कार्बन डायऑक्साइड (CO₂) मिळतो.',
        actionPrompt: 'NaHCO₃ चे प्रमाण निश्चित करा आणि पुढील टप्प्यावर जा.',
      },
      {
        stepNumber: 2,
        badge: 'टप्पा २: प्रकाशाचे अंतर व रंगीत फिल्टर',
        title: 'दिव्याचे अंतर व प्रकाशाचा रंग ठरवणे',
        explanation: 'दिवा १० ते ८० सेमी अंतरावर ठेवा. लाल, निळा किंवा हिरवा फिल्टर निवडा.',
        scientificInsight: 'प्रकाशाची तीव्रता I ∝ 1/d² असते. लाल व निळ्या प्रकाशात प्रकाशसंश्लेषण सर्वाधिक होते.',
        actionPrompt: 'दिव्याचे अंतर बदलून बुडबुड्यांचा वेग तपासा.',
      },
      {
        stepNumber: 3,
        badge: 'टप्पा ३: तापमान स्थिरीकरण',
        title: 'जैविक प्रक्रियेचे स्थिरीकरण',
        explanation: 'बदलांनंतर प्रक्रियेचा दर स्थिर होण्यासाठी १५ सेकंद थांबा.',
        scientificInsight: 'पाण्याचे तापमान २२°C ते २८°C दरम्यान स्थिर राहणे आवश्यक आहे.',
        actionPrompt: 'स्थिर झाल्यानंतर ६० सेकंदांची मोजणी सुरू करा.',
      },
      {
        stepNumber: 4,
        badge: 'टप्पा ४: ६० सेकंदात ऑक्सिजन बुडबुडे मोजणे',
        title: 'ऑक्सिजन वायूचे मोजमाप',
        explanation: 'उलट्या परीक्षानळीत गोळा होणारे बुडबुडे म्हणजे वनस्पतीतून बाहेर पडणारा ऑक्सिजन (O₂) वायू आहे.',
        scientificInsight: 'पाण्याच्या प्रकाश-विघटनातून (Photolysis) ऑक्सिजन तयार होतो.',
        actionPrompt: '"६० सेकंद मोजणी" सुरू करा व नोंदी वहीत साठवा.',
      },
    ],
    ta: [
      {
        stepNumber: 1,
        badge: 'படி 1: நீர்வாழ் தாவரம் & CO₂ அமைப்பு',
        title: 'எலோடியா தாவரத்தை பைகார்பனேட் கரைசலில் அமைத்தல்',
        explanation: 'தலைகீழான புனலின் கீழ் எலோடியா தண்டு வைக்கப்பட்டு, நீரில் சோடியம் பைகார்பனேட் (NaHCO₃) கரைக்கப்படுகிறது.',
        scientificInsight: 'NaHCO₃ ஒளிச்சேர்க்கைக்கு தேவையான கரைந்த கார்பன் டை ஆக்சைடை (CO₂) வழங்குகிறது.',
        actionPrompt: 'NaHCO₃ அளவை அமைத்து அடுத்த படிக்குச் செல்லவும்.',
      },
      {
        stepNumber: 2,
        badge: 'படி 2: ஒளி தொலைவு மற்றும் வடிகட்டி',
        title: 'விளக்கின் தூரம் மற்றும் வண்ணத்தை அமைத்தல்',
        explanation: 'விளக்கை 10 முதல் 80 செ.மீ தூரத்தில் வைத்து சிவப்பு, நீலம் அல்லது பச்சை வடிகட்டியைத் தேர்ந்தெடுக்கவும்.',
        scientificInsight: 'ஒளிச்செறிவு I ∝ 1/d² என்ற விதியைப் பின்பற்றுகிறது. சிவப்பு மற்றும் நீல ஒளியில் ஒளிச்சேர்க்கை வீதம் அதிகம்.',
        actionPrompt: 'தூரம் மற்றும் வண்ணத்தை மாற்றி குமிழிகளின் வேகத்தைக் கவனிக்கவும்.',
      },
      {
        stepNumber: 3,
        badge: 'படி 3: வெப்பநிலை சமநிலைப்படுத்தல்',
        title: 'செல்லுலார் சமநிலை',
        explanation: 'ஒளி மாற்றத்திற்குப் பின் நொதிகள் சமநிலையை அடைய 15 வினாடிகள் காத்திருக்கவும்.',
        scientificInsight: 'நீர்த்தடுப்பு வெப்பநிலையை 22°C-ல் சீராக வைக்கிறது.',
        actionPrompt: 'சமநிலைக்குப் பின் 60 வினாடி சோதனையைத் தொடங்கவும்.',
      },
      {
        stepNumber: 4,
        badge: 'படி 4: 60 வினாடி ஆக்ஸிஜன் குமிழி கணக்கீடு',
        title: 'ஆக்ஸிஜன் வாயு குமிழிகளை அளவிடுதல்',
        explanation: 'வெளியேறும் குமிழிகள் தலைகீழ் சோதனைக் குழாயில் சேகரிக்கப்படும் ஆக்ஸிஜன் (O₂) ஆகும்.',
        scientificInsight: 'நீரின் ஒளிச்சிதைவு (Photolysis) மூலம் ஆக்ஸிஜன் வாயு வெளிவருகிறது.',
        actionPrompt: '"60 வினாடி அளவீடு" தொடங்கி குறிப்பேட்டில் பதிவு செய்யவும்.',
      },
    ],
    te: [
      {
        stepNumber: 1,
        badge: 'దశ 1: మొక్క మరియు CO₂ ద్రావణం',
        title: 'ఎలోడియా మొక్కను బైకార్బోనేట్ ద్రావణంలో ఉంచడం',
        explanation: 'బోల్తా వేసిన గరాటు కింద ఎలోడియా కొమ్మను ఉంచి, నీటిలో సోడియం బైకార్బోనేట్ (NaHCO₃) కలుపుతారు.',
        scientificInsight: 'NaHCO₃ కిరణజన్య సంయోగక్రియకు అవసరమైన కార్బన్ డయాక్సైడ్ (CO₂) ను అందిస్తుంది.',
        actionPrompt: 'NaHCO₃ శాతాన్ని సెట్ చేసి లైట్ వెలిగించండి.',
      },
      {
        stepNumber: 2,
        badge: 'దశ 2: కాంతి దూరం & రంగు ఫిల్టర్',
        title: 'లైట్ దూరం మరియు రంగును సర్దుబాటు చేయడం',
        explanation: 'దీపాన్ని 10 నుండి 80 సెం.మీ దూరంలో ఉంచి ఎరుపు, నీలం లేదా ఆకుపచ్చ ఫిల్టర్ ఎంచుకోండి.',
        scientificInsight: 'కాంతి తీవ్రత I ∝ 1/d² ఉంటుంది. ఎరుపు మరియు నీలం కాంతిలో ప్రక్రియ వేగంగా జరుగుతుంది.',
        actionPrompt: 'దూరాన్ని మార్చి బుడగల వేగాన్ని గమనించండి.',
      },
      {
        stepNumber: 3,
        badge: 'దశ 3: ఉష్ణోగ్రత స్థిరీకరణ',
        title: 'కిరణజన్య ఎంజైముల స్థిరీకరణ',
        explanation: 'మార్పు తర్వాత 15 సెకన్ల పాటు వేచి ఉండండి.',
        scientificInsight: 'నీటి కవచం ఉష్ణోగ్రతను 22°C వద్ద స్థిరంగా ఉంచుతుంది.',
        actionPrompt: 'స్థిరీకరణ తర్వాత 60 సెకన్ల లెక్కింపు ప్రారంభించండి.',
      },
      {
        stepNumber: 4,
        badge: 'దశ 4: 60 సెకన్లలో ఆక్సిజన్ బుడగల లెక్కింపు',
        title: 'ఆక్సిజన్ గ్యాస్ బుడగలను కొలవడం',
        explanation: 'పైకి లేచే బుడగలు కిరణజన్య సంయోగక్రియలో వెలువడే ఆక్సిజన్ (O₂) వాయువు.',
        scientificInsight: 'నీటి కాంతి విశ్లేషణ (Photolysis) ద్వారా ఆక్సిజన్ విడుదలవుతుంది.',
        actionPrompt: '"60 సెకన్ల లెక్కింపు" చేసి నోట్‌బుక్‌లో నమోదు చేయండి.',
      },
    ],
    gu: [
      {
        stepNumber: 1,
        badge: 'પગલું ૧: જલીય વનસ્પતિ અને CO₂ દ્રાવણ',
        title: 'ઇલોડિઆ વનસ્પતિને બાયકાર્બોનેટ દ્રાવણમાં ગોઠવવી',
        explanation: 'ઊંધી ગળણી નીચે ઇલોડિઆની ડાળખી મૂકી પાણીમાં સોડિયમ બાયકાર્બોનેટ (NaHCO₃) ઉમેરવામાં આવે છે.',
        scientificInsight: 'NaHCO₃ પ્રકાશસંશ્લેષણ માટે જરૂરી કાર્બન ડાયોક્સાઇડ (CO₂) પૂરો પાડે છે.',
        actionPrompt: 'NaHCO₃ ની માત્રા નક્કી કરી આગળ વધો.',
      },
      {
        stepNumber: 2,
        badge: 'પગલું ૨: પ્રકાશનું અંતર અને ફિલ્ટર ગોઠવણ',
        title: 'લેમ્પનું અંતર અને રંગીન ફિલ્ટર પસંદ કરવું',
        explanation: 'લેમ્પને ૧૦ થી ૮૦ સેમીના અંતરે ગોઠવો અને લાલ, વાદળી કે લીલો ફિલ્ટર પસંદ કરો.',
        scientificInsight: 'પ્રકાશની તીવ્રતા I ∝ 1/d² હોય છે. લાલ અને વાદળી પ્રકાશમાં પ્રકાશસંશ્લેષણનો દર સૌથી વધુ હોય છે.',
        actionPrompt: 'અંતર બદલીને પરપોટાની ઝડપ જુઓ.',
      },
      {
        stepNumber: 3,
        badge: 'પગલું ૩: તાપમાન સ્થિરીકરણ',
        title: 'પ્રક્રિયા સ્થિર કરવી',
        explanation: 'ફેરફાર પછી ૧૫ સેકન્ડ રાહ જુઓ જેથી દર સ્થિર થાય.',
        scientificInsight: 'પાણીનું તાપમાન ૨૨°C પર સ્થિર રાખવું જરૂરી છે.',
        actionPrompt: 'સ્થિર થયા પછી ૬૦ સેકન્ડની ગણતરી શરૂ કરો.',
      },
      {
        stepNumber: 4,
        badge: 'પગલું ૪: ૬૦ સેકન્ડમાં ઓક્સિજન પરપોટા ગણવા',
        title: 'ઓક્સિજન વાયુનું માપન',
        explanation: 'ઊંધી કસનળીમાં જમા થતા પરપોટા એ મુક્ત થતો ઓક્સિજન (O₂) વાયુ છે.',
        scientificInsight: 'પાણીના પ્રકાશ-વિઘટન (Photolysis) થી ઓક્સિજન વાયુ બને છે.',
        actionPrompt: '"૬૦ સેકન્ડ ગણતરી" શરૂ કરો અને નોંધપોથીમાં લખો.',
      },
    ],
    kn: [
      {
        stepNumber: 1,
        badge: 'ಹಂತ 1: ಜಲಸಸ್ಯ & CO₂ ದ್ರಾವಣ ಜೋಡಣೆ',
        title: 'ಎಲೋಡಿಯಾ ಸಸ್ಯವನ್ನು ಬೈಕಾರ್ಬೋನೇಟ್ ದ್ರಾವಣದಲ್ಲಿ ಇಡುವುದು',
        explanation: 'ಬೋರಲು ಹಾಕಿದ ಆಲಿಕೆಯ ಕೆಳಗೆ ಎಲೋಡಿಯಾ ಸಸ್ಯವನ್ನು ಇರಿಸಿ, ನೀರಿನಲ್ಲಿ NaHCO₃ ಕರಗಿಸಲಾಗುತ್ತದೆ.',
        scientificInsight: 'NaHCO₃ ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಗೆ ಬೇಕಾದ ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್ (CO₂) ನೀಡುತ್ತದೆ.',
        actionPrompt: 'NaHCO₃ ಸಾಂದ್ರತೆಯನ್ನು ಸರಿಹೊಂದಿಸಿ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ.',
      },
      {
        stepNumber: 2,
        badge: 'ಹಂತ 2: ಬೆಳಕಿನ ದೂರ ಮತ್ತು ಫಿಲ್ಟರ್ ಹೊಂದಾಣಿಕೆ',
        title: 'ದೀಪದ ದೂರ ಮತ್ತು ಬಣ್ಣದ ಫಿಲ್ಟರ್ ಆಯ್ಕೆ',
        explanation: 'ದೀಪವನ್ನು 10 ರಿಂದ 80 ಸೆಂ.ಮೀ ದೂರದಲ್ಲಿ ಇರಿಸಿ ಕೆಂಪು, ನೀಲಿ ಅಥವಾ ಹಸಿರು ಫಿಲ್ಟರ್ ಆರಿಸಿ.',
        scientificInsight: 'ಬೆಳಕಿನ ತೀವ್ರತೆ I ∝ 1/d² ನಿಯಮವನ್ನು ಅನುಸರಿಸುತ್ತದೆ. ಕೆಂಪು ಮತ್ತು ನೀಲಿ ಬೆಳಕಿನಲ್ಲಿ ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಗರಿಷ್ಠವಾಗಿರುತ್ತದೆ.',
        actionPrompt: 'ದೂರವನ್ನು ಬದಲಾಯಿಸಿ ಗುಳ್ಳೆಗಳ ವೇಗವನ್ನು ವೀಕ್ಷಿಸಿ.',
      },
      {
        stepNumber: 3,
        badge: 'ಹಂತ 3: ತಾಪಮಾನ ಸ್ಥಿರೀಕರಣ',
        title: 'ಜೈವಿಕ ಕ್ರಿಯೆ ಸ್ಥಿರೀಕರಣ',
        explanation: 'ಬದಲಾವಣೆಯ ನಂತರ 15 ಸೆಕೆಂಡುಗಳ ಕಾಲ ಕಾಯಿರಿ.',
        scientificInsight: 'ನೀರಿನ ತಾಪಮಾನ 22°C ನಲ್ಲಿ ಸ್ಥಿರವಾಗಿರಬೇಕು.',
        actionPrompt: 'ಸ್ಥಿರವಾದ ನಂತರ 60 ಸೆಕೆಂಡುಗಳ ಎಣಿಕೆ ಪ್ರಾರಂಭಿಸಿ.',
      },
      {
        stepNumber: 4,
        badge: 'ಹಂತ 4: 60 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಆಮ್ಲಜನಕ ಗುಳ್ಳೆಗಳ ಎಣಿಕೆ',
        title: 'ಆಮ್ಲಜನಕ ಅನಿಲದ ಮಾಪನ',
        explanation: 'ಹೊರಹೊಮ್ಮುವ ಗುಳ್ಳೆಗಳು ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯಿಂದ ಬಿಡುಗಡೆಯಾದ ಆಮ್ಲಜನಕ (O₂) ಅನಿಲವಾಗಿದೆ.',
        scientificInsight: 'ನೀರಿನ ದ್ಯುತಿವಿಭಜನೆಯಿಂದ (Photolysis) ಆಮ್ಲಜನಕ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ.',
        actionPrompt: '"60 ಸೆಕೆಂಡ್ ಎಣಿಕೆ" ಪ್ರಾರಂಭಿಸಿ ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ.',
      },
    ],
  },
  exp_titration: {
    en: [
      {
        stepNumber: 1,
        badge: 'Step 1: Aliquoting Acid Sample',
        title: 'Pipetting 25.0 mL Unknown HCl Solution',
        explanation: 'Rinse the volumetric pipette with standard deionized water and then with the analyte acid. Draw exactly 25.0 mL of unknown HCl into the conical flask.',
        scientificInsight: 'Exact volumetric measurement ensures that stoichiometric calculations (M₁V₁ = M₂V₂) have precise known volume V₁.',
        actionPrompt: 'Click "Fill Pipette" and dispense into the conical titration flask.',
      },
      {
        stepNumber: 2,
        badge: 'Step 2: Indicator Addition',
        title: 'Adding 2-3 Drops of Phenolphthalein Indicator',
        explanation: 'Add 2-3 drops of phenolphthalein indicator dye into the acidic analyte in the conical flask. The solution remains completely colorless.',
        scientificInsight: 'Phenolphthalein is an organic weak acid (HIn). In acidic solution (pH < 8.2), it remains unionized and colorless. In basic solution (pH > 8.2), the deprotonated In⁻ ion turns vibrant magenta/pink.',
        actionPrompt: 'Click "Add Indicator Drops" to prepare the reaction flask.',
      },
      {
        stepNumber: 3,
        badge: 'Step 3: Burette Rinsing & Zeroing',
        title: 'Filling Burette with Standard 0.100 M NaOH Titrant',
        explanation: 'Rinse the 50.0 mL burette with standard NaOH titrant and fill it above the zero mark. Drain liquid to eliminate air bubbles below the stopcock and align the bottom of the meniscus with the 0.00 mL line.',
        scientificInsight: 'Parallax error is eliminated by looking horizontally at eye level with the bottom of the concave meniscus.',
        actionPrompt: 'Click "Fill & Zero Burette" to get ready for the titration.',
      },
      {
        stepNumber: 4,
        badge: 'Step 4: Continuous Swirl & Colorimetric Endpoint',
        title: 'Titrating NaOH until Persistent Faint Pink Color Appears',
        explanation: 'Open the stopcock to deliver NaOH drop-by-drop while continuously swirling the conical flask. Stop immediately when a single drop produces a permanent faint pink tint lasting >30 seconds.',
        scientificInsight: 'At equivalence point: Moles of H⁺ from HCl = Moles of OH⁻ from NaOH (HCl + NaOH → NaCl + H₂O). Concentration: M_HCl = (M_NaOH × V_NaOH) / 25.0 mL.',
        actionPrompt: 'Use the stopcock slider to dispense NaOH until the endpoint is reached, then click "Record in Notebook".',
      },
    ],
    hi: [
      {
        stepNumber: 1,
        badge: 'चरण 1: अज्ञात अम्ल का नमूना लेना',
        title: 'पिपे़ट द्वारा 25.0 mL अज्ञात HCl शंक्वाकार फ्लास्क में लेना',
        explanation: 'पिपे़ट को साफ करके ठीक 25.0 mL अज्ञात सांद्रता वाला हाइड्रोक्लोरिक अम्ल (HCl) फ्लास्क में निकालें।',
        scientificInsight: 'सटीक आयतन रससमीकरणमितीय गणना (M₁V₁ = M₂V₂) के लिए अत्यंत आवश्यक है।',
        actionPrompt: 'पिपे़ट भरकर फ्लास्क में अम्ल स्थानांतरित करें।',
      },
      {
        stepNumber: 2,
        badge: 'चरण 2: सूचक (Indicator) मिलाना',
        title: 'फिनॉल्फथलीन सूचक की 2-3 बूंदें मिलाना',
        explanation: 'फ्लास्क के अम्लीय घोल में फिनॉल्फथलीन की 2-3 बूंदें डालें। अम्लीय माध्यम में घोल रंगहीन रहता है।',
        scientificInsight: 'फिनॉल्फथलीन अम्ल में रंगहीन तथा क्षार में (pH > 8.2) हल्का गुलाबी रंग देता है।',
        actionPrompt: 'सूचक की बूंदें डालकर अच्छी तरह हिलाएं।',
      },
      {
        stepNumber: 3,
        badge: 'चरण 3: ब्यूरेट की तैयारी एवं शून्य अंकन',
        title: 'ब्यूरेट में मानक 0.100 M NaOH भरना',
        explanation: 'ब्यूरेट को NaOH से धोकर 0.00 mL निशान तक भरें और निचली नोक से हवा का बुलबुला निकालें।',
        scientificInsight: 'चंद्रतल (Meniscus) के निचले तल को 0.00 रेखा के समानांतर देखकर लंबन त्रुटि (parallax) से बचें।',
        actionPrompt: 'ब्यूरेट शून्य पर सेट करें।',
      },
      {
        stepNumber: 4,
        badge: 'चरण 4: अनुमापन एवं अंतिम बिंदु (Endpoint)',
        title: 'हल्का स्थायी गुलाबी रंग आने तक बूंद-बूंद NaOH मिलाना',
        explanation: 'फ्लास्क को लगातार घुमाते हुए NaOH मिलाएं। जब एक बूंद से स्थायी हल्का गुलाबी रंग आ जाए, तो प्रवाह तुरंत बंद कर दें।',
        scientificInsight: 'उदासीनीकरण: HCl + NaOH → NaCl + H₂O. अम्ल की सांद्रता = (M_NaOH × V_NaOH) / 25.0 mL.',
        actionPrompt: 'NaOH मिलाकर अंतिम बिंदु प्राप्त करें और "नोटबुक में दर्ज करें" दबाएं।',
      },
    ],
    
bn: [
  {
    stepNumber: 1,
    badge: 'ধাপ ১: অ্যাসিডের নমুনা গ্রহণ',
    title: 'পিপেটের সাহায্যে ২৫.০ mL HCl নেওয়া',
    explanation: 'একটি পরিষ্কার পিপেট ব্যবহার করে ২৫.০ mL অজ্ঞাত ঘনমাত্রার HCl পরিমাপ করুন এবং কনিক্যাল ফ্লাস্কে স্থানান্তর করুন।',
    scientificInsight: 'নির্ভুল আয়তন পরিমাপ অজ্ঞাত অ্যাসিডের মোলারিটি সঠিকভাবে নির্ণয়ের জন্য অপরিহার্য।',
    actionPrompt: 'পিপেটের সাহায্যে ২৫.০ mL HCl নিয়ে ফ্লাস্কে রাখুন।'
  },
  {
    stepNumber: 2,
    badge: 'ধাপ ২: নির্দেশক যোগ',
    title: 'ফেনলফথ্যালিন নির্দেশক ব্যবহার',
    explanation: 'ফ্লাস্কে ২-৩ ফোঁটা ফেনলফথ্যালিন নির্দেশক যোগ করুন। অ্যাসিডীয় দ্রবণে নির্দেশকটি বর্ণহীন থাকবে।',
    scientificInsight: 'ফেনলফথ্যালিন অ্যাসিডীয় মাধ্যমে বর্ণহীন এবং ক্ষারীয় মাধ্যমে গোলাপি বর্ণ ধারণ করে। স্থায়ী হালকা গোলাপি বর্ণ টাইট্রেশনের সমাপ্তি বিন্দু নির্দেশ করে।',
    actionPrompt: '২-৩ ফোঁটা নির্দেশক যোগ করে দ্রবণ প্রস্তুত করুন।'
  },
  {
    stepNumber: 3,
    badge: 'ধাপ ৩: ব্যুরেট প্রস্তুত ও পাঠ গ্রহণ',
    title: '০.১০০ M NaOH দ্রবণ দিয়ে ব্যুরেট পূরণ',
    explanation: 'ব্যুরেটটি NaOH দ্রবণ দিয়ে ধুয়ে নিন। এরপর ০.১০০ M NaOH দিয়ে পূর্ণ করে নিচের নলের বায়ুর বুদবুদ সরিয়ে ফেলুন। মেনিসকাসের নিচের অংশ চোখের সমতলে দেখে প্রাথমিক পাঠ লিখুন।',
    scientificInsight: 'প্রাথমিক ও চূড়ান্ত ব্যুরেট পাঠের পার্থক্য থেকে ব্যবহৃত NaOH-এর প্রকৃত আয়তন নির্ণয় করা হয়।',
    actionPrompt: 'ব্যুরেট প্রস্তুত করে প্রাথমিক পাঠ নোট করুন।'
  },
  {
    stepNumber: 4,
    badge: 'ধাপ ৪: টাইট্রেশন ও ঘনমাত্রা নির্ণয়',
    title: 'স্থায়ী হালকা গোলাপি সমাপ্তি বিন্দু শনাক্ত',
    explanation: 'ফ্লাস্কটি ক্রমাগত ঘোরাতে ঘোরাতে ব্যুরেট থেকে ধীরে ধীরে NaOH যোগ করুন। সমাপ্তি বিন্দুর কাছে এক ফোঁটা করে যোগ করুন। স্থায়ী হালকা গোলাপি বর্ণ দেখা গেলে যোগ বন্ধ করুন এবং চূড়ান্ত পাঠ লিখুন।',
    scientificInsight: 'বিক্রিয়া: HCl + NaOH → NaCl + H₂O। ব্যবহৃত NaOH-এর আয়তন V = চূড়ান্ত পাঠ − প্রাথমিক পাঠ। এরপর M₁V₁ = M₂V₂ সূত্রে অজ্ঞাত HCl-এর মোলারিটি নির্ণয় করা যায়।',
    actionPrompt: 'চূড়ান্ত ব্যুরেট পাঠ লিখুন এবং ফলাফল নোটবুকে সংরক্ষণ করুন।'
  }
],

    mr: [
      {
        stepNumber: 1,
        badge: 'टप्पा १: आम्ल नमुना घेणे',
        title: 'पिपे़टने २५.० mL अज्ञात HCl शंक्वाकार चंबूत घेणे',
        explanation: 'पिपे़टने अचूक २५.० mL HCl आम्ल मोजून चंबूत टाका.',
        scientificInsight: 'M₁V₁ = M₂V₂ सूत्रासाठी अचूक आकारमान आवश्यक आहे.',
        actionPrompt: 'पिपे़टने आम्ल चंबूत भरा.',
      },
      {
        stepNumber: 2,
        badge: 'टप्पा २: दर्शक मिसळणे',
        title: '२-३ थेंब फिनॉल्फथॅलिन टाकणे',
        explanation: 'अम्लात फिनॉल्फथॅलिन टाका. आम्लात ते रंगहीन राहते.',
        scientificInsight: 'फिनॉल्फथॅलिन आम्लात रंगहीन तर अल्कलीत (pH > ८.२) फिकट गुलाबी होते.',
        actionPrompt: 'दर्शक मिसळून चंबू हलवा.',
      },
      {
        stepNumber: 3,
        badge: 'टप्पा ३: ब्युरेट भरणे व शून्य करणे',
        title: 'ब्युरेटमध्ये ०.१०० M NaOH भरणे',
        explanation: 'ब्युरेट ०.०० mL पर्यंत भरा आणि हवा काढा.',
        scientificInsight: 'मेनिस्कसच्या तळाशी बघून अचूक वाचन घ्या.',
        actionPrompt: 'ब्युरेट शून्यावर सेट करा.',
      },
      {
        stepNumber: 4,
        badge: 'टप्पा ४: अनुमापन व अंतिम बिंदू',
        title: 'फिकट गुलाबी रंग येईपर्यंत NaOH मिसळणे',
        explanation: 'चंबू हलवत हळूहळू NaOH टाका. कायमस्वरूपी फिकट गुलाबी रंग येताच बंद करा.',
        scientificInsight: 'उदासीनीकरण: HCl + NaOH → NaCl + H₂O.',
        actionPrompt: 'अंतिम बिंदू मिळवून नोंदी वहीत साठवा.',
      },
    ],
    ta: [
      {
        stepNumber: 1,
        badge: 'படி 1: அமில மாதிரி எடுத்தல்',
        title: '25.0 mL தெரியாத HCl-ஐ குடுவையில் எடுத்தல்',
        explanation: 'துல்லியமாக 25.0 mL HCl அமிலத்தை பிப்பெட் மூலம் கூம்பு குடுவையில் எடுக்கவும்.',
        scientificInsight: 'M₁V₁ = M₂V₂ சமன்பாட்டிற்கு துல்லியமான கனஅளவு முக்கியம்.',
        actionPrompt: 'பிப்பெட் மூலம் அமிலத்தை எடுக்கவும்.',
      },
      {
        stepNumber: 2,
        badge: 'படி 2: நிறங்காட்டி சேர்த்தல்',
        title: '2-3 துளிகள் பினாப்தலீன் சேர்த்தல்',
        explanation: 'அமிலத்தில் பினாப்தலீன் சேர்க்கவும். இது அமிலத்தில் நிறமற்றது.',
        scientificInsight: 'பினாப்தலீன் காரத்தில் (pH > 8.2) இளஞ்சிவப்பு நிறமாக மாறும்.',
        actionPrompt: 'நிறங்காட்டி சேர்த்து குலுக்கவும்.',
      },
      {
        stepNumber: 3,
        badge: 'படி 3: பியூரெட் நிரப்புதல்',
        title: 'பியூரெட்டில் 0.100 M NaOH நிரப்புதல்',
        explanation: 'பியூரெட்டை 0.00 mL வரை காரத்தால் நிரப்பவும்.',
        scientificInsight: 'பிறழ்வு பிழையைத் தவிர்க்க திரவ வளைவின் கீழ்மட்டத்தைப் பார்க்கவும்.',
        actionPrompt: 'பியூரெட்டை பூஜ்ஜியத்தில் அமைக்கவும்.',
      },
      {
        stepNumber: 4,
        badge: 'படி 4: தரம் பார்த்தல் & முடிவுப்புள்ளி',
        title: 'நிலையான இளஞ்சிவப்பு நிறம் வரும் வரை தரம் பார்த்தல்',
        explanation: 'குடுவையைச் சுழற்றிக் கொண்டே NaOH-ஐ துளித்துளியாகச் சேர்க்கவும்.',
        scientificInsight: 'நடுநிலையாக்கல்: HCl + NaOH → NaCl + H₂O.',
        actionPrompt: 'முடிவுப்புள்ளியைக் குறித்து குறிப்பேட்டில் பதிவு செய்யவும்.',
      },
    ],
    te: [
      {
        stepNumber: 1,
        badge: 'దశ 1: ఆమ్ల నమూనా తీసుకోవడం',
        title: '25.0 mL తెలియని HCl ను కొలత ఫ్లాస్క్‌లో తీసుకోవడం',
        explanation: 'పిపెట్ సహాయంతో సరిగ్గా 25.0 mL HCl ను ఫ్లాస్క్‌లో వేయండి.',
        scientificInsight: 'M₁V₁ = M₂V₂ లెక్కలకు ఖచ్చితమైన ఘనపరిమాణం అవసరం.',
        actionPrompt: 'పిపెట్‌తో ఆమ్లాన్ని ఫ్లాస్క్‌లో పోయండి.',
      },
      {
        stepNumber: 2,
        badge: 'దశ 2: సూచిక కలపడం',
        title: '2-3 చుక్కల ఫినాఫ్తలీన్ కలపడం',
        explanation: 'ఆమ్లంలో ఫినాఫ్తలీన్ కలపండి. ఆమ్లంలో ఇది రంగు లేకుండా ఉంటుంది.',
        scientificInsight: 'ఫినాఫ్తలీన్ క్షారంలో (pH > 8.2) గులాబీ రంగులోకి మారుతుంది.',
        actionPrompt: 'సూచిక కలిపి ఫ్లాస్క్ కదపండి.',
      },
      {
        stepNumber: 3,
        badge: 'దశ 3: బ్యూరెట్ నింపడం',
        title: 'బ్యూరెట్‌లో 0.100 M NaOH నింపడం',
        explanation: 'బ్యూరెట్‌ను 0.00 mL గుర్తు వరకు నింపండి.',
        scientificInsight: 'మెనిస్కస్ దిగువ భాగాన్ని చూసి ఖచ్చితమైన రీడింగ్ తీసుకోండి.',
        actionPrompt: 'బ్యూరెట్‌ను సున్నా వద్ద సెట్ చేయండి.',
      },
      {
        stepNumber: 4,
        badge: 'దశ 4: టైట్రేషన్ & తుది స్థానం',
        title: 'లేత గులాబీ రంగు వచ్చే వరకు NaOH కలపడం',
        explanation: 'ఫ్లాస్క్‌ను తిప్పుతూ నెమ్మదిగా NaOH చుక్కలు వేయండి. స్థిరమైన లేత గులాబీ రంగు రాగానే ఆపండి.',
        scientificInsight: 'తటస్థీకరణం: HCl + NaOH → NaCl + H₂O.',
        actionPrompt: 'రీడింగ్ నమోదు చేసి నోట్‌బుక్‌లో సేవ్ చేయండి.',
      },
    ],
    gu: [
      {
        stepNumber: 1,
        badge: 'પગલું ૧: એસિડનો નમૂનો લેવો',
        title: 'પિપેટ વડે ૨૫.૦ mL અજ્ઞાત HCl ફ્લાસ્કમાં લેવો',
        explanation: 'પિપેટની મદદથી ચોક્કસ ૨૫.૦ mL HCl ફ્લાસ્કમાં લો.',
        scientificInsight: 'M₁V₁ = M₂V₂ ગણતરી માટે ચોક્કસ કદ જરૂરી છે.',
        actionPrompt: 'પિપેટ વડે એસિડ ફ્લાસ્કમાં ઉમેરો.',
      },
      {
        stepNumber: 2,
        badge: 'પગલું ૨: સૂચક ઉમેરવું',
        title: '૨-૩ ટીપાં ફિનોલ્ફથેલીન ઉમેરવું',
        explanation: 'એસિડમાં ફિનોલ્ફથેલીન ઉમેરો. તે એસિડમાં રંગહીન રહે છે.',
        scientificInsight: 'ફિનોલ્ફથેલીન બેઇઝમાં (pH > ૮.૨) આછો ગુલાબી રંગ આપે છે.',
        actionPrompt: 'સૂચક ઉમેરી ફ્લાસ્ક હલાવો.',
      },
      {
        stepNumber: 3,
        badge: 'પગલું ૩: બ્યુરેટ ભરવી',
        title: 'બ્યુરેટમાં ૦.૧૦૦ M NaOH ભરવું',
        explanation: 'બ્યુરેટને ૦.૦૦ mL સુધી NaOH થી ભરો.',
        scientificInsight: 'મેનિસ્કસના નીચેના ભાગને જોઈ સચોટ માપ લો.',
        actionPrompt: 'બ્યુરેટ શૂન્ય પર સેટ કરો.',
      },
      {
        stepNumber: 4,
        badge: 'પગલું ૪: અનુમાપન અને અંતિમ બિંદુ',
        title: 'આછો ગુલાબી રંગ આવે ત્યાં સુધી NaOH ઉમેરવું',
        explanation: 'ફ્લાસ્ક હલાવતા રહી ધીમે ધીમે NaOH ઉમેરો. કાયમી આછો ગુલાબી રંગ આવતા જ બંધ કરો.',
        scientificInsight: 'તટસ્થીકરણ: HCl + NaOH → NaCl + H₂O.',
        actionPrompt: 'વાંચનાંક નોંધી નોંધપોથીમાં સાચવો.',
      },
    ],
    kn: [
      {
        stepNumber: 1,
        badge: 'ಹಂತ 1: ಆಮ್ಲ ಮಾದರಿ ತೆಗೆದುಕೊಳ್ಳುವುದು',
        title: 'ಪಿಪೆಟ್ ಬಳಸಿ 25.0 mL HCl ಫ್ಲಾಸ್ಕ್‌ನಲ್ಲಿ ಹಾಕುವುದು',
        explanation: 'ನಿಖರವಾಗಿ 25.0 mL HCl ಆಮ್ಲವನ್ನು ಕೋನಿಕಲ್ ಫ್ಲಾಸ್ಕ್‌ಗೆ ವರ್ಗಾಯಿಸಿ.',
        scientificInsight: 'M₁V₁ = M₂V₂ ಲೆಕ್ಕಾಚಾರಕ್ಕೆ ನಿಖರ ಪ್ರಮಾಣ ಅಗತ್ಯ.',
        actionPrompt: 'ಪಿಪೆಟ್‌ನಿಂದ ಆಮ್ಲವನ್ನು ಫ್ಲಾಸ್ಕ್‌ಗೆ ಹಾಕಿ.',
      },
      {
        stepNumber: 2,
        badge: 'ಹಂತ 2: ಸೂಚಕ ಸೇರಿಸುವುದು',
        title: '2-3 ಹನಿ ಫಿನಾಲ್ಫ್‌ಥಲೀನ್ ಸೇರಿಸುವುದು',
        explanation: 'ಆಮ್ಲಕ್ಕೆ ಫಿನಾಲ್ಫ್‌ಥಲೀನ್ ಸೇರಿಸಿ. ಇದು ಆಮ್ಲದಲ್ಲಿ ಬಣ್ಣರಹಿತವಾಗಿರುತ್ತದೆ.',
        scientificInsight: 'ಫಿನಾಲ್ಫ್‌ಥಲೀನ್ ಪ್ರತ್ಯಾಮ್ಲದಲ್ಲಿ (pH > 8.2) ತಿಳಿ ಗುಲಾಬಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತದೆ.',
        actionPrompt: 'ಸೂಚಕ ಸೇರಿಸಿ ಫ್ಲಾಸ್ಕ್ ಅಲ್ಲಾಡಿಸಿ.',
      },
      {
        stepNumber: 3,
        badge: 'ಹಂತ 3: ಬ್ಯೂರೆಟ್ ತುಂಬುವುದು',
        title: 'ಬ್ಯೂರೆಟ್‌ನಲ್ಲಿ 0.100 M NaOH ತುಂಬುವುದು',
        explanation: 'ಬ್ಯೂರೆಟ್ ಅನ್ನು 0.00 mL ಗುರುತಿನವರೆಗೆ ಭರ್ತಿ ಮಾಡಿ.',
        scientificInsight: 'ಮೆನಿಸ್ಕಸ್ ಕೆಳಭಾಗವನ್ನು ನೋಡಿ ನಿಖರ ರೀಡಿಂಗ್ ಪಡೆಯಿರಿ.',
        actionPrompt: 'ಬ್ಯೂರೆಟ್ ಅನ್ನು ಶೂನ್ಯಕ್ಕೆ ಹೊಂದಿಸಿ.',
      },
      {
        stepNumber: 4,
        badge: 'ಹಂತ 4: ಟೈಟ್ರೇಶನ್ & ಅಂತಿಮ ಬಿಂದು',
        title: 'ತಿಳಿ ಗುಲಾಬಿ ಬಣ್ಣ ಬರುವವರೆಗೆ NaOH ಸೇರಿಸುವುದು',
        explanation: 'ಫ್ಲಾಸ್ಕ್ ತಿರುಗಿಸುತ್ತಾ NaOH ಹನಿಗಳನ್ನು ಸೇರಿಸಿ. ತಿಳಿ ಗುಲಾಬಿ ಬಣ್ಣ ಬಂದಾಗ ನಿಲ್ಲಿಸಿ.',
        scientificInsight: 'ತಟಸ್ಥೀಕರಣ: HCl + NaOH → NaCl + H₂O.',
        actionPrompt: 'ರೀಡಿಂಗ್ ಬರೆದು ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ.',
      },
    ],
  },
  exp_ohmslaw: {
    en: [
      {
        stepNumber: 1,
        badge: 'Step 1: Circuit Selection & Inspection',
        title: 'Selecting Resistance Mode & DC Voltage Source',
        explanation: 'Select the standard test resistor (10 Ω, 22 Ω, 47 Ω, or Unknown) and initialize the DC power supply voltage.',
        scientificInsight: 'Different resistors exhibit distinct V-I characteristic slopes (m = R = ΔV/ΔI) verifying Ohm\'s law universality across conductor dimensions.',
        actionPrompt: 'Choose a resistor mode and set supply voltage.',
      },
      {
        stepNumber: 2,
        badge: 'Step 2: Rheostat Slider Positioning',
        title: 'Adjusting Potential Divider & Current Limiter',
        explanation: 'Slide the variable wire-wound rheostat contact. The rheostat divides voltage across the series circuit.',
        scientificInsight: 'Increasing rheostat resistance lowers total circuit current (I = V_supply / (R_test + R_rheo + R_meter)), protecting sensitive meter coils.',
        actionPrompt: 'Drag the rheostat slider to set current levels before closing the switch.',
      },
      {
        stepNumber: 3,
        badge: 'Step 3: Plug Key Insertion (Close Switch)',
        title: 'Energizing the Circuit & Meter Deflection',
        explanation: 'Insert the one-way plug key to close the electrical circuit loop. Real-time current flows through the series ammeter and voltage drops across the parallel voltmeter.',
        scientificInsight: 'Charges flow from positive to negative terminal. Moving-coil meters deflect proportional to magnetic torque generated by the current.',
        actionPrompt: 'Click "Insert Key (Switch ON)" to activate current flow.',
      },
      {
        stepNumber: 4,
        badge: 'Step 4: V-I Data Acquisition & Ohm Verification',
        title: 'Reading Ammeter (mA) & Voltmeter (V) Values',
        explanation: 'Read current I and voltage V accurately. Observe that the ratio V/I remains constant equal to resistance R.',
        scientificInsight: 'Joule heating (P = I²R) slightly warms the conductor. Avoid keeping the key closed for extended periods to maintain constant temperature.',
        actionPrompt: 'Click "Record in Notebook", change rheostat for the next reading, and repeat 5 times.',
      },
    ],
    hi: [
      {
        stepNumber: 1,
        badge: 'चरण 1: प्रतिरोधक चयन एवं उपकरण जांच',
        title: 'परीक्षण प्रतिरोधक एवं DC वोल्टेज स्रोत का चयन',
        explanation: 'मानक प्रतिरोधक (10 Ω, 22 Ω, 47 Ω या अज्ञात) चुनें तथा DC पावर सप्लाई वोल्टेज सेट करें।',
        scientificInsight: 'विभिन्न प्रतिरोधकों के V-I ग्राफ़ की ढाल (m = R = ΔV/ΔI) भिन्न होती है, जिससे ओम के नियम की सत्यता सिद्ध होती है।',
        actionPrompt: 'प्रतिरोधक चुनें और वोल्टेज निर्धारित करें।',
      },
      {
        stepNumber: 2,
        badge: 'चरण 2: धारा नियंत्रक (Rheostat) समायोजन',
        title: 'विभवांतर विभाजक एवं धारा सीमा निर्धारित करना',
        explanation: 'धारा नियंत्रक के स्लाइडर को खिसकाकर परिपथ के कुल प्रतिरोध को व्यवस्थित करें।',
        scientificInsight: 'धारा नियंत्रक का प्रतिरोध बढ़ाने से परिपथ की धारा कम हो जाती है, जिससे उपकरण सुरक्षित रहते हैं।',
        actionPrompt: 'स्लाइडर को आगे-पीछे करके धारा का स्तर चुनें।',
      },
      {
        stepNumber: 3,
        badge: 'चरण 3: प्लग कुंजी लगाना (Switch ON)',
        title: 'परिपथ में विद्युत धारा का प्रवाह शुरू करना',
        explanation: 'प्लग कुंजी लगाने से परिपथ बंद हो जाता है और एमीटर तथा वोल्टमीटर की सुइयां विक्षेपित होती हैं।',
        scientificInsight: 'श्रेणी एमीटर कुल धारा (mA) मापता है और समानांतर वोल्टमीटर विभवांतर (V) मापता है।',
        actionPrompt: '"कुंजी लगाएं (Switch ON)" दबाकर धारा चालू करें।',
     },
      {
        stepNumber: 4,
        badge: 'चरण 4: V-I रीडिंग दर्ज करना',
        title: 'वोल्टमीटर और एमीटर की रीडिंग से प्रतिरोध ज्ञात करना',
        explanation: 'वोल्टेज (V) और धारा (I) की रीडिंग नोट करें। अलग-अलग रीडिंग के लिए रिओस्टैट बदलें और प्रत्येक बार V/I का अनुपात निकालें।',
        scientificInsight: 'ओम के नियम के अनुसार स्थिर तापमान पर V/I का अनुपात प्रतिरोध R के बराबर रहता है। V-I ग्राफ की ढाल प्रतिरोध देती है।',
        actionPrompt: 'कम-से-कम पाँच रीडिंग नोटबुक में दर्ज करें और प्रत्येक के लिए V/I की गणना करें।',
      },
    ],
    bn: [
  {
    stepNumber: 1,
    badge: 'ধাপ ১: রোধক নির্বাচন ও বর্তনী প্রস্তুতি',
    title: 'পরীক্ষাধীন রোধক ও বিদ্যুৎ সরবরাহ নির্বাচন',
    explanation: 'একটি পরীক্ষাধীন রোধক নির্বাচন করুন। ব্যাটারি, প্লাগ চাবি, রিওস্ট্যাট, অ্যামিটার ও রোধকে শ্রেণি সমবায়ে এবং ভোল্টমিটারকে রোধের সমান্তরালে যুক্ত করুন।',
    scientificInsight: 'অ্যামিটার বর্তনীর তড়িৎপ্রবাহ পরিমাপ করে এবং ভোল্টমিটার রোধের দুই প্রান্তের বিভব পার্থক্য পরিমাপ করে।',
    actionPrompt: 'বর্তনীর সংযোগ পরীক্ষা করে রোধক নির্বাচন করুন।'
  },
  {
    stepNumber: 2,
    badge: 'ধাপ ২: রিওস্ট্যাট সমন্বয়',
    title: 'তড়িৎপ্রবাহ নিয়ন্ত্রণের জন্য রিওস্ট্যাট ব্যবহার',
    explanation: 'বর্তনী চালু করার আগে রিওস্ট্যাটকে সর্বোচ্চ রোধের অবস্থানে রাখুন। এর সাহায্যে বর্তনীর মধ্য দিয়ে প্রবাহিত তড়িৎপ্রবাহ নিয়ন্ত্রণ করা যায়।',
    scientificInsight: 'রিওস্ট্যাটের রোধ বৃদ্ধি করলে মোট বর্তনীর রোধ বৃদ্ধি পায় এবং সরবরাহ ভোল্টেজ স্থির থাকলে তড়িৎপ্রবাহ কমে যায়।',
    actionPrompt: 'রিওস্ট্যাটের প্রাথমিক অবস্থান নির্ধারণ করুন।'
  },
  {
    stepNumber: 3,
    badge: 'ধাপ ৩: বর্তনী চালু ও পাঠ গ্রহণ',
    title: 'অ্যামিটার ও ভোল্টমিটারের পাঠ পর্যবেক্ষণ',
    explanation: 'প্লাগ চাবি বন্ধ করে বর্তনী চালু করুন। অ্যামিটার ও ভোল্টমিটারের পাঠ পর্যবেক্ষণ করুন।',
    scientificInsight: 'ওহমের সূত্র অনুযায়ী, তাপমাত্রা স্থির থাকলে V = IR। এখানে V হলো বিভব পার্থক্য, I হলো তড়িৎপ্রবাহ এবং R হলো রোধ।',
    actionPrompt: 'মিটার থেকে ভোল্টেজ ও তড়িৎপ্রবাহের পাঠ সংগ্রহ করুন।'
  },
  {
    stepNumber: 4,
    badge: 'ধাপ ৪: V-I গ্রাফ ও রোধ নির্ণয়',
    title: 'পর্যবেক্ষণ থেকে রোধের মান গণনা',
    explanation: 'রিওস্ট্যাট পরিবর্তন করে বিভিন্ন ভোল্টেজ ও তড়িৎপ্রবাহের পাঠ সংগ্রহ করুন। প্রতিটি পাঠ নোটবুকে লিখুন এবং V/I অনুপাত নির্ণয় করুন।',
    scientificInsight: 'V বনাম I গ্রাফের ঢাল R = ΔV/ΔI। তাপমাত্রা স্থির থাকলে রৈখিক সম্পর্ক ওহমের সূত্রকে সমর্থন করে।',
    actionPrompt: 'কমপক্ষে পাঁচটি পাঠ সংগ্রহ করে ফলাফল নোটবুকে সংরক্ষণ করুন।'
  }
],

    mr: [
      {
        stepNumber: 1,
        badge: 'टप्पा १: रोधक निवड व तपासणी',
        title: 'रोधक आणि DC व्होल्टेज निवडणे',
        explanation: '१० Ω, २२ Ω, ४७ Ω किंवा अज्ञात रोधक निवडा.',
        scientificInsight: 'V/I चे गुणोत्तर स्थिर राहून ओहमचा नियम सिद्ध होतो.',
        actionPrompt: 'रोधक निवडून व्होल्टेज सेट करा.',
      },
      {
        stepNumber: 2,
        badge: 'टप्पा २: रिओस्टॅट समायोजन',
        title: 'प्रवाहाचे नियंत्रण करणे',
        explanation: 'रिओस्टॅट स्लाइडर सरकवून प्रवाह नियंत्रित करा.',
        scientificInsight: 'रिओस्टॅट वाढवल्याने प्रवाह कमी होतो.',
        actionPrompt: 'स्लाइडर सरकवून प्रवाह बदला.',
      },
      {
        stepNumber: 3,
        badge: 'टप्पा ३: कळ लावणे (Switch ON)',
        title: 'विद्युत प्रवाह सुरू करणे',
        explanation: 'कळ लावताच अ‍ॅमीटर व व्होल्टमीटरची सुई हलते.',
        scientificInsight: 'अ‍ॅमीटर प्रवाह (I) आणि व्होल्टमीटर व्होल्टेज (V) मोजतो.',
        actionPrompt: 'कळ लावून प्रवाह सुरू करा.',
      },
      {
        stepNumber: 4,
        badge: 'टप्पा ४: V-I नोंदी वहीत नोंदवणे',
        title: 'वाचन घेऊन रोध मोजणे',
        explanation: 'V आणि I चे वाचन घ्या. V/I नेहमी स्थिर राहील.',
        scientificInsight: 'ज्यूल उष्णतेमुळे होणारा बदल टाळण्यासाठी वाचन झाल्यावर कळ काढा.',
        actionPrompt: 'नोंद वहीत साठवा आणि ५ वाचने घ्या.',
      },
    ],
    ta: [
      {
        stepNumber: 1,
        badge: 'படி 1: மின்தடை தேர்வு',
        title: 'மின்தடை மற்றும் DC மின்னழுத்தத்தை அமைத்தல்',
        explanation: '10 Ω, 22 Ω, 47 Ω அல்லது தெரியாத மின்தடையைத் தேர்ந்தெடுக்கவும்.',
        scientificInsight: 'V மற்றும் I வரைபடத்தின் சாய்வு மின்தடை R-ஐ தருகிறது.',
        actionPrompt: 'மின்தடையைத் தேர்ந்தெடுக்கவும்.',
      },
      {
        stepNumber: 2,
        badge: 'படி 2: ரியோஸ்டாட் சரிசெய்தல்',
        title: 'மின்னோட்டத்தை ஒழுங்குபடுத்துதல்',
        explanation: 'ரியோஸ்டாட் ஸ்லைடரை நகர்த்தி மின்னோட்டத்தை மாற்றவும்.',
        scientificInsight: 'ரியோஸ்டாட் மின்சுற்றின் மொத்த மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது.',
        actionPrompt: 'ஸ்லைடரை நகர்த்தவும்.',
      },
      {
        stepNumber: 3,
        badge: 'படி 3: சாவி போடுதல் (Switch ON)',
        title: 'மின்சார ஓட்டத்தைத் தொடங்குதல்',
        explanation: 'சாவி போட்டவுடன் அம்மீட்டர் மற்றும் வோல்ட்மீட்டர் குறிமுள் நகரும்.',
        scientificInsight: 'அம்மீட்டர் மின்னோட்டம் I-ஐயும், வோல்ட்மீட்டர் மின்னழுத்தம் V-ஐயும் காட்டுகிறது.',
        actionPrompt: 'சாவியைப் போட்டு மின்னோட்டத்தை இயக்கவும்.',
      },
      {
        stepNumber: 4,
        badge: 'படி 4: V-I அளவீடுகளைப் பதிவு செய்தல்',
        title: 'அளவீடுகளைக் குறித்துக் கொள்ளுதல்',
        explanation: 'V மற்றும் I அளவுகளைக் கவனிக்கவும். V/I விகிதம் நிலையாக இருக்கும்.',
        scientificInsight: 'வெப்பநிலை மாறாமல் இருக்க அளவீடு எடுத்ததும் சாவியை எடுக்கவும்.',
        actionPrompt: 'குறிப்பேட்டில் பதிவு செய்து 5 அளவீடுகளை எடுக்கவும்.',
      },
    ],
    te: [
      {
        stepNumber: 1,
        badge: 'దశ 1: నిరోధం ఎంపిక',
        title: 'నిరోధం మరియు DC వోల్టేజ్ ఎంచుకోవడం',
        explanation: '10 Ω, 22 Ω, 47 Ω లేదా తెలియని నిరోధాన్ని ఎంచుకోండి.',
        scientificInsight: 'V மற்றும் I గ్రాఫ్ వాలు నిరోధం R ని ఇస్తుంది.',
        actionPrompt: 'నిరోధాన్ని ఎంచుకోండి.',
      },
      {
        stepNumber: 2,
        badge: 'దశ 2: రియోస్టాట్ సర్దుబాటు',
        title: 'విద్యుత్ ప్రవాహాన్ని నియంత్రించడం',
        explanation: 'రియోస్టాట్ స్లైడర్‌ను జరిపి కరెంట్‌ను మార్చండి.',
        scientificInsight: 'రియోస్టాట్ మొత్తం సర్క్యూట్ కరెంట్‌ను నియంత్రిస్తుంది.',
        actionPrompt: 'స్లైడర్ జరిపి కరెంట్ సెట్ చేయండి.',
      },
      {
        stepNumber: 3,
        badge: 'దశ 3: కీ పెట్టడం (Switch ON)',
        title: 'విద్యుత్ ప్రవాహం ప్రారంభం',
        explanation: 'కీ పెట్టగానే అమ్మీటర్ మరియు వోల్ట్‌మీటర్ ముల్లులు కదులుతాయి.',
        scientificInsight: 'అమ్మీటర్ కరెంట్ (I), వోల్ట్‌మీటర్ వోల్టేజ్ (V) కొలుస్తాయి.',
        actionPrompt: 'కీ పెట్టి కరెంట్ ఆన్ చేయండి.',
      },
      {
        stepNumber: 4,
        badge: 'దశ 4: V-I రీడింగ్స్ నమోదు',
        title: 'రీడింగ్స్ నోట్‌బుక్‌లో రాయడం',
        explanation: 'V మరియు I విలువలు చదవండి. V/I నిష్పత్తి ఎల్లప్పుడూ స్థిరంగా ఉంటుంది.',
        scientificInsight: 'వేడి పెరగకుండా రీడింగ్ తీసుకున్న వెంటనే కీ తీసివేయండి.',
        actionPrompt: 'నోట్‌బుక్‌లో నమోదు చేసి 5 రీడింగ్స్ తీసుకోండి.',
      },
    ],
    gu: [
      {
        stepNumber: 1,
        badge: 'પગલું ૧: અવરોધ પસંદગી',
        title: 'અવરોધ અને DC વોલ્ટેજ નક્કી કરવા',
        explanation: '૧૦ Ω, ૨૨ Ω, ૪૭ Ω કે અજ્ઞાત અવરોધ પસંદ કરો.',
        scientificInsight: 'V અને I નો આલેખ ઓહમનો નિયમ સાબિત કરે છે.',
        actionPrompt: 'અવરોધ પસંદ કરો.',
      },
      {
        stepNumber: 2,
        badge: 'પગલું ૨: રિઓસ્ટેટ ગોઠવણ',
        title: 'પ્રવાહનું નિયંત્રણ કરવું',
        explanation: 'રિઓસ્ટેટ સ્લાઇડર ખસેડી પ્રવાહ નિયંત્રિત કરો.',
        scientificInsight: 'રિઓસ્ટેટ વધારવાથી પ્રવાહ ઘટે છે.',
        actionPrompt: 'સ્લાઇડર ખસેડી પ્રવાહ બદલો.',
      },
      {
        stepNumber: 3,
        badge: 'પગલું ૩: કળ લગાવવી (Switch ON)',
        title: 'વિદ્યુત પ્રવાહ ચાલુ કરવો',
        explanation: 'કળ લગાવતા જ એમીટર અને વોલ્ટમીટર દર્શક ફરે છે.',
        scientificInsight: 'એમીટર પ્રવાહ (I) અને વોલ્ટમીટર વોલ્ટેજ (V) માપે છે.',
        actionPrompt: 'કળ લગાવી પ્રવાહ ચાલુ કરો.',
      },
      {
        stepNumber: 4,
        badge: 'પગલું ૪: V-I અવલોકન નોંધવું',
        title: 'રીડિંગ લઈ અવરોધ નક્કી કરવો',
        explanation: 'V અને I ના માપ નોંધો. V/I નો ગુણોત્તર હંમેશા સ્થિર રહે છે.',
        scientificInsight: 'ગરમીથી બચવા રીડિંગ પછી તરત જ કળ કાઢી લો.',
        actionPrompt: 'નોંધપોથીમાં સાચવો અને ૫ અલગ રીડિંગ લો.',
      },
    ],
    kn: [
      {
        stepNumber: 1,
        badge: 'ಹಂತ 1: ರೋಧಕ ಆಯ್ಕೆ',
        title: 'ರೋಧಕ ಮತ್ತು DC ವೋಲ್ಟೇಜ್ ಆಯ್ಕೆ',
        explanation: '10 Ω, 22 Ω, 47 Ω ಅಥವಾ ಅಜ್ಞಾತ ರೋಧಕವನ್ನು ಆರಿಸಿ.',
        scientificInsight: 'V ಮತ್ತು I ಗ್ರಾಫ್ ರೋಧ R ಮೌಲ್ಯವನ್ನು ನೀಡುತ್ತದೆ.',
        actionPrompt: 'ರೋಧಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      },
      {
        stepNumber: 2,
        badge: 'ಹಂತ 2: ರಿಯೋಸ್ಟಾಟ್ ಹೊಂದಾಣಿಕೆ',
        title: 'ವಿದ್ಯುತ್ ಪ್ರವಾಹ ನಿಯಂತ್ರಣ',
        explanation: 'ರಿಯೋಸ್ಟಾಟ್ ಸ್ಲೈಡರ್ ಚಲಿಸಿ ಪ್ರವಾಹವನ್ನು ಬದಲಾಯಿಸಿ.',
        scientificInsight: 'ರಿಯೋಸ್ಟಾಟ್ ಸರ್ಕ್ಯೂಟ್ ಪ್ರವಾಹವನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ.',
        actionPrompt: 'ಸ್ಲೈಡರ್ ಬದಲಾಯಿಸಿ ಪ್ರವಾಹ ಸೆಟ್ ಮಾಡಿ.',
      },
      {
        stepNumber: 3,
        badge: 'ಹಂತ 3: ಕೀ ಹಾಕುವುದು (Switch ON)',
        title: 'ವಿದ್ಯುತ್ ಪ್ರವಾಹ ಪ್ರಾರಂಭ',
        explanation: 'ಕೀ ಹಾಕಿದ ತಕ್ಷಣ ಅಮ್ಮೀಟರ್ ಮತ್ತು ವೋಲ್ಟ್‌ಮೀಟರ್ ಸೂಚಿಗಳು ಚಲಿಸುತ್ತವೆ.',
        scientificInsight: 'ಅಮ್ಮೀಟರ್ ಪ್ರವಾಹ (I) ಮತ್ತು ವೋಲ್ಟ್‌ಮೀಟರ್ ವೋಲ್ಟೇಜ್ (V) ಅಳೆಯುತ್ತವೆ.',
        actionPrompt: 'ಕೀ ಹಾಕಿ ಪ್ರವಾಹ ಆನ್ ಮಾಡಿ.',
      },
      {
        stepNumber: 4,
        badge: 'ಹಂತ 4: V-I ರೀಡಿಂಗ್ಸ್ ದಾಖಲಿಸುವುದು',
        title: 'ರೀಡಿಂಗ್ಸ್ ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ಬರೆಯುವುದು',
        explanation: 'V ಮತ್ತು I ಮೌಲ್ಯಗಳನ್ನು ನೋಡಿ. V/I ಅನುಪಾತ ಸದಾ ಸ್ಥಿರವಾಗಿರುತ್ತದೆ.',
        scientificInsight: 'ಶಾಖ ಹೆಚ್ಚಾಗದಂತೆ ತಡೆಯಲು ರೀಡಿಂಗ್ ನಂತರ ಕೀ ತೆಗೆಯಿರಿ.',
        actionPrompt: 'ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ 5 ರೀಡಿಂಗ್ಸ್ ತೆಗೆದುಕೊಳ್ಳಿ.',
      },
    ],
  },
  exp_pendulum: {
    en: [
      {
        stepNumber: 1,
        badge: 'Step 1: Length & Mass Calibration',
        title: 'Setting Pendulum Suspension Length (L)',
        explanation: 'Adjust the string suspension length from the rigid clamp to the center of mass of the metallic bob.',
        scientificInsight: 'The time period depends solely on length and gravity: T = 2π√(L/g). It is strictly independent of the bob\'s mass.',
        actionPrompt: 'Use the length slider to set L between 0.40 m and 1.50 m.',
      },
      {
        stepNumber: 2,
        badge: 'Step 2: Amplitude & Initial Displacement',
        title: 'Deflecting Bob to Small Angular Angle (θ < 15°)',
        explanation: 'Displace the pendulum bob sideways by a small angle (typically 5° - 12°) from equilibrium.',
        scientificInsight: 'Small angle approximation (sin θ ≈ θ in radians) is essential for Simple Harmonic Motion. Larger angles introduce nonlinear restoration restoring errors.',
        actionPrompt: 'Drag the bob or set the angle slider between 5° and 12°.',
      },
      {
        stepNumber: 3,
        badge: 'Step 3: Oscillation Release & Motion Tracking',
        title: 'Releasing Bob & Optical Photogate Timing',
        explanation: 'Release the bob without any initial push. As it crosses the mean position, the optical laser photogate precisely clocks each cycle.',
        scientificInsight: 'One complete oscillation includes: Mean → Right Extreme → Mean → Left Extreme → Mean.',
        actionPrompt: 'Click "Start / Release Swing" to begin periodic motion.',
      },
      {
        stepNumber: 4,
        badge: 'Step 4: Timing 10 Oscillations & Calculating g',
        title: 'Determining Period T and Earth\'s Gravity g',
        explanation: 'Timing 10 full swings reduces the fractional human reaction time uncertainty by a factor of 10. Time Period T = Total Time / 10.',
        scientificInsight: 'Earth\'s gravitational acceleration: g = 4π²·L / T². Plotting L vs T² yields a straight line with slope g / 4π².',
        actionPrompt: 'Click "Lap 10 Swings", review the calculated g value, and click "Record in Notebook".',
      },
    ],
    hi: [
      {
        stepNumber: 1,
        badge: 'चरण 1: लोलक लंबाई (L) एवं द्रव्यमान',
        title: 'दृढ़ आधार से लोलक की प्रभावी लंबाई निर्धारित करना',
        explanation: 'निलंबन बिंदु से गोलक के गुरुत्व केंद्र तक धागे की लंबाई (L) सेट करें।',
        scientificInsight: 'आवर्तकाल T = 2π√(L/g) केवल लंबाई और गुरुत्व पर निर्भर करता है, गोलक के द्रव्यमान पर नहीं।',
        actionPrompt: 'लंबाई स्लाइडर से L (0.4 m से 1.5 m) सेट करें।',
      },
      {
        stepNumber: 2,
        badge: 'चरण 2: अल्प कोणीय विस्थापन (θ < 15°)',
        title: 'गोलक को साम्यावस्था से 5° - 12° कोण पर विस्थापित करना',
        explanation: 'सरल आवर्त गति की शर्त के लिए गोलक को छोटे कोण (15° से कम) पर खींचे।',
        scientificInsight: 'अल्प कोण पर sin θ ≈ θ मान्य होता है, जिससे गति पूर्णतः सरल आवर्त बनी रहती है।',
        actionPrompt: 'कोण 8°-12° पर सेट करें।',
      },
      {
        stepNumber: 3,
        badge: 'चरण 3: दोलन प्रारंभ एवं लेज़र फोटो-गेट ट्रैकिंग',
        title: 'गोलक को मुक्त करना एवं दोलन गिनती',
        explanation: 'गोलक को बिना धक्का दिए छोड़ें। लेज़र सेंसर माध्य स्थिति पार करते ही समय मापता है।',
        scientificInsight: 'एक पूर्ण दोलन = माध्य स्थिति → दायां छोर → माध्य → बायां छोर → माध्य।',
        actionPrompt: '"दोलन शुरू करें" पर क्लिक करें।',
      },
      {
        stepNumber: 4,
        badge: 'चरण 4: 10 दोलनों का समय एवं g की गणना',
        title: 'आवर्तकाल T और गुरुत्वीय त्वरण g ज्ञात करना',
        explanation: '10 दोलनों का समय मापकर 10 से भाग देने पर सटीक आवर्तकाल T प्राप्त होता है।',
        scientificInsight: 'गुरुत्वीय त्वरण सूत्र: g = 4π²·L / T²। L बनाम T² का ग्राफ़ एक सरल रेखा होता है।',
        actionPrompt: '"10 दोलन दर्ज करें" दबाएं और मान को नोटबुक में सुरक्षित करें।',
      },
    ],
    
bn: [
  {
    stepNumber: 1,
    badge: 'ধাপ ১: দোলকের কার্যকর দৈর্ঘ্য নির্ধারণ',
    title: 'ঝুলন বিন্দু থেকে ববের কেন্দ্র পর্যন্ত দৈর্ঘ্য মাপা',
    explanation: 'দোলকের কার্যকর দৈর্ঘ্য হলো ঝুলন বিন্দু থেকে ববের ভরকেন্দ্র পর্যন্ত দূরত্ব। স্লাইডারের সাহায্যে নির্ধারিত দৈর্ঘ্য নির্বাচন করুন।',
    scientificInsight: 'সরল দোলকের দোলনকাল T = 2π√(L/g)। এখানে L হলো কার্যকর দৈর্ঘ্য এবং g হলো অভিকর্ষজ ত্বরণ।',
    actionPrompt: 'দৈর্ঘ্য স্লাইডার ব্যবহার করে পরীক্ষার জন্য দৈর্ঘ্য নির্ধারণ করুন।'
  },
  {
    stepNumber: 2,
    badge: 'ধাপ ২: ক্ষুদ্র কৌণিক বিস্তার নির্বাচন',
    title: 'ববকে সাম্যাবস্থা থেকে অল্প কোণে সরানো',
    explanation: 'ববটিকে সাম্যাবস্থা থেকে ১৫ ডিগ্রির কম কোণে সরান। এরপর কোনো অতিরিক্ত ধাক্কা না দিয়ে ছেড়ে দিন।',
    scientificInsight: 'ক্ষুদ্র কৌণিক বিস্তারের ক্ষেত্রে sin θ ≈ θ ধরা যায়। এই আনুমানিকতার সাহায্যে দোলকের গতি সরল ছন্দিত গতি হিসেবে বিবেচনা করা যায়।',
    actionPrompt: 'কৌণিক বিস্তার নির্ধারণ করে দোলন শুরু করার জন্য প্রস্তুত হন।'
  },
  {
    stepNumber: 3,
    badge: 'ধাপ ৩: দোলন শুরু ও সময় পর্যবেক্ষণ',
    title: 'ববের সম্পূর্ণ দোলন গণনা',
    explanation: 'ববটিকে আলতোভাবে মুক্ত করুন এবং সেন্সরের সাহায্যে তার দোলন পর্যবেক্ষণ করুন। একটি সম্পূর্ণ দোলনে বব একবার সামনে ও পিছনে ফিরে প্রাথমিক অবস্থায় আসে।',
    scientificInsight: 'একটি পূর্ণ দোলনের সময়কে দোলনকাল (T) বলা হয়। একাধিক দোলনের সময় মাপলে গড় দোলনকাল আরও নির্ভরযোগ্যভাবে নির্ণয় করা যায়।',
    actionPrompt: 'দোলন শুরু করুন এবং সেন্সরের গণনা পর্যবেক্ষণ করুন।'
  },
  {
    stepNumber: 4,
    badge: 'ধাপ ৪: দোলনকাল ও অভিকর্ষজ ত্বরণ নির্ণয়',
    title: '১০টি পূর্ণ দোলনের সময় থেকে T এবং g গণনা',
    explanation: '১০টি পূর্ণ দোলনের মোট সময়কে ১০ দিয়ে ভাগ করুন। প্রাপ্ত মানটি হলো একটি পূর্ণ দোলনের সময়কাল T।',
    scientificInsight: 'অভিকর্ষজ ত্বরণ নির্ণয়ের সূত্র g = 4π²L/T²। দৈর্ঘ্য L মিটারে এবং দোলনকাল T সেকেন্ডে বসালে g-এর একক হবে m/s²।',
    actionPrompt: '১০টি দোলনের সময় রেকর্ড করে নোটবুকে সংরক্ষণ করুন।'
  }
],

    mr: [
      {
        stepNumber: 1,
        badge: 'टप्पा १: दोलकाची लांबी (L) निश्चित करणे',
        title: 'आधार बिंदूपासून प्रभावी लांबी ठरवणे',
        explanation: 'दोऱ्याची लांबी L निश्चित करा. आवर्तकाळ T = 2π√(L/g) असतो.',
        scientificInsight: 'आवर्तकाळ केवळ लांबीवर अवलंबून असतो, वजनावर नाही.',
        actionPrompt: 'लांबी स्लाइडर सेट करा.',
      },
      {
        stepNumber: 2,
        badge: 'टप्पा २: लहान कोनीय विस्थापन (θ < १५°)',
        title: 'गोळ्याला लहान कोनात विस्थापित करणे',
        explanation: 'साध्या आवर्त गतीसाठी कोन १५° पेक्षा कमी ठेवा.',
        scientificInsight: 'लहान कोनात sin θ ≈ θ मानले जाते.',
        actionPrompt: 'कोन ५°-१२° दरम्यान ठेवा.',
      },
      {
        stepNumber: 3,
        badge: 'टप्पा ३: दोलन सुरू करणे',
        title: 'गोळा सोडणे व हालचाल मोजणे',
        explanation: 'गोळा धक्का न देता सोडा. सेन्सर दोलने मोजेल.',
        scientificInsight: 'एक पूर्ण दोलन चक्र अचूक मोजले जाते.',
        actionPrompt: '"दोलन सुरू करा" दाबा.',
      },
      {
        stepNumber: 4,
        badge: 'टप्पा ४: १० दोलनांची वेळ व g ची गणना',
        title: 'गुरुत्वीय प्रवेग g मोजणे',
        explanation: '१० दोलनांची वेळ मोजून T काढा. g = 4π²·L / T² ने g चे मूल्य मिळेल.',
        scientificInsight: 'L विरुद्ध T² चा आलेख सरळ रेषा असतो.',
        actionPrompt: '"१० दोलने नोंदवा" दाबून वहीत साठवा.',
      },
    ],
    ta: [
      {
        stepNumber: 1,
        badge: 'படி 1: ஊசல் நீளம் (L) அமைத்தல்',
        title: 'ஊசலின் நீளத்தை அளவிடுதல்',
        explanation: 'ஊசலின் நீளம் L-ஐ அமைக்கவும். T = 2π√(L/g).',
        scientificInsight: 'அலைவுக்காலம் நீளத்தை மட்டுமே சார்ந்தது, எடையை அல்ல.',
        actionPrompt: 'நீளத்தை அமைக்கவும்.',
      },
      {
        stepNumber: 2,
        badge: 'படி 2: சிறிய கோண இடப்பெயர்ச்சி',
        title: 'குறைந்த கோணத்தில் (θ < 15°) ஊசலை இழுத்தல்',
        explanation: 'சீரான அலைவு இயக்கத்திற்கு கோணத்தை 15°-க்கு குறைவாக வைக்கவும்.',
        scientificInsight: 'சிறிய கோணத்தில் sin θ ≈ θ ஆகும்.',
        actionPrompt: 'கோணத்தை அமைக்கவும்.',
      },
      {
        stepNumber: 3,
        badge: 'படி 3: அலைவை தொடங்குதல்',
        title: 'ஊசலை விடுவித்தல் & சென்சார் கண்காணிப்பு',
        explanation: 'ஊசலை மெதுவாக விடவும். லேசர் சென்சார் அலைவுகளைக் கணக்கிடும்.',
        scientificInsight: 'ஒரு முழு அலைவு துல்லியமாக கண்காணிக்கப்படுகிறது.',
        actionPrompt: '"அலைவை தொடங்கு" அழுத்தவும்.',
      },
      {
        stepNumber: 4,
        badge: 'படி 4: 10 அலைவுகளின் நேரம் & g கணக்கீடு',
        title: 'புவியீர்ப்பு முடுக்கம் g-ஐக் கணக்கிடுதல்',
        explanation: '10 அலைவுகளுக்கான நேரத்தை அளந்து T மற்றும் g = 4π²·L / T² கணக்கிடவும்.',
        scientificInsight: 'g-ன் மதிப்பு புவியீர்ப்பு முடுக்கத்தை உறுதிப்படுத்துகிறது.',
        actionPrompt: 'குறிப்பேட்டில் பதிவு செய்யவும்.',
      },
    ],
    te: [
      {
        stepNumber: 1,
        badge: 'దశ 1: లోలకం పొడవు (L)',
        title: 'లోలకం పొడవును సర్దుబాటు చేయడం',
        explanation: 'లోలకం పొడవు L ని సెట్ చేయండి. T = 2π√(L/g).',
        scientificInsight: 'ఆవర్తన కాలం పొడవుపై మాత్రమే ఆధారపడి ఉంటుంది, ద్రవ్యరాశిపై కాదు.',
        actionPrompt: 'పొడవు స్లైడర్ సెట్ చేయండి.',
      },
      {
        stepNumber: 2,
        badge: 'దశ 2: చిన్న కోణ స్థానభ్రంశం (θ < 15°)',
        title: 'గుండును చిన్న కోణంలో లాగడం',
        explanation: 'సరళ హరాత్మక చలనం కోసం కోణాన్ని 15° కన్నా తక్కువ ఉంచండి.',
        scientificInsight: 'చిన్న కోణాలలో sin θ ≈ θ అవుతుంది.',
        actionPrompt: 'కోణం సెట్ చేయండి.',
      },
      {
        stepNumber: 3,
        badge: 'దశ 3: డోలనం ప్రారంభం',
        title: 'గుండును విడుదల చేయడం & సెన్సార్ కొలత',
        explanation: 'గుండును నెమ్మదిగా వదలండి. లేజర్ సెన్సార్ డోలనాలను లెక్కిస్తుంది.',
        scientificInsight: 'ఒక పూర్తి డోలనం ఖచ్చితంగా లెక్కించబడుతుంది.',
        actionPrompt: '"డోలనం ప్రారంభించు" క్లిక్ చేయండి.',
      },
      {
        stepNumber: 4,
        badge: 'దశ 4: 10 డోలనాల సమయం & g గణన',
        title: 'గురుత్వ త్వరణం g ను లెక్కించడం',
        explanation: '10 డోలనాల సమయం కొలిచి T కనుగొనండి. g = 4π²·L / T² తో g విలువ వస్తుంది.',
        scientificInsight: 'L vs T² గ్రాఫ్ ఒక సరళ రేఖ అవుతుంది.',
        actionPrompt: 'నోట్‌బుక్‌లో నమోదు చేయండి.',
      },
    ],
    gu: [
      {
        stepNumber: 1,
        badge: 'પગલું ૧: લોલકની લંબાઈ (L)',
        title: 'લોલકની લંબાઈ નક્કી કરવી',
        explanation: 'દોરીની લંબાઈ L ગોઠવો. T = 2π√(L/g).',
        scientificInsight: 'આવર્તકાળ માત્ર લંબાઈ પર આધાર રાખે છે, દળ પર નહીં.',
        actionPrompt: 'લંબાઈ સ્લાઇડર સેટ કરો.',
      },
      {
        stepNumber: 2,
        badge: 'પગલું ૨: નાનો કોણીય ખૂણો (θ < ૧૫°)',
        title: 'ગોળાને નાના ખૂણે ખસેડવો',
        explanation: 'સરળ આવર્ત ગતિ માટે ખૂણો ૧૫° કરતાં નાનો રાખો.',
        scientificInsight: 'નાના ખૂણા માટે sin θ ≈ θ ગણાય છે.',
        actionPrompt: 'ખૂણો સેટ કરો.',
      },
      {
        stepNumber: 3,
        badge: 'પગલું ૩: દોલન શરૂ કરવું',
        title: 'ગોળો મુક્ત કરવો અને સેન્સર માપન',
        explanation: 'ગોળાને ધક્કો માર્યા વગર છોડો. સેન્સર દોલન ગણશે.',
        scientificInsight: 'એક સંપૂર્ણ દોલન ચોકસાઈથી મપાય છે.',
        actionPrompt: '"દોલન શરૂ કરો" ક્લિક કરો.',
      },
      {
        stepNumber: 4,
        badge: 'પગલું ૪: ૧૦ દોલનનો સમય અને g ની ગણતરી',
        title: 'ગુરુત્વપ્રવેગ g ની ગણતરી',
        explanation: '૧૦ દોલનનો સમય માપી T અને g = 4π²·L / T² શોધો.',
        scientificInsight: 'L વિરુદ્ધ T² નો આલેખ સીધી રેખા મળે છે.',
        actionPrompt: 'નોંધપોથીમાં સાચવો.',
      },
    ],
    kn: [
      {
        stepNumber: 1,
        badge: 'ಹಂತ 1: ಲೋಲಕದ ಉದ್ದ (L)',
        title: 'ಲೋಲಕದ ಉದ್ದವನ್ನು ಸರಿಹೊಂದಿಸುವುದು',
        explanation: 'ದಾರದ ಉದ್ದ L ಅನ್ನು ಹೊಂದಿಸಿ. T = 2π√(L/g).',
        scientificInsight: 'ಆವರ್ತಕಾಲವು ಉದ್ದದ ಮೇಲೆ ಮಾತ್ರ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ, ತೂಕದ ಮೇಲಲ್ಲ.',
        actionPrompt: 'ಉದ್ದ ಸ್ಲೈಡರ್ ಹೊಂದಿಸಿ.',
      },
      {
        stepNumber: 2,
        badge: 'ಹಂತ 2: ಸಣ್ಣ ಕೋನ ಸ್ಥಳಾಂತರ (θ < 15°)',
        title: 'ಗುಂಡನ್ನು ಸಣ್ಣ ಕೋನಕ್ಕೆ ಎಳೆಯುವುದು',
        explanation: 'ಸರಳ ಆವರ್ತಕ ಚಲನೆಗಾಗಿ ಕೋನವನ್ನು 15° ಗಿಂತ ಕಡಿಮೆ ಇರಿಸಿ.',
        scientificInsight: 'ಸಣ್ಣ ಕೋನದಲ್ಲಿ sin θ ≈ θ ಆಗಿರುತ್ತದೆ.',
        actionPrompt: 'ಕೋನ ಹೊಂದಿಸಿ.',
      },
      {
        stepNumber: 3,
        badge: 'ಹಂತ 3: ಆಂದೋಲನ ಪ್ರಾರಂಭ',
        title: 'ಗುಂಡನ್ನು ಬಿಡುಗಡೆ ಮಾಡುವುದು & ಸೆನ್ಸಾರ್ ಎಣಿಕೆ',
        explanation: 'ಗುಂಡನ್ನು ನೂಕದೆ ಬಿಡಿ. ಲೇಸರ್ ಸೆನ್ಸಾರ್ ಆಂದೋಲನವನ್ನು ಎಣಿಸುತ್ತದೆ.',
        scientificInsight: 'ಒಂದು ಪೂರ್ಣ ಆಂದೋಲನವನ್ನು ನಿಖರವಾಗಿ ಎಣಿಸಲಾಗುತ್ತದೆ.',
        actionPrompt: '"ಆಂದೋಲನ ಪ್ರಾರಂಭಿಸಿ" ಒತ್ತಿರಿ.',
      },
      {
        stepNumber: 4,
        badge: 'ಹಂತ 4: 10 ಆಂದೋಲನಗಳ ಸಮಯ & g ಲೆಕ್ಕಾಚಾರ',
        title: 'ಗುರುತ್ವಾಕರ್ಷಣೆಯ ವೇಗೋತ್ಕರ್ಷ g ಅಳೆಯುವುದು',
        explanation: '10 ಆಂದೋಲನಗಳ ಸಮಯ ಅಳೆದು T ಮತ್ತು g = 4π²·L / T² ಲೆಕ್ಕ ಹಾಕಿ.',
        scientificInsight: 'L ಮತ್ತು T² ನಡುವಿನ ಗ್ರಾಫ್ ನೇರ ರೇಖೆಯಾಗಿರುತ್ತದೆ.',
        actionPrompt: 'ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿ.',
      },
    ],
  },
};

/**
 * Returns the guide content for the requested experiment, language and step.
 *
 * Safe fallbacks are intentional:
 * - unknown experiment -> photosynthesis guide
 * - unavailable language -> English, then the first available language
 * - invalid/missing step -> first available step
 *
 * The function always returns a StepGuideInfo so existing UI components do not
 * need to add null checks just to display the guide.
 */
export const getLiveStepGuide = (
  expId: string,
  lang: LanguageCode,
  stepNum: number | string
): StepGuideInfo => {
  const normalizedExperimentId = String(expId ?? '').trim();
  const experimentGuides =
    LIVE_STEP_GUIDES[normalizedExperimentId] ??
    LIVE_STEP_GUIDES.exp_photosynthesis;

  const requestedLanguage = String(lang ?? '').trim() as LanguageCode;
  const availableLanguages = Object.keys(experimentGuides) as LanguageCode[];

  const languageGuides =
    experimentGuides[requestedLanguage] ??
    experimentGuides.en ??
    experimentGuides[availableLanguages[0]];

  // The default experiment and its English guide are part of this file.
  // This final guard protects the UI if the data is edited incorrectly later.
  const safeGuides =
    languageGuides && languageGuides.length > 0
      ? languageGuides
      : LIVE_STEP_GUIDES.exp_photosynthesis.en;

  const numericStep = Number(stepNum);
  const requestedStep = Number.isFinite(numericStep) ? numericStep : 1;

  return (
    safeGuides.find((guide) => guide.stepNumber === requestedStep) ??
    safeGuides[0] ??
    LIVE_STEP_GUIDES.exp_photosynthesis.en[0]
  );
};
