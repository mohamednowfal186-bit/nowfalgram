const replyRules = [
  {
    pattern: /^(hi|hello|hey|good morning|good evening)\b/,
    reply: 'Hey! I’m the Nowfalgram Helper. Ask me how to post, explore Reels, manage your profile, or use the app.',
  },
  {
    pattern: /\b(help|what can you do|what do you do)\b/,
    reply: 'I can help with posts, stories, Reels, likes and comments, profiles, search, messages, and appearance settings. What would you like to know?',
  },
  {
    pattern: /\b(post|upload|publish|caption|photo)\b/,
    reply: 'To share a photo, open Create, choose an image, add a caption, and publish. In this local preview, posts stay in the demo and are not uploaded.',
  },
  {
    pattern: /\b(reel|reels|video)\b/,
    reply: 'Open Reels from the navigation and scroll or swipe vertically to move between clips. The preview clips are local demo assets.',
  },
  {
    pattern: /\b(story|stories)\b/,
    reply: 'Stories appear in the circular row at the top of Home. Tap a circle to view that demo story.',
  },
  {
    pattern: /\b(like|likes|comment|comments|save|bookmark)\b/,
    reply: 'Use the heart to like a post, the comment field to reply, and the bookmark icon to save it. Those interactions are temporary in this preview.',
  },
  {
    pattern: /\b(profile|bio|avatar|picture|follow)\b/,
    reply: 'Open Profile to view the demo profile. You can use Edit profile to change the preview details; these edits are not saved to a server.',
  },
  {
    pattern: /\b(search|explore|find)\b/,
    reply: 'Open Explore and search demo posts by username, caption, or place.',
  },
  {
    pattern: /\b(dark|light|theme|appearance)\b/,
    reply: 'Use the theme control in the navigation to switch between light and dark appearance.',
  },
  {
    pattern: /\b(message|messages|chat)\b/,
    reply: 'You are already in Messages. Choose a conversation from the list, or ask me about another Nowfalgram feature.',
  },
  {
    pattern: /\b(setting|settings|privacy)\b/,
    reply: 'Open Settings from the navigation to review the available profile and privacy controls in the preview.',
  },
]

export function getAssistantReply(message) {
  const normalizedMessage = message.trim().toLowerCase()
  const matchedRule = replyRules.find(({ pattern }) => pattern.test(normalizedMessage))

  return matchedRule?.reply
    || 'I’m a local Nowfalgram FAQ bot, so I can answer common questions about posts, stories, Reels, profiles, search, and settings. Try asking about one of those.'
}
