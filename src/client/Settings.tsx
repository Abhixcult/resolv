import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { AppSelect } from './AppSelect'
import { AppTimeInput } from './AppDateTime'
import type { AlarmTone, AppTheme, BannerId, BannerStyle, Category, HeroTheme, Prefs, Theme, User } from '../shared/types'
import { APP_THEME_META, BANNER_TEMPLATES, HERO_THEME_META, THEME_META, phaseFor } from './game'
import { HeroScene, HeroThemeFX } from './HeroScene'
import { dateISO, isHabitDoneOn } from './workspace'
import { AVATAR_PRESETS, AvatarArt, isImageAvatar, ProfileAvatar, ThemeMark, ThemeScene } from './illustrations'
import { ResolvLogo } from './ResolvLogo'
import bbhAttrixLogo from '../assets/bbh-attrix.png'
import type { Actions, AppData } from './store'
import {
  CURRENT_BUILD,
  RAW_APK_URL,
  fetchLatestVersion,
  hasNewBuild,
  installedVersion,
  isNativeApp,
  openUpdate,
  type VersionManifest,
} from './updates'

type Tab = 'profile' | 'look' | 'areas' | 'alerts' | 'alarms' | 'account'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'profile', label: 'Profile' },
  { id: 'look', label: 'Appearance' },
  { id: 'areas', label: 'Areas' },
  { id: 'alerts', label: 'Notifications' },
  { id: 'alarms', label: 'Alarms' },
  { id: 'account', label: 'Account' },
]

function loadPhoto(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image. Try another photo.'))
    }
    image.src = url
  })
}

/** Crops a photo to a centred square and shrinks it so it saves quickly. */
async function squarePhoto(file: File): Promise<string> {
  const image = await loadPhoto(file)
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Could not prepare that photo.')
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  )
  return canvas.toDataURL('image/jpeg', 0.86)
}

const BANNER_STYLE_META: Array<{ id: BannerStyle; label: string; hint: string }> = [
  { id: 'themed', label: 'Themed banner', hint: 'A full banner in the theme colour with a bell and a clear message.' },
  { id: 'compact', label: 'Compact banner', hint: 'A slim, quiet banner that takes less space.' },
  { id: 'off', label: 'No in-app banner', hint: 'Only browser alerts and the alarm sound. No card in the app.' },
]

function bannerLabel(banner: BannerId, theme: Theme): string {
  if (banner === 'theme') return `${THEME_META[theme].label} art`
  return BANNER_TEMPLATES.find((item) => item.id === banner)?.label ?? 'Theme art'
}

