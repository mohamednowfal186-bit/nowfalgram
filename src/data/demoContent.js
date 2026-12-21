const sampleAccounts = [
  { username: 'inbaraj', name: 'Inbaraj', avatar: '/demo/inbaraj.webp' },
  { username: 'jd', name: 'JD', avatar: '/demo/jd.jpg' },
  { username: 'dune', name: 'Dune', avatar: '/demo/dune.avif' },
  { username: 'avengers', name: 'Avengers', avatar: '/demo/avengers.jpg' },
  { username: 'timothee', name: 'Timothee', avatar: '/demo/timothee.jpeg' },
]

const extraCaptions = [
  'Finding a little calm in the city. #citywalk',
  'A new angle on familiar streets. #architecture',
  'The long way home is usually better. #urbanlife',
  'A pause between one place and the next. #slowdown',
  'City colors doing their thing. #everydaymoments',
  'A few quiet blocks to myself. #streetview',
  'Light makes every corner feel new. #citylight',
  'Keeping this little detail. #lookcloser',
  'Somewhere in the middle of the rush. #downtown',
  'A day for wandering without a plan. #explore',
  'Lines, shadows, and good timing. #visualdiary',
  'Just passing through, not rushing. #ontheroad',
  'An ordinary day with a good view. #dailyframe',
  'A little color for the timeline. #streetstyle',
  'Meet me where the streets get quiet. #citymoments',
  'The city never runs out of stories. #neighborhood',
  'One more walk before heading home. #afternoonlight',
  'A tiny detail worth remembering. #photodump',
  'Taking the scenic route today. #weekendwalk',
  'A favorite kind of in-between moment. #caughtintheday',
  'Today looked a little like this. #citydiary',
  'New corners, same curious mood. #wander',
  'A frame from the everyday. #streetphotography',
  'Made time to look around. #littlethings',
  'Saving this view for later. #goodlight',
  'Fresh air and open space. #outdoors',
  'A slower pace feels good. #naturewalk',
  'Somewhere the world gets quiet. #landscape',
  'Taking the long trail today. #getoutside',
  'A little green goes a long way. #freshair',
  'Clouds, color, and a clear head. #openair',
  'Found a moment to breathe. #quietplaces',
  'A view that makes you stay awhile. #scenery',
  'Collecting small signs of spring. #wildandfree',
  'A soft reset for the week. #naturelover',
  'Outside is always a good idea. #weekendescape',
  'Letting the day unfold slowly. #slowmoments',
  'A little more sky in the frame. #bluehour',
  'A good place to pause. #peaceful',
  'Keeping close to the open air. #wandering',
]

export const extraDemoPosts = extraCaptions.map((caption, index) => {
  const account = sampleAccounts[index % sampleAccounts.length]
  const collection = index < 25 ? 'Urban collection' : 'Nature collection'
  const collectionIndex = index < 25 ? index + 1 : index - 24

  return {
    id: `demo-extra-${String(index + 1).padStart(2, '0')}`,
    username: account.username,
    name: account.name,
    avatar: account.avatar,
    image: `/demo/more/extra-${String(index + 1).padStart(2, '0')}.jpg`,
    imageAlt: `${collection} demo photo ${collectionIndex}`,
    location: collection,
    caption,
    likes: 38 + ((index * 47) % 520),
    time: index % 2 === 0 ? '5 hours ago' : 'Yesterday',
    comments: [],
    photoCredit: {
      href: 'https://unsplash.com/license',
      label: 'Unsplash license',
    },
  }
})

const ccBySa = 'https://creativecommons.org/licenses/by-sa/4.0/'

