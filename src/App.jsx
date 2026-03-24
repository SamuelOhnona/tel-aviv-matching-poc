import { useEffect, useMemo, useState } from 'react'

const TAGS = [
  'moderne',
  'lumineux',
  'calme',
  'urbain',
  'proche_plage',
  'familial',
  'luxe_discret',
  'potentiel_locatif',
  'acces_transport',
  'vue_ouverte',
]

const PERSONAS = {
  P1: {
    label: 'P1 - Couple primo-accedant',
    budget_min: 850000,
    budget_max: 1250000,
    rooms_min: 3,
    surface_min_m2: 75,
    preferred_areas: ['Neve Tzedek', 'Florentin'],
    hard_constraints: ['parking_obligatoire'],
  },
  P2: {
    label: 'P2 - Lifestyle urbain premium',
    budget_min: 1200000,
    budget_max: 2000000,
    rooms_min: 3,
    surface_min_m2: 85,
    preferred_areas: ['Neve Tzedek', 'Rothschild'],
    hard_constraints: [],
  },
  P3: {
    label: 'P3 - Investisseur prudent',
    budget_min: 600000,
    budget_max: 1100000,
    rooms_min: 2,
    surface_min_m2: 55,
    preferred_areas: ['Florentin', 'Lev Hair'],
    hard_constraints: ['ascenseur'],
  },
}

const AREAS = [
  'Neve Tzedek',
  'Florentin',
  'Rothschild',
  'Lev Hair',
  'Kerem HaTeimanim',
]

const HARD_CONSTRAINTS = ['parking_obligatoire', 'ascenseur', 'pas_rdc']

const FALLBACK_IMAGES = [
  { id: 'img_01', title: 'Ruelle calme et lumineuse', tags: ['calme', 'lumineux', 'familial'] },
  { id: 'img_02', title: 'Boulevard urbain premium', tags: ['urbain', 'luxe_discret', 'acces_transport'] },
  { id: 'img_03', title: 'Vue mer au coucher de soleil', tags: ['proche_plage', 'vue_ouverte', 'luxe_discret'] },
  { id: 'img_04', title: 'Interieur moderne minimal', tags: ['moderne', 'lumineux', 'luxe_discret'] },
  { id: 'img_05', title: 'Ambiance familiale de quartier', tags: ['familial', 'calme', 'acces_transport'] },
  { id: 'img_06', title: 'Terrasse ouverte en ville', tags: ['vue_ouverte', 'urbain', 'moderne'] },
  { id: 'img_07', title: 'Rue proche plage', tags: ['proche_plage', 'urbain', 'lumineux'] },
  { id: 'img_08', title: 'Immeuble potentiel locatif', tags: ['potentiel_locatif', 'urbain', 'acces_transport'] },
  { id: 'img_09', title: 'Residence calme haut standing', tags: ['calme', 'luxe_discret', 'familial'] },
  { id: 'img_10', title: 'Loft moderne central', tags: ['moderne', 'urbain', 'acces_transport'] },
]

