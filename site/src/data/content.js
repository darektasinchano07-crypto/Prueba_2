// ─────────────────────────────────────────────────────────────
//  TOTI · Club de bienestar — todos los textos, precios y horarios.
//  Edita aquí; la web se construye a partir de este archivo.
//  Todos los datos son inventados (web demo).
// ─────────────────────────────────────────────────────────────

export const brand = {
  name: 'TOTI',
  tagline: 'Wellness club · Miami Beach',
  address: '1180 Collins Avenue, Miami Beach, FL 33139',
  addressNote: 'Entre la 11 y la 12, frente a Lummus Park',
  phone: '+1 (305) 555 0186',
  email: 'hola@toti.club',
  instagram: '@toti.club',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'TikTok', href: '#' },
    { label: 'Spotify', href: '#' },
    { label: 'WhatsApp', href: '#' },
  ],
  hours: [
    { days: 'Lunes a viernes', time: '6:00 – 22:00' },
    { days: 'Sábado', time: '7:00 – 21:00' },
    { days: 'Domingo', time: '8:00 – 20:00' },
    { days: 'Café Toti', time: 'Todos los días, 7:00 – 18:00' },
  ],
};

export const hero = {
  eyebrow: 'Wellness club · Miami Beach',
  title: ['Entra despacio.', 'Sal de otra manera.'],
  lead:
    'Pilates reformer, sauna finlandesa, spa, masajes y un café de especialidad bajo el mismo techo. 1180 Collins Avenue.',
  cta: 'Reservar una visita',
  scrollHint: 'Scroll para entrar',
};

// Fotografías (Unsplash, licencia libre). Rutas dentro de /public/img.
export const photos = {
  exterior: 'exterior',
  lobby: 'lobby',
  arch: 'arch',
  cafeTable: 'cafe-table',
  palms: 'palms',
  beach: 'beach',
  hero: 'hero',
  pilates: ['pil-1', 'pil-2', 'pil-3', 'pil-4', 'pil-5', 'pil-studio', 'pil-wall', 'pil-mat'],
  sauna: ['sau-1', 'sau-2', 'sau-bucket', 'sau-steam', 'sau-towel'],
  spa: ['spa-pool', 'spa-tub', 'spa-water', 'spa-hall', 'spa-lap'],
  massage: ['mas-stone', 'mas-oil', 'mas-hands', 'mas-room', 'mas-reed', 'mas-leaf'],
};

// Capítulos del recorrido: cada uno abre con una foto a pantalla completa.
export const chapters = {
  doors: {
    eyebrow: 'La entrada',
    title: 'Las puertas se abren a las seis de la mañana.',
    body: 'Dentro, la ciudad baja el volumen: piedra caliza, roble claro, plantas y el olor del primer espresso.',
  },
  cafe: {
    index: '01',
    eyebrow: 'Recepción & Café Toti',
    title: 'Todo empieza en la barra.',
    body: 'Café de tueste ligero de Huila y Sidama, matcha ceremonial de Uji, tés de hoja entera y agua de verdad. Para antes de clase, después de la sauna o porque sí.',
    img: 'cafe-cover',
  },
  pilates: {
    index: '02',
    eyebrow: 'Sala de pilates',
    title: 'Doce reformers. Una luz que no tiene prisa.',
    body: 'Grupos de máximo doce personas, espejos en arco y ventanales hacia las palmeras. Clases para empezar de cero y para quien ya busca temblar.',
    img: 'pil-1',
  },
  sauna: {
    index: '03',
    eyebrow: 'Sauna',
    title: 'Ochenta y cinco grados de silencio.',
    body: 'Sauna finlandesa de madera clara, ducha fría a 12 °C y una sala de descanso con infusiones. El contraste que el cuerpo recuerda toda la semana.',
    img: 'sau-1',
  },
  spa: {
    index: '04',
    eyebrow: 'Spa',
    title: 'Agua, piedra y nada más.',
    body: 'Una piscina de agua salina a 34 °C, cabinas de tratamiento y productos formulados en pequeños lotes. Aquí no hay música de ascensor.',
    img: 'spa-pool',
  },
  massage: {
    index: '05',
    eyebrow: 'Masajes',
    title: 'Manos que escuchan.',
    body: 'Cuatro cabinas, velas de cera de abeja y terapeutas con más de diez años de oficio. Tú eliges la presión; ellos, el ritmo.',
    img: 'mas-stone',
  },
};

