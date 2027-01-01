/* All text of the chapter, slide by slide. English is verbatim from the slides.
   Markup: *key words*, {math}. `s` is the state handed to the scene's drawing in viz.js. */
const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const PA = (x) => `<span class="pa"><svg viewBox="0 0 10 100" preserveAspectRatio="none"><path d="M9 2 Q1 25 1 50 Q1 75 9 98" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><span>${x}</span><svg viewBox="0 0 10 100" preserveAspectRatio="none"><path d="M1 2 Q9 25 9 50 Q9 75 1 98" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/></svg></span>`;
const SQ = (x) => `<span class="sq"><svg viewBox="0 0 24 100" preserveAspectRatio="none"><path d="M1 62 L6 56 L13 97 L24 1" fill="none" stroke="currentColor" stroke-width="3.5" vector-effect="non-scaling-stroke"/></svg><span>${x}</span></span>`;
const R = (x) => `<span class="r">${x}</span>`;
const VS = 'V<sub>s</sub>', VO = 'V<sub>o</sub>';
const DOP = (n, d) => `f ′ = f × ${PA(F(n, d))}`;

const def = (en, ar, s = 0, tag) => ({ type: 'def', en, ar, s, tag });
const list = (rows, tag) => ({ type: 'list', rows, tag });
const solve = (lines, s = 0, tag = ['Solution', 'الحل']) => ({ type: 'solve', lines, s, tag });
const form = (lines, s = 0, tag) => ({ type: 'solve', lines, s, tag });
const table = (cols, head, rows, o = {}) => ({ type: 'table', cols, head, rows, ...o });
const EXTRA = ['Extra', 'توضيح إضافي'];

