"use strict";

window.BangkokRiver = (() => {
  const sources = {
    express: "https://www.chaophrayaexpressboat.com/chaophrayaexpressboat",
    tourist: "https://chaophrayatouristboat.com/tourist_boat",
    timetable: "https://chaophrayatouristboat.com/timetable21.htm",
    smile: "https://thaismilegroup.com/?page_id=10304",
    ferries: "https://md.go.th/wp-content/uploads/2025/05/เล่มรายงานพึงพอใจล่าสุดข้ามฟาก-2568.pdf",
    iconsiam: "https://iconsiam.com/en/getting-here",
    asiatique: "https://www.asiatiquethailand.com/contact-us",
  };

  // Ordered along the river from Pak Kret toward the Gulf. Spacing on the diagram is schematic.
  const main = [
    ["N33", "Pak Kret", "ปากเกร็ด", "", "Пак Крет"],
    ["N32", "Wat Klang Kret", "วัดกลางเกร็ด"],
    ["N31/1", "Baan Pak Tiwanon", "บ้านพักข้าราชบริพารติวานนท์"],
    ["N31", "Ministry of Commerce", "กระทรวงพาณิชย์"],
    ["phra-nang-klao", "Phra Nang Klao Bridge", "สะพานพระนั่งเกล้า", "MRT PP08 · Phra Nang Klao Bridge"],
    ["N30", "Nonthaburi (Pibul 3)", "นนทบุรี (พิบูลสงคราม 3)", "", "Нонтхабури Nonthaburi Municipality"],
    ["N29/1", "Rama V", "พระราม 5", "", "Rama 5"],
    ["N28", "Wat Kien", "วัดเขียน"],
    ["N27", "Wat Tuek", "วัดตึก"],
    ["N26", "Wat Khema", "วัดเขมา"],
    ["N24", "Rama VII", "พระราม 7", "", "Rama 7"],
    ["N23", "Wat Soi Thong", "วัดสร้อยทอง"],
    ["N22", "Bang Pho", "บางโพ", "MRT BL09 · Bang Pho", "Bang Po"],
    ["N21", "Kiak Kai", "เกียกกาย (วัดแก้วฟ้าฯ)", "", "Wat Kaew Fah"],
    ["N20", "Kiew Kai Ka", "เขียวไข่กา", "", "Kheaw Khai Ka"],
    ["N19", "Royal Irrigation Department", "กรมชลประทาน", "", "R.I.D."],
    ["N18", "Payap", "พายัพ"],
    ["navamindradhiraj", "Navamindradhiraj University", "มหาวิทยาลัยนวมินทราธิราช"],
    ["N16", "Krung Thon Bridge", "สะพานกรุงธน (ซังฮี้)", "", "Sung Hi"],
    ["N15", "Thewet", "เทเวศร์"],
    ["rama-viii", "Rama VIII (Thonburi)", "พระราม 8 (ฝั่งธนบุรี)", "", "Rama 8"],
    ["N13", "Phra Arthit", "พระอาทิตย์", "", "Khao San Каосан"],
    ["N12", "Phra Pinklao", "พระปิ่นเกล้า"],
    ["N11", "Thonburi Railway Station Pier", "ท่ารถไฟ"],
    ["N10", "Prannok (Wang Lang)", "พรานนก (วังหลัง)", "", "Phran Nok Siriraj Ванг Ланг"],
    ["maharaj", "Tha Maharaj", "ท่ามหาราช"],
    ["N9", "Tha Chang", "ท่าช้าง", "", "Grand Palace Большой дворец Wat Phra Kaew"],
    ["N8", "Tha Tien", "ท่าเตียน", "", "Wat Pho Ват Пхо"],
    ["wat-arun", "Wat Arun", "วัดอรุณ", "", "Temple of Dawn Ват Арун Храм рассвета"],
    ["N7", "Rajinee", "ราชินี", "MRT BL31 · Sanam Chai", "Pak Khlong Talat Flower Market цветочный рынок"],
    ["yodpiman", "Yodpiman (Pak Khlong Talat)", "ยอดพิมาน (ปากคลองตลาด)"],
    ["N6", "Memorial Bridge", "สะพานพุทธ"],
    ["N5", "Ratchawong", "ราชวงศ์", "", "Ratchawongse Chinatown Yaowarat Чайнатаун"],
    ["N4", "Marine Department", "กรมเจ้าท่า"],
    ["N3", "Si Phraya", "สี่พระยา", "", "Sri Phraya"],
    ["iconsiam", "ICONSIAM", "ไอคอนสยาม", "Gold Line G2 · Charoen Nakhon", "Айконсиам"],
    ["N1", "Oriental", "โอเรียนเต็ล"],
    ["CEN", "Sathorn (Saphan Taksin)", "สาทร (สะพานตากสิน)", "BTS S6 · Saphan Taksin", "Central Pier Сатхорн Сапхан Таксин"],
    ["S1", "Wat Sawettachat", "วัดเศวตฉัตร", "", "Wat Sawetachat"],
    ["worachanyawat", "Wat Worachanyawat", "วัดวรจรรยาวาส"],
    ["asiatique", "Asiatique", "เอเชียทีค", "", "Азиатик"],
    ["S3", "Wat Rajsingkorn", "วัดราชสิงขร", "", "Wat Ratchasingkhon"],
    ["siam-charoen", "Siam Charoen Nakhon", "สยามเจริญนคร"],
  ];

  const ferryPiers = [
    ["wat-toei", "Wat Toei", "วัดเตย"],
    ["pak-kret-municipal", "Pak Kret Municipality", "เทศบาลปากเกร็ด"],
    ["watchariwong", "Watchariwong", "วัชรีวงศ์"],
    ["sanam-nuea", "Wat Sanam Nuea", "วัดสนามเหนือ"],
    ["poramai", "Wat Poramai Yikawat", "วัดปรมัยยิกาวาส", "", "Koh Kret Ко Крет"],
    ["pa-fai", "Pa Fai", "ป่าฝ้าย"],
    ["bang-si-mueang", "Bang Si Mueang Municipality", "เทศบาลบางศรีเมือง"],
    ["bowon-mongkhon", "Wat Bowon Mongkhon", "วัดบวรมงคล"],
    ["phra-chan", "Tha Phra Chan (Thammasat)", "ท่าพระจันทร์ (ม.ธรรมศาสตร์)"],
    ["wat-rakhang", "Wat Rakhang", "วัดระฆัง"],
    ["atsadang", "Atsadang (Pak Khlong Talat)", "อัษฎางค์ (ปากคลองตลาด)"],
    ["kanlayanamit", "Wat Kanlayanamit", "วัดกัลยาณมิตร"],
    ["din-daeng", "Din Daeng", "ดินแดง"],
    ["khlong-san", "Khlong San", "คลองสาน"],
    ["wat-suwan", "Wat Suwan", "วัดสุวรรณ"],
    ["taksin-west", "Taksin", "ตากสิน"],
    ["sathu-pradit", "Sathu Pradit", "สาธุประดิษฐ์"],
    ["wat-bang-phueng", "Wat Bang Phueng", "วัดบางพึ่ง"],
    ["rama-iii", "Rama III", "พระราม 3"],
    ["lat-pho", "Khlong Lat Pho", "คลองลัดโพธิ์"],
    ["khlong-toei", "Khlong Toei", "คลองเตย"],
    ["thua-pai", "Thua Pai", "ทั่วไป"],
    ["bang-na", "Bang Na", "บางนา"],
    ["ta-luean", "Ta Luean", "ตาเลื่อน"],
    ["wat-bang-na-nok", "Wat Bang Na Nok", "วัดบางนานอก"],
    ["bang-nam-phueng", "Wat Bang Nam Phueng Nok", "วัดบางน้ำผึ้งนอก", "", "Bang Kachao Банг Качао"],
    ["phet-tra", "Phet Tra", "เภตรา", "", "Phetra"],
    ["phra-pradaeng", "Phra Pradaeng", "พระประแดง"],
    ["wibun-si", "Wibun Si", "วิบูลย์ศรี", "", "Wibunsri Pak Nam"],
    ["phra-samut-chedi", "Phra Samut Chedi", "พระสมุทรเจดีย์"],
  ];

  const expressCommon = "N30 N24 N22 N21 N18 N15 N12 N11 N10 N9 N7 N5 N4 N3 CEN";
  const yellowDay = "N30 N29/1 N28 N27 N24 N23 N22 N21 N20 N19 N18 N16 N15 rama-viii N13 N12 N11 N10 N9 N8 N7 N6 N5 N4 N3 iconsiam CEN S1 S3";
  const restrictedStops = "N20 N19 rama-viii S1";
  const lines = [
    ["orange", "О", "Оранжевый флаг", "#c74b1c", "express", "Будни, утро и вечер", "N30 N29/1 N28 N27 N26 N24 N23 N22 N21 N20 N19 N18 N16 N15 rama-viii N13 N12 N11 N10 N9 N8 N7 N6 N5 N4 N3 iconsiam CEN S1 S3", restrictedStops],
    ["yellow-peak", "Ж", "Жёлтый флаг утром и вечером", "#ad7005", "express", "Будни. Утром из Nonthaburi, вечером из Sathorn.", expressCommon],
    ["yellow-day", "Жд", "Жёлтый флаг днём", "#a76b09", "express", "Ежедневно, график зависит от дня недели", yellowDay, restrictedStops],
    ["green", "ЗЖ", "Зелёно-жёлтый флаг", "#487533", "express", "Будни. Утром из Pak Kret, вечером из Sathorn.", "N33 N32 N31/1 N31 phra-nang-klao " + expressCommon],
    ["red", "К", "Красный флаг", "#b62940", "express", "По будням утром из Nonthaburi в Sathorn.", "N30 N24 N22 N21 N15 N12 N10 N7 N5 iconsiam CEN"],
    ["blue", "Г", "Голубой туристический", "#0070a8", "tourist", "Ежедневно. У Asiatique останавливаются отдельные рейсы. Tha Tien и Yodpiman указаны в списке оператора, наличие остановки уточняйте по рейсу.", "N13 N10 maharaj N9 N8 wat-arun N7 yodpiman N5 iconsiam CEN asiatique", "N8 yodpiman asiatique"],
    ["city", "C", "Thai Smile · City", "#008174", "smile", "Электролодка. Сверьте остановки конкретного рейса.", "N12 N10 N9 wat-arun N7 N5 iconsiam CEN worachanyawat asiatique siam-charoen", "asiatique"],
    ["urban", "U", "Thai Smile · Urban", "#7050a6", "smile", "Электролодка. Сверьте остановки конкретного рейса.", "phra-nang-klao N30 N24 N22 N21 N18 navamindradhiraj N15 N12 N10 N8 N7 N5 N4 N3 iconsiam CEN"],
  ].map(([id, mark, name, color, source, note, stops, limited = ""]) => ({
    id, mark, name, color, source, note, stops: stops.split(" "), limited: limited ? limited.split(" ") : [],
  }));

  // Both endpoints follow the department's river-crossing inventory (fiscal year 2568).
  const crossings = [
    ["N33", "wat-toei"],
    ["pak-kret-municipal", "watchariwong"],
    ["sanam-nuea", "poramai"],
    ["N32", "pa-fai"],
    ["N30", "bang-si-mueang"],
    ["N15", "bowon-mongkhon"],
    ["phra-chan", "N10"],
    ["maharaj", "N10"],
    ["N9", "N10"],
    ["N9", "wat-rakhang"],
    ["N8", "wat-arun"],
    ["atsadang", "kanlayanamit"],
    ["N5", "din-daeng"],
    ["N3", "khlong-san"],
    ["N1", "wat-suwan", "Причал Oriental закрыт на ремонт по данным Express Boat. Уточняйте, откуда отправляется переправа."],
    ["CEN", "taksin-west"],
    ["sathu-pradit", "wat-bang-phueng"],
    ["rama-iii", "lat-pho"],
    ["khlong-toei", "thua-pai"],
    ["bang-na", "ta-luean"],
    ["wat-bang-na-nok", "bang-nam-phueng"],
    ["phet-tra", "phra-pradaeng"],
    ["wibun-si", "phra-samut-chedi"],
  ];

  const shuttles = [
    ["CEN", "iconsiam", "Шаттл ICONSIAM", "iconsiam"],
    ["N3", "iconsiam", "Шаттл ICONSIAM", "iconsiam"],
    ["CEN", "asiatique", "Шаттл Asiatique", "asiatique"],
  ];

  const piers = Object.fromEntries([...main, ...ferryPiers].map(([id, name, thai, rail, aliases]) => [
    id, { id, name, thai, rail, aliases, code: /^(?:[NS]\d|CEN)/.test(id) ? id : "" },
  ]));

  return { sources, piers, main: main.map(([id]) => id), lines, crossings, shuttles };
})();