// ── La barra: bebidas firma (galería horizontal) ─────────────
export const signature = [
  { name: 'Iced Latte', cat: 'Café', price: 6.5, img: 'c-icedlatte' },
  { name: 'Strawberry Matcha', cat: 'Matcha', price: 8.5, img: 'm-strawberry' },
  { name: 'Toti Cortado', cat: 'Café', price: 5.5, img: 'c-cortado' },
  { name: 'Iced Matcha', cat: 'Matcha', price: 7.5, img: 'm-iced' },
  { name: 'Electrolitos post-sauna', cat: 'Agua', price: 6, img: 'w-electro' },
  { name: 'Hojicha', cat: 'Té', price: 5.5, img: 't-hojicha' },
  { name: 'Coconut Matcha', cat: 'Matcha', price: 8.5, img: 'm-coconut' },
  { name: 'Agua alcalina', cat: 'Agua', price: 4.5, img: 'w-alkaline' },
  { name: 'Coconut Cold Brew', cat: 'Café', price: 7.5, img: 'c-coconut' },
  { name: 'Toti Açaí Bowl', cat: 'Bowl', price: 14, img: 'b-acai' },
];

// ── Carta de Café Toti ───────────────────────────────────────
// img: foto del producto (opcional; si falta se usa la portada de la categoría).
export const cafeMenu = [
  {
    id: 'cafe',
    label: 'Cafés',
    intro: 'Tueste propio, origen único. Leche entera local, de avena o de macadamia sin coste extra.',
    featured: { name: 'Toti Cortado', note: 'La de la casa', price: 5.5 },
    cover: 'c-pour',
    items: [
      { name: 'Espresso', desc: 'Huila, Colombia. Panela, naranja sanguina.', price: 4, img: 'c-espresso' },
      { name: 'Cortado', desc: 'Espresso doble y una nube de leche texturizada.', price: 5, img: 'c-cortado' },
      { name: 'Flat White', desc: 'Doble ristretto, leche sedosa, 6 oz.', price: 6, img: 'c-flatwhite' },
      { name: 'Cappuccino', desc: 'Espuma densa, canela de Ceilán opcional.', price: 6, img: 'c-cappuccino' },
      { name: 'Iced Latte', desc: 'Espresso sobre hielo claro y leche fría.', price: 6.5, tags: ['Frío'], img: 'c-icedlatte' },
      { name: 'Cold Brew', desc: '18 horas de infusión en frío. Cacao y ciruela.', price: 6.5, tags: ['Frío'], img: 'c-coldbrew' },
      { name: 'Café Cubano', desc: 'Con espumita de azúcar moreno. Miami obliga.', price: 4.5, img: 'c-cubano' },
      { name: 'Coconut Cold Brew', desc: 'Cold brew, agua de coco y sal de Maldon.', price: 7.5, tags: ['Frío', 'Vegano'], img: 'c-coconut' },
    ],
  },
  {
    id: 'matcha',
    label: 'Matchas',
    intro: 'Matcha ceremonial de Uji, batido al momento con chasen de bambú.',
    featured: { name: 'Strawberry Matcha', note: 'El más pedido', price: 8.5 },
    cover: 'matcha-top',
    items: [
      { name: 'Matcha Ceremonial', desc: 'Usucha tradicional, solo agua a 75 °C.', price: 7, img: 'm-ceremonial' },
      { name: 'Matcha Latte', desc: 'Caliente o con hielo. Avena por defecto.', price: 7.5, img: 'm-latte' },
      { name: 'Iced Matcha', desc: 'Matcha sobre leche fría en capas.', price: 7.5, tags: ['Frío'], img: 'm-iced' },
      { name: 'Strawberry Matcha', desc: 'Puré de fresa de Plant City, leche y matcha.', price: 8.5, tags: ['Frío'], img: 'm-strawberry' },
      { name: 'Coconut Matcha', desc: 'Leche de coco, agua de coco y un toque de vainilla.', price: 8.5, tags: ['Vegano'], img: 'm-coconut' },
      { name: 'Matcha Tonic', desc: 'Tónica artesanal, yuzu y matcha.', price: 8, tags: ['Frío'], img: 'm-tonic' },
    ],
  },
  {
    id: 'te',
    label: 'Tés',
    intro: 'Hojas enteras de pequeños productores, servidas en tetera de cristal o hierro.',
    featured: { name: 'After-Sauna Blend', note: 'Para la sala de descanso', price: 6 },
    cover: 't-hojicha',
    items: [
      { name: 'Hojicha', desc: 'Té verde tostado, notas de caramelo.', price: 5.5, img: 't-hojicha' },
      { name: 'Earl Grey de bergamota', desc: 'Darjeeling y bergamota de Calabria.', price: 5, img: 't-earl' },
      { name: 'Jazmín Silver Needle', desc: 'Té blanco perfumado con flor de jazmín.', price: 6.5, img: 't-jasmine' },
      { name: 'After-Sauna Blend', desc: 'Hierbaluisa, lavanda, menta y limón.', price: 6, tags: ['Sin cafeína'], img: 't-sauna' },
      { name: 'Chai de la casa', desc: 'Especias molidas en casa, leche de avena.', price: 6.5, img: 't-chai' },
    ],
  },
  {
    id: 'aguas',
    label: 'Aguas',
    intro: 'La bebida más importante del club. Agua de manantial, con gas, alcalina y nuestras infusiones frías.',
    featured: { name: 'Electrolitos post-sauna', note: 'Después del ritual', price: 6 },
    cover: 'w-still',
    items: [
      { name: 'Agua de la casa', desc: 'Filtrada y mineralizada en el club. Siempre en la mesa.', price: 0, img: 'w-pour' },
      { name: 'Agua de manantial', desc: 'Sin gas, de baja mineralización. 750 ml.', price: 3.5, img: 'w-still' },
      { name: 'Agua con gas', desc: 'Burbuja fina, rodaja de lima opcional. 750 ml.', price: 4, img: 'w-sparkling' },
      { name: 'Agua alcalina pH 9', desc: 'Para después del reformer. 500 ml.', price: 4.5, img: 'w-alkaline' },
      { name: 'Pepino & menta', desc: 'Infusión fría de pepino, menta y un punto de sal.', price: 5, img: 'w-cucumber' },
      { name: 'Electrolitos post-sauna', desc: 'Agua, sal marina, limón y miel de azahar.', price: 6, tags: ['Sin azúcar añadido'], img: 'w-electro' },
    ],
  },
  {
    id: 'bolleria',
    label: 'Bollería',
    intro: 'Masa madre y mantequilla francesa. Horneado cada mañana en el obrador del club.',
    featured: { name: 'Croissant de mantequilla', note: 'Sale a las 6:40', price: 5 },
    cover: 'p-bag',
    items: [
      { name: 'Croissant de mantequilla', desc: 'Tres días de laminado. Crujiente de verdad.', price: 5, img: 'p-croissant' },
      { name: 'Pain au chocolat', desc: 'Dos barras de chocolate 70 %.', price: 5.5, img: 'p-pain' },
      { name: 'Cinnamon Roll', desc: 'Canela, cardamomo y glaseado de queso crema.', price: 6 },
      { name: 'Banana Bread', desc: 'Plátano maduro, nuez pecana y mantequilla tostada.', price: 5.5 },
      { name: 'Pastelito de guayaba', desc: 'Hojaldre, guayaba y queso. Un clásico de Miami.', price: 4.5 },
      { name: 'Muffin de arándanos', desc: 'Sin gluten, con almendra y limón.', price: 5, tags: ['Sin gluten'] },
    ],
  },
  {
    id: 'bowls',
    label: 'Açaí & bowls',
    intro: 'Fruta del día y açaí puro sin azúcar añadido. Granola hecha en casa.',
    featured: { name: 'Toti Açaí Bowl', note: 'Post-reformer', price: 14 },
    cover: 'b-acai',
    items: [
      { name: 'Toti Açaí Bowl', desc: 'Açaí, plátano, fresa, arándanos y granola.', price: 14, img: 'b-acai' },
      { name: 'Berry Bowl', desc: 'Frutos rojos, coco, semillas de cáñamo y miel.', price: 14.5, img: 'b-pitaya' },
      { name: 'Yogur griego & fruta', desc: 'Fruta de temporada, granola y tahini.', price: 12 },
      { name: 'Chia Pudding', desc: 'Leche de coco, maracuyá y lima.', price: 10, tags: ['Vegano'] },
      { name: 'Tostada de aguacate', desc: 'Pan de masa madre, aguacate, rábano y huevo.', price: 15 },
    ],
  },
];