const PROPERTIES = [
  {
    id: 'prop_01',
    title: 'Appartement 3P - Neve Tzedek',
    area: 'Neve Tzedek',
    price_eur: 1180000,
    surface_m2: 82,
    rooms: 3,
    tags: ['lumineux', 'calme', 'proche_plage', 'luxe_discret', 'acces_transport'],
    constraints: { parking_obligatoire: true, ascenseur: true, pas_rdc: true },
  },
  {
    id: 'prop_02',
    title: 'Loft 2P - Florentin Central',
    area: 'Florentin',
    price_eur: 890000,
    surface_m2: 67,
    rooms: 2,
    tags: ['moderne', 'urbain', 'acces_transport', 'potentiel_locatif'],
    constraints: { parking_obligatoire: false, ascenseur: false, pas_rdc: true },
  },
  {
    id: 'prop_03',
    title: '4P familial - Kerem HaTeimanim',
    area: 'Kerem HaTeimanim',
    price_eur: 1350000,
    surface_m2: 95,
    rooms: 4,
    tags: ['familial', 'calme', 'vue_ouverte', 'proche_plage'],
    constraints: { parking_obligatoire: true, ascenseur: true, pas_rdc: true },
  },
  {
    id: 'prop_04',
    title: '3P premium - Rothschild',
    area: 'Rothschild',
    price_eur: 1650000,
    surface_m2: 88,
    rooms: 3,
    tags: ['luxe_discret', 'urbain', 'moderne', 'acces_transport', 'lumineux'],
    constraints: { parking_obligatoire: true, ascenseur: true, pas_rdc: false },
  },
  {
    id: 'prop_05',
    title: '3P rentable - Lev Hair',
    area: 'Lev Hair',
    price_eur: 980000,
    surface_m2: 76,
    rooms: 3,
    tags: ['potentiel_locatif', 'acces_transport', 'moderne', 'urbain'],
    constraints: { parking_obligatoire: false, ascenseur: true, pas_rdc: true },
  },
]

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function getTopTags(reactions, images) {
  const scores = Object.fromEntries(TAGS.map((tag) => [tag, 0]))
  images.forEach((img) => {
    const reaction = reactions[img.id]
    if (!reaction) return
    img.tags.forEach((tag) => {
      scores[tag] += reaction === 'like' ? 1 : -1
    })
  })

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .filter(([, value]) => value > 0)
    .map(([tag]) => tag)
}

function computeScores(profile, reactions, images) {
  const likedTags = new Set()
  const dislikedTags = new Set()

  images.forEach((img) => {
    const reaction = reactions[img.id]
    if (reaction === 'like') img.tags.forEach((tag) => likedTags.add(tag))
    if (reaction === 'dislike') img.tags.forEach((tag) => dislikedTags.add(tag))
  })

  return PROPERTIES.map((property) => {
    const budgetFit =
      property.price_eur >= profile.budget_min && property.price_eur <= profile.budget_max
        ? 100
        : property.price_eur < profile.budget_min
          ? 70
          : clamp(100 - ((property.price_eur - profile.budget_max) / profile.budget_max) * 200, 0, 80)

    const surfaceFit = property.surface_m2 >= profile.surface_min_m2 ? 100 : clamp((property.surface_m2 / profile.surface_min_m2) * 100, 0, 95)
    const roomsFit = property.rooms >= profile.rooms_min ? 100 : clamp((property.rooms / profile.rooms_min) * 100, 0, 95)
    const areaFit = profile.preferred_areas.includes(property.area) ? 100 : 50

    const constraintsHit = profile.hard_constraints.every((constraint) => property.constraints[constraint])
    const constraintsScore = constraintsHit ? 100 : 35

    const objectiveScore = Math.round(
      0.35 * budgetFit +
        0.2 * surfaceFit +
        0.15 * roomsFit +
        0.2 * areaFit +
        0.1 * constraintsScore,
    )

    const likeMatches = property.tags.filter((tag) => likedTags.has(tag)).length
    const dislikeMatches = property.tags.filter((tag) => dislikedTags.has(tag)).length
    const likeScore = likedTags.size === 0 ? 60 : clamp((likeMatches / likedTags.size) * 100, 0, 100)
    const dislikePenalty = dislikedTags.size === 0 ? 0 : clamp((dislikeMatches / dislikedTags.size) * 100, 0, 100)
    const subjectiveScore = Math.round(0.7 * likeScore + 0.3 * (100 - dislikePenalty))

    const matchScore = clamp(Math.round(0.65 * objectiveScore + 0.35 * subjectiveScore), 0, 100)

    const reasons = []
    if (budgetFit >= 90) reasons.push('Le bien respecte votre cadre budget avec une marge confortable.')
    if (areaFit >= 90) reasons.push(`La localisation (${property.area}) correspond a vos quartiers cibles.`)
    if (likeMatches > 0) reasons.push(`Le style percu est aligne avec vos preferences (${property.tags.filter((tag) => likedTags.has(tag)).slice(0, 2).join(', ')}).`)
    if (reasons.length < 3 && surfaceFit >= 90) reasons.push('La surface et la distribution des pieces correspondent a votre usage cible.')
    while (reasons.length < 3) reasons.push('Le compromis global reste solide pour une visite prioritaire.')

    const frictions = []
    if (budgetFit < 85) frictions.push('Prix proche ou au-dessus de votre plafond: anticiper une strategie de negociation.')
    if (!constraintsHit) frictions.push('Une contrainte eliminatoire n est pas totalement couverte.')
    if (dislikeMatches > 0) frictions.push('Certains signaux visuels sont moins alignes avec vos preferences.')
    if (frictions.length === 0) frictions.push('Peu de friction majeure detectee sur ce profil.')

    const primaryBenefit = reasons[0].replace('Le bien ', '').replace('.', '')
    const firstFriction = frictions[0]
    const agentPitch = `Ouvrez sur ${primaryBenefit.toLowerCase()}, rassurez sur "${firstFriction.toLowerCase()}", puis proposez une visite ciblee pour valider la projection client.`

    return {
      ...property,
      objectiveScore,
      subjectiveScore,
      matchScore,
      reasons: reasons.slice(0, 3),
      frictions: frictions.slice(0, 3),
      agentPitch,
    }
  }).sort((a, b) =>
    b.matchScore - a.matchScore ||
    b.objectiveScore - a.objectiveScore ||
    a.frictions.length - b.frictions.length ||
    a.id.localeCompare(b.id),
  )
}

