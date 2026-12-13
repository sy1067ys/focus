import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { PRODUCTS, FIRST_DROP, CATEGORIES, CATEGORY_LABELS, type Category, type Product } from './products'
import { SHOP } from './shop-config'
import { logoImg, markImg } from './brand-assets'
import { clarityEnabled, gaEnabled, initAnalytics, trackPageView, trackEvent } from './analytics'

const SECTIONS = ['top', 'shop', 'about', 'guide', 'notice', 'info', 'legal', 'privacy'] as const
type Section = (typeof SECTIONS)[number]
type Route =
  | { page: 'home'; section: Section; category?: Category }
  | { page: 'product'; product: Product }
  | { page: 'links' }
  | { page: 'account' }
  | { page: 'notfound' }

const titles: Record<Section, string> = {
  top: SHOP.tagline,
  shop: '商品一覧',
  about: 'FOCUSについて',
  guide: 'ご利用ガイド',
  notice: '発売案内',
  info: 'ストア情報',
  legal: '特定商取引法に基づく表記',
  privacy: 'プライバシーポリシー',
}

function parseHash(): Route {
  const [first, second] = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')
  switch (first) {
    case '':
    case 'main':
      return { page: 'home', section: 'top' }
    case 'shop': {
      const category = CATEGORIES.find(c => c.toLowerCase() === second?.toLowerCase())
      // 以前のカテゴリやラインアップへのリンクも現在の商品一覧に案内します。
      return { page: 'home', section: 'shop', category }
    }
    case 'lineup':
      return { page: 'home', section: 'shop' }
    case 'sns':
    case 'line':
      return { page: 'home', section: 'notice' }
    case 'product': {
      const product = PRODUCTS.find(p => p.id === second)
      return product ? { page: 'product', product } : { page: 'notfound' }
    }
    case 'links':
      return { page: 'links' }
    case 'account':
    case 'login':
    case 'register':
      return { page: 'account' }
    default:
      return SECTIONS.includes(first as Section)
        ? { page: 'home', section: first as Section }
        : { page: 'notfound' }
  }
}

function useRoute() {
  const [route, setRoute] = useState<Route>(parseHash)
  useEffect(() => {
    const sync = () => setRoute(parseHash())
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a')
      if (link?.hash === (window.location.hash || '#/') && link.getAttribute('href')?.startsWith('#/')) {
        sync()
      }
    }
    window.addEventListener('hashchange', sync)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('hashchange', sync)
      document.removeEventListener('click', onClick)
    }
  }, [])
  return route
}

function pageTitle(route: Route) {
  switch (route.page) {
    case 'home':
      return (route.category ? CATEGORY_LABELS[route.category] : titles[route.section]) + ' | FOCUS'
    case 'product':
      return route.product.nameJa + ' | FOCUS'
    case 'links':
      return '公式リンク | FOCUS'
    case 'account':
      return 'ストアのご利用について | FOCUS'
    default:
      return 'ページが見つかりません | FOCUS'
  }
}

const icons = {
  arrow: <><line x1="4" y1="12" x2="20" y2="12" /><polyline points="14 6 20 12 14 18" /></>,
  close: <><line x1="5" y1="5" x2="19" y2="19" /><line x1="19" y1="5" x2="5" y2="19" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6" /><line x1="15" y1="15" x2="20" y2="20" /></>,
}