// ── Pilates ──────────────────────────────────────────────────
export const classTypes = [
  { id: 'reformer', name: 'Reformer Signature', desc: 'La clase base de Toti: control, respiración y core.', duration: 50, img: 'pil-2' },
  { id: 'sculpt', name: 'Reformer Sculpt', desc: 'Más carga, más tempo. Sales temblando, en el buen sentido.', duration: 45, img: 'pil-5' },
  { id: 'jump', name: 'Jumpboard', desc: 'Cardio de bajo impacto sobre el reformer.', duration: 45, img: 'pil-3' },
  { id: 'mat', name: 'Mat & Mobility', desc: 'Suelo, aros y pelotas. Movilidad para la semana.', duration: 50, img: 'pil-mat' },
  { id: 'stretch', name: 'Sunset Stretch', desc: 'Estiramiento lento con la luz del atardecer.', duration: 40, img: 'pil-4' },
];

export const levels = [
  { id: 'inicial', name: 'Inicial' },
  { id: 'intermedio', name: 'Intermedio' },
  { id: 'avanzado', name: 'Avanzado' },
  { id: 'todos', name: 'Todos los niveles' },
];

export const instructors = {
  camila: 'Camila R.',
  noa: 'Noa B.',
  luca: 'Luca M.',
  ines: 'Inés V.',
  dante: 'Dante K.',
};