function App() {
  const [step, setStep] = useState('A')
  const [selectedPersona, setSelectedPersona] = useState('P1')
  const [profile, setProfile] = useState({ ...PERSONAS.P1 })
  const [errors, setErrors] = useState({})
  const [reactions, setReactions] = useState({})
  const [activePropertyId, setActivePropertyId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [imageCatalog, setImageCatalog] = useState(FALLBACK_IMAGES)
  const [catalogStatus, setCatalogStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false
    async function loadCatalog() {
      try {
        const response = await fetch('/images/tel-aviv/manifest.json')
        if (!response.ok) throw new Error('catalog-load-failed')
        const data = await response.json()
        if (!Array.isArray(data) || data.length === 0) throw new Error('catalog-empty')
        if (!cancelled) {
          setImageCatalog(data)
          setCatalogStatus('ready')
        }
      } catch {
        if (!cancelled) setCatalogStatus('fallback')
      }
    }
    loadCatalog()
    return () => {
      cancelled = true
    }
  }, [])

  const galleryImages = imageCatalog.slice(0, 12)
  const interactionsCount = Object.keys(reactions).length
  const topTags = useMemo(() => getTopTags(reactions, galleryImages), [reactions, galleryImages])
  const results = useMemo(() => computeScores(profile, reactions, galleryImages), [profile, reactions, galleryImages])
  const top3 = results.slice(0, 3)
  const activeProperty = results.find((p) => p.id === activePropertyId) || top3[0]

  function applyPersona(personaKey) {
    setSelectedPersona(personaKey)
    setProfile({ ...PERSONAS[personaKey] })
    setErrors({})
  }

  function toggleConstraint(constraint) {
    setProfile((prev) => {
      const current = prev.hard_constraints || []
      if (current.includes(constraint)) {
        return { ...prev, hard_constraints: current.filter((c) => c !== constraint) }
      }
      if (current.length >= 3) return prev
      return { ...prev, hard_constraints: [...current, constraint] }
    })
  }

  function toggleArea(area) {
    setProfile((prev) => {
      const current = prev.preferred_areas || []
      if (current.includes(area)) {
        return { ...prev, preferred_areas: current.filter((a) => a !== area) }
      }
      if (current.length >= 3) return prev
      return { ...prev, preferred_areas: [...current, area] }
    })
  }

  function validateStepA() {
    const nextErrors = {}
    if (!profile.budget_min) nextErrors.budget_min = 'Champ requis'
    if (!profile.budget_max) nextErrors.budget_max = 'Champ requis'
    if (Number(profile.budget_min) > Number(profile.budget_max)) {
      nextErrors.budget = 'Le budget minimum doit etre inferieur ou egal au budget maximum.'
    }
    if (!profile.surface_min_m2) nextErrors.surface_min_m2 = 'Champ requis'
    if (!profile.preferred_areas?.length) {
      nextErrors.preferred_areas = 'Selectionnez au moins un quartier cible.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function goToStepB() {
    if (!validateStepA()) return
    setStep('B')
  }

  function goToStepC() {
    if (interactionsCount < 6) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep('C')
      setActivePropertyId(top3[0]?.id ?? null)
    }, 600)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Matching Immobilier Tel Aviv</h1>
          <p>POC decisionnel pour agent immobilier - demo 2 a 3 minutes</p>
        </div>
        <div className="stepper">
          {['A', 'B', 'C', 'D'].map((value) => (
            <span key={value} className={`step ${step === value ? 'active' : ''}`}>
              {value}
            </span>
          ))}
        </div>
      </header>

      {step === 'A' && (
        <section className="panel">
          <h2>Qualifier le besoin acheteur</h2>
          <p className="sub">Fixons un cadre clair pour recommander les biens les plus pertinents.</p>

          <div className="card">
            <h3>Presets personas</h3>
            <div className="chips">
              {Object.entries(PERSONAS).map(([key, value]) => (
                <button
                  key={key}
                  className={`chip ${selectedPersona === key ? 'selected' : ''}`}
                  onClick={() => applyPersona(key)}
                >
                  {value.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid card">
            <label>
              Budget minimum (EUR)
              <input
                type="number"
                value={profile.budget_min}
                onChange={(e) => setProfile({ ...profile, budget_min: Number(e.target.value) })}
              />
            </label>
            <label>
              Budget maximum (EUR)
              <input
                type="number"
                value={profile.budget_max}
                onChange={(e) => setProfile({ ...profile, budget_max: Number(e.target.value) })}
              />
            </label>
            <label>
              Pieces minimum
              <input
                type="number"
                value={profile.rooms_min}
                onChange={(e) => setProfile({ ...profile, rooms_min: Number(e.target.value) })}
              />
            </label>
            <label>
              Surface minimum (m2)
              <input
                type="number"
                value={profile.surface_min_m2}
                onChange={(e) => setProfile({ ...profile, surface_min_m2: Number(e.target.value) })}
              />
            </label>
          </div>

          <div className="card">
            <h3>Quartiers preferes (max 3)</h3>
            <div className="chips">
              {AREAS.map((area) => (
                <button
                  key={area}
                  className={`chip ${profile.preferred_areas.includes(area) ? 'selected' : ''}`}
                  onClick={() => toggleArea(area)}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Contraintes eliminatoires (max 3)</h3>
            <div className="chips">
              {HARD_CONSTRAINTS.map((constraint) => (
                <button
                  key={constraint}
                  className={`chip ${profile.hard_constraints.includes(constraint) ? 'selected' : ''}`}
                  onClick={() => toggleConstraint(constraint)}
                >
                  {constraint}
                </button>
              ))}
            </div>
          </div>

          {(errors.budget || errors.preferred_areas) && (
            <p className="error">{errors.budget || errors.preferred_areas}</p>
          )}

          <button className="cta" onClick={goToStepB}>
            Continuer vers les preferences visuelles
          </button>
        </section>
      )}

      {step === 'B' && (
        <section className="panel">
          <h2>Calibrer le ressenti du client</h2>
          <p className="sub">Choisissez rapidement les ambiances qui correspondent le mieux a son style de vie.</p>
          <p className="counter">{interactionsCount} / 6 minimum pour lancer le matching</p>

          <div className="images-grid">
            {galleryImages.map((image) => (
              <article key={image.id} className="image-card">
                <img className="image-photo" src={image.file} alt={image.title} loading="lazy" />
                <p>{image.tags.join(' · ')}</p>
                {image.source && (
                  <a className="source-link" href={image.source} target="_blank" rel="noreferrer">
                    Source photo
                  </a>
                )}
                <div className="row">
                  <button
                    className={`small ${reactions[image.id] === 'like' ? 'selected' : ''}`}
                    onClick={() => setReactions((prev) => ({ ...prev, [image.id]: 'like' }))}
                  >
                    J'aime
                  </button>
                  <button
                    className={`small ${reactions[image.id] === 'dislike' ? 'selected' : ''}`}
                    onClick={() => setReactions((prev) => ({ ...prev, [image.id]: 'dislike' }))}
                  >
                    J'aime moins
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="card">
            {catalogStatus === 'ready'
              ? `50 photos libres Wikimedia chargees (12 affichees pour garder un flow demo rapide).`
              : 'Catalogue distant indisponible: fallback local active.'}
          </div>
          <div className="card">
            <strong>Signaux detectes:</strong> {topTags.length ? topTags.join(', ') : 'en attente de selections'}
          </div>
          {interactionsCount < 6 && <p className="error">Selectionnez au moins 6 images pour un resultat fiable.</p>}
          <div className="row">
            <button className="ghost" onClick={() => setStep('A')}>Retour profil</button>
            <button className="cta" onClick={goToStepC} disabled={interactionsCount < 6 || loading}>
              {loading ? 'Calcul en cours...' : 'Lancer le matching'}
            </button>
          </div>
        </section>
      )}

      {step === 'C' && (
        <section className="panel">
          <h2>Biens les plus compatibles</h2>
          <p className="sub">Classement base sur vos criteres objectifs et vos preferences visuelles.</p>
          <div className="card">
            Methode score: <strong>65% objectif</strong> + <strong>35% subjectif</strong>
          </div>
          <div className="results-grid">
            {top3.map((property) => (
              <article key={property.id} className="result-card">
                <h3>{property.title}</h3>
                <p>{property.area} · {property.surface_m2} m2 · {property.rooms} pieces</p>
                <p className="score">Compatibilite: {property.matchScore}%</p>
                <p>Objectif {property.objectiveScore}% · Subjectif {property.subjectiveScore}%</p>
                <button
                  className="small selected"
                  onClick={() => {
                    setActivePropertyId(property.id)
                    setStep('D')
                  }}
                >
                  Voir le detail
                </button>
              </article>
            ))}
          </div>
          {!top3.length && (
            <div className="card">Aucun bien au-dessus du seuil cible. Voici les meilleurs compromis disponibles.</div>
          )}
          <button className="ghost" onClick={() => setStep('B')}>Retour preferences</button>
        </section>
      )}

      {step === 'D' && activeProperty && (
        <section className="panel">
          <h2>{activeProperty.title}</h2>
          <p className="sub">Comment le presenter a ce client</p>

          <div className="card">
            <p className="score">Compatibilite globale: {activeProperty.matchScore}%</p>
            <p>Objectif {activeProperty.objectiveScore}% · Subjectif {activeProperty.subjectiveScore}%</p>
          </div>

          <div className="detail-grid">
            <div className="card">
              <h3>Pourquoi ce bien correspond</h3>
              <ul>
                {activeProperty.reasons.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>Points de friction a anticiper</h3>
              <ul>
                {activeProperty.frictions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card">
            <h3>Suggestion de presentation agent</h3>
            <p>{activeProperty.agentPitch}</p>
          </div>

          <div className="row">
            <button className="ghost" onClick={() => setStep('C')}>Retour au classement</button>
            <button
              className="cta"
              onClick={() => {
                const currentIndex = top3.findIndex((property) => property.id === activeProperty.id)
                const next = top3[(currentIndex + 1) % top3.length]
                setActivePropertyId(next.id)
              }}
            >
              Voir le bien suivant
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

export default App