function Icon({ name, className = 'h-5 w-5' }: { name: keyof typeof icons; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

function Logo({ className = '' }: { className?: string }) {
  return <img src={logoImg} alt={SHOP.brandName} width={1483} height={463} className={`block h-auto ${className}`} />
}

function Mark({ className = '' }: { className?: string }) {
  return <img src={markImg} alt="" width={480} height={564} className={`block h-auto ${className}`} />
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-[0.2em]">{children}</p>
}

function ActionLink({
  href,
  children,
  appearance = 'solid',
  external = false,
  onClick,
}: {
  href: string
  children: ReactNode
  appearance?: 'solid' | 'outline' | 'light'
  external?: boolean
  onClick?: () => void
}) {
  const style = {
    solid: 'border-ink bg-ink text-white hover:bg-[#333]',
    outline: 'border-line bg-transparent text-ink hover:border-ink',
    light: 'border-white bg-white text-ink hover:bg-stone',
  }[appearance]
  return (
    <a
      href={href}
      rel={external ? 'noreferrer' : undefined}
      onClick={onClick}
      className={`group inline-flex min-h-12 items-center justify-between gap-4 border px-5 py-3 text-sm font-medium transition-colors ${style}`}
    >
      {children}
      <Icon name="arrow" className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </a>
  )
}

function Accordion({ title, children, defaultOpen }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="border-b border-line" open={defaultOpen}>
      <summary className="flex min-h-14 items-center justify-between gap-4 py-3.5 text-sm font-medium">
        {title}
        <Icon name="plus" className="accordion-icon h-4 w-4 shrink-0 transition-transform" />
      </summary>
      <div className="pb-5 text-sm leading-[1.9] text-mute">{children}</div>
    </details>
  )
}

const productLink = (product: Product) => `#/product/${product.id}`

function productStatus(product: Product) {
  if (product.id !== FIRST_DROP.id) return '販売時期未定'
  return SHOP.order ? '販売ページ公開中' : '発売準備中'
}

function normalize(text: string) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s　・\-－‐]+/g, '')
}

const SEARCH_INDEX = PRODUCTS.map(p => ({
  product: p,
  // 名前に一致した商品を上に並べるため、名前とそれ以外を分けておく
  name: normalize(`${p.name} ${p.nameJa}`),
  rest: normalize([p.category, CATEGORY_LABELS[p.category], ...p.colors, p.description].join(' ')),
}))

function searchProducts(query: string): Product[] {
  const terms = query.split(/[\s　]+/).map(normalize).filter(Boolean)
  if (terms.length === 0) return []
  return SEARCH_INDEX.filter(e => terms.every(t => e.name.includes(t) || e.rest.includes(t)))
    .sort((a, b) => Number(terms.every(t => b.name.includes(t))) - Number(terms.every(t => a.name.includes(t))))
    .map(e => e.product)
}

