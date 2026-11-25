export const ALL_INTERESTS = [
  'Afrobeats', 'Road trips', 'Jollof debates', 'Sunday football',
  'Vinyl', 'Chess', 'Hiking', 'Cooking', 'Photography', 'Board games',
]

// likesYou: if true, liking this person creates a match
export const PROFILES = [
  { id: 1, name: 'Amara', age: 28, job: 'Architect', city: 'Lekki', hue: 340, lat: 6.4478, lng: 3.4723, likesYou: true,
    bio: 'I design houses by day and rank jollof by night.',
    interests: ['Jollof debates', 'Afrobeats', 'Road trips', 'Photography'] },
  { id: 2, name: 'Kwame', age: 31, job: 'Product designer', city: 'Ikoyi', hue: 30, lat: 6.4549, lng: 3.4366, likesYou: true,
    bio: 'Will beat you at chess, then buy you suya.',
    interests: ['Chess', 'Vinyl', 'Sunday football', 'Cooking'] },
  { id: 3, name: 'Zainab', age: 27, job: 'Doctor', city: 'Victoria Island', hue: 270, lat: 6.4281, lng: 3.4219, likesYou: false,
    bio: 'Off shift and looking for someone to hike with.',
    interests: ['Hiking', 'Board games', 'Road trips', 'Afrobeats'] },
  { id: 4, name: 'Tunde', age: 30, job: 'Journalist', city: 'Yaba', hue: 190, lat: 6.5095, lng: 3.3711, likesYou: true,
    bio: 'Ask me about the story behind any street in Lagos.',
    interests: ['Photography', 'Sunday football', 'Jollof debates', 'Vinyl'] },
  { id: 5, name: 'Efua', age: 29, job: 'Chef', city: 'Surulere', hue: 130, lat: 6.4969, lng: 3.3555, likesYou: false,
    bio: 'Dinner is the best first date. I’m cooking.',
    interests: ['Cooking', 'Board games', 'Hiking', 'Afrobeats'] },
]

export const REPLIES = [
  'Hey! I’m glad we matched 😊',
  'So what’s your go-to way to spend a Saturday?',
  'Ha, I like that. Tell me more.',
  'We should grab coffee this week.',
]

const ago = (h) => Date.now() - h * 3600000

export const SEED_POSTS = [
  { id: 101, author: 'Amara', hue: 340, art: '🌅', text: 'Lekki sunsets never get old. Who’s taking me back?', ts: ago(2), likes: 24, liked: false, comments: [{ by: 'Tunde', text: 'Golden hour champion.' }] },
  { id: 102, author: 'Kwame', hue: 30, art: '♟️', text: 'Sunday chess in the park. Challengers welcome.', ts: ago(6), likes: 11, liked: false, comments: [] },
  { id: 103, author: 'Efua', hue: 130, art: '🍲', text: 'Test run for my date-night menu. Verdict: dangerous.', ts: ago(20), likes: 38, liked: false, comments: [{ by: 'Amara', text: 'Save me a plate!' }, { by: 'Kwame', text: 'I’m in.' }] },
  { id: 104, author: 'Tunde', hue: 190, art: '📷', text: 'Yaba streets at dawn. Shot on a borrowed camera.', ts: ago(30), likes: 17, liked: false, comments: [] },
]

export const MARKET_CATS = ['Gifts', 'Date ideas', 'Experiences', 'Style']

export const SEED_LISTINGS = [
  { id: 201, title: 'Candlelit dinner for two', price: 45000, cat: 'Date ideas', seller: 'Efua', hue: 20, art: '🍽️', desc: 'A private three-course dinner cooked and served at your venue or mine. Vegetarian options available.' },
  { id: 202, title: 'Rose bouquet, same-day delivery', price: 18500, cat: 'Gifts', seller: 'Bloom Lagos', hue: 340, art: '💐', desc: 'A dozen hand-tied roses with a handwritten card. Delivered across Lagos Island and the Mainland.' },
  { id: 203, title: 'Couples photoshoot (1 hour)', price: 60000, cat: 'Experiences', seller: 'Tunde', hue: 190, art: '📸', desc: 'Relaxed outdoor session with 20 edited photos delivered in 3 days.' },
  { id: 204, title: 'Custom playlist keepsake', price: 9000, cat: 'Gifts', seller: 'Vinyl Corner', hue: 270, art: '🎧', desc: 'A playlist built around your story, with a printed track list in a gift sleeve.' },
  { id: 205, title: 'First-date outfit styling', price: 25000, cat: 'Style', seller: 'Adaeze Styles', hue: 310, art: '👗', desc: 'A one-hour session to put together an outfit you feel great in, from your own wardrobe.' },
  { id: 206, title: 'Sunset boat ride for two', price: 80000, cat: 'Experiences', seller: 'Harbour Trips', hue: 210, art: '⛵', desc: 'A 90-minute private lagoon cruise with drinks included.' },
  { id: 207, title: 'Board game night kit', price: 12000, cat: 'Date ideas', seller: 'Kwame', hue: 50, art: '🎲', desc: 'Three two-player games and snacks, packed in a box ready for a cosy night in.' },
]

