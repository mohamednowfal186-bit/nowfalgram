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

export const demoReels = [
  {
    id: 'demo-reel-moments',
    username: 'jd',
    avatar: '/demo/jd.jpg',
    video: '/demo/reels/green-leaf.mp4',
    poster: '/demo/reels/green-leaf.jpg',
    caption: 'A little moment for the timeline. #goodmoments',
    likes: 184,
    sourceUrl: 'https://mixkit.co/free-stock-video/close-up-of-a-shiny-green-leaf-with-water-droplets-100761/',
  },
  {
    id: 'demo-reel-table',
    username: 'dune',
    avatar: '/demo/dune.avif',
    video: '/demo/reels/table-setting.mp4',
    poster: '/demo/reels/table-setting.jpg',
    caption: 'Making room for a slower evening. #athome',
    likes: 263,
    sourceUrl: 'https://mixkit.co/free-stock-video/table-setting-with-seasonal-decor-101577/',
  },
  {
    id: 'demo-reel-coffee',
    username: 'inbaraj',
    avatar: '/demo/inbaraj.webp',
    video: '/demo/reels/autumn-coffee.mp4',
    poster: '/demo/reels/autumn-coffee.jpg',
    caption: 'Coffee break, no rush. #cozymoments',
    likes: 342,
    sourceUrl: 'https://mixkit.co/free-stock-video/tilt-shot-of-autumn-coffee-tray-101579/',
  },
].map((reel) => ({
  ...reel,
  licenseUrl: 'https://mixkit.co/license/#videoFree',
}))