export const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// [día (0=lunes), hora, tipo, nivel, instructor, plazas libres de 12]
const S = (d, time, type, level, who, spots) => ({ d, time, type, level, who, spots });
export const schedule = [
  S(0, '07:00', 'reformer', 'todos', 'camila', 3), S(0, '08:15', 'sculpt', 'intermedio', 'luca', 0),
  S(0, '12:30', 'mat', 'inicial', 'ines', 7), S(0, '18:00', 'jump', 'intermedio', 'noa', 2), S(0, '19:15', 'stretch', 'todos', 'ines', 9),
  S(1, '06:30', 'sculpt', 'avanzado', 'dante', 1), S(1, '07:45', 'reformer', 'inicial', 'camila', 5),
  S(1, '09:00', 'reformer', 'intermedio', 'noa', 4), S(1, '17:30', 'mat', 'todos', 'ines', 8), S(1, '18:45', 'sculpt', 'intermedio', 'luca', 0),
  S(2, '07:00', 'jump', 'intermedio', 'noa', 6), S(2, '08:15', 'reformer', 'todos', 'camila', 2),
  S(2, '12:30', 'reformer', 'inicial', 'ines', 10), S(2, '18:00', 'sculpt', 'avanzado', 'dante', 3), S(2, '19:15', 'stretch', 'todos', 'ines', 5),
  S(3, '06:30', 'reformer', 'intermedio', 'luca', 4), S(3, '07:45', 'mat', 'inicial', 'ines', 11),
  S(3, '09:00', 'sculpt', 'intermedio', 'dante', 2), S(3, '17:30', 'jump', 'todos', 'noa', 0), S(3, '18:45', 'reformer', 'avanzado', 'camila', 1),
  S(4, '07:00', 'sculpt', 'intermedio', 'luca', 5), S(4, '08:15', 'reformer', 'inicial', 'camila', 6),
  S(4, '12:30', 'mat', 'todos', 'ines', 9), S(4, '17:30', 'reformer', 'intermedio', 'noa', 3), S(4, '18:45', 'stretch', 'todos', 'ines', 7),
  S(5, '08:00', 'reformer', 'todos', 'camila', 0), S(5, '09:15', 'jump', 'intermedio', 'noa', 4),
  S(5, '10:30', 'sculpt', 'avanzado', 'dante', 2), S(5, '18:30', 'stretch', 'todos', 'ines', 12),
  S(6, '09:00', 'reformer', 'inicial', 'luca', 8), S(6, '10:15', 'mat', 'todos', 'ines', 6), S(6, '18:00', 'stretch', 'todos', 'camila', 10),
];

