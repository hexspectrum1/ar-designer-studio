/* ------------------------------------------------------------------
   AR Designer Studio: all editable content lives here.
   To swap in the owner's real pieces: drop new images into
   assets/img and change the `img`, `name` and detail fields below.
------------------------------------------------------------------- */
window.AR = {
  brand: "AR Designer Studio",
  whatsapp: "918306123809",          // international format, no "+"
  phoneDisplay: "+91 83061 23809",
  instagram: "",                      // [PLACEHOLDER: Instagram handle, e.g. "ardesignerstudio"]
  address: "[PLACEHOLDER: Studio address, City]",
  hours: "[PLACEHOLDER: Opening hours, e.g. Mon–Sat, 11am–8pm]",
  mapsQuery: "AR Designer Studio",

  /* Every design on the site. category: lehenga | bridal | saree */
  designs: [
    { id: "rajmahal-ivory", name: "Rajmahal Ivory", category: "bridal", img: "bridal-ivory-velvet.webp",
      line: "Ivory raw silk, red velvet dupatta, tasselled off-shoulder blouse.",
      fabric: "Raw silk & velvet", work: "Zardozi, dabka, kundan", palette: "Ivory · Sindoor red · Gold" },
    { id: "sindoor-shringaar", name: "Sindoor Shringaar", category: "lehenga", img: "lehenga-ivory-red.webp",
      line: "A champagne lehenga framed in sindoor red borders and a sheer red-edged dupatta.",
      fabric: "Silk & net", work: "Gota, sequin, resham", palette: "Champagne · Red · Gold" },
    { id: "swarna-mahal", name: "Swarna Mahal", category: "bridal", img: "lehenga-gold-mirror.webp",
      line: "Head-to-toe antique gold with a veil-length tissue dupatta.",
      fabric: "Tissue & net", work: "Zari, cutdana, pearl", palette: "Antique gold" },
    { id: "gulnaar", name: "Gulnaar", category: "bridal", img: "bridal-ivory-rose.webp",
      line: "White silk blooming with red threadwork roses and a crystal-edged dupatta.",
      fabric: "Silk & organza", work: "Resham, crystal, sequin", palette: "White · Rose red · Silver" },
    { id: "neelam-raat", name: "Neelam Raat", category: "bridal", img: "bridal-navy-velvet.webp",
      line: "Midnight navy velvet under dense zardozi, for evening vows.",
      fabric: "Velvet & tissue", work: "Zardozi, dabka", palette: "Navy · Antique gold" },
    { id: "sandhya", name: "Sandhya", category: "lehenga", img: "lehenga-ombre-crystal.webp",
      line: "An ombré from saffron to plum, scattered with crystals like dusk light.",
      fabric: "Net", work: "Crystal, sequin, bead", palette: "Saffron · Plum · Silver" },
    { id: "champagne-noor", name: "Champagne Noor", category: "lehenga", img: "lehenga-champagne.webp",
      line: "Rose-gold mirror work with a cape-length dupatta.",
      fabric: "Net & organza", work: "Mirror, resham, sequin", palette: "Champagne · Blush" },
    { id: "moti-gulabi", name: "Moti Gulabi", category: "lehenga", img: "lehenga-blush-pearl.webp",
      line: "Blush silk sewn with pearls and silver resham florals.",
      fabric: "Silk & net", work: "Pearl, resham", palette: "Blush · Silver" },
    { id: "haldi-dhoop", name: "Haldi Dhoop", category: "lehenga", img: "lehenga-haldi-mirror.webp",
      line: "Marigold yellow with mirror work, made for the haldi morning.",
      fabric: "Chanderi & net", work: "Mirror, gota patti", palette: "Marigold · Coral" },
    { id: "mehendi-bagh", name: "Mehendi Bagh", category: "lehenga", img: "lehenga-sage-floral.webp",
      line: "Sage and ivory, embroidered like a garden in bloom.",
      fabric: "Georgette & net", work: "Thread, sequin", palette: "Sage · Ivory" },
    { id: "laal-dulhan", name: "Laal Dulhan", category: "bridal", img: "model-maroon.webp",
      line: "Classic maroon velvet, styled head to toe.",
      fabric: "Velvet & net", work: "Zari, zardozi", palette: "Maroon · Gold" },
    { id: "panna-zari", name: "Panna Zari", category: "saree", img: "saree-teal-zari.webp",
      line: "Peacock teal georgette with a jewelled zari pallu and pearl latkans.",
      fabric: "Georgette", work: "Zari, sequin, pearl", palette: "Teal · Gold" },
    { id: "hariyali", name: "Hariyali", category: "saree", img: "saree-emerald-drape.webp",
      line: "Emerald pre-draped saree with a gold scalloped border that trails.",
      fabric: "Net & silk", work: "Zari, cutdana", palette: "Emerald · Gold" },
    { id: "kashi-wine", name: "Kashi Wine", category: "saree", img: "saree-wine-banarasi.webp",
      line: "Banarasi silk in deep wine with a woven antique-gold pallu.",
      fabric: "Banarasi silk", work: "Handwoven zari", palette: "Wine · Antique gold" },
    { id: "rani-kanchi", name: "Rani Kanchi", category: "saree", img: "saree-rani-kanjivaram.webp",
      line: "Rani pink Kanjivaram with a broad temple border.",
      fabric: "Kanjivaram silk", work: "Woven zari border", palette: "Rani pink · Gold" },
    { id: "chandni", name: "Chandni", category: "saree", img: "saree-ivory-tissue.webp",
      line: "Ivory tissue organza edged in gota and mukaish, light as moonlight.",
      fabric: "Tissue organza", work: "Gota, mukaish", palette: "Ivory · Pale gold" }
  ],

  /* Try the Look: a wedding told in four chapters (ids reference designs above) */
  story: [
    { chapter: "I", ceremony: "The Haldi", title: "Morning, in marigold.", design: "haldi-dhoop",
      text: "Turmeric, laughter and sunlight. A light chanderi lehenga in marigold mirror work, made to move and easy to wear on a long, bright morning." },
    { chapter: "II", ceremony: "The Mehendi", title: "A garden, embroidered.", design: "mehendi-bagh",
      text: "Sage and ivory florals for the afternoon of henna and songs. Soft enough to sit in for hours, detailed enough for the close-up photographs." },
    { chapter: "III", ceremony: "The Pheras", title: "The red you'll remember.", design: "rajmahal-ivory",
      text: "Ivory raw silk with a sindoor velvet dupatta and gold zardozi all the way to the hem. This is the look the whole day is planned around." },
    { chapter: "IV", ceremony: "The Reception", title: "Gold, after dark.", design: "swarna-mahal",
      text: "Antique gold from neckline to veil. Built to catch the chandelier light as you walk in as a newly married woman." }
  ],

  /* Atelier process */
  process: [
    { n: "01", title: "Consultation", img: "boutique.webp",
      text: "Visit the studio or book a video call. Tell us about the occasion, the colours you love and what you want to feel like on the day." },
    { n: "02", title: "Design & measurements", img: "atelier-swatches.webp",
      text: "We bring fabrics, borders and swatches to the table and sketch the silhouette, then take your measurements properly." },
    { n: "03", title: "Handwork", img: "detail-aari-hands.webp",
      text: "Aari, zardozi, gota and mirror work, done by hand on the frame. This is where a piece becomes yours." },
    { n: "04", title: "Fittings & finishing", img: "detail-zardozi.webp",
      text: "Trial fittings until the fall, the drape and the blouse sit exactly right. Then it's pressed, packed and ready for your day." }
  ]
};