export function Settings({
  data,
  user,
  actions,
  perm,
  onEnableAlerts,
  onSignOut,
  onNewCategory,
  onEditCategory,
  onReplayTour,
}: {
  data: AppData
  user: User
  actions: Actions
  perm: 'granted' | 'denied' | 'default' | 'unsupported'
  onEnableAlerts: () => void
  onSignOut: () => void
  onNewCategory: () => void
  onEditCategory: (category: Category) => void
  onReplayTour: () => void
}) {
  const [tab, setTab] = useState<Tab>('profile')
  const [areasSearch, setAreasSearch] = useState('')
  const [heroPreview, setHeroPreview] = useState<HeroTheme | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [profileName, setProfileName] = useState(data.prefs.displayName)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [deleting, setDeleting] = useState(false)
  const prefs = data.prefs
  const today = dateISO()
  const sceneBloomTotal = data.workspace.habits.length
  const sceneBloomCount = data.workspace.habits.filter((h) => isHabitDoneOn(h, today)).length
  const displayName = prefs.displayName || user.name || user.email || 'friend'

  useEffect(() => {
    setProfileName(data.prefs.displayName)
  }, [data.prefs.displayName])

  // The welcome tour can open a Settings tab to show it.
  useEffect(() => {
    const onTourTab = (event: Event) => {
      const next = (event as CustomEvent<Tab>).detail
      if (typeof next === 'string' && TABS.some((item) => item.id === next)) setTab(next)
    }
    window.addEventListener('resolv-tour-settings-tab', onTourTab)
    return () => window.removeEventListener('resolv-tour-settings-tab', onTourTab)
  }, [])

  async function save(patch: Partial<Prefs>) {
    setSaving(true)
    setError('')
    try {
      await actions.savePrefs({ ...prefs, ...patch })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your settings.')
    } finally {
      setSaving(false)
    }
  }

  async function saveName(event: FormEvent) {
    event.preventDefault()
    await save({ displayName: profileName.trim() })
  }

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file, like a JPG, PNG or WebP photo.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Pick a photo under 8 MB.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const photo = await squarePhoto(file)
      await actions.savePrefs({ ...prefs, avatar: photo })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save that photo.')
    } finally {
      setSaving(false)
    }
  }

  async function removeCategory(category: Category) {
    if (
      !window.confirm(
        `Delete the area "${category.name}" and all of its resolutions? This cannot be undone.`,
      )
    )
      return
    setError('')
    try {
      await actions.deleteCategory(category.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the area.')
    }
  }

  async function deleteAccount() {
    setDeleting(true)
    setError('')
    try {
      await actions.deleteAccount()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete your account.')
      setDeleting(false)
    }
  }

  const activeHero =
    HERO_THEME_META.find((item) => item.id === (prefs.heroTheme ?? 'auto')) ?? HERO_THEME_META[0]!

  function seasonTheme(id: HeroTheme): HeroTheme {
    if (id !== 'auto') return id
    const month = new Date().getMonth()
    if (month === 11 || month <= 1) return 'winter'
    if (month <= 4) return 'spring'
    if (month <= 7) return 'rain'
    return 'autumn'
  }

  const previewHero =
    heroPreview !== null
      ? HERO_THEME_META.find((item) => item.id === heroPreview) ?? HERO_THEME_META[0]!
      : null

  const withReminders = data.resolutions
    .filter((resolution) => resolution.reminderTime)
    .sort((a, b) => (a.reminderTime ?? '').localeCompare(b.reminderTime ?? ''))

  const previewBanner = (
    <div className="alarm alarm-preview" data-theme="app" aria-hidden="true">
      <span className="alarm-icon">
        <span className="alarm-bell">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15V10a6 6 0 0 0-12 0v5l-1.5 2.5h15Z" />
            <path d="M10 20a2 2 0 0 0 4 0" />
          </svg>
        </span>
      </span>
      <div>
        <span className="alarm-label">Daily check-in</span>
        <strong>Time to move one step</strong>
        <p>This banner follows your app theme colour.</p>
      </div>
    </div>
  )

  const [shareNote, setShareNote] = useState('')
  const [updateState, setUpdateState] = useState<
    'idle' | 'checking' | 'latest' | 'available' | 'error'
  >('idle')
  const [remoteVersion, setRemoteVersion] = useState<VersionManifest | null>(null)
  const [installed, setInstalled] = useState('')

  useEffect(() => {
    if (!previewHero) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [previewHero])
  const WEB_URL = 'https://abhixcult.github.io/resolv/'
  const APK_URL = 'https://github.com/Abhixcult/resolv/releases/tag/latest'

  useEffect(() => {
    setInstalled(installedVersion())
  }, [])

  async function checkForUpdates() {
    setUpdateState('checking')
    setRemoteVersion(null)
    const remote = await fetchLatestVersion()
    if (!remote || !remote.build) {
      setUpdateState('error')
      return
    }
    setRemoteVersion(remote)
    setUpdateState(hasNewBuild(remote) ? 'available' : 'latest')
  }

  async function shareResolv() {
    const shareData = {
      title: 'Resolv — Plan your year',
      text: 'Plan your year around what truly matters with Resolv (Web & Android APK).',
      url: WEB_URL,
    }
    const native = (
      window as unknown as {
        ResolvNative?: { shareText?: (title: string, text: string, url: string) => void }
      }
    ).ResolvNative
    if (native?.shareText) {
      native.shareText(shareData.title, shareData.text, shareData.url)
      setShareNote('Share sheet opened!')
      return
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
        setShareNote('Shared!')
        return
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(`${shareData.text} ${WEB_URL}`)
      setShareNote('Link copied to clipboard!')
    } catch {
      setShareNote(WEB_URL)
    }
  }

  async function copyAppLink(url: string, label: string) {
    try {
      await navigator.clipboard.writeText(url)
      setShareNote(`${label} copied!`)
    } catch {
      setShareNote(url)
    }
  }

  return (
    <div className="page settings-page">
      <div className="page-head">
        <span className="eyebrow">Your account</span>
        <h1>Settings</h1>
        <p>Your profile, theme, areas, reminders and alarms all live here.</p>
      </div>

      <section className="brand-card" aria-label="About Resolv">
        <div className="brand-resolv">
          <ResolvLogo size={58} variant="icon" animated />
          <div className="brand-resolv-text">
            <strong>Resolv</strong>
            <span>Plan your year around what truly matters.</span>
          </div>
        </div>
        <div className="brand-developer">
          <span>Developed by</span>
          <span className="brand-company">
            <img src={bbhAttrixLogo} alt="BBH Attrix logo" />
            <strong>BBH Attrix</strong>
          </span>
        </div>
      </section>

      <section className="card settings-card share-app-card" aria-label="Share Resolv">
        <div className="setting-row">
          <div>
            <h2>Share Resolv with friends</h2>
            <p>
              Send Resolv to anyone via WhatsApp, Instagram, Telegram, or copy the web/APK link.
            </p>
            {shareNote && <small className="share-note">{shareNote}</small>}
          </div>
          <div className="share-app-actions">
            <button type="button" className="primary small" onClick={() => void shareResolv()}>
              Share app
            </button>
            <button type="button" className="ghost small" onClick={() => void copyAppLink(WEB_URL, 'Web link')}>
              Copy web link
            </button>
            <button type="button" className="ghost small" onClick={() => void copyAppLink(APK_URL, 'APK link')}>
              Copy APK link
            </button>
          </div>
        </div>
      </section>

      <section className="card settings-card app-update-card" aria-label="App version and updates">
        <div className="setting-row">
          <div>
            <h2>App version &amp; updates</h2>
            <p>
              Installed version: v{installed || '1.0.0'}
              {CURRENT_BUILD ? ` · build ${CURRENT_BUILD.slice(-8)}` : ''}
              {isNativeApp() ? ' · Android APK' : ' · Web app'}
            </p>
            {updateState === 'checking' && <small className="share-note">Checking for updates…</small>}
            {updateState === 'latest' && (
              <small className="share-note">You have the latest version.</small>
            )}
            {updateState === 'available' && remoteVersion && (
              <small className="share-note update-available-note">
                Update available: v{remoteVersion.version ?? remoteVersion.build}
                {remoteVersion.notes ? ` — ${remoteVersion.notes}` : ''}
              </small>
            )}
            {updateState === 'error' && (
              <small className="share-note">Could not check for updates. Check your internet connection and try again.</small>
            )}
          </div>
          <div className="share-app-actions">
            <button
              type="button"
              className="ghost small"
              disabled={updateState === 'checking'}
              onClick={() => void checkForUpdates()}
            >
              {updateState === 'checking' ? 'Checking…' : 'Check for updates'}
            </button>
            {updateState === 'available' && (
              <button
                type="button"
                className="primary small"
                onClick={() => openUpdate(remoteVersion?.apkUrl || RAW_APK_URL)}
              >
                {isNativeApp() ? 'Download APK update' : 'Update app'}
              </button>
            )}
            {isNativeApp() && (
              <button
                type="button"
                className="ghost small"
                onClick={() => openUpdate(RAW_APK_URL)}
              >
                Download APK
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="card settings-card rewatch-card" aria-label="Welcome tour">
        <div className="setting-row">
          <div>
            <h2>Welcome tour</h2>
            <p>See the quick tour of Resolv again. It shows every part of the app.</p>
          </div>
          <button type="button" className="ghost" onClick={onReplayTour}>
            Replay tour
          </button>
        </div>
      </section>

      <div className="settings-tabs" role="tablist" aria-label="Settings sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            className={`settings-tab ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="error settings-error">
          {error}
        </p>
      )}

      {tab === 'profile' && (
        <>
          <section className="card settings-card">
            <div className="setting-row column">
              <div className="profile-preview">
                <ProfileAvatar
                  picture={user.picture}
                  avatar={prefs.avatar}
                  name={displayName}
                  size={78}
                />
                <div>
                  <h2>{displayName}</h2>
                  <p>{user.email || 'Google account'}</p>
                </div>
              </div>
            </div>

            <div className="setting-row column">
              <div>
                <h2>Profile picture</h2>
                <p>Use your Google photo, upload your own picture, or pick an animated avatar.</p>
              </div>
              <div className="avatar-picker">
                <button
                  type="button"
                  className={`avatar-choice ${prefs.avatar === '' ? 'active' : ''}`}
                  disabled={saving}
                  onClick={() => void save({ avatar: '' })}
                  title="Use my Google photo"
                >
                  {user.picture ? (
                    <img src={user.picture} alt="" referrerPolicy="no-referrer" className="avatar-img" />
                  ) : (
                    <span className="avatar">{displayName.slice(0, 1).toUpperCase()}</span>
                  )}
                  <small>Google</small>
                </button>
                {AVATAR_PRESETS.map((item) => (
                  <button
                    type="button"
                    key={item.emoji}
                    className={`avatar-choice art ${prefs.avatar === item.emoji ? 'active' : ''}`}
                    disabled={saving}
                    aria-label={`Use the ${item.label} avatar`}
                    title={item.label}
                    aria-pressed={prefs.avatar === item.emoji}
                    onClick={() => void save({ avatar: item.emoji })}
                  >
                    <AvatarArt emoji={item.emoji} />
                  </button>
                ))}
              </div>
              <div className="avatar-upload">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="visually-hidden"
                  onChange={(event) => void uploadAvatar(event)}
                />
                <button
                  type="button"
                  className="ghost"
                  disabled={saving}
                  onClick={() => fileRef.current?.click()}
                >
                  Upload a photo
                </button>
                <small className="hint">JPG, PNG or WebP. Resolv crops it to a square.</small>
              </div>
              {isImageAvatar(prefs.avatar) && (
                <small className="hint">Your own photo is on. Pick an avatar above to replace it.</small>
              )}
            </div>

            <div className="setting-row column">
              <div>
                <h2>Display name</h2>
                <p>This name appears on your greeting. Leave it empty to use your Google name.</p>
              </div>
              <form className="inline-form" onSubmit={saveName}>
                <input
                  maxLength={40}
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  placeholder={user.name || 'Your name'}
                  aria-label="Display name"
                />
                <button type="submit" className="primary small" disabled={saving}>
                  Save name
                </button>
              </form>
            </div>
          </section>
        </>
      )}

      {tab === 'look' && (
        <>
          <section className="card settings-card" data-tour="theme">
            <div className="setting-row column">
              <div>
                <h2>App theme</h2>
                <p>
                  Choose the colour and mood of Resolv. It changes the background, buttons, the area
                  banners and the colour of your daily check-in reminders.
                </p>
              </div>
              <div className="app-theme-grid" role="radiogroup" aria-label="App theme">
                {APP_THEME_META.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={prefs.appTheme === item.id}
                    className={`app-theme-opt ${prefs.appTheme === item.id ? 'active' : ''}`}
                    data-app-theme={item.id}
                    disabled={saving}
                    onClick={() => void save({ appTheme: item.id as AppTheme })}
                  >
                    <span className="app-theme-swatch" aria-hidden="true">
                      {item.swatch.map((color) => (
                        <i key={color} style={{ background: color }} />
                      ))}
                    </span>
                    <span className="app-theme-text">
                      <strong>{item.label}</strong>
                      <small>{item.tagline}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="card settings-card" data-tour="heroTheme">
            <div className="setting-row column">
              <div>
                <h2>Hero banner (live on Today)</h2>
                <p>
                  Pick the banner that goes live on your Today page. Tap a banner to make it live.
                  Auto follows the current season. Choose a season or festival for a festive hero.
                </p>
              </div>
              <div className="hero-theme-grid" role="radiogroup" aria-label="Hero banner theme">
                {HERO_THEME_META.map((item) => {
                  const active = (prefs.heroTheme ?? 'auto') === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`hero-theme-opt ${active ? 'active' : ''}`}
                      disabled={saving}
                      onClick={() => setHeroPreview(item.id)}
                    >
                      <span className="hero-theme-swatch" aria-hidden="true">
                        {item.swatch.map((color) => (
                          <i key={color} style={{ background: color }} />
                        ))}
                      </span>
                      <span className="hero-theme-text">
                        <strong>{item.icon} {item.label}</strong>
                        <small>{item.hint}</small>
                      </span>
                      {active && <em className="hero-live-badge">Live</em>}
                    </button>
                  )
                })}
              </div>
              <div
                className="hero-live-preview"
                data-hero-theme={activeHero.id}
                style={{
                  background: `linear-gradient(135deg, ${activeHero.swatch[0]}, ${activeHero.swatch[1]} 55%, ${activeHero.swatch[2]})`,
                }}
              >
                <HeroThemeFX theme={seasonTheme(activeHero.id)} preview />
                <span className="hero-live-tag">● Live on Today</span>
                <strong>{activeHero.icon} {activeHero.label}</strong>
                <small>
                  {activeHero.id === 'auto'
                    ? 'Follows the current season on your Today page.'
                    : activeHero.hint}
                </small>
                <a href="#/" className="ghost small hero-live-link">
                  Open Today →
                </a>
                <div className="hero-live-scene">
                  <HeroScene
                    phase={phaseFor(new Date().getHours())}
                    bloomCount={sceneBloomCount}
                    bloomTotal={sceneBloomTotal}
                    theme={seasonTheme(activeHero.id)}
                  />
                </div>
              </div>
            </div>
          </section>

          {previewHero &&
            createPortal(
              <div
                className="hero-preview-pop"
                role="dialog"
                aria-modal="true"
                aria-label={`Preview ${previewHero.label} hero banner`}
                onClick={() => setHeroPreview(null)}
              >
                <div className="hero-preview-card" onClick={(event) => event.stopPropagation()}>
                  <div className="hero-preview-head">
                    <div>
                      <strong>{previewHero.icon} {previewHero.label}</strong>
                      <small>Live preview on your Today hero banner</small>
                    </div>
                    <button
                      type="button"
                      className="hero-preview-close"
                      aria-label="Close preview"
                      onClick={() => setHeroPreview(null)}
                    >
                      ✕
                    </button>
                  </div>
                  <div
                    className="hero-preview-stage"
                    data-hero-theme={previewHero.id}
                    style={{
                      background: `linear-gradient(135deg, ${previewHero.swatch[0]}, ${previewHero.swatch[1]} 55%, ${previewHero.swatch[2]})`,
                    }}
                  >
                    <HeroThemeFX theme={seasonTheme(previewHero.id)} />
                    <div className="hero-preview-scene">
                      <HeroScene
                        phase={phaseFor(new Date().getHours())}
                        bloomCount={sceneBloomCount}
                        bloomTotal={sceneBloomTotal}
                        theme={seasonTheme(previewHero.id)}
                      />
                    </div>
                  </div>
                  <p className="hero-preview-hint">{previewHero.hint}</p>
                  <div className="hero-preview-actions">
                    <button type="button" className="ghost" onClick={() => setHeroPreview(null)}>
                      Skip · try another
                    </button>
                    <button
                      type="button"
                      className="primary"
                      disabled={saving}
                      onClick={() => {
                        void save({ heroTheme: previewHero.id }).then(() => setHeroPreview(null))
                      }}
                    >
                      Use this theme
                    </button>
                  </div>
                </div>
              </div>,
              document.body,
            )}

          <section className="card settings-card theme-preview-card">
            <div className="setting-row column">
              <div>
                <h2>Check-in banner preview</h2>
                <p>
                  Your app check-in reminders use the app theme. Area reminders use that area&apos;s
                  own colour and icon.
                </p>
              </div>
              {previewBanner}
            </div>
          </section>
        </>
      )}

      {tab === 'areas' && (
        <section className="card settings-card">
          <div className="setting-row">
            <div>
              <h2>All areas</h2>
              <p>
                Every area lives here. Only the areas with a goal for this year show on Today. Rename
                an area, change its colour theme or pick a new banner for each one.
              </p>
            </div>
            <button className="primary" onClick={onNewCategory}>
              + New area
            </button>
          </div>
          {data.categories.length > 3 && (
            <div className="list-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={areasSearch}
                onChange={(e) => setAreasSearch(e.target.value)}
                placeholder="Search areas…"
                aria-label="Search areas"
              />
            </div>
          )}
          <ul className="manage-areas">
            {data.categories
              .filter((category) =>
                !areasSearch.trim() ||
                category.name.toLowerCase().includes(areasSearch.trim().toLowerCase()),
              )
              .map((category) => {
              const meta = THEME_META[category.theme]
              const count = data.resolutions.filter((item) => item.categoryId === category.id).length
              return (
                <li key={category.id} data-theme={category.theme} className="manage-area">
                  <a className="manage-area-art" href={`#/c/${category.id}`} aria-hidden="true" tabIndex={-1}>
                    <ThemeScene theme={category.theme} banner={category.banner} name={category.name} />
                  </a>
                  <div className="manage-area-text">
                    <strong>
                      <span className="manage-area-mark" aria-hidden="true">
                        <ThemeMark theme={category.theme} size={15} />
                      </span>
                      {category.name}
                    </strong>
                    <small>
                      {meta.label} theme · {bannerLabel(category.banner, category.theme)} ·{' '}
                      {count} resolution{count === 1 ? '' : 's'}
                    </small>
                  </div>
                  <div className="manage-area-actions">
                    <button
                      type="button"
                      className="ghost small"
                      title="Preview the reminder banner for this area"
                      onClick={() =>
                        actions.testAlarm({
                          theme: category.theme,
                          label: `${category.name} reminder`,
                          title: `Time for ${category.name}`,
                          body: `One small step today keeps ${category.name} moving.`,
                        })
                      }
                    >
                      Test banner
                    </button>
                    <button type="button" className="ghost small" onClick={() => onEditCategory(category)}>
                      Edit
                    </button>
                    <a className="ghost small" href={`#/c/${category.id}`}>
                      Open
                    </a>
                    <button
                      type="button"
                      className="ghost small danger-text"
                      onClick={() => void removeCategory(category)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
            {data.categories.length > 0 &&
              areasSearch.trim() &&
              !data.categories.some((category) =>
                category.name.toLowerCase().includes(areasSearch.trim().toLowerCase()),
              ) && (
                <li className="manage-area-empty muted">No areas match “{areasSearch.trim()}”.</li>
              )}
          </ul>
          <p className="muted small-note">
            New areas can use any of 9 colour themes and 7 animated banners. Area reminders and
            celebration screens always match the area colour.
          </p>
        </section>
      )}

      {tab === 'alerts' && (
        <>
          <section className="card settings-card" data-tour="notifications">
            <div className="setting-row">
              <div>
                <h2>Reminders</h2>
                <p>Turn all alarms and nudges on or off.</p>
              </div>
              <button
                role="switch"
                aria-checked={prefs.notifications}
                aria-label="Reminders on or off"
                className={`switch ${prefs.notifications ? 'on' : ''}`}
                disabled={saving}
                onClick={() => void save({ notifications: !prefs.notifications })}
              >
                <span />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <h2>Notification banner</h2>
                <p>
                  Choose how in-app reminders look. Every banner uses the theme colour of its area.
                  Check-in banners use your app theme colour.
                </p>
              </div>
            </div>
            <div className="banner-style-row" role="radiogroup" aria-label="Notification banner style">
              {BANNER_STYLE_META.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={prefs.bannerStyle === item.id}
                  className={`banner-style-opt ${prefs.bannerStyle === item.id ? 'active' : ''}`}
                  disabled={saving}
                  onClick={() => void save({ bannerStyle: item.id })}
                >
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </button>
              ))}
            </div>

            <div className="setting-row">
              <div>
                <h2>What reminders do you want?</h2>
                <p>Pick the kinds of nudges Resolv sends you.</p>
              </div>
            </div>
            <ul className="reminder-types">
              {(
                [
                  { key: 'reminderDaily', label: 'Daily check-in', desc: 'One nudge each day to move a resolution forward.', icon: 'sun' },
                  { key: 'reminderResolutions', label: 'Resolution alarms', desc: 'Reminders at the time set on each resolution.', icon: 'clock' },
                  { key: 'reminderAchievements', label: 'Win alerts', desc: 'A browser alert when you unlock a league card or level up.', icon: 'trophy' },
                ] as const
              ).map((item) => (
                <li key={item.key}>
                  <span className="reminder-type-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      {item.icon === 'sun' ? (
                        <>
                          <circle cx="12" cy="12" r="4" />
                          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
                        </>
                      ) : item.icon === 'clock' ? (
                        <>
                          <circle cx="12" cy="13" r="7.5" />
                          <path d="M12 9.5V13l2.4 1.6M5 4.5 2.8 6.6M19 4.5l2.2 2.1" />
                        </>
                      ) : (
                        <>
                          <circle cx="12" cy="9" r="5.5" />
                          <path d="M8.5 13.5 7 21l5-2.6L17 21l-1.5-7.5" />
                        </>
                      )}
                    </svg>
                  </span>
                  <div className="reminder-type-text">
                    <strong>{item.label}</strong>
                    <small>{item.desc}</small>
                  </div>
                  <button
                    role="switch"
                    aria-checked={prefs[item.key]}
                    aria-label={`${item.label} reminders`}
                    className={`switch ${prefs[item.key] ? 'on' : ''}`}
                    disabled={saving}
                    onClick={() => void save({ [item.key]: !prefs[item.key] } as Pick<Prefs, typeof item.key>)}
                  >
                    <span />
                  </button>
                </li>
              ))}
            </ul>

            <div className="setting-row">
              <div>
                <h2>Browser alerts</h2>
                <p>
                  {perm === 'granted'
                    ? 'On. Reminders also show as system notifications in the reminder colour.'
                    : perm === 'denied'
                      ? 'Blocked by your browser. Allow notifications for this site in your browser settings.'
                      : perm === 'unsupported'
                        ? 'This browser does not support system alerts. In-app alarms still work.'
                        : 'Turn on system notifications for Resolv.'}
                </p>
              </div>
              {perm === 'default' && (
                <button className="primary" onClick={onEnableAlerts}>
                  Turn on browser alerts
                </button>
              )}
            </div>

            <div className="setting-row">
              <div>
                <h2>Preview a banner</h2>
                <p>See how the check-in banner looks in your app theme.</p>
              </div>
              <button
                className="ghost"
                onClick={() =>
                  actions.testAlarm({
                    theme: 'app',
                    label: 'Daily check-in',
                    title: 'Daily check-in',
                    body: `Pick one step and move it forward today, ${displayName.split(' ')[0] ?? 'friend'}.`,
                  })
                }
              >
                Show app banner
              </button>
            </div>
          </section>
        </>
      )}

      {tab === 'alarms' && (
        <>
          <section className="card settings-card" data-tour="alarms">
            <div className="setting-row">
              <div>
                <h2>Daily check-in alarm</h2>
                <p>One nudge each day to move a resolution forward. Uses your app theme colour.</p>
              </div>
              <AppTimeInput
                value={prefs.dailyTime}
                ariaLabel="Daily check-in time"
                onChange={(v) => void save({ dailyTime: v })}
              />
            </div>

            <div className="setting-row">
              <div>
                <h2>Alarm sound</h2>
                <p>Play a short chime when a reminder rings.</p>
              </div>
              <button
                role="switch"
                aria-checked={prefs.alarmSound}
                aria-label="Alarm sound on or off"
                className={`switch ${prefs.alarmSound ? 'on' : ''}`}
                disabled={saving}
                onClick={() => void save({ alarmSound: !prefs.alarmSound })}
              >
                <span />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <h2>Alarm tone</h2>
                <p>Choose the built-in alarm sound for check-ins and habit reminders.</p>
              </div>
              <AppSelect
                value={prefs.alarmTone ?? 'chime'}
                disabled={saving}
                ariaLabel="Alarm tone"
                onChange={(v) => void save({ alarmTone: v as AlarmTone })}
                options={[
                  { value: 'chime', label: 'Gentle Chime' },
                  { value: 'bell', label: 'Classic Bell' },
                  { value: 'sunrise', label: 'Morning Sunrise' },
                  { value: 'urgent', label: 'Strong Alert' },
                ]}
              />
            </div>

            <div className="setting-row">
              <div>
                <h2>Test the alarm</h2>
                <p>Check the sound, banner and notification before your real reminder.</p>
              </div>
              <button
                className="ghost"
                onClick={() =>
                  actions.testAlarm({
                    theme: 'app',
                    label: 'Test alarm',
                    title: 'Test alarm',
                    body: 'This is how your Resolv reminder looks and sounds.',
                  })
                }
              >
                Ring the test alarm
              </button>
            </div>

            <p className="muted small-note">
              Alarms ring while Resolv is open in a browser tab. Keep this tab open at your reminder
              time. Times use your device&apos;s clock.
            </p>
          </section>

          <section className="card settings-card">
            <div className="setting-row column">
              <div>
                <h2>Resolution alarms</h2>
                <p>
                  Each resolution can have its own daily reminder time and rings in its area colour.
                  Edit a resolution to change its time.
                </p>
              </div>
              {withReminders.length === 0 ? (
                <p className="muted">No resolution alarms yet. Add a reminder time when you edit a resolution.</p>
              ) : (
                <ul className="alarm-list">
                  {withReminders.map((resolution) => {
                    const category = data.categories.find((item) => item.id === resolution.categoryId)
                    return (
                      <li key={resolution.id} data-theme={category?.theme ?? 'other'}>
                        <span className="alarm-time">{resolution.reminderTime}</span>
                        <span className="alarm-title">
                          {resolution.title}
                          {category && <small>{category.name}</small>}
                        </span>
                        {category && (
                          <>
                            <button
                              type="button"
                              className="ghost small"
                              onClick={() =>
                                actions.testAlarm({
                                  theme: category.theme,
                                  label: `${category.name} reminder`,
                                  title: resolution.title,
                                  body: 'Time to work on your resolution.',
                                })
                              }
                            >
                              Preview
                            </button>
                            <a className="ghost small" href={`#/c/${category.id}`}>
                              Open
                            </a>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </section>
        </>
      )}

      {tab === 'account' && (
        <>
          <section className="card settings-card">
            <div className="setting-row">
              <div className="account-row">
                <ProfileAvatar
                  picture={user.picture}
                  avatar={prefs.avatar}
                  name={displayName}
                  size={52}
                  className="big"
                />
                <div>
                  <h2>{displayName}</h2>
                  <p>{user.email || 'Google account'}</p>
                </div>
              </div>
              <button className="ghost" onClick={onSignOut}>
                Sign out
              </button>
            </div>
            <div className="setting-row">
              <div>
                <h2>How XP works</h2>
                <p>
                  Finish a step for +20 XP. Partial progress on a counted step gives +5 XP. Complete
                  a resolution for +100 XP.
                </p>
              </div>
            </div>
          </section>

          <section className="card settings-card danger-zone">
            <div className="setting-row">
              <div>
                <h2>Delete account</h2>
                <p>
                  Delete your account and everything in it: areas, resolutions, steps, awards and
                  settings. This cannot be undone.
                </p>
              </div>
              {!confirmDelete && (
                <button
                  className="ghost danger-text"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete my account
                </button>
              )}
            </div>
            {confirmDelete && (
              <div className="danger-confirm" role="alertdialog" aria-label="Confirm account deletion">
                <p>
                  Are you sure? All of your Resolv data will be removed from the cloud right away.
                </p>
                <div className="danger-actions">
                  <button
                    className="danger-btn"
                    disabled={deleting}
                    onClick={() => void deleteAccount()}
                  >
                    {deleting ? 'Deleting…' : 'Yes, delete everything'}
                  </button>
                  <button
                    className="ghost"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep my account
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
