'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Barcode,
  CircleCheck,
  ChevronDown,
  Layers,
  LockKeyhole,
  Minus,
  Plus,
  Ruler,
  ShoppingBag
} from 'lucide-react'
import type { CollectionProduct } from '@/lib/catalog/collections'
import { deliveryPolicy, deliveryTime, exchangeWindow } from '@/lib/commerce/delivery'
import type { CatalogVariant } from '@/lib/catalog/products'
import { ProductColorLinks } from '@/components/local/product/product-color-links'
import { productOptionHref, type ColorLink } from '@/lib/catalog/product-colors'
import { cartRequest } from '@/lib/commerce/cart-client'
import { sendShopEvent, useShopView } from '@/components/local/store-analytics'
import { cartChange, productView } from '@/lib/shop-events'

type Props = {
  collection: { title: string; slug: string; accessory: boolean }
  care: string
  product: CollectionProduct
  variant: CatalogVariant
  colors: ColorLink[]
  ready: boolean
}

type DetailSection = 'care' | 'delivery'

function ProductSpecs ({ product, variant, collection, colors }: Pick<Props, 'product' | 'variant' | 'collection' | 'colors'>) {
  const { accessory } = collection
  const shade = variant.color !== 'Original' ? variant.color : null
  const swatch = variant.swatch ?? colors.find(item => item.id === product.id)?.hex
  const option = variant.label !== 'Original' && variant.label !== shade ? variant.label : null
  const reference = variant.sku || product.sku || 'HS-' + product.source.externalId
  const note = product.accordions?.details ?? (accessory
    ? 'For questions about the contents of this pack, contact us before ordering.'
    : 'Colour can vary with lighting and screen settings. For a close match, compare the shades on the same screen in daylight.')

  return (
    <section aria-label={accessory ? 'Item details' : 'Fabric and shade'} className='@container my-5'>
      <dl className='grid gap-y-3 rounded-t-lg border border-[#e7e0d4] bg-[#f8f5ef] px-4 py-4 text-sm leading-5
        @min-[26rem]:flex @min-[26rem]:justify-between @min-[26rem]:gap-x-4 @min-[26rem]:px-5
        [&>div]:flex [&>div]:min-w-0 [&>div]:items-center [&>div]:justify-between [&>div]:gap-3
        @min-[26rem]:[&>div]:flex-col @min-[26rem]:[&>div]:items-start @min-[26rem]:[&>div]:justify-start @min-[26rem]:[&>div]:gap-1.5
        [&_dt]:flex [&_dt]:items-center [&_dt]:gap-2 [&_dt]:text-[0.8125rem] [&_dt]:text-[#71695d]
        [&_dd]:text-right [&_dd]:font-heading [&_dd]:text-[0.9375rem] [&_dd]:font-medium [&_dd]:wrap-anywhere @min-[26rem]:[&_dd]:text-left'>
        <div>
          <dt><Layers aria-hidden='true' className='size-4 text-brand-gold-ink' strokeWidth={1.5} />{accessory ? 'Collection' : 'Fabric'}</dt>
          <dd>{accessory || product.fabric === 'Other' ? collection.title : product.fabric}</dd>
        </div>
        {shade && <div>
          <dt>{swatch && <span aria-hidden='true' className='size-4 rounded-full border border-black/10' style={{ backgroundColor: swatch }} />}Shade</dt>
          <dd>{shade}</dd>
        </div>}
        {product.size && <div>
          <dt><Ruler aria-hidden='true' className='size-4 text-brand-gold-ink' strokeWidth={1.5} />Size</dt>
          <dd>{product.size}</dd>
        </div>}
        {option && <div><dt>Option</dt><dd>{option}</dd></div>}
      </dl>
      <p className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-b-lg border border-t-0 border-[#e7e0d4] bg-brand-gold-soft px-4 py-2.5 text-xs leading-5 text-brand-gold-ink @min-[26rem]:px-5'>
        <span className='inline-flex items-center gap-2 font-medium'>
          <Barcode aria-hidden='true' className='size-4' strokeWidth={1.5} />
          Product reference
        </span>
        <span className='select-all font-heading text-[0.8125rem] font-semibold tracking-wide text-[#614b21] wrap-anywhere'>{reference}</span>
      </p>
      <p className='mt-2.5 whitespace-pre-line text-xs leading-5 text-[#71695d] wrap-anywhere'>
        {accessory && <span className='font-medium text-[#302a23]'>What’s included? </span>}{note}
      </p>
    </section>
  )
}

export function ProductInformation ({ product, variant, colors, ready, collection, care }: Props) {
  const router = useRouter()
  useShopView(productView(variant.wooId, product.name, variant.price))
  const { accessory } = collection
  const hasColour = product.color !== 'Original' || colors.length > 1
  const [quantity, setQuantity] = useState(1)
  const [pending, setPending] = useState<'bag' | 'checkout' | null>(null)
  const busy = useRef(false)
  const confirmedSelection = useRef<string | null>(null)
  const [notice, setNotice] = useState('')
  const [added, setAdded] = useState(false)
  const [openDetail, setOpenDetail] = useState<DetailSection | null>(null)
  const soldOut = variant.stockStatus === 'sold-out'
  const canBuy =
    ready && product.commerce?.synced && variant.purchasable && !soldOut
  const price = 'Rs. ' + variant.price.toLocaleString('en-PK')

  function toggleDetail (section: DetailSection) {
    setOpenDetail(current => (current === section ? null : section))
  }

  async function purchase (buyNow = false) {
    if (!canBuy || busy.current) return
    busy.current = true
    setPending(buyNow ? 'checkout' : 'bag')
    setNotice('')
    setAdded(false)
    try {
      const selection = `${variant.id}:${quantity}`
      // Retrying a failed checkout handoff must not add the same quantity again.
      if (!buyNow || confirmedSelection.current !== selection) {
        const updated = await cartRequest('POST', {
          slug: product.slug,
          variantId: variant.id,
          quantity
        })
        confirmedSelection.current = selection
        sendShopEvent(cartChange(updated, { id: variant.wooId, added: quantity }))
      }
      setAdded(true)
      setNotice(quantity + ' × ' + (variant.label === 'Original' ? product.name : variant.label) + ' added to your bag.')
      if (buyNow) router.push('/checkout')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Please check your bag before trying again.'
      )
    } finally {
      busy.current = false
      setPending(null)
    }
  }
  return (
    <div className='min-w-0 md:pt-4 [&_button]:disabled:cursor-not-allowed [&_button]:disabled:opacity-45'>
      <p className='text-(length:--site-text-label) uppercase tracking-[0.14em] text-brand-gold-ink'>
        HS by Saman / <Link prefetch={false} href={'/collections/' + collection.slug} className='underline underline-offset-4'>{collection.title}</Link>
      </p>
      <h1 className='mt-3 max-w-lg font-heading text-[2.15rem] font-light leading-[1.12] tracking-[-0.035em] sm:text-4xl lg:text-[2.8rem]'>
        {product.name}
      </h1>
      <div
        className='mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#e7e0d4] bg-[#f8f5ef]/70 px-4 py-4 sm:px-5'
        aria-live='polite'
      >
        <div>
          <p className='text-(length:--site-text-label) uppercase tracking-[0.12em] text-[#65594f]'>Price</p>
          <p className='mt-1 font-heading text-[1.65rem] font-medium leading-none tracking-[-0.02em]'>{price}</p>
        </div>
        <span className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-(length:--site-text-label) font-medium ${canBuy ? 'border-[#d9dfcf] bg-[#f3f6ed] text-[#4f6042]' : 'border-[#d8cfc1] bg-white text-[#756c60]'}`}>
          {canBuy ? <CircleCheck className='size-3.5' strokeWidth={1.6} /> : <span className='size-1.5 rounded-full bg-current' />}
          {soldOut
            ? (hasColour ? 'Sold out in this shade' : 'Sold out')
            : !product.commerce?.synced
            ? 'Preview collection'
            : !variant.purchasable
            ? 'Currently unavailable'
            : variant.backorder
            ? 'Available on backorder'
            : 'In stock'}
        </span>
      </div>
      <p className='mt-6 text-sm leading-7 text-[#71695d]'>
        {product.shortDescription}
      </p>
      {hasColour && <ProductColorLinks
        product={product}
        products={colors}
        disabled={!!pending}
      />}
      {(product.variants?.length || 0) > 1 ? (
        <nav aria-label='Product options' className='mb-6'>
          <p className='text-xs text-[#71695d]'>
            Size / option{' '}
            <span className='ml-2 text-[#302a23]'>{variant.label}</span>
          </p>
          <div className='mt-3 flex flex-wrap gap-2 [&_a]:flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center [&_a]:justify-center [&_a]:rounded [&_a]:border [&_a]:px-3 [&_a]:text-xs'>
            {product.variants?.map(option => (
              <Link prefetch={false}
                key={option.id}
                href={productOptionHref(product, option)}
                scroll={false}
                aria-current={option.id === variant.id ? 'true' : undefined}
                aria-disabled={!!pending || undefined}
                onNavigate={event => {
                  if (pending) event.preventDefault()
                }}
                className={
                  option.id === variant.id
                    ? 'border-brand-gold-ink bg-brand-gold-soft'
                    : 'border-[#ded6c8] hover:border-brand-gold-ink'
                }
              >
                {option.label}
                {option.stockStatus === 'sold-out' ? ' · Sold out' : ''}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
      <ProductSpecs product={product} variant={variant} collection={collection} colors={colors} />
      <div className='flex items-center justify-between gap-3'>
        <span className='font-heading text-sm font-medium'>Quantity</span>
        <div className='flex h-11 items-center rounded border border-[#ded6c8] [&_button]:flex [&_button]:size-11 [&_button]:items-center [&_button]:justify-center'>
          <button
            type='button'
            aria-label='Decrease quantity'
            disabled={quantity === 1 || !!pending}
            onClick={() => { setAdded(false); setQuantity(n => Math.max(1, n - 1)) }}
          >
            <Minus className='size-3' />
          </button>
          <output
            aria-live='polite'
            aria-label='Quantity'
            className='w-10 text-center text-sm tabular-nums'
          >
            {quantity}
          </output>
          <button
            type='button'
            aria-label='Increase quantity'
            disabled={quantity === 99 || !!pending}
            onClick={() => { setAdded(false); setQuantity(n => Math.min(99, n + 1)) }}
          >
            <Plus className='size-3' />
          </button>
        </div>
      </div>
      <button
        type='button'
        disabled={!canBuy || !!pending}
        onClick={() => purchase()}
        className='mt-4 flex min-h-14 w-full items-center justify-center gap-3 rounded bg-brand-gold-ink px-4 font-heading text-sm tracking-wide text-white hover:bg-[#604c22]'
      >
        <ShoppingBag className='size-4' />
        {pending === 'bag'
          ? 'Adding to bag…'
          : soldOut
          ? 'Sold out'
          : 'Add to bag'}
      </button>
      <button
        type='button'
        disabled={!canBuy || !!pending}
        onClick={() => purchase(true)}
        className='mt-3 flex min-h-12 w-full items-center justify-center gap-3 rounded border border-brand-gold-line px-4 text-sm hover:bg-brand-gold-soft'
      >
        {pending === 'checkout' ? 'Opening checkout…' : 'Buy now'}
        <ArrowRight className='size-4' />
      </button>
      {!(ready && product.commerce?.synced) ? (
        <p className='mt-3 text-center text-xs leading-5 text-[#65594f]'>
          Online shopping is being connected. Explore colours now; checkout will be available once the store is ready.
        </p>
      ) : null}
      <div
        aria-live='polite'
        className='mt-3 text-sm leading-6 text-brand-gold-ink empty:mt-0'
      >
        {notice}
        {added ? (
          <Link prefetch={false} href='/cart' className='ml-2 underline underline-offset-4'>
            View your bag
          </Link>
        ) : null}
      </div>
      <div className='mt-5 flex items-center gap-3 rounded-lg bg-[#f3efe6] p-4 text-xs leading-5'>
        <LockKeyhole
          className='size-5 shrink-0 text-brand-gold-ink'
          strokeWidth={1.3}
        />
        <p>
          Need a little help with your choice?
          <br />
          <Link prefetch={false}
            href='/pages/contact'
            className='text-brand-gold-ink underline underline-offset-4'
          >
            Talk to the HS by Saman team
          </Link>
        </p>
      </div>
      <div data-product-accordion className='mt-6 divide-y divide-[#e6e0d6] border-y border-[#e6e0d6] [overflow-anchor:none] [&_summary]:flex [&_summary]:min-h-14 [&_summary]:cursor-pointer [&_summary]:list-none [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-3 [&_summary]:font-heading [&_summary]:text-sm [&_summary::-webkit-details-marker]:hidden [&_summary_svg]:size-4 [&_details[open]_summary_svg]:rotate-180 [&_details>div]:pb-5 [&_details>div]:text-sm [&_details>div]:leading-6 [&_details>div]:text-[#71695d]'>
        {(!accessory || product.accordions?.care) && <details open={openDetail === 'care'}>
          <summary onClick={event => { event.preventDefault(); toggleDetail('care') }}>
            {accessory ? 'How do I care for this item?' : 'How do I care for this hijab?'}
            <ChevronDown />
          </summary>
          <div className='whitespace-pre-line wrap-anywhere'>
            {care}
            {!accessory && <Link prefetch={false} href='/pages/care-guide' className='ml-1 underline underline-offset-4'>Read the scarf care guide</Link>}
          </div>
        </details>}
        <details open={openDetail === 'delivery'}>
          <summary onClick={event => { event.preventDefault(); toggleDetail('delivery') }}>
            When will it arrive and can I exchange it?
            <ChevronDown />
          </summary>
          <div>
            <p>{deliveryPolicy} {deliveryTime}</p>
            {product.accordions?.delivery && (
              <p className='whitespace-pre-line wrap-anywhere'>{product.accordions.delivery}</p>
            )}
            <p>{exchangeWindow} Read our{' '}
              <Link prefetch={false} href='/pages/shipping' className='underline'>shipping guide</Link> and{' '}
              <Link prefetch={false} href='/pages/returns' className='underline'>exchange policy</Link>.
            </p>
          </div>
        </details>
      </div>
      <div className='fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-brand-gold-line bg-[#fbfaf8] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden'>
        <div className='min-w-0'>
          <p className='truncate text-xs text-[#71695d]'>{added ? 'Added to bag' : variant.label === 'Original' ? product.name : variant.label}</p>
          <p className='mt-1 font-heading text-sm'>{price}</p>
        </div>
        {added ? <Link prefetch={false} href="/cart" className="inline-flex min-h-11 shrink-0 items-center rounded bg-brand-gold-ink px-5 text-xs text-white">View your bag</Link> : <button
          type='button'
          disabled={!canBuy || !!pending}
          onClick={() => purchase()}
          className='min-h-11 shrink-0 rounded bg-brand-gold-ink px-5 font-heading text-xs text-white'
        >
          {pending ? 'Please wait…' : soldOut ? 'Sold out' : 'Add to bag'}
        </button>}
      </div>
    </div>
  )
}