export const actorDemoProfiles = [
  {
    username: 'bradpitt',
    name: 'Brad Pitt',
    avatar: '/demo/actors/brad-pitt.jpg',
    bio: 'Unofficial sample profile. Not affiliated with or endorsed by Brad Pitt.',
    caption: 'An unofficial actor profile in the Nowfalgram local demo.',
    photoCredit: {
      artist: 'Harald Krichel',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brad_Pitt-69858.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: ccBySa,
    },
  },
  {
    username: 'edwardnorton',
    name: 'Edward Norton',
    avatar: '/demo/actors/edward-norton.jpg',
    bio: 'Unofficial sample profile. Not affiliated with or endorsed by Edward Norton.',
    caption: 'An unofficial actor profile in the Nowfalgram local demo.',
    photoCredit: { label: 'User-provided demo image' },
  },
  {
    username: 'timotheechalamet',
    name: 'Timothée Chalamet',
    avatar: '/demo/actors/timothee-chalamet.jpg',
    bio: 'Unofficial sample profile. Not affiliated with or endorsed by Timothée Chalamet.',
    caption: 'An unofficial actor profile in the Nowfalgram local demo.',
    photoCredit: { label: 'User-provided demo image' },
  },
  {
    username: 'zendaya',
    name: 'Zendaya',
    avatar: '/demo/actors/zendaya.jpg',
    bio: 'Unofficial sample profile. Not affiliated with or endorsed by Zendaya.',
    caption: 'An unofficial actor profile in the Nowfalgram local demo.',
    photoCredit: {
      artist: 'PhilipRomano',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zendaya-byPhilipRomano3.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: ccBySa,
    },
  },
  {
    username: 'robertdowneyjr',
    name: 'Robert Downey Jr.',
    avatar: '/demo/actors/robert-downey-jr.jpg',
    bio: 'Unofficial sample profile. Not affiliated with or endorsed by Robert Downey Jr.',
    caption: 'An unofficial actor profile in the Nowfalgram local demo.',
    photoCredit: {
      artist: 'PhilipRomano',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:RobertDowneyJr-byPhilipRomano.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: ccBySa,
    },
  },
].map((profile) => ({ ...profile, isActorDemo: true }))

export const actorDemoPosts = actorDemoProfiles.map((profile, index) => ({
  id: `demo-actor-${profile.username}`,
  username: profile.username,
  name: profile.name,
  avatar: profile.avatar,
  image: profile.avatar,
  imageAlt: `Unofficial demo profile image for ${profile.name}`,
  location: 'Unofficial actor demo',
  caption: profile.caption,
  likes: 120 + index * 36,
  time: 'Demo account',
  comments: [],
  photoCredit: profile.photoCredit,
}))

const cinemaCaptionLines = [
  'The lights dimmed; the whole room leaned into the story.',
  'Some stories stay long after the final frame.',
  'A quiet shot can say everything the dialogue leaves behind.',
  'One ticket, one dark room, a whole other world.',
  'The score arrives softly, then takes over your heart.',
  'A little grain, a little glow, a lot of feeling.',
  'The best kind of evening ends after the credits.',
  'A pause between scenes, held just long enough.',
  'Every empty seat is waiting for a new story.',
  'The city outside fades when the screen comes alive.',
  'A close-up, a breath, and suddenly the room is still.',
  'Somewhere between the first scene and the last, you changed.',
  'Let the opening titles set the pace tonight.',
  'Soft light, slow cuts, and nowhere else to be.',
  'A familiar genre with a feeling you have never met.',
  'The quietest frame can hold the loudest emotion.',
  'Stay for the credits; the mood is still unfolding.',
  'A story told in shadows, color, and a little suspense.',
  'The room goes dark, and everything opens up.',
  'A tiny detail becomes the scene you remember.',
  'Tonight belongs to the worlds between episodes.',
  'One more chapter before the lights come back on.',
  'A slow pan through a place that feels like a memory.',
  'The pause before the reveal is its own kind of magic.',
  'Somewhere in the middle, the story finds its rhythm.',
  'A good scene knows when to let the silence breathe.',
  'Keep the last frame with you a little longer.',
  'The theater hush is part of the soundtrack.',
  'A story can feel like a place you have already been.',
  'The best worlds make you forget to check the time.',
  'A little suspense, a soft glow, and the evening is set.',
  'The camera lingers, and so do we.',
  'A new episode, the same favorite ritual.',
  'The plot can wait; this frame deserves a second look.',
  'A hallway, a shadow, and a hundred possible endings.',
  'Some scenes feel like a letter sent from another world.',
  'There is a story hiding in every change of light.',
  'The screen flickers; the outside world can wait.',
  'A slow-burn kind of night, scene by scene.',
  'Keep the popcorn close and the expectations open.',
  'A story is a door; this one stays open after the credits.',
  'A well-timed cut can make a moment feel endless.',
  'The frame is small; the feeling fills the room.',
  'A good ensemble makes every corner of the story glow.',
  'One world ends, another begins in the next scene.',
  'The strongest stories leave room for wonder.',
  'A little mystery looks good in the dark.',
  'The reel turns; the night takes on a new color.',
  'Somewhere between the music and the image, it clicks.',
  'A final scene can feel like a promise to return.',
  'Stay curious; the next frame might change everything.',
]