const SCENES = [
  { sec: 0, en: 'Contents', ar: 'المحتويات', viz: null, items: [list([
    ['1/ What is a wave?', 'ما هي الموجة؟'], ['2/ Examples of waves', 'أمثلة على الموجات'], ['3/ Classifying Waves', 'تصنيف الموجات'],
    ['4/ Wave Properties', 'خصائص الموجة'], ['5/ Sound waves', 'الموجات الصوتية'], ['6/ The 4 ways waves interact', 'الطرق الأربع لتفاعل الموجات'],
    ['7/ Doppler effect', 'تأثير دوبلر'], ['8/ Standing Waves in Air Columns', 'الموجات الموقوفة في الأعمدة الهوائية']])], tall: true, quick: 0.9 },

  { sec: 1, en: '1/ What is a wave?', ar: 'ما هي الموجة؟', viz: 'pulse', items: [
    def('*A wave* is *a disturbance* that travels through a medium from one location to another.', '*الموجة* هي *اضطراب* ينتقل خلال وسط من مكان إلى آخر.', 0),
    def('*A wave* carries energy through matter or space without transferring matter.', '*الموجة* تنقل الطاقة خلال المادة أو الفضاء دون أن تنقل المادة نفسها.', 1),
    { ...list([['*Mechanical* waves', 'الموجات الميكانيكية', null, 2], ['*Electromagnetic* waves', 'الموجات الكهرومغناطيسية', null, 3]]), lead: ['There are two main types of waves:', 'هناك نوعان رئيسيان من الموجات:'] }] },

  { sec: 2, en: '2/ Examples of waves', ar: 'أمثلة على الموجات الميكانيكية', viz: 'mech', items: [
    { ...list([['Water waves', 'موجات الماء', null, 0], ['Sound waves', 'الموجات الصوتية', null, 1], ['Seismic waves', 'الموجات الزلزالية', null, 2]]), lead: ['Examples of *Mechanical* waves', 'أمثلة على الموجات *الميكانيكية*'] }] },
  { sec: 2, en: '2/ Examples of waves', ar: 'أمثلة على الموجات الكهرومغناطيسية', viz: 'spectrum', items: [
    { ...list([['*Radio* waves', 'موجات الراديو', null, 0], ['*Micro*waves', 'الموجات الميكروية', null, 1], ['*Infrared, Visible* and *Ultraviolet* light', 'الضوء تحت الأحمر والمرئي وفوق البنفسجي', null, 2], ['*X-rays* and *Gamma rays*', 'الأشعة السينية وأشعة جاما', null, 3]]), lead: ['*Electromagnetic* waves:', 'الموجات *الكهرومغناطيسية*:'] }] },
  { sec: 2, en: 'The Electromagnetic Spectrum', ar: 'الطيف الكهرومغناطيسي', viz: 'spectrumTop', items: [
    { ...table('1.35fr .95fr 1fr', ['SPECTRUM', 'FREQUENCY', 'EMF SOURCES'], [
      ['geomagnetic & sub ELF sources|مصادر مغناطيسية أرضية', 'DC – 3 Hz', 'earth & subways|الأرض ومترو الأنفاق'],
      ['extremely low frequency|تردد منخفض للغاية', '3 Hz – 3 kHz', 'AC power|التيار المتردد'],
      ['very low frequency|تردد منخفض جدًا', '3 – 30 kHz', 'CRT monitors|الشاشات القديمة'],
      ['radio frequency spectrum|طيف الترددات الراديوية', '30 kHz – 3 GHz', 'mobile AM/FM · TV · cell/PCS|الراديو والتلفاز والجوال'],
      ['microwaves|الموجات الميكروية', '3 – 300 GHz', 'microwave & satellite|الميكروويف والأقمار'],
      ['infrared|تحت الحمراء', '300 GHz – 430 THz', 'sunlight|ضوء الشمس'],
      ['visible|الضوء المرئي', '430 – 750 THz', 'sunlight|ضوء الشمس'],
      ['ultra violet|فوق البنفسجية', '750 THz – 30 PHz', 'sunlight|ضوء الشمس'],
      ['x-rays|الأشعة السينية', '30 PHz – 3 EHz', 'medical x-rays|الأشعة الطبية'],
      ['gamma, cosmic rays|أشعة جاما والأشعة الكونية', '3 – 300 EHz', 'radioactive sources|المصادر المشعة']], { fs: 28, rh: 86, stack: true, top: 830, gap: 1.15, hold: 6 }) },
    form([`f = ${F('C', 'λ')} <small>frequency = speed of light / wavelength</small>`, `<small style="margin:0;direction:rtl;color:#f2c14e">التردد = سرعة الضوء ÷ الطول الموجي</small>`, `<small style="margin:0;color:#ff7a3d">non-ionizing</small><small>غير مؤيِّنة</small>`, `<small style="margin:0;color:#4ea8ff">ionizing</small><small>مؤيِّنة</small>`], 0)] },
  { sec: 2, en: 'Remark 1', ar: 'ملاحظة 1', viz: 'vacuum', items: [
    def('*Mechanical waves* require a material medium to exist. (must have a substance to travel through)', '*الموجات الميكانيكية* تحتاج إلى وسط مادي لكي توجد. (لا بد من وجود مادة تنتقل خلالها)', 0),
    def('*Mechanical waves* cannot travel in a vacuum', '*الموجات الميكانيكية* لا يمكنها الانتقال في الفراغ', 1),
    def('*Electromagnetic waves* do not require a material medium to travel through', '*الموجات الكهرومغناطيسية* لا تحتاج إلى وسط مادي لتنتقل خلاله', 2),
    def('*Electromagnetic waves* can travel in a vacuum', '*الموجات الكهرومغناطيسية* يمكنها الانتقال في الفراغ', 3)] },

  { sec: 3, en: '3/ Classifying Waves', ar: 'تصنيف الموجات', viz: 'tree', items: [
    list([['Waves → Mechanical + Electromagnetic', 'الموجات: ميكانيكية وكهرومغناطيسية', null, 0], ['Mechanical → *Transverse* + *Longitudinal*', 'الميكانيكية: مستعرضة وطولية', null, 1], ['Electromagnetic → *Transverse*', 'الكهرومغناطيسية: مستعرضة', null, 2]])] },
  { sec: 3, en: '3/ Classifying Waves', ar: 'تصنيف الموجات', viz: 'translong', items: [
    def('*Transverse Waves* involve oscillations *perpendicular* to the direction in which the waves travel.', '*الموجات المستعرضة* فيها اهتزازات *عمودية* على اتجاه انتشار الموجات.', 0),
    def('*Longitudinal Waves* involve oscillations *parallel* to the direction in which the waves travel.', '*الموجات الطولية* فيها اهتزازات *موازية* لاتجاه انتشار الموجات.', 1),
    def('P waves are *longitudinal* waves', 'موجات بي الزلزالية هي موجات *طولية*', 1),
    def('S waves are *transverse* waves', 'موجات إس الزلزالية هي موجات *مستعرضة*', 0)] },
  { sec: 3, en: 'Remark 2', ar: 'أجزاء الموجات المستعرضة', viz: 'crest', items: [
    def('Parts of Transverse waves: *Crest*: the highest point of the wave', 'أجزاء الموجات المستعرضة: *القمة*: أعلى نقطة في الموجة', 0),
    def('Parts of Transverse waves: *Trough*: the lowest point of the wave', 'أجزاء الموجات المستعرضة: *القاع*: أخفض نقطة في الموجة', 1)] },
  { sec: 3, en: 'Remark 3', ar: 'أجزاء الموجات الطولية', viz: 'compress', items: [
    def('Parts of Longitudinal waves: *Compression*: where the particles are close together', 'أجزاء الموجات الطولية: *التضاغط*: حيث تكون الجسيمات متقاربة', 0),
    def('Parts of Longitudinal waves: *Expansion*: where the particles are spread apart', 'أجزاء الموجات الطولية: *التخلخل*: حيث تكون الجسيمات متباعدة', 1)] },

  { sec: 4, en: '4/ Waves Properties', ar: 'خصائص الموجات', viz: 'props', items: [
    def('*Amplitude:* the greatest distance from equilibrium.', '*السعة:* أكبر مسافة عن موضع الاتزان.', 0),
    def('*Wavelength* {( λ )} : the shortest distance between points where the wave pattern repeats itself.', '*الطول الموجي:* أقصر مسافة بين نقاط يتكرر عندها شكل الموجة.', 1),
    def('*Frequency* {( f )} : Is the number of complete oscillations a point on that wave makes each second.', '*التردد:* هو عدد الاهتزازات الكاملة التي تعملها نقطة على الموجة في كل ثانية.', 2),
    def('*Period* {( T )} : The time it takes a wave to go through one cycle', '*الزمن الدوري:* الزمن الذي تستغرقه الموجة لإكمال دورة واحدة', 3)] },
  { sec: 4, en: 'Remark 4', ar: 'ملاحظة 4', viz: 'graphs', items: [
    list([['Displacement vs *position*', 'الإزاحة مقابل الموضع', 'Y(x) &nbsp;→&nbsp; λ (m)', 0], ['Displacement vs *time*', 'الإزاحة مقابل الزمن', 'Y(t) &nbsp;→&nbsp; T (s)', 1]]),
    { ...list([['V is the *speed* of the wave', 'سرعة الموجة', 'λ = V × T', 2], ['f has a unit of *Hertz (Hz)*', 'وحدة التردد هي الهرتز', `T = ${F('1', 'f')}`, 2], ['Speed = wavelength × frequency', 'السرعة = الطول الموجي × التردد', 'V = λ × f', 2]]) }] },
  { sec: 4, en: 'Example 1', ar: 'مثال 1', viz: 'ex1', items: [
    def('Displacement Vs *time* , Displacement Vs *position*. Find {λ} , {T} , {A} , {f} , {V}', 'الإزاحة مقابل *الزمن*، والإزاحة مقابل *الموضع*. أوجد: الطول الموجي، الزمن الدوري، السعة، التردد، السرعة', 0),
    solve([`T = 40 ${R('ms')} = 0.04 ${R('s')} <small>50 − 10</small>`, `λ = 0.4 ${R('m')} <small>0.6 − 0.2</small>`, `A = 0.3 <small>السعة</small>`, `f = ${F('1', 'T')} = ${F('1', '0.04')} = 25 ${R('Hz')}`, `!V = λ × f = 0.4 × 25 = 10 ${R('m/s')}`], 1)] },
  { sec: 4, en: 'Example 2', ar: 'مثال 2', viz: 'exwave', items: [
    def('If the *speed* of sound wave in water is *1530 m/s* and its *frequency* is *1800 Hz*, calculate the *wavelength*?', 'إذا كانت *سرعة* الموجة الصوتية في الماء 1530 مترًا في الثانية، و*ترددها* 1800 هرتز، فاحسب *الطول الموجي*؟', 0),
    solve([`V = λ × f`, `λ = ${F('V', 'f')} = ${F('1530', '1800')}`, `!λ = 0.85 ${R('m')}`], 0)] },
  { sec: 4, en: 'Example 3', ar: 'مثال 3', viz: 'hearing', items: [
    def('The range of human hearing extends from approximately *20 Hz* to *20 000 Hz*. Find the wavelengths of these extremes, knowing that the velocity of the sound at this temperature is *347 m/s*.', 'يمتد مدى السمع عند الإنسان من 20 هرتز إلى 20000 هرتز تقريبًا. أوجد الطول الموجي لهذين الحدين، علمًا أن سرعة الصوت عند هذه الدرجة 347 مترًا في الثانية.', 0),
    solve([`λ = ${F('V', 'f')}`, `!λ<sub>1</sub> = ${F('347', '20')} = 17.35 ${R('m')}`, `!λ<sub>2</sub> = ${F('347', '20 000')} = 0.01735 ${R('m')}`], 0)] },

  { sec: 5, en: '5/ Sound waves', ar: 'الموجات الصوتية', viz: 'sound', items: [
    def('*Sound waves* are longitudinal mechanical waves that can travel through solids, liquids, or gases.', '*الموجات الصوتية* هي موجات ميكانيكية طولية يمكنها الانتقال خلال المواد الصلبة أو السائلة أو الغازية.', 0)] },
  { sec: 5, en: '5/ Sound waves', ar: 'سرعة الموجة', viz: 'chain', items: [
    def('The speed of any mechanical wave depends on: *inertial property* of the medium (to store kinetic energy)', 'سرعة أي موجة ميكانيكية تعتمد على: *خاصية القصور* للوسط (لتخزين الطاقة الحركية)', 0),
    def('The speed of any mechanical wave depends on: *elastic property* of the medium (to store potential energy).', 'سرعة أي موجة ميكانيكية تعتمد على: *خاصية المرونة* للوسط (لتخزين طاقة الوضع).', 1),
    { ...form([`V = ${SQ(F('B', 'ρ'))}`, `B : ${R('bulk modulus')} <small>معامل الحجم</small>`, `ρ : ${R('density')} <small>الكثافة</small>`], 2), lead: ['*The speed V* of a sound wave in *Liquids* is given by:', '*سرعة* الموجة الصوتية في *السوائل* تعطى بالعلاقة:'] },
    { ...form([`V = ${SQ(F('Y', 'ρ'))}`, `Y : ${R('Young’s modulus')} <small>معامل يونج</small>`, `ρ : ${R('density')} <small>الكثافة</small>`], 3), lead: ['*The speed V* of a sound wave in *In Case of Metallic Rods* is given by:', '*سرعة* الموجة الصوتية في *القضبان المعدنية* تعطى بالعلاقة:'] }] },
  { sec: 5, en: 'Example 5', ar: 'تحليل الأبعاد', viz: 'chain', items: [
    { ...form([`V = ${SQ(F('B', 'ρ'))}`, `B : ${R('bulk modulus')} &nbsp; ρ : ${R('density')}`], 2), lead: ['Using the dimensional analysis, check the validity of the following equation:', 'باستخدام تحليل الأبعاد، تحقق من صحة المعادلة التالية:'] },
    solve([`[V] = L T<sup>−1</sup>`, `[B] = ${F('F', 'A')} = M L<sup>−1</sup> T<sup>−2</sup>`, `[ρ] = M L<sup>−3</sup>`, `${SQ(F('M L<sup>−1</sup> T<sup>−2</sup>', 'M L<sup>−3</sup>'))} = ${SQ('L<sup>2</sup> T<sup>−2</sup>')}`, `!= L T<sup>−1</sup> = [V] &nbsp;✓`], 2)] },
  { sec: 5, en: 'Remark 5 : Speed of sound Waves', ar: 'سرعة الموجات الصوتية', viz: null, items: [
    table('1.05fr 1fr 1fr .5fr', ['MEDIUM', 'الوسط', '', 'm/s'], [
      '#Gases|الغازات', ['Air (0°C)', '|الهواء', 331], ['Air (20°C)', '|الهواء', 343], ['Helium', '|الهيليوم', 965], ['Hydrogen', '|الهيدروجين', 1284],
      '#Liquids|السوائل', ['Water (0°C)', '|الماء', 1402], ['Water (20°C)', '|الماء', 1482], ['Seawater', '|ماء البحر', 1522],
      '#Solids|المواد الصلبة', ['Aluminum', '|الألومنيوم', 6420], ['Steel', '|الفولاذ', 5941], ['Granite', '|الجرانيت', 6000]], { fs: 36, rh: 86, bars: 6420, gap: 0.75, hold: 5 })] },
  { sec: 5, en: 'Example 5', ar: 'مثال 5', viz: 'exwave', items: [
    def('The bulk modulus of water is {2.2 × 10^9 Pa} , and its density is {1000 Kg/m^3} . What is the speed of sound in water?', 'معامل الحجم للماء 2.2 × 10⁹ باسكال، وكثافته 1000 كيلوجرام لكل متر مكعب. ما سرعة الصوت في الماء؟', 0),
    solve([`V = ${SQ(F('B', 'ρ'))}`, `V = ${SQ(F('2.2 × 10<sup>9</sup>', '1000'))}`, `!V ≈ 1483 ${R('m/s')}`], 0)] },
  { sec: 5, en: 'Example 6', ar: 'مثال 6', viz: 'exwave', items: [
    def('What is the speed of sound if the sound has a *frequency* of *410 Hz* and a *wavelength* of *0.84 meters*?', 'ما سرعة الصوت إذا كان *تردده* 410 هرتز و*طوله الموجي* 0.84 متر؟', 0),
    solve([`V = λ × f`, `V = 0.84 × 410`, `!V = 344.4 ${R('m/s')}`], 0)] },
  { sec: 5, en: 'Remark 6: infrasound and ultrasound', ar: 'الأصوات تحت السمعية وفوق السمعية', viz: 'hearing', items: [
    def('Sound waves with a frequency *too low* for the human ear to hear are called *infrasound*.', 'الموجات الصوتية ذات التردد *المنخفض جدًا* بحيث لا تسمعها أذن الإنسان تسمى *الأصوات تحت السمعية*.', 1),
    def('Animals such as whales, elephants and hippopotamus use infrasound to communicate over distances.', 'حيوانات مثل الحيتان والفيلة وأفراس النهر تستخدم الأصوات تحت السمعية للتواصل عبر المسافات.', 1),
    def('Human hearing: *20 Hz to 20,000 Hz*', 'سمع الإنسان: من 20 إلى 20000 هرتز', 2),
    def('Sound waves with a frequency *too high* for the human ear are called *ultrasound*', 'الموجات الصوتية ذات التردد *العالي جدًا* على أذن الإنسان تسمى *الأصوات فوق السمعية*', 3),
    def('Animals such as dogs, bats, birds and insects can hear ultrasound.', 'حيوانات مثل الكلاب والخفافيش والطيور والحشرات تستطيع سماع الأصوات فوق السمعية.', 3)] },
  { sec: 5, en: 'Remark 6: Frequency bands', ar: 'نطاقات التردد', viz: null, items: [
    table('.95fr .9fr 1.5fr .4fr', ['FREQUENCY', 'WAVELENGTH', 'DESIGNATION', 'ABBR.'], [
      ['3–30 Hz', '10<sup>5</sup>–10<sup>4</sup> km', 'Extremely low frequency|تردد منخفض للغاية', 'ELF'],
      ['30–300 Hz', '10<sup>4</sup>–10<sup>3</sup> km', 'Super low frequency|تردد فائق الانخفاض', 'SLF'],
      ['300–3000 Hz', '10<sup>3</sup>–100 km', 'Ultra low frequency|تردد بالغ الانخفاض', 'ULF'],
      ['3–30 kHz', '100–10 km', 'Very low frequency|تردد منخفض جدًا', 'VLF'],
      ['30–300 kHz', '10–1 km', 'Low frequency|تردد منخفض', 'LF'],
      ['300 kHz – 3 MHz', '1 km – 100 m', 'Medium frequency|تردد متوسط', 'MF'],
      ['3–30 MHz', '100–10 m', 'High frequency|تردد عالٍ', 'HF'],
      ['30–300 MHz', '10–1 m', 'Very high frequency|تردد عالٍ جدًا', 'VHF'],
      ['300 MHz – 3 GHz', '1 m – 10 cm', 'Ultra high frequency|تردد بالغ العلو', 'UHF'],
      ['3–30 GHz', '10–1 cm', 'Super high frequency|تردد فائق العلو', 'SHF'],
      ['30–300 GHz', '1 cm – 1 mm', 'Extremely high frequency|تردد عالٍ للغاية', 'EHF'],
      ['300 GHz – 3000 GHz', '1 mm – 0.1 mm', 'Tremendously high frequency|تردد هائل العلو', 'THF']], { fs: 28, rh: 98, stack: true, gap: 1.0, hold: 6 })] },

  { sec: 6, en: '6/ The 4 ways waves interact.', ar: 'الطرق الأربع لتفاعل الموجات', viz: 'interact', items: [
    { ...def('*Reflection* : the wave bounces back from a surface.', '*الانعكاس*: ترتد الموجة عن السطح.', 0, EXTRA) },
    { ...def('*Refraction* : the wave bends when it enters a new medium.', '*الانكسار*: ينحرف مسار الموجة عند دخولها وسطًا آخر.', 1, EXTRA) },
    { ...def('*Diffraction* : the wave spreads after passing through an opening.', '*الحيود*: تنتشر الموجة بعد مرورها من فتحة.', 2, EXTRA) },
    { ...def('*Interference* : two waves meet and add together.', '*التداخل*: تلتقي موجتان فيجتمع تأثيرهما.', 3, EXTRA) }] },

  { sec: 7, en: '7/ Doppler effect', ar: 'تأثير دوبلر', viz: 'doppler', items: [
    def('*The Doppler effect* occurs when a source of sound is moving with respect to an observer.', '*تأثير دوبلر* يحدث عندما يتحرك مصدر الصوت بالنسبة إلى المراقب.', 1),
    def('It is a phenomenon in which the *measured frequency* {f\'} is different from the *source frequency* {f} because of the relative motion.', 'هي ظاهرة يكون فيها *التردد المقاس* مختلفًا عن *تردد المصدر* بسبب الحركة النسبية.', 1),
    list([['(a) At rest', 'المصدر ساكن', 'λ = λ', 0], ['Long wavelength · Low frequency', 'طول موجي كبير · تردد منخفض', 'λ<sub>1</sub> &gt; λ', 2], ['Small wavelength · High frequency', 'طول موجي صغير · تردد عالٍ', 'λ<sub>2</sub> &lt; λ', 3]])] },
  { sec: 7, en: 'Case 1', ar: 'المصدر متحرك والمراقب ساكن', viz: 'dcase', items: [
    { ...list([['speed of *wave*', 'سرعة الموجة', 'V', 0], ['speed of *observer*', 'سرعة المراقب', VO, 0], ['speed of *source*', 'سرعة المصدر', VS, 0]]), lead: ['In all that follows, we consider:', 'في كل ما يلي نعتبر:'], inline: true },
    { ...form([DOP('V', `V − ${VS}`)], 1), lead: ['*Case 1:* Source moving and Observer at rest. When the source is moving *toward* the observer, the apparent frequency is *higher*', '*الحالة 1:* المصدر متحرك والمراقب ساكن. عندما يتحرك المصدر *نحو* المراقب، يكون التردد الظاهري *أعلى*'] },
    { ...form([DOP('V', `V + ${VS}`)], 2), lead: ['When the source is moving *away from* the observer, the apparent frequency is *lower*', 'عندما يتحرك المصدر *مبتعدًا عن* المراقب، يكون التردد الظاهري *أقل*'] }] },
  { sec: 7, en: 'Case 2', ar: 'المراقب متحرك والمصدر ساكن', viz: 'dcase', items: [
    { ...form([DOP(`V + ${VO}`, 'V')], 3), lead: ['*Case 2:* Observer moving and source at rest. The frequency heard by the observer {f\'} appears *higher* when the observer *approaches* the source:', '*الحالة 2:* المراقب متحرك والمصدر ساكن. التردد الذي يسمعه المراقب يبدو *أعلى* عندما *يقترب* المراقب من المصدر:'] },
    { ...form([DOP(`V − ${VO}`, 'V')], 4), lead: ['The frequency heard by the observer {f\'} appears *lower* when the observer *moves away* the source:', 'التردد الذي يسمعه المراقب يبدو *أقل* عندما *يبتعد* المراقب عن المصدر:'] }] },
  { sec: 7, en: 'Case 3', ar: 'المراقب والمصدر متحركان', viz: 'dcase', items: [
    { ...form([DOP(`V ± ${VO}`, `V ∓ ${VS}`), `${PA(F('+', '−'))} <small>approach, toward</small><small class="gold">اقتراب</small>`, `${PA(F('−', '+'))} <small>apart, away from</small><small class="gold">ابتعاد</small>`], 5), lead: ['*Case 3:* Both Observer and Source moving', '*الحالة 3:* المراقب والمصدر كلاهما متحرك'] },
    { ...form([DOP(`V + ${VO}`, `V − ${VS}`)], 5), lead: ['*approach, toward*', '*يقتربان* من بعضهما'] },
    { ...form([DOP(`V − ${VO}`, `V + ${VS}`)], 6), lead: ['*apart, away from*', '*يبتعدان* عن بعضهما'] }] },
  { sec: 7, en: 'Case 4', ar: 'المراقب والمصدر متحركان (تتبّع)', viz: 'dcase', items: [
    { ...form([DOP(`V − ${VO}`, `V − ${VS}`)], 7), lead: ['*Case 4:* Both Observer and Source moving *(To follow)*', '*الحالة 4:* كلاهما متحرك، و*المصدر يتبع المراقب*'] },
    { ...form([DOP(`V + ${VO}`, `V + ${VS}`)], 8), lead: ['*Case 4:* Both Observer and Source moving *(To follow)*', '*الحالة 4:* كلاهما متحرك، و*المراقب يتبع المصدر*'] }] },
  { sec: 7, en: 'Example 5.16', ar: 'مثال القطار · صفحة 131', viz: 'dcase', items: [
    def('A train moving at a speed of *40 m/s* sounding its whistle, which has a frequency of *500 Hz*. Determine the frequency heard by a stationary observer as a train approaches and then recedes from the observer. Take {V = 343 m/s} for the speed of sound in air ?', 'قطار يتحرك بسرعة 40 مترًا في الثانية ويطلق صافرته التي ترددها 500 هرتز. أوجد التردد الذي يسمعه مراقب ساكن عندما يقترب القطار ثم عندما يبتعد عنه. اعتبر سرعة الصوت في الهواء 343 مترًا في الثانية.', 1),
    solve([DOP('V', `V − ${VS}`), `f ′ = 500 × ${F('343', '343 − 40')}`, `!f ′ ≈ 566 ${R('Hz')} <small>أعلى</small>`], 1, ['Approaches', 'القطار يقترب']),
    solve([DOP('V', `V + ${VS}`), `f ′ = 500 × ${F('343', '343 + 40')}`, `!f ′ ≈ 447.8 ${R('Hz')} <small>أقل</small>`], 2, ['Recedes', 'القطار يبتعد'])] },
  { sec: 7, en: 'Example 5.17', ar: 'مثال الإسعاف · صفحة 131', viz: 'dcase', items: [
    def('An ambulance travels down a highway at a speed of *33.5 m/s*. Its siren emits sound at a frequency of *400 Hz*. What is the frequency heard by a passenger in a car traveling at *24.6 m/s* in the opposite direction as the car approaches the ambulance and as the car moves away from the ambulance ? Take {V = 343 m/s} for the speed of sound in air', 'سيارة إسعاف تسير على طريق سريع بسرعة 33.5 مترًا في الثانية، وصافرتها تصدر صوتًا تردده 400 هرتز. ما التردد الذي يسمعه راكب في سيارة تسير بسرعة 24.6 مترًا في الثانية في الاتجاه المعاكس، عندما تقترب السيارة من الإسعاف وعندما تبتعد عنها؟ اعتبر سرعة الصوت في الهواء 343 مترًا في الثانية.', 5),
    solve([DOP(`V + ${VO}`, `V − ${VS}`), `f ′ = 400 × ${F('343 + 24.6', '343 − 33.5')}`, `!f ′ ≈ 475 ${R('Hz')} <small>أعلى</small>`], 5, ['Approaches', 'يقتربان']),
    solve([DOP(`V − ${VO}`, `V + ${VS}`), `f ′ = 400 × ${F('343 − 24.6', '343 + 33.5')}`, `!f ′ ≈ 338 ${R('Hz')} <small>أقل</small>`], 6, ['Moves away', 'يبتعدان'])] },

  { sec: 8, en: '8/ Standing Waves in Air Columns', ar: 'الموجات الموقوفة في الأعمدة الهوائية', viz: 'standing', items: [
    def('*The standing waves* in the air tubes (such as the argon machine) are formed as a result of *interference* between the longitudinal waves that move in opposite directions', '*الموجات الموقوفة* في الأنابيب الهوائية (مثل آلة الأرغن) تتكون نتيجة *التداخل* بين الموجات الطولية التي تتحرك في اتجاهين متعاكسين', 0),
    def('The relationship between the *fallen wave* and the *reflected wave* is dependent on the state of the tube (is it open from both sides or is it open from one side)', 'العلاقة بين *الموجة الساقطة* و*الموجة المنعكسة* تعتمد على حالة الأنبوب (هل هو مفتوح من الجهتين أم مفتوح من جهة واحدة)', 1),
    list([['Closed pipe', 'أنبوب مغلق', null, 1], ['Open pipe', 'أنبوب مفتوح', null, 1], ['L = length of air column', 'طول العمود الهوائي', null, 1]])] },
  { sec: 8, en: 'Case 1: Open at Both Ends', ar: 'الحالة 1: مفتوح من الطرفين', viz: 'standing', items: [
    def('The two waves (the incident wave and the reflected wave) is nearly *in phase*.', 'الموجتان (الموجة الساقطة والموجة المنعكسة) تكونان تقريبًا *متفقتين في الطور*.', 11),
    list([['Fundamental', 'النغمة الأساسية', `λ<sub>1</sub> = 2L &emsp; f<sub>1</sub> = ${F('v', '2L')}`, 11], ['First overtone', 'النغمة التوافقية الأولى', `λ<sub>2</sub> = L &emsp; f<sub>2</sub> = ${F('v', 'L')}`, 12], ['Second overtone', 'النغمة التوافقية الثانية', `λ<sub>3</sub> = ${F('2', '3')}L &emsp; f<sub>3</sub> = ${F('3v', '2L')}`, 13], ['Third overtone', 'النغمة التوافقية الثالثة', `λ<sub>4</sub> = ${F('1', '2')}L &emsp; f<sub>4</sub> = ${F('2v', 'L')}`, 14]])] },
  { sec: 8, en: 'Case 2: Closed at One End', ar: 'الحالة 2: مغلق من طرف واحد', viz: 'standing', items: [
    def('The reflected wave is *180° out of phase* with the incident wave.', 'الموجة المنعكسة *تخالف* الموجة الساقطة في الطور بمقدار 180 درجة.', 21),
    list([['Fundamental', 'النغمة الأساسية', `λ<sub>1</sub> = 4L &emsp; f<sub>1</sub> = ${F('v', '4L')}`, 21], ['First overtone', 'النغمة التوافقية الأولى', `λ<sub>2</sub> = ${F('4', '3')}L &emsp; f<sub>2</sub> = ${F('3v', '4L')}`, 22], ['Second overtone', 'النغمة التوافقية الثانية', `λ<sub>3</sub> = ${F('4', '5')}L &emsp; f<sub>3</sub> = ${F('5v', '4L')}`, 23], ['Third overtone', 'النغمة التوافقية الثالثة', `λ<sub>4</sub> = ${F('4', '7')}L &emsp; f<sub>4</sub> = ${F('7v', '4L')}`, 24]])] },
];
