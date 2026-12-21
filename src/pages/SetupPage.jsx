import { ArrowUpRight, Camera, Database } from 'lucide-react'
import { Link } from 'react-router-dom'

const demoPhotos = [
  {
    src: '/demo/city-night.jpg',
    alt: 'A person standing in front of a city at night',
    source: 'https://unsplash.com/photos/a-man-standing-in-front-of-a-city-at-night-vyYOw2SNVi0',
  },
  {
    src: '/demo/street-portrait.jpg',
    alt: 'A person wearing a black hat and jacket',
    source: 'https://unsplash.com/photos/a-woman-wearing-a-black-hat-and-a-black-jacket-y_ZUTZ5Jnh8',
  },
  {
    src: '/demo/basketball.jpg',
    alt: 'A person taking a jump shot',
    source: 'https://unsplash.com/photos/person-taking-a-jump-shot-photo-JmS0fkLlUtA',
  },
]

export default function SetupPage() {
  return (
    <main className="setup-page">
      <div className="setup-card">
        <div className="setup-brand"><img className="brand-mark" src="/insta%20fevicon.png" alt="" /><span className="brand-word">Nowfalgram</span></div>
        <span className="setup-eyebrow"><span className="setup-dot" /> YOUR SPACE IS ALMOST READY</span>
        <h1>Make room for<br /><span>good moments.</span></h1>
        <p>Connect your Supabase project to turn on accounts, the feed, photo uploads, stories, and messaging.</p>
        <Link to="/demo" className="primary-button setup-demo-link">Open the app preview <ArrowUpRight size={14} /></Link>
        <section className="setup-preview" aria-label="Demo photo preview">
          <div className="setup-preview-heading">
            <strong>Sample moments</strong>
            <span>Preview photos · <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a></span>
          </div>
          <div className="setup-preview-images">
            {demoPhotos.map((photo) => (
              <a key={photo.src} href={photo.source} target="_blank" rel="noreferrer" aria-label={`View photo on Unsplash: ${photo.alt}`}>
                <img src={photo.src} alt={photo.alt} />
              </a>
            ))}
          </div>
        </section>
        <div className="setup-steps">
          <div className="setup-step"><span className="step-number">01</span><div><strong>Create a Supabase project</strong><a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Open Supabase dashboard <ArrowUpRight size={14} /></a></div></div>
          <div className="setup-step"><span className="step-number">02</span><div><strong>Add your project credentials</strong><p>Copy <code>.env.example</code> to <code>.env</code>, then fill in the project URL and anon key.</p></div></div>
          <div className="setup-step"><span className="step-number">03</span><div><strong>Set up the database</strong><p>Run <code>supabase/migrations/001_initial_schema.sql</code> in the Supabase SQL Editor.</p></div><Database size={17} className="step-check" /></div>
        </div>
        <div className="setup-note"><Camera size={17} /><span>These photos are preview-only; no posts are saved and no backend actions are simulated.</span></div>
      </div>
      <span className="setup-footer">A little corner of the internet, just for you.</span>
    </main>
  )
}