const cinemaAccounts = [
  { username: 'inbaraj', avatar: '/demo/inbaraj.webp', tags: '#cinemadiary #softframes' },
  { username: 'jd', avatar: '/demo/jd.jpg', tags: '#filmdiary #aftercredits' },
  { username: 'dune', avatar: '/demo/dune.avif', tags: '#cinemascape #otherworlds' },
  { username: 'avengers', avatar: '/demo/avengers.jpg', tags: '#ensemblecinema #bigscreenenergy' },
  { username: 'timothee', avatar: '/demo/timothee.jpeg', tags: '#arthousecinema #quietframes' },
]

const openMovies = [
  {
    title: 'Spring',
    youtubeId: 'WhWc3b3KhnY',
    durationSeconds: 464,
    sourceUrl: 'https://studio.blender.org/projects/spring/pages/about/',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Blender Foundation | cloud.blender.org/spring',
  },
  {
    title: 'Big Buck Bunny',
    youtubeId: 'YE7VzlLtp-4',
    durationSeconds: 596,
    sourceUrl: 'https://peach.blender.org/',
    licenseName: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    attribution: 'Blender Foundation | bigbuckbunny.org',
  },
  {
    title: 'Sintel',
    youtubeId: 'eRsGyueVLvQ',
    durationSeconds: 888,
    sourceUrl: 'https://durian.blender.org/',
    licenseName: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    attribution: 'Blender Foundation | sintel.org',
  },
  {
    title: 'Elephants Dream',
    youtubeId: 'TLkA0RELQ1g',
    durationSeconds: 654,
    sourceUrl: 'https://orange.blender.org/',
    licenseName: 'CC BY 2.5',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/',
    attribution: 'Blender Foundation | elephantsdream.org',
  },
  {
    title: 'Sprite Fright',
    youtubeId: '_cMxraX_5RE',
    durationSeconds: 630,
    sourceUrl: 'https://studio.blender.org/films/sprite-fright/',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Blender Studio | Blender Foundation',
  },
]

export const demoReels = cinemaAccounts.flatMap((account, accountIndex) =>
  cinemaCaptionLines.map((caption, reelIndex) => {
    const movie = openMovies[accountIndex]
    const clipDuration = 8
    const firstStart = 12
    const lastStart = movie.durationSeconds - clipDuration - 12
    const startSeconds = Math.floor(firstStart + (reelIndex * (lastStart - firstStart)) / (cinemaCaptionLines.length - 1))

    return {
      id: `cinema-${account.username}-${String(reelIndex + 1).padStart(2, '0')}`,
      username: account.username,
      avatar: account.avatar,
      movieTitle: movie.title,
      youtubeId: movie.youtubeId,
      startSeconds,
      endSeconds: startSeconds + clipDuration,
      caption: `${caption} ${account.tags}`,
      likes: 78 + ((reelIndex * 37 + accountIndex * 83) % 920),
      sourceUrl: movie.sourceUrl,
      licenseName: movie.licenseName,
      licenseUrl: movie.licenseUrl,
      attribution: movie.attribution,
    }
  }),
)