// ── Sauna ────────────────────────────────────────────────────
export const saunaBenefits = [
  { k: '85 °C', t: 'Calor seco', d: 'Sauna finlandesa de hinoki con piedras de peridotita.' },
  { k: '12 °C', t: 'Agua fría', d: 'Ducha de cascada y cubo de inmersión para el contraste.' },
  { k: '3 ×', t: 'Rondas', d: 'Calor, frío y descanso. El protocolo que recomendamos.' },
  { k: '0', t: 'Pantallas', d: 'Los teléfonos se quedan en la taquilla. No es negociable.' },
];

export const saunaSessions = [
  { img: 'sau-steam', name: 'Ritual de contraste', desc: 'Sauna, agua fría y sala de descanso con infusión.', duration: '60 min', price: 45 },
  { img: 'sau-towel', name: 'Sauna privada', desc: 'La sala solo para ti o para dos. Toalla y bata incluidas.', duration: '45 min', price: 90 },
  { img: 'sau-bucket', name: 'Aufguss guiado', desc: 'Sesión de vapor aromático con nuestro saunameister. Jueves y domingos.', duration: '30 min', price: 35 },
];

// ── Spa ──────────────────────────────────────────────────────
export const spaTreatments = [
  { img: 'spa-lap', name: 'Circuito de agua', desc: 'Piscina salina, baño de vapor de eucalipto y jacuzzi exterior.', duration: '90 min', price: 75 },
  { img: 'spa-hall', name: 'Facial Toti Glow', desc: 'Limpieza, enzimas de papaya y luz LED roja.', duration: '60 min', price: 165 },
  { img: 'mas-reed', name: 'Facial esculpido', desc: 'Gua sha, drenaje y masaje bucal. Pómulos de domingo.', duration: '75 min', price: 210 },
  { img: 'spa-water', name: 'Envoltura de algas', desc: 'Algas del Atlántico y arcilla blanca. Remineralizante.', duration: '50 min', price: 140 },
  { img: 'spa-tub', name: 'Exfoliación de coco y sal', desc: 'Sal marina, aceite de coco y lima. La piel como nueva.', duration: '45 min', price: 120 },
];

// ── Masajes ──────────────────────────────────────────────────
export const massages = [
  { img: 'mas-oil', name: 'Toti Signature', desc: 'Masaje de cuerpo completo que mezcla sueco, tejido profundo y estiramientos.', durations: [['60 min', 160], ['90 min', 220]] },
  { img: 'mas-hands', name: 'Tejido profundo', desc: 'Presión firme para espalda, cuello y piernas cansadas.', durations: [['60 min', 170], ['90 min', 235]] },
  { img: 'mas-stone', name: 'Piedras calientes', desc: 'Basalto volcánico a 50 °C y aceite de sésamo templado.', durations: [['75 min', 195]] },
  { img: 'mas-leaf', name: 'Drenaje linfático', desc: 'Técnica manual suave para desinflamar. Ideal tras un vuelo.', durations: [['60 min', 175]] },
  { img: 'mas-room', name: 'Prenatal', desc: 'A partir del segundo trimestre, con cojines adaptados.', durations: [['60 min', 165]] },
  { img: 'mas-reed', name: 'Masaje para dos', desc: 'Cabina doble, dos terapeutas y una copa de cava al final.', durations: [['60 min', 330], ['90 min', 450]] },
];

// ── Membresías ───────────────────────────────────────────────
export const passes = [
  { name: 'Clase suelta', price: 38, unit: 'clase', note: 'Válida 30 días' },
  { name: 'Primera visita', price: 25, unit: 'clase', note: 'Una vez por persona' },
  { name: 'Pack 5 clases', price: 175, unit: 'pack', note: '$35 por clase · 2 meses' },
  { name: 'Pack 10 clases', price: 320, unit: 'pack', note: '$32 por clase · 4 meses' },
];