// Neighbourhood centres used when someone picks an area instead of sharing GPS
export const AREAS = [
  { name: 'Lekki', lat: 6.45, lng: 3.47 },
  { name: 'Ikoyi', lat: 6.45, lng: 3.44 },
  { name: 'Victoria Island', lat: 6.43, lng: 3.42 },
  { name: 'Ajah', lat: 6.47, lng: 3.59 },
  { name: 'Yaba', lat: 6.51, lng: 3.37 },
  { name: 'Surulere', lat: 6.5, lng: 3.36 },
  { name: 'Maryland', lat: 6.57, lng: 3.36 },
  { name: 'Ikeja', lat: 6.6, lng: 3.35 },
]

export const COMM_CATS = ['Music', 'Food', 'Sports', 'Outdoors', 'Games', 'Arts', 'Career', 'Values & faith', 'Other']
export const COMM_ICONS = ['🎶', '🍲', '⚽', '🥾', '♟️', '📚', '🎨', '💼', '🎮', '🌍', '🙏', '📸']

// members = people already in it (not counting you); sample = profile ids shown as members
export const SEED_COMMS = [
  { id: 301, name: 'Afrobeats Lovers', icon: '🎶', cat: 'Music', tags: ['Afrobeats', 'Vinyl'], host: 'Lovers Corner team', members: 1240, sample: [1, 4], joined: false,
    desc: 'Share new drops, plan concerts and settle the album-of-the-year debate.',
    posts: [{ id: 1, by: 'Amara', text: 'Anyone going to a show this weekend? Looking for company.', ts: ago(3) }, { id: 2, by: 'Tunde', text: 'Vinyl swap meet next month. Who’s in?', ts: ago(26) }] },
  { id: 302, name: 'Jollof Wars', icon: '🍲', cat: 'Food', tags: ['Jollof debates', 'Cooking'], host: 'Lovers Corner team', members: 860, sample: [5, 1], joined: false,
    desc: 'Cooks and eaters comparing recipes, party-rice secrets and the best spots in town.',
    posts: [{ id: 1, by: 'Efua', text: 'Smoky party jollof tip: let the base fry until it just starts to catch.', ts: ago(5) }] },
  { id: 303, name: 'Sunday Football', icon: '⚽', cat: 'Sports', tags: ['Sunday football'], host: 'Lovers Corner team', members: 540, sample: [2, 4], joined: false,
    desc: 'Pick-up games, match-day viewing and friendly rivalry.',
    posts: [{ id: 1, by: 'Kwame', text: 'Need two more for a 5-a-side this Sunday morning.', ts: ago(9) }] },
  { id: 304, name: 'Lagos Hikers', icon: '🥾', cat: 'Outdoors', tags: ['Hiking', 'Road trips', 'Photography'], host: 'Lovers Corner team', members: 310, sample: [3, 5], joined: false,
    desc: 'Weekend trails and day trips outside the city, with photos on the way.',
    posts: [] },
  { id: 305, name: 'Chess & Chill', icon: '♟️', cat: 'Games', tags: ['Chess', 'Board games'], host: 'Lovers Corner team', members: 190, sample: [2, 3], joined: false,
    desc: 'Casual games, board-game nights and no trash talk beyond the board.',
    posts: [{ id: 1, by: 'Kwame', text: 'Open challenge: beat me in under 30 moves and I’m buying coffee.', ts: ago(12) }] },
  { id: 306, name: 'Weekend Road Trippers', icon: '🚗', cat: 'Outdoors', tags: ['Road trips', 'Photography'], host: 'Lovers Corner team', members: 420, sample: [1, 3], joined: false,
    desc: 'Plan group drives, share routes and swap playlists.',
    posts: [] },
]

export const ICEBREAKERS = {
  'Afrobeats': 'What’s the one song you can’t skip?',
  'Road trips': 'Dream road trip: where would you go first?',
  'Jollof debates': 'Be honest: party jollof or home jollof?',
  'Sunday football': 'Which team has hurt you the most?',
  'Vinyl': 'What’s the first record you’d save from a fire?',
  'Chess': 'Do you play to win or play to learn?',
  'Hiking': 'What’s the best view you’ve ever earned?',
  'Cooking': 'What’s the dish you’d cook for a first date?',
  'Photography': 'What’s your favourite photo you’ve ever taken?',
  'Board games': 'Which game ends friendships in your circle?',
}

export const QUESTIONS = [
  'What small thing made you smile this week?',
  'What’s a green flag you look for in a person?',
  'Describe your perfect Sunday in three words.',
  'What’s a skill you’d love to learn this year?',
  'What’s the best meal you’ve ever had, and who was it with?',
  'What’s something you’re proud of that no one asks about?',
  'Which city would you move to tomorrow?',
]