function SearchResults({
  query,
  results,
  active,
  onPick,
}: {
  query: string
  results: Product[]
  active: number
  onPick: (p: Product) => void
}) {
  if (!query.trim()) return null
  if (results.length === 0) {
    return <p className="px-4 py-5 text-[13px] text-mute">「{query.trim()}」に一致する商品はありません</p>
  }
  return (
    <ul role="listbox" aria-label="検索結果" className="max-h-[60vh] overflow-y-auto py-1">
      {results.map((p, i) => (
        <li key={p.id} role="option" aria-selected={i === active}>
          <a
            href={productLink(p)}
            onClick={() => onPick(p)}
            className={`flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-wash ${i === active ? 'bg-wash' : ''}`}
          >
            <span className="h-14 w-11 shrink-0 overflow-hidden bg-wash">
              <img src={p.images[0].src} alt="" className="h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px]">{p.name}</span>
              <span className="mt-0.5 block truncate text-[11px] text-mute">
                {CATEGORY_LABELS[p.category]}・{p.nameJa}
              </span>
            </span>
            <span className="shrink-0 text-[11px] text-mute">{productStatus(p)}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

function useSearch(onDone: () => void) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = searchProducts(query).slice(0, 8)

  const pick = (p: Product) => {
    trackEvent('search_result_click', { item_id: p.id })
    setQuery('')
    onDone()
    if (window.location.hash !== `#/product/${p.id}`) window.location.hash = `/product/${p.id}`
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive(a => Math.max(0, Math.min(a + 1, results.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive(a => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const target = results[active] ?? results[0]
      if (target) pick(target)
    } else if (e.key === 'Escape') {
      setQuery('')
      onDone()
      ;(e.target as HTMLInputElement).blur()
    }
  }

  const onChange = (value: string) => {
    setQuery(value)
    setActive(0)
  }

  return { query, results, active, pick, onKeyDown, onChange }
}

// PC：ヘッダー左上の検索欄
function SearchBox() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const search = useSearch(() => setOpen(false))

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  return (
    <div ref={box} className="relative" role="search">
      <label className="flex w-[200px] items-center gap-2 border-b border-line pb-1 transition-colors focus-within:border-ink lg:w-[240px]">
        <Icon name="search" className="h-4 w-4 shrink-0 text-mute" />
        <input
          type="search"
          value={search.query}
          onChange={e => {
            search.onChange(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={search.onKeyDown}
          placeholder="商品を検索"
          aria-label="商品を検索"
          style={{ outline: 'none' }}
          className="w-full bg-transparent text-[13px] outline-none placeholder:text-mute [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      {open && search.query.trim() && (
        <div className="absolute left-0 top-full z-50 mt-3 w-[350px] border border-line bg-paper shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
          <SearchResults query={search.query} results={search.results} active={search.active} onPick={search.pick} />
        </div>
      )}
    </div>
  )
}

// スマホ：虫めがねを押すとヘッダーの下に開く検索パネル
function SearchPanel({ onClose }: { onClose: () => void }) {
  const search = useSearch(onClose)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
  }, [])
  return (
    <div className="absolute inset-x-0 top-full border-b border-line bg-paper shadow-[0_12px_32px_rgba(0,0,0,0.08)] lg:hidden" role="search">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3">
        <Icon name="search" className="h-4 w-4 shrink-0 text-mute" />
        <input
          ref={input}
          type="search"
          value={search.query}
          onChange={e => search.onChange(e.target.value)}
          onKeyDown={search.onKeyDown}
          placeholder="商品を検索"
          aria-label="商品を検索"
          style={{ outline: 'none' }}
          enterKeyHint="search"
          className="w-full bg-transparent text-[16px] outline-none placeholder:text-mute [&::-webkit-search-cancel-button]:hidden"
        />
        <button onClick={onClose} className="-mr-2 shrink-0 p-2" aria-label="検索を閉じる">
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
      <SearchResults query={search.query} results={search.results} active={search.active} onPick={search.pick} />
    </div>
  )
}

const NAV_ITEMS = ['shop', 'about', 'guide'] as const

function SiteNav({ route }: { route: Route }) {
  const [searchOpen, setSearchOpen] = useState(false)
  useEffect(() => setSearchOpen(false), [route])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <a
        href="#main"
        onClick={event => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-paper focus:p-3"
      >
        本文へ移動
      </a>
      <div className="shell flex min-h-16 items-center justify-between gap-2">
        <a href="#/" aria-label="FOCUS トップ" className="flex min-h-11 shrink-0 items-center">
          <Logo className="w-[69px] sm:w-[90px]" />
        </a>
        <nav className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11px] min-[375px]:gap-x-4 sm:gap-x-7 sm:text-[13px]" aria-label="メインメニュー">
          {NAV_ITEMS.map(section => (
            <a
              key={section}
              href={`#/${section}`}
              aria-current={route.page === 'home' && route.section === section ? 'location' : undefined}
              className="flex min-h-11 items-center whitespace-nowrap text-mute transition-colors hover:text-ink aria-[current]:text-ink"
            >
              {titles[section]}
            </a>
          ))}
        </nav>
        <div className="hidden lg:block"><SearchBox /></div>
        <button
          type="button"
          onClick={() => setSearchOpen(open => !open)}
          className="-mr-2 flex min-h-11 min-w-11 items-center justify-center lg:hidden"
          aria-label="商品を検索"
          aria-expanded={searchOpen}
        >
          <Icon name={searchOpen ? 'close' : 'search'} />
        </button>
      </div>
      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="shell grid items-center gap-9 py-10 sm:py-14 md:grid-cols-[0.8fr_1.2fr] md:gap-8 lg:gap-14 lg:py-20">
      <div className="flex flex-col items-start">
        <Mark className="mb-7 w-[36px] sm:mb-9 sm:w-[46px]" />
        <h1 className="text-[clamp(2.1rem,4.1vw,4.4rem)] font-medium leading-[1.15] tracking-[-0.065em]">{SHOP.tagline}</h1>
        <p className="mt-3 text-base tracking-wide text-mute md:text-lg">{SHOP.concept}</p>
        <div className="mt-7 w-full min-[440px]:w-auto md:mt-9">
          <ActionLink href={productLink(FIRST_DROP)}>初回のTシャツを見る</ActionLink>
        </div>
      </div>
      <a href={productLink(FIRST_DROP)} className="group block overflow-hidden border border-line">
        <div className="flex aspect-[1.4] items-center justify-center overflow-hidden bg-white">
          <img src={FIRST_DROP.cover.src} alt={FIRST_DROP.cover.alt} width={1400} height={853} fetchPriority="high" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.025]" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-3.5 sm:px-5">
          <p className="text-sm font-medium">{FIRST_DROP.name}</p>
          <p className="text-xs text-mute">デザインイメージ</p>
        </div>
      </a>
    </section>
  )
}

function ProductCard({ product }: { product: Product }) {
  return (
    <a href={productLink(product)} className="group block border border-line bg-paper transition-colors hover:border-mute">
      <div className="flex aspect-[1.55] items-center overflow-hidden bg-white">
        <img src={product.cover.src} alt={product.cover.alt} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.025]" />
      </div>
      <div className="flex items-end justify-between gap-4 border-t border-line p-5 md:p-6">
        <div>
          <p className="text-[11px] tracking-wide text-mute">{productStatus(product)}</p>
          <h3 className="mt-2 text-lg font-medium leading-tight md:text-xl">{product.name}</h3>
          <p className="mt-1 text-xs text-mute">{product.nameJa}</p>
        </div>
        <Icon name="arrow" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </div>
    </a>
  )
}

function Collection({ category }: { category?: Category }) {
  const list = category ? PRODUCTS.filter(product => product.category === category) : PRODUCTS
  return (
    <section id="shop" className="scroll-mt-20 border-y border-line bg-wash py-12 sm:py-16">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="section-title">{titles.shop}</h2>
          <nav aria-label="商品カテゴリ" className="flex flex-wrap gap-2">
            {([undefined, ...CATEGORIES] as const).map(option => (
              <a
                key={option ?? 'all'}
                href={option ? `#/shop/${option.toLowerCase()}` : '#/shop'}
                aria-current={option === category ? 'page' : undefined}
                className="inline-flex min-h-10 items-center border border-line px-3.5 text-xs transition-colors hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-white"
              >
                {option ? CATEGORY_LABELS[option] : 'すべて'}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6">
          {list.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="shell grid scroll-mt-20 gap-5 py-12 sm:py-16 md:grid-cols-2 md:gap-10">
      <div>
        <h2 className="section-title">{titles.about}</h2>
        <p className="mt-3 text-base text-mute">{SHOP.concept}</p>
      </div>
      <div className="space-y-4 text-sm leading-[2] md:text-[15px]">
        <p>FOCUSは、自分の好きなもの、大切にしたいこと、目指す未来に目を向けるアパレルブランドです。</p>
        <p>日常に取り入れやすいカジュアルなスタイルに、印象に残るロゴやデザインを重ね、自分らしさを表現する服を提案します。</p>
        <p>服を選ぶ時間が、自分の気持ちや進みたい方向を見つめるきっかけになる。そんな存在を目指しています。</p>
      </div>
    </section>
  )
}

function ReleaseNotice() {
  return (
    <section id="notice" className="shell scroll-mt-20">
      <div className="grid items-center gap-6 bg-ink px-6 py-8 text-white sm:px-9 sm:py-10 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="section-title">{titles.notice}</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            {SHOP.order
              ? '初回のFOCUS ロゴTシャツは、商品詳細から販売ページへ進めます。'
              : '初回はブラックのFOCUS ロゴTシャツを予定しています。発売日と販売条件が決まり次第、このサイトでお知らせします。'}
          </p>
        </div>
        {SHOP.noticeUrl ? (
          <ActionLink href={SHOP.noticeUrl} appearance="light" external onClick={() => trackEvent('release_notice_click')}>発売情報を受け取る</ActionLink>
        ) : SHOP.order ? (
          <ActionLink href={productLink(FIRST_DROP)} appearance="light">Tシャツの商品詳細</ActionLink>
        ) : null}
      </div>
    </section>
  )
}

function ShoppingGuide() {
  return (
    <section id="guide" className="shell grid scroll-mt-20 gap-5 py-12 sm:py-16 md:grid-cols-[0.7fr_1.3fr] md:gap-10">
      <h2 className="section-title">{titles.guide}</h2>
      <div className="border-t border-line">
        <Accordion title="サイズ・素材">
          {SHOP.order ? '販売ページの商品説明で、サイズ・素材・お手入れ方法をご確認ください。'
            : '実寸、素材、お手入れ方法は、商品仕様が確定次第ご案内します。'}
        </Accordion>
        <Accordion title="お支払い・送料・発送">
          {SHOP.order ? '販売ページでお支払い方法、送料と発送予定をご確認いただけます。'
            : '販売開始時に、お支払い方法、送料、発送の目安をご案内します。'}
        </Accordion>
        <Accordion title="返品・交換">
          {SHOP.order
            ? <a href={SHOP.order.legalUrl} rel="noreferrer" className="underline underline-offset-4">販売先の返品・交換条件を確認する</a>
            : '販売開始時に、返品・交換の条件と手続きをご案内します。'}
        </Accordion>
        {SHOP.contactUrl && (
          <Accordion title="お問い合わせ">
            <a href={SHOP.contactUrl} rel="noreferrer" className="underline underline-offset-4">FOCUSへのお問い合わせ</a>
          </Accordion>
        )}
      </div>
    </section>
  )
}

function HomePage({ category }: { category?: Category }) {
  return (
    <>
      <Hero />
      <Collection category={category} />
      <About />
      <ReleaseNotice />
      <ShoppingGuide />
    </>
  )
}

function ProductPage({ product }: { product: Product }) {
  const [imageIndex, setImageIndex] = useState(0)
  const selection = product.images[imageIndex]
  const isFirstDrop = product.id === FIRST_DROP.id
  const order = isFirstDrop ? SHOP.order : null

  useEffect(() => {
    trackEvent('view_item', {
      items: [{ item_id: product.id, item_name: product.name, item_category: product.category }],
    })
  }, [product])

  return (
    <section className="shell pb-12 pt-6 sm:pb-16 sm:pt-9">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-mute" aria-label="パンくずリスト">
        <a href="#/" className="hover:text-ink">ホーム</a>
        <span aria-hidden="true">/</span>
        <a href="#/shop" className="hover:text-ink">商品一覧</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">{product.nameJa}</span>
      </nav>

      <div className="grid items-start gap-8 md:grid-cols-[1.1fr_0.9fr] md:gap-10 lg:gap-16">
        <figure>
          <div className="flex aspect-[1.1] max-h-[580px] justify-center overflow-hidden border border-line bg-white">
            <img src={selection.src} alt={selection.alt} width={750} height={1000} className="h-full w-full object-contain" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {product.images.map((photo, index) => (
              <button
                key={photo.label}
                type="button"
                aria-pressed={imageIndex === index}
                onClick={() => setImageIndex(index)}
                className="flex min-h-11 items-center justify-center border border-line px-2 text-xs text-mute transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:text-ink"
              >
                {photo.label}
              </button>
            ))}
          </div>
          <figcaption className="mt-3 text-xs text-mute">デザインイメージ</figcaption>
        </figure>

        <div className="md:py-4">
          <Eyebrow>{isFirstDrop ? 'First Drop' : CATEGORY_LABELS[product.category]}</Eyebrow>
          <h1 className="mt-3 text-[clamp(1.9rem,4vw,3.7rem)] font-medium leading-[1.05] tracking-[-0.055em]">{product.name}</h1>
          <p className="mt-2.5 text-sm text-mute">{product.nameJa}</p>
          <p className="mt-6 text-sm leading-[2] md:text-[15px]">{product.description}</p>

          <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
            <div className="grid grid-cols-[6em_1fr] gap-2 py-3.5">
              <dt className="text-mute">{isFirstDrop ? 'カラー' : 'デザイン'}</dt>
              <dd>{product.colors.join('・')}</dd>
            </div>
            <div className="grid grid-cols-[6em_1fr] gap-2 py-3.5">
              <dt className="text-mute">販売状況</dt>
              <dd>{productStatus(product)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-3">
            {order ? (
              <>
                <p className="text-sm leading-relaxed text-mute">価格、サイズ別の在庫、配送条件は販売ページでご確認いただけます。</p>
                <ActionLink href={order.url} external onClick={() => trackEvent('order_page_click', { item_id: product.id })}>
                  販売ページで購入する
                </ActionLink>
                <a href={order.legalUrl} rel="noreferrer" className="text-xs text-mute underline underline-offset-4">{titles.legal}</a>
              </>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-mute">
                  {isFirstDrop ? '発売時に税込価格、サイズ、素材、送料をご案内します。' : '販売の予定が決まり次第、このサイトでお知らせします。'}
                </p>
                {isFirstDrop && SHOP.noticeUrl && (
                  <ActionLink href={SHOP.noticeUrl} appearance="outline" external onClick={() => trackEvent('release_notice_click')}>
                    発売情報を受け取る
                  </ActionLink>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-4 md:mt-10">
        <ActionLink href="#/shop" appearance="outline">商品一覧へ戻る</ActionLink>
        <ActionLink href="#/guide" appearance="outline">{titles.guide}</ActionLink>
      </div>
    </section>
  )
}

function StoreInfo({ section }: { section?: Section }) {
  const policyLink = 'underline decoration-line underline-offset-4 transition-colors hover:decoration-ink'
  return (
    <footer id="info" className="scroll-mt-20 border-t border-line bg-wash">
      <div className="shell grid gap-8 py-9 sm:py-12 md:grid-cols-[0.7fr_1.3fr]">
        <div>
          <a href="#/" aria-label="FOCUS トップ"><Logo className="w-[102px]" /></a>
          <p className="mt-3 text-sm text-mute">運営 {SHOP.operator}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <a href="#/links" className={policyLink}>公式リンク</a>
            {SHOP.instagramUrl && <a href={SHOP.instagramUrl} rel="noreferrer" data-sns="Instagram" className={policyLink}>Instagram</a>}
            {SHOP.contactUrl && <a href={SHOP.contactUrl} rel="noreferrer" className={policyLink}>お問い合わせ</a>}
          </div>
        </div>
        <div className="border-t border-line">
          <div id="legal" className="scroll-mt-20">
            <Accordion key={`legal-${section}`} title={titles.legal} defaultOpen={section === 'legal'}>
              {SHOP.order
                ? <a href={SHOP.order.legalUrl} rel="noreferrer" className={policyLink}>販売先の表記を見る</a>
                : 'オンライン販売の開始時に、販売事業者と購入条件を掲載します。'}
            </Accordion>
          </div>
          <div id="privacy" className="scroll-mt-20">
            <Accordion key={`privacy-${section}`} title={titles.privacy} defaultOpen={section === 'privacy'}>
              <div className="space-y-3">
                <p>{SHOP.operator}が運営する当サイトでは、アクセス状況の把握と表示・使いやすさの改善のため、Cookieなどを用いて閲覧に関する情報を取得します。</p>
                {gaEnabled && (
                  <p>
                    Google Analytics の取扱いは <a href="https://policies.google.com/technologies/partner-sites?hl=ja" rel="noreferrer" className={policyLink}>Googleの案内</a>をご覧ください。
                    <a href="https://tools.google.com/dlpage/gaoptout?hl=ja" rel="noreferrer" className={policyLink}>無効化アドオン</a>を利用できます。
                  </p>
                )}
                {clarityEnabled && (
                  <p>Microsoft Clarity の取扱いは <a href="https://privacy.microsoft.com/ja-jp/privacystatement" rel="noreferrer" className={policyLink}>Microsoftのプライバシー声明</a>をご覧ください。</p>
                )}
                {SHOP.noticeUrl && <p>発売通知のお申し込みに用いる情報の取扱いは、登録先の案内をご確認ください。</p>}
                {SHOP.order && <p><a href={SHOP.order.privacyUrl} rel="noreferrer" className={policyLink}>ご注文時の個人情報の取扱い</a></p>}
                {SHOP.contactUrl && <p><a href={SHOP.contactUrl} rel="noreferrer" className={policyLink}>個人情報の取扱いに関するお問い合わせ</a></p>}
              </div>
            </Accordion>
          </div>
        </div>
      </div>
      <div className="shell pb-7 text-xs text-mute">© {new Date().getFullYear()} {SHOP.brandName}</div>
    </footer>
  )
}

function LinksPage() {
  const [feedback, setFeedback] = useState('')
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setFeedback('リンクをコピーしました。')
    } catch {
      setFeedback('ブラウザのアドレス欄からリンクをコピーしてください。')
    }
  }

  return (
    <section className="mx-auto max-w-[520px] px-5 py-12 sm:py-16">
      <div className="flex flex-col items-center text-center">
        <Mark className="w-14" />
        <Logo className="mt-5 w-36" />
        <h1 className="mt-6 text-2xl font-medium">{SHOP.tagline}</h1>
        <p className="mt-2 text-sm text-mute">{SHOP.concept}</p>
      </div>
      <nav className="mt-8 grid gap-3" aria-label="公式リンク">
        <ActionLink href={productLink(FIRST_DROP)}>初回のTシャツを見る</ActionLink>
        <ActionLink href="#/shop" appearance="outline">{titles.shop}</ActionLink>
        <ActionLink href="#/about" appearance="outline">{titles.about}</ActionLink>
        {SHOP.noticeUrl && <ActionLink href={SHOP.noticeUrl} appearance="outline" external>発売情報を受け取る</ActionLink>}
        {SHOP.instagramUrl && <ActionLink href={SHOP.instagramUrl} appearance="outline" external>Instagram</ActionLink>}
      </nav>
      <div className="mt-7 text-center">
        <button type="button" onClick={copyLink} className="min-h-11 px-3 text-sm underline underline-offset-4">このページのリンクをコピー</button>
        <p role="status" className="min-h-5 text-xs text-mute">{feedback}</p>
      </div>
    </section>
  )
}

export default function App() {
  const route = useRoute()
  const section = route.page === 'home' ? route.section : undefined

  useLayoutEffect(() => {
    document.title = pageTitle(route)
    initAnalytics()
    trackPageView(document.title)
  }, [route])

  useEffect(() => {
    if (section && section !== 'top') {
      document.getElementById(section)?.scrollIntoView({ block: 'start' })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [route, section])

  let page: ReactNode
  switch (route.page) {
    case 'home':
      page = <HomePage category={route.category} />
      break
    case 'product':
      page = <ProductPage key={route.product.id} product={route.product} />
      break
    case 'links':
      page = <LinksPage />
      break
    case 'account':
      page = (
        <section className="shell py-16">
          <h1 className="section-title">ストアのご利用について</h1>
          <p className="mt-4 text-sm leading-relaxed text-mute">
            {SHOP.order ? 'ご注文は販売ページでお手続きいただけます。' : '初回商品の発売時に、購入方法をご案内します。'}
          </p>
          <div className="mt-6"><ActionLink href="#/shop">商品一覧を見る</ActionLink></div>
        </section>
      )
      break
    default:
      page = (
        <section className="shell py-16">
          <h1 className="section-title">お探しのページが見つかりません</h1>
          <div className="mt-6"><ActionLink href="#/shop">商品一覧へ戻る</ActionLink></div>
        </section>
      )
  }

  return (
    <>
      {route.page !== 'links' && <SiteNav route={route} />}
      <main id="main" tabIndex={-1}>{page}</main>
      <StoreInfo section={section} />
    </>
  )
}