export const memberships = [
  {
    id: 'essential',
    name: 'Essential',
    price: 249,
    pitch: 'Para empezar a venir con ritmo.',
    features: [
      '8 clases de pilates al mes',
      'Acceso a sauna en horario valle',
      '10 % en Café Toti',
      'Reserva con 7 días de antelación',
    ],
  },
  {
    id: 'signature',
    name: 'Signature',
    price: 389,
    pitch: 'La que eligen casi todos.',
    recommended: true,
    features: [
      'Pilates ilimitado',
      'Sauna y circuito de agua ilimitados',
      '1 masaje de 60 min al mes',
      '15 % en Café Toti y en tratamientos',
      'Reserva con 14 días de antelación',
      'Toalla y taquilla incluidas',
    ],
  },
  {
    id: 'black',
    name: 'Toti Black',
    price: 690,
    pitch: 'El club entero, sin mirar el reloj.',
    features: [
      'Todo lo de Signature',
      '2 masajes o faciales al mes',
      '4 sesiones de sauna privada',
      'Taquilla personal con tu nombre',
      'Un café al día, invita la casa',
      '2 invitados al mes',
    ],
  },
];

// ── Reseñas (ejemplo: nombres ficticios) ─────────────────────
export const reviews = [
  { name: 'Clienta de ejemplo 1', role: 'Signature · 8 meses', stars: 5, text: 'Vine por el reformer y me quedé por la sauna. El café de después ya es parte del ritual.' },
  { name: 'Cliente de ejemplo 2', role: 'Toti Black', stars: 5, text: 'Es el único sitio de Miami Beach donde de verdad se apaga el ruido. El masaje Signature es otra cosa.' },
  { name: 'Clienta de ejemplo 3', role: 'Pack 10 clases', stars: 5, text: 'Las clases son pequeñas y los instructores te corrigen de verdad. En tres semanas noté la espalda distinta.' },
  { name: 'Cliente de ejemplo 4', role: 'Essential', stars: 4, text: 'El cortado de la casa es peligroso. Lo único malo: las clases de las 7:00 se llenan en minutos.' },
  { name: 'Clienta de ejemplo 5', role: 'Signature · 1 año', stars: 5, text: 'El facial Toti Glow antes de una boda. Me preguntaron toda la noche qué me había hecho.' },
];

// ── FAQ ──────────────────────────────────────────────────────
export const faq = [
  { q: '¿Necesito experiencia para hacer pilates reformer?', a: 'No. Las clases marcadas como Inicial están pensadas para tu primera vez, y en la primera visita te reservamos 10 minutos antes para enseñarte la máquina.' },
  { q: '¿Qué tengo que traer?', a: 'Solo ropa cómoda y calcetines antideslizantes (si no tienes, los vendemos en recepción por $14). Toallas, batas, sandalias y productos de ducha están incluidos.' },
  { q: '¿Con cuánta antelación puedo cancelar?', a: 'Hasta 12 horas antes de la clase sin coste. Para masajes y tratamientos, 24 horas. Después de ese plazo, la sesión se descuenta.' },
  { q: '¿Puedo usar la sauna sin ser miembro?', a: 'Sí. El Ritual de contraste está abierto a todo el mundo por $45, y la sauna privada se reserva por horas.' },
  { q: '¿Hay aparcamiento?', a: 'Tenemos aparcacoches en la puerta ($12, gratis para Signature y Toti Black) y aparcamiento público en la 13 con Collins, a dos minutos andando.' },
  { q: '¿Puedo congelar mi membresía?', a: 'Hasta dos meses al año sin coste, avisando con una semana de antelación. Ideal para veranos fuera o lesiones.' },
];

export const footer = {
  newsletterTitle: 'Cartas de Toti',
  newsletterBody: 'Una vez al mes: horarios nuevos, la bollería de temporada y alguna invitación. Nada más.',
  legal: 'Web de demostración. Marca, datos, precios, horarios y reseñas son ficticios.',
};
