// Shapath — document templates (predefined, reviewed). No AI-generated clauses.
window.SHAPATH_TEMPLATES = [
  {
    id: "name_correction",
    nameHi: "Naam Sudhaar Shapath Patra (Name Correction Affidavit)",
    nameEn: "Name Correction Affidavit",
    descHi: "Certificate / document mein galat naam ko sahi naam se replace karne ke liye.",
    descEn: "Correct a wrongly spelled name in a certificate/document.",
    keywords: ["naam", "name", "galat", "correction", "sudhaar", "spelling", "certificate mein naam", "shuddhi"],
    fields: [
      { key: "deponent_name", labelHi: "Deponent ka naam", labelEn: "Deponent name", required: true, qHi: "Aapka poora naam kya hai?", qEn: "What is your full name?" },
      { key: "father_name", labelHi: "Pita / Pati ka naam", labelEn: "Father/Husband name", required: true, qHi: "Aapke pita ya pati ka naam?", qEn: "Father's or husband's name?" },
      { key: "age", labelHi: "Umar", labelEn: "Age", required: true, qHi: "Aapki umar kitni hai?", qEn: "What is your age?" },
      { key: "address", labelHi: "Pura address", labelEn: "Full address", required: true, qHi: "Aapka pura address kya hai?", qEn: "Your full address?" },
      { key: "wrong_name", labelHi: "Galat naam (document mein)", labelEn: "Wrong name (in document)", required: true, qHi: "Document mein naam kaise likha hai (galat)?", qEn: "How is the name wrongly written?" },
      { key: "correct_name", labelHi: "Sahi naam", labelEn: "Correct name", required: true, qHi: "Sahi naam kya hona chahiye?", qEn: "What should the correct name be?" },
      { key: "document_name", labelHi: "Kaunsa document", labelEn: "Which document", required: true, qHi: "Kaunse certificate/document mein ye naam hai?", qEn: "Which certificate/document has the wrong name?" },
      { key: "id_number", labelHi: "ID number (optional)", labelEn: "ID number (optional)", required: false, qHi: "Koi ID number (Aadhaar/PAN) dena hai? (skip ke liye 'skip')", qEn: "Any ID number? (say 'skip' to skip)" },
      { key: "place", labelHi: "Sthan (city)", labelEn: "Place (city)", required: true, qHi: "Aaj aap kis city mein hain?", qEn: "Which city are you in today?" },
      { key: "date", labelHi: "Tarikh", labelEn: "Date", required: true, qHi: "Aaj ki tarikh?", qEn: "Today's date?" },
    ],
    render: function (f) {
      const d = (k) => (f[k] && String(f[k]).trim()) || "__________";
      return [
        { type: "title", text: "SHAPATH PATRA (AFFIDAVIT)" },
        { type: "subtitle", text: "Naam Sudhaar (Name Correction)" },
        { type: "para", text: `Main, ${d("deponent_name")}, pita/pati ${d("father_name")}, umar ${d("age")} varsh, nivasi ${d("address")}, shapath leta/leti hoon ki:` },
        { type: "para", text: `1. Mera naam mera asli naam "${d("correct_name")}" hai.` },
        { type: "para", text: `2. Parantu ${d("document_name")} mein mera naam galat tarike se "${d("wrong_name")}" likha gaya hai.` },
        { type: "para", text: `3. Dono naam ek hi vyakti (main) ka hain. Yeh galati typing/printing ki wajah se hui hai.` },
        { type: "para", text: `4. Main is affidavit ke madhyam se apne sahi naam "${d("correct_name")}" ki pushti karta/karti hoon, taaki sambandhit adhikari anumodit correction kar sake.` },
        { type: "para", text: `Pramanit: Aadhaar/PAN ${d("id_number")}` },
        { type: "sig", text: `Deponent: ${d("deponent_name")}` },
        { type: "sig", text: `Sthan: ${d("place")}    Tarikh: ${d("date")}` },
        { type: "sig", text: "Signature / Ungli ka nishan: __________" },
      ];
    },
    nextSteps: [
      "Yeh affidavit 100/500 rupees ke non-judicial stamp paper par print karwayein (state ke rules check karein).",
      "Notary / Oath Commissioner se notarise karwayein (signature + seal).",
      "Original certificate + affidavit + ID proof ke copies ke saath issuing authority (school/board/university/passport office) mein jama karein.",
      "Correction ke liye prescribed form + fee (agar applicable) bhi submit karein.",
      "Processing time aur fees office se verify karein.",
    ]
  },
  {
    id: "address",
    nameHi: "Pata Sudhaar / Nivasi Shapath Patra (Address Affidavit)",
    nameEn: "Address Affidavit",
    descHi: "Address change / address proof ke liye affidavit.",
    descEn: "Affidavit for address change or address proof.",
    keywords: ["pata", "address", "nivasi", "residence", "rakhne", "ghar", "makan"],
    fields: [
      { key: "deponent_name", labelHi: "Deponent ka naam", labelEn: "Deponent name", required: true, qHi: "Aapka poora naam?", qEn: "Your full name?" },
      { key: "father_name", labelHi: "Pita / Pati ka naam", labelEn: "Father/Husband name", required: true, qHi: "Pita ya pati ka naam?", qEn: "Father's or husband's name?" },
      { key: "age", labelHi: "Umar", labelEn: "Age", required: true, qHi: "Umar?", qEn: "Age?" },
      { key: "old_address", labelHi: "Purana pata", labelEn: "Old address", required: true, qHi: "Purana pata kya tha?", qEn: "What was your old address?" },
      { key: "new_address", labelHi: "Naya pata", labelEn: "New address", required: true, qHi: "Naya pata kya hai?", qEn: "What is your new address?" },
      { key: "reason", labelHi: "Karan", labelEn: "Reason", required: true, qHi: "Address change ka karan?", qEn: "Reason for address change?" },
      { key: "id_number", labelHi: "ID number (optional)", labelEn: "ID number (optional)", required: false, qHi: "ID number? (skip ke liye 'skip')", qEn: "ID number? (skip to skip)" },
      { key: "place", labelHi: "Sthan (city)", labelEn: "Place (city)", required: true, qHi: "Aaj kis city mein hain?", qEn: "Which city today?" },
      { key: "date", labelHi: "Tarikh", labelEn: "Date", required: true, qHi: "Aaj ki tarikh?", qEn: "Today's date?" },
    ],
    render: function (f) {
      const d = (k) => (f[k] && String(f[k]).trim()) || "__________";
      return [
        { type: "title", text: "SHAPATH PATRA (AFFIDAVIT)" },
        { type: "subtitle", text: "Pata / Nivasi (Address)" },
        { type: "para", text: `Main, ${d("deponent_name")}, pita/pati ${d("father_name")}, umar ${d("age")} varsh, shapath leta/leti hoon ki:` },
        { type: "para", text: `1. Main pehle ${d("old_address")} par nivas karta/karti tha/thi.` },
        { type: "para", text: `2. Ab main ${d("new_address")} par nivas karta/karti hoon.` },
        { type: "para", text: `3. Pata badalne ka karan: ${d("reason")}.` },
        { type: "para", text: `4. Dono pate ek hi vyakti (main) ke hain. Yeh affidavit address proof / update ke liye hai.` },
        { type: "para", text: `Pramanit: Aadhaar/PAN ${d("id_number")}` },
        { type: "sig", text: `Deponent: ${d("deponent_name")}` },
        { type: "sig", text: `Sthan: ${d("place")}    Tarikh: ${d("date")}` },
        { type: "sig", text: "Signature / Ungli ka nishan: __________" },
      ];
    },
    nextSteps: [
      "Stamp paper + notarisation (state rules).",
      "Bank / gas / electricity / passport office ko update ke liye submit karein saath mein address proof (utility bill, rent agreement).",
      "Aadhaar address update ke liye UIDAI portal / enrolment centre visit.",
      "Ration card / voter ID update ke liye sambandhit office.",
    ]
  },
  {
    id: "rti",
    nameHi: "RTI Application (Suchana Ka Adhikar)",
    nameEn: "RTI Application",
    descHi: "Kisi sarkari department se jaankari maangne ke liye.",
    descEn: "Request information from a public authority under RTI Act 2005.",
    keywords: ["rti", "right to information", "suchana", "jaankari", "information", "department", "sarkari", "adhikar"],
    fields: [
      { key: "applicant_name", labelHi: "Applicant ka naam", labelEn: "Applicant name", required: true, qHi: "Aapka poora naam?", qEn: "Your full name?" },
      { key: "address", labelHi: "Pura address", labelEn: "Full address", required: true, qHi: "Aapka pura address?", qEn: "Your full address?" },
      { key: "phone", labelHi: "Phone", labelEn: "Phone", required: true, qHi: "Phone number?", qEn: "Phone number?" },
      { key: "email", labelHi: "Email (optional)", labelEn: "Email (optional)", required: false, qHi: "Email? (skip ke liye 'skip')", qEn: "Email? (skip to skip)" },
      { key: "authority", labelHi: "Kis department/office", labelEn: "Public authority", required: true, qHi: "Kis department ya office se jaankari chahiye?", qEn: "Which department/office?" },
      { key: "info_sought", labelHi: "Kaunsi jaankari", labelEn: "Information sought", required: true, qHi: "Aapko kaunsi jaankari chahiye? Detail mein boliye.", qEn: "What information do you need? Describe in detail." },
      { key: "period", labelHi: "Kis avadhi ka", labelEn: "Period", required: false, qHi: "Kis time period ka data? (skip ke liye 'skip')", qEn: "Time period? (skip to skip)" },
      { key: "place", labelHi: "Sthan (city)", labelEn: "Place (city)", required: true, qHi: "Aaj kis city mein hain?", qEn: "Which city today?" },
      { key: "date", labelHi: "Tarikh", labelEn: "Date", required: true, qHi: "Aaj ki tarikh?", qEn: "Today's date?" },
    ],
    render: function (f) {
      const d = (k) => (f[k] && String(f[k]).trim()) || "__________";
      return [
        { type: "title", text: "APPLICATION UNDER RIGHT TO INFORMATION ACT, 2005" },
        { type: "para", text: `To,` },
        { type: "para", text: `The Public Information Officer,` },
        { type: "para", text: `${d("authority")}` },
        { type: "para", text: `` },
        { type: "para", text: `Subject: Request for information under RTI Act, 2005.` },
        { type: "para", text: `Respected Sir/Madam,` },
        { type: "para", text: `I, ${d("applicant_name")}, resident of ${d("address")}, request the following information${d("period") !== "__________" ? " for the period " + d("period") : ""}:` },
        { type: "para", text: `${d("info_sought")}` },
        { type: "para", text: `I am enclosing the RTI application fee of Rs. 10/- (Indian Postal Order / DD / cash as applicable).` },
        { type: "para", text: `Kindly provide the information within 30 days as per Section 7 of the RTI Act, 2005. If the information is not held by your office, please transfer this application to the concerned authority under Section 6(3).` },
        { type: "para", text: `Contact: ${d("phone")}  Email: ${d("email")}` },
        { type: "sig", text: `Applicant: ${d("applicant_name")}` },
        { type: "sig", text: `Sthan: ${d("place")}    Tarikh: ${d("date")}` },
        { type: "sig", text: "Signature: __________" },
      ];
    },
    nextSteps: [
      "RTI fee Rs. 10 (IPO/DD/cash) attach karein. BPL applicants ke liye fee nahi (BPL certificate attach).",
      "Sahi Public Information Officer (PIO) ko address karein; department ka website check karein.",
      "Registered post / speed post se bhejein ya online RTI portal (rtionline.gov.in) use karein.",
      "Reply 30 din mein aana chahiye; nahi aaya to First Appeal (30 din ke andar) file karein.",
      "Information ka scope clear rakhein; vague requests reject ho sakti hain.",
    ]
  },
  {
    id: "lost_document",
    nameHi: "Khoya Hua Dastavez Shapath Patra (Lost Document Affidavit)",
    nameEn: "Lost Document Affidavit",
    descHi: "Khoya / chori / gum hua document ke liye affidavit (FIR + duplicate ke liye).",
    descEn: "Affidavit for lost/stolen document to obtain duplicate.",
    keywords: ["khoya", "lost", "gum", "missing", "chori", "stolen", "duplicate", "dastavez"],
    fields: [
      { key: "deponent_name", labelHi: "Deponent ka naam", labelEn: "Deponent name", required: true, qHi: "Aapka poora naam?", qEn: "Your full name?" },
      { key: "father_name", labelHi: "Pita / Pati ka naam", labelEn: "Father/Husband name", required: true, qHi: "Pita ya pati ka naam?", qEn: "Father's or husband's name?" },
      { key: "age", labelHi: "Umar", labelEn: "Age", required: true, qHi: "Umar?", qEn: "Age?" },
      { key: "address", labelHi: "Pura address", labelEn: "Full address", required: true, qHi: "Pura address?", qEn: "Full address?" },
      { key: "doc_type", labelHi: "Kaunsa document khoya", labelEn: "Lost document type", required: true, qHi: "Kaunsa document khoya hai? (marksheet, certificate, PAN, etc.)", qEn: "Which document is lost?" },
      { key: "doc_details", labelHi: "Document details (number/date)", labelEn: "Document details", required: true, qHi: "Document ka number, date, issuing authority?", qEn: "Document number, date, issuing authority?" },
      { key: "circumstances", labelHi: "Kaise khoya", labelEn: "Circumstances", required: true, qHi: "Kaise / kab khoya? Thoda detail.", qEn: "How/when was it lost? Details." },
      { key: "id_number", labelHi: "ID number (optional)", labelEn: "ID number (optional)", required: false, qHi: "ID number? (skip ke liye 'skip')", qEn: "ID number? (skip to skip)" },
      { key: "place", labelHi: "Sthan (city)", labelEn: "Place (city)", required: true, qHi: "Aaj kis city mein hain?", qEn: "Which city today?" },
      { key: "date", labelHi: "Tarikh", labelEn: "Date", required: true, qHi: "Aaj ki tarikh?", qEn: "Today's date?" },
    ],
    render: function (f) {
      const d = (k) => (f[k] && String(f[k]).trim()) || "__________";
      return [
        { type: "title", text: "SHAPATH PATRA (AFFIDAVIT)" },
        { type: "subtitle", text: "Khoya Hua Dastavez (Lost Document)" },
        { type: "para", text: `Main, ${d("deponent_name")}, pita/pati ${d("father_name")}, umar ${d("age")} varsh, nivasi ${d("address")}, shapath leta/leti hoon ki:` },
        { type: "para", text: `1. Mera ${d("doc_type")} (details: ${d("doc_details")}) kho gaya hai.` },
        { type: "para", text: `2. Yeh document ${d("circumstances")}.` },
        { type: "para", text: `3. Mainne is document ki khojbhin ke liye reasonable prayas kiye, par safalta nahi mili.` },
        { type: "para", text: `4. Main is affidavit ke madhyam se declaration karta/karti hoon ki uparokt document mera hai aur main uski duplicate copy ke liye apply kar raha/rahi hoon.` },
        { type: "para", text: `5. Main promise karta/karti hoon ki yadi original document milta hai to main use turant sambandhit authority ko handover karunga/karungi.` },
        { type: "para", text: `Pramanit: Aadhaar/PAN ${d("id_number")}` },
        { type: "sig", text: `Deponent: ${d("deponent_name")}` },
        { type: "sig", text: `Sthan: ${d("place")}    Tarikh: ${d("date")}` },
        { type: "sig", text: "Signature / Ungli ka nishan: __________" },
      ];
    },
    nextSteps: [
      "Pehle police station mein FIR / lost report darj karwayein (copy rakhein).",
      "Newspaper mein lost notice (agar required) publish karwayein.",
      "Issuing authority (board/university/RTO) ko affidavit + FIR copy + ID proof dekar duplicate apply karein.",
      "Stamp paper + notarisation.",
      "Fees aur processing time office se verify karein.",
    ]
  },
  {
    id: "general",
    nameHi: "Samanya Shapath Patra (General Affidavit)",
    nameEn: "General Affidavit",
    descHi: "Kisi bhi general purpose ke liye shapath patra.",
    descEn: "General-purpose affidavit.",
    keywords: ["shapath", "affidavit", "halafnama", "general", "samanya", "declaration"],
    fields: [
      { key: "deponent_name", labelHi: "Deponent ka naam", labelEn: "Deponent name", required: true, qHi: "Aapka poora naam?", qEn: "Your full name?" },
      { key: "father_name", labelHi: "Pita / Pati ka naam", labelEn: "Father/Husband name", required: true, qHi: "Pita ya pati ka naam?", qEn: "Father's or husband's name?" },
      { key: "age", labelHi: "Umar", labelEn: "Age", required: true, qHi: "Umar?", qEn: "Age?" },
      { key: "address", labelHi: "Pura address", labelEn: "Full address", required: true, qHi: "Pura address?", qEn: "Full address?" },
      { key: "statement", labelHi: "Kya declare karna hai", labelEn: "Statement/purpose", required: true, qHi: "Aap kya declare karna chahte hain? Detail mein boliye.", qEn: "What do you want to declare? Describe." },
      { key: "id_number", labelHi: "ID number (optional)", labelEn: "ID number (optional)", required: false, qHi: "ID number? (skip ke liye 'skip')", qEn: "ID number? (skip to skip)" },
      { key: "place", labelHi: "Sthan (city)", labelEn: "Place (city)", required: true, qHi: "Aaj kis city mein hain?", qEn: "Which city today?" },
      { key: "date", labelHi: "Tarikh", labelEn: "Date", required: true, qHi: "Aaj ki tarikh?", qEn: "Today's date?" },
    ],
    render: function (f) {
      const d = (k) => (f[k] && String(f[k]).trim()) || "__________";
      return [
        { type: "title", text: "SHAPATH PATRA (AFFIDAVIT)" },
        { type: "subtitle", text: "Samanya (General)" },
        { type: "para", text: `Main, ${d("deponent_name")}, pita/pati ${d("father_name")}, umar ${d("age")} varsh, nivasi ${d("address")}, shapath leta/leti hoon ki:` },
        { type: "para", text: `${d("statement")}` },
        { type: "para", text: `Main is affidavit ke zariye uparokt baat ka shapath leta/leti hoon ki yeh mere gyaan aur vishwas ke anusaar satya hai.` },
        { type: "para", text: `Pramanit: Aadhaar/PAN ${d("id_number")}` },
        { type: "sig", text: `Deponent: ${d("deponent_name")}` },
        { type: "sig", text: `Sthan: ${d("place")}    Tarikh: ${d("date")}` },
        { type: "sig", text: "Signature / Ungli ka nishan: __________" },
      ];
    },
    nextSteps: [
      "Stamp paper par print + notarisation.",
      "Jis office/kaam ke liye affidavit hai, wahan submit karein with supporting documents.",
      "Content ko lawyer se verify karwayein agar legal matter hai.",
    ]
  }
];
window.SHAPATH_getTemplate = function (id) {
  return window.SHAPATH_TEMPLATES.find(t => t.id === id) || null;
};
