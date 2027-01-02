export type SocialProfile = {
    name: string
    url: string
    path: string
    handle: string
}

export const socials: SocialProfile[] = [
    {
        name: 'GitHub', handle: '@bals04', url: 'https://github.com/bals04',
        path: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z'
    },
    {
        name: 'Facebook', handle: '@jj.balsamo', url: 'https://facebook.com/jj.balsamo',
        path: 'M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z'
    },
    {
        name: 'LinkedIn', handle: 'Jonhyl Balsamo', url: 'https://www.linkedin.com/in/jonhyl-balsamo-b41a93386',
        path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.852 3.37-1.852 3.602 0 4.268 2.37 4.268 5.455v6.288zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.778 13.019H3.555V9h3.56v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
    }
]

type SocialReply = { content: string, profiles: SocialProfile[] }

function intro(profiles: SocialProfile[]) {
    return profiles.length === 1
        ? `Here’s Jonhyl’s ${profiles[0]!.name} profile.`
        : 'Here are Jonhyl’s public profiles.'
}

const aliases: Record<string, string> = {
    gh: 'GitHub', github: 'GitHub', fb: 'Facebook', facebook: 'Facebook', linkedin: 'LinkedIn',
}
const otherNetworks = /\b(?:instagram|insta|ig|twitter|x|tiktok|youtube|yt|discord|threads|reddit|snapchat|telegram|whatsapp|bluesky|mastodon|gitlab|behance|dribbble|pinterest)\b/
const profileRequest = /\b(?:socials?|follow|connect with|find (?:him|jonhyl|you) online)\b/

export function socialAnswer(question: string): SocialReply | undefined {
    const text = question.toLowerCase()
        .replace(/['’]s\b/g, '')
        .replace(/[\s.,!?&/+:;@_-]+/g, ' ')
        .replace(/\b(git hub|linked in|face book|tik tok)\b/g, part => part.replace(' ', ''))
        .replace(/\bsocial ?medias?\b/g, 'social')
        .trim()
    const words = text.split(' ')
    const names = new Set(words.filter(word => Object.hasOwn(aliases, word)).map(word => aliases[word]))
    const other = otherNetworks.test(text)
    if (!names.size && !other && !profileRequest.test(text)) return

    // Leave the whole question to the assistant when it asks about a second
    // topic, such as projects, work history or GitHub workflows.
    if (/\bhow\b.*\buse\b|\b(?:add|follow|find|message) me on\b/.test(text)) return
    const remainder = text
        .replace(/\b(?:does (?:he|jonhyl)|do you) use\b/g, '')
        .replace(/\b(?:give|show|send|share|tell|list|get|find|open|see|check|visit|follow|connect|reach|contact|message|add|want|need|looking|look|have|has|uses)\b/g, '')
        .replace(/\b(?:socials?|accounts?|links?|profiles?|pages?|networks?|platforms?|handles?|usernames?|urls?|online)\b/g, '')
        .replace(/\b(?:jonhyl|balsamo|bia|him|his|he|you|your|i|me|can|could|would|may|do|does|are|is|what|where|how|which|whats|wheres|please|pls|hey|hi)\b/g, '')
        .replace(/\b(?:a|an|the|all|any|public|official|just|only|also|and|or|on|at|of|to|in|for|with|up|out)\b/g, '')
    if (remainder.split(' ').some(word => word && !Object.hasOwn(aliases, word) && !otherNetworks.test(word))) return

    const profiles = names.size ? socials.filter(profile => names.has(profile.name)) : socials
    if (other) {
        return {
            content: names.size ? 'I can share these listed profiles.' : 'I don’t have a verified link for that platform. Here are Jonhyl’s public profiles.',
            profiles,
        }
    }
    return { content: intro(profiles), profiles }
}

// Match complete profile addresses, including Markdown links. A repository,
// a different username, or a redirect query must never become a profile card.
const address = (url: string) => url.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
const profileByUrl = new Map(socials.map(profile => [address(profile.url), profile]))
const links = /(^|[\s"'*])(?:\[([^\]\n]+)\]\(|[<(])?((?:https?:\/\/)?(?:www\.)?[\w.-]+\.\w+\/[^\s<>"')\]]+)([)>]?)/gi

export function profilesInReply(text: string): SocialReply {
    const found = new Set<SocialProfile>()
    const lines = text.split(/\r?\n/).map(line => {
        let linked = false
        const clean = line.replace(links, (match, prefix, label, url, end, offset) => {
            const base = url.replace(/[.,!?;:]+$/, '')
            const profile = profileByUrl.get(address(base))
            if (!profile) return match
            linked = true
            found.add(profile)
            const before = line.slice(0, offset).trimEnd()
            const subject = before.replace(/\s*(?:profile|page|link|account)?\s*[:—-]?$/i, '')
            const repeated = subject.toLowerCase().endsWith(profile.name.toLowerCase())
            const suffix = end && !match.includes('(') && !match.includes('<') ? end : ''
            const title = label && !label.includes('/') ? label : profile.name
            return (repeated ? '' : prefix + title) + url.slice(base.length) + suffix
        })
        if (!linked) return line
        const description = clean.replace(/^\s*\d+[.)]/, '').replace(/\b(?:github|facebook|linkedin|and|or|links?|profiles?)\b/gi, '')
        if (!/[\p{L}\p{N}]/u.test(description)) return ''
        return clean.trim().replace(/\s*[:—-](?=[.!?]?$)/, '').replace(/\bat (GitHub|Facebook|LinkedIn)\b/g, 'on $1')
    })
    const profiles = [...found]
    if (!profiles.length) return { content: text, profiles }
    const content = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
    return { content: content || intro(profiles), profiles }
}
