// Palabras de Te Toca. Formato: "Palabra" o "Palabra|significado" (solo jerga).
// Las fotos van en img/<clave>.webp y se anuncian en fotos.js.
const CATS = [
  { id: "ninos", name: "Niños", bg: "#FDBF1E", ink: "#1F2A6B", t: "#D93A30", words: [
    "Astronauta","Pirata","Zombi","Robot","Dinosaurio","Dragón","Bruja","Vampiro","Momia","Sirena",
    "Unicornio","Superhéroe","Ninja","Princesa","Caballero","Payaso","Mago","Marciano","Fantasma",
    "Montaña rusa","Patineta","Yoyó","Trompo","Cometa","Pelota","Burbujas","Helado","Algodón de azúcar",
    "Videojuego","Mochila","Piñata","Castillo de arena","Guerra de almohadas","Trampolín","Hombre de nieve","Pisar un Lego"] },
  { id: "animales", name: "Animales", bg: "#8EE3C4", ink: "#1F2A6B", t: "#1F2A6B", words: [
    "Cacatúa","Ornitorrinco","Perezoso","Canguro","Pingüino","Jirafa","Elefante","Mono","Gorila","Cocodrilo",
    "Camaleón","Avestruz","Flamenco","Pavo real","Búho","Cóndor","Llama","Cuy","Oso hormiguero",
    "Mapache","Zorrillo","Koala","Oso panda","León","Rinoceronte","Hipopótamo",
    "Pulpo","Medusa","Tiburón martillo","Ballena","Delfín","Caballito de mar","Cangrejo","Tortuga","Caracol","Mantis religiosa"] },
  { id: "pelis", name: "Películas", bg: "#151E63", ink: "#FFFFFF", t: "#8FE3C4", words: ["Titanic", "Tiburón", "Parque Jurásico", "King Kong", "Rocky", "El rey león", "Buscando a Nemo", "Toy Story", "Coco", "Harry Potter", "Star Wars", "Matrix", "Mi pobre angelito", "Volver al futuro", "Karate Kid", "Piratas del Caribe", "Indiana Jones", "Frankenstein", "Drácula", "La momia", "Frozen", "Ratatouille", "Cars", "Up", "La era de hielo", "Kung Fu Panda", "Gladiador", "Rápidos y furiosos", "Misión imposible", "El Grinch", "Jumanji", "Godzilla", "Pinocho", "La bella y la bestia", "Madagascar", "Intensamente"] },
  { id: "acciones", name: "Acciones", bg: "#FD92BD", ink: "#1F2A6B", t: "#D93A30", words: [
    "Cepillarse los dientes","Bañarse","Planchar","Barrer","Lavar los platos","Tender la cama","Cambiar un pañal","Pasear al perro","Manejar bicicleta","Nadar",
    "Escalar","Surfear","Patinar","Saltar la soga","Levantar pesas","Hacer yoga","Tirar un penal","Pescar","Bailar marinera",
    "Tocar guitarra","Tocar cajón","Cantar karaoke","Tomarse un selfie","Quedarse sin wifi","Perder el micro","Dormirse en la combi","Estornudar","Roncar",
    "Matar un zancudo","Pelar una cebolla","Hacer un brindis","Abrir un regalo","Inflar un globo","Maquillarse","Afeitarse","Buscar las llaves"] },
  { id: "deportes", name: "Deportes", bg: "#1A48EC", ink: "#FFFFFF", t: "#FFC531", words: ["Vóley", "Básquet", "Tenis", "Ping pong", "Golf", "Béisbol", "Bowling", "Billar", "Dardos", "Esgrima", "Tiro con arco", "Gimnasia rítmica", "Carrera de vallas", "Salto largo", "Salto con garrocha", "Lanzar la jabalina", "Carrera de relevos", "Maratón", "Equitación", "Esquí", "Snowboard", "Hockey", "Rugby", "Fútbol americano", "Lucha libre", "Sumo", "Judo", "Remo", "Clavados", "Buceo", "Paracaidismo", "Ajedrez", "Jalar la soga", "Parapente", "Carrera de autos", "Fulbito de mesa"] },
  { id: "oficios", name: "Oficios", bg: "#FE8724", ink: "#1F2A6B", t: "#1F2A6B", words: ["Dentista", "Bombero", "Policía", "Cocinero", "Profesor", "Doctor", "Enfermera", "Albañil", "Carpintero", "Electricista", "Gasfitero", "Mecánico", "Taxista", "Cobrador de combi", "Piloto", "Azafata", "Marinero", "Pescador", "Agricultor", "Jardinero", "Veterinario", "Peluquero", "Panadero", "Mesero", "Heladero", "Cartero", "Fotógrafo", "Pintor", "Director de orquesta", "DJ", "Árbitro", "Boxeador", "Portero de fútbol", "Salvavidas", "Juez", "Arqueólogo"] },
  { id: "casa", name: "Cosas de casa", bg: "#773ACE", ink: "#FFFFFF", t: "#8FE3C4", words: ["Licuadora", "Refrigeradora", "Microondas", "Tostadora", "Cafetera", "Olla", "Sartén", "Tenedor", "Tetera", "Lavadora", "Aspiradora", "Ventilador", "Balde", "Espejo", "Despertador", "Lámpara", "Televisor", "Control remoto", "Sofá", "Hamaca", "Almohada", "Mecedora", "Escalera", "Puerta", "Cortina", "Inodoro", "Ducha", "Toalla", "Papel higiénico", "Secadora de cabello", "Paraguas", "Tijeras", "Martillo", "Taladro", "Candado", "Basurero"] },
  { id: "comida", name: "Comida peruana", bg: "#D02E25", ink: "#FFFFFF", t: "#FFC531", words: [
    "Ceviche","Lomo saltado","Ají de gallina","Causa limeña","Anticuchos","Papa a la huancaína","Arroz con pollo","Rocoto relleno","Pollo a la brasa","Tacu tacu",
    "Pachamanca","Chicharrón","Pan con chicharrón","Tamal","Juane","Tacacho con cecina","Arroz chaufa","Tallarines verdes","Carapulcra",
    "Papa rellena","Chupe de camarones","Leche de tigre","Choritos a la chalaca","Cuy chactado","Olluquito","Butifarra",
    "Picarones","Mazamorra morada","Arroz con leche","Suspiro a la limeña","Turrón de Doña Pepa","Alfajor","Chicha morada","Emoliente","Lúcuma","Cancha"] },
  { id: "navidad", name: "Navidad", bg: "#027246", ink: "#FFFFFF", t: "#D93A30", words: [
    "Papá Noel","Reno","Trineo","Duende","Árbol de Navidad","Nacimiento","Reyes Magos","Ángel","Estrella de Belén",
    "Panetón","Chocolate caliente","Pavo","Puré de manzana","Ensalada rusa","Lechón","Galletas de jengibre","Bastón de caramelo","Villancico",
    "Regalo","Medias en la chimenea","Chimenea","Corona navideña","Luces navideñas","Muérdago","Campanas","Vela","Bola de nieve","Carta a Papá Noel",
    "Amigo secreto","Cena de Nochebuena","Abrazo de medianoche","Fuegos artificiales","Chispitas","Flor de Navidad","Gorro navideño","Año Nuevo"] }
];
