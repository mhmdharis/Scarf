'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  PackageCheck,
  ShoppingBag,
  LockKeyhole,
  Check
} from 'lucide-react'
import { SiteContainer } from '@/components/local/site-container'
import { CheckoutPanel } from '@/components/local/checkout/checkout-panel'
import { CheckoutSummary } from '@/components/local/checkout/checkout-summary'
import { CouponCode } from '@/components/local/cart/coupon-code'
import {
  cartRequest,
  placeOrder,
  reviewCheckout,
  type CheckoutDetails
} from '@/lib/commerce/cart-client'
import type { CartSummary, CheckoutQuote } from '@/lib/commerce/cart-types'
import { deliveryPolicy, pakistanRegions } from '@/lib/commerce/delivery'
import { sendBeforeRedirect, useShopView } from '@/components/local/store-analytics'
import { cartView, purchaseEvent } from '@/lib/shop-events'

const fieldClass =
  'min-h-12 w-full rounded-md border border-[#ddd5c8] bg-white px-4 text-sm outline-none transition focus:border-brand-gold-ink focus:ring-2 focus:ring-brand-gold-soft'
const paymentLabels: Record<string, string> = {
  cod: 'Cash on delivery',
  bacs: 'Direct bank transfer',
  cheque: 'Cheque payment',
  stripe: 'Debit or credit card',
  ppcp: 'PayPal',
  'ppcp-gateway': 'PayPal'
}
const blank: Omit<CheckoutDetails, 'customerNote'> = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  postcode: '',
  country: 'PK',
  paymentMethod: ''
}

export function CheckoutExperience () {
  const [cart, setCart] = useState<CartSummary | null>(null)
  useShopView(cartView('begin_checkout', cart))
  const [details, setDetails] = useState(blank)
  // A note doesn't affect shipping or pricing. Send it only when placing the order.
  const [customerNote, setCustomerNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [quoteError, setQuoteError] = useState('')
  const [couponPending, setCouponPending] = useState(false)
  const [error, setError] = useState('')
  const [complete, setComplete] = useState<{
    number: string
    status: string
  } | null>(null)
  useEffect(() => {
    let active = true
    cartRequest()
      .then(value => {
        if (!active) return
        setCart(value)
        setDetails(current => ({
          ...current,
          paymentMethod: value.paymentMethods[0] || ''
        }))
      })
      .catch(reason => {
        if (active) setError(reason.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])
  const resetQuote = () => {
    setQuote(null)
    setQuoteError('')
    setError('')
  }
  const update = (key: keyof typeof blank, value: string) => {
    resetQuote()
    setDetails(current => ({ ...current, [key]: value }))
  }
  const canPay = Boolean(
    cart &&
      cart.items.length &&
      !cart.errors.length &&
      (!cart.needsPayment || cart.paymentMethods.includes(details.paymentMethod))
  )
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())
  const detailsReady = emailValid && [
    details.firstName, details.lastName, details.phone, details.address1,
    details.city, details.state, details.postcode, details.country
  ].every(value => value.trim())
  const checking = canPay && detailsReady && !couponPending && !quote && !quoteError

  useEffect(() => {
    if (!checking) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const next = await reviewCheckout(details, controller.signal)
        if (controller.signal.aborted) return
        setCart(next.cart)
        setQuote(next)
      } catch (reason) {
        if (controller.signal.aborted) return
        setQuoteError(reason instanceof Error ? reason.message : 'Could not calculate delivery. Please try again.')
      }
    }, 450)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [checking, details])

  async function submit (event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canPay || !quote || submitting.current || couponPending) return
    submitting.current = true
    setPending(true)
    setError('')
    try {
      const result = await placeOrder({ ...details, customerNote }, quote.id)
      if ('updatedQuote' in result) {
        setCart(result.updatedQuote.cart)
        setQuote(result.updatedQuote)
        setError(result.message)
      } else {
        await sendBeforeRedirect(purchaseEvent(quote.cart, result, details.paymentMethod))
        if (result.redirectUrl) window.location.assign(result.redirectUrl)
        else setComplete({ number: result.orderNumber, status: result.status })
        return // Keep the order locked until navigation completes.
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Your order could not be placed.'
      )
    }
    submitting.current = false
    setPending(false)
  }
  if (loading)
    return (
      <SiteContainer>
        <h1 className='sr-only'>Secure checkout</h1>
        <p role='status' className='py-(--site-section-space) text-center text-sm text-[#71695d]'>
          Preparing your secure checkout…
        </p>
      </SiteContainer>
    )
  if (complete)
    return (
      <SiteContainer className='py-(--site-section-space)'>
        <div className='mx-auto max-w-2xl rounded-2xl border border-brand-gold-line bg-white p-8 text-center sm:p-12'>
          <PackageCheck
            className='mx-auto size-12 text-brand-gold-ink'
            strokeWidth={1.2}
          />
          <p className='mt-6 text-xs uppercase tracking-[0.2em] text-brand-gold-ink'>
            Order received
          </p>
          <h1 className='mt-3 font-heading text-4xl font-light'>
            Thank you. Your order is with us.
          </h1>
          <p className='mt-4 text-sm text-[#71695d]'>
            Order {complete.number} · {complete.status}
          </p>
          <Link
            href='/collections/all'
            className='mt-8 inline-flex min-h-12 items-center gap-4 rounded bg-brand-gold-ink px-7 text-sm text-white'
          >
            Continue shopping
            <ArrowRight className='size-4' />
          </Link>
        </div>
      </SiteContainer>
    )
  if (!cart?.items.length)
    return (
      <SiteContainer className='py-(--site-section-space)'>
        <div className='rounded-2xl border border-brand-gold-line bg-white p-10 text-center'>
          <ShoppingBag
            className='mx-auto size-9 text-brand-gold-ink'
            strokeWidth={1.2}
          />
          <h1 className='mt-5 font-heading text-3xl font-light'>
            Your bag is ready for something lovely.
          </h1>
          <Link
            href='/collections/all'
            className='mt-7 inline-flex min-h-12 items-center rounded bg-brand-gold-ink px-7 text-sm text-white'
          >
            Explore scarves
          </Link>
        </div>
      </SiteContainer>
    )
  return (
    <SiteContainer className='py-(--site-section-space)'>
      <nav aria-label='Breadcrumb' className='mb-7 flex items-center gap-2 text-xs text-[#81786c]'>
        <Link href='/' className='hover:text-brand-gold-ink'>Home</Link>
        <span aria-hidden='true'>/</span>
        <Link href='/cart' className='hover:text-brand-gold-ink'>Bag</Link>
        <span aria-hidden='true'>/</span>
        <span className='text-[#302a23]'>Checkout</span>
      </nav>
      <div className='mb-(--site-block-space) flex flex-wrap items-end justify-between gap-4 border-b border-brand-gold-line pb-7'>
        <div>
          <p className='text-xs uppercase tracking-[0.2em] text-brand-gold-ink'>
            Secure checkout
          </p>
          <h1 className='mt-2 font-heading text-4xl font-light tracking-[-0.03em] sm:text-5xl'>
            Almost yours.
          </h1>
        </div>
        <Link href='/cart' className='text-sm underline underline-offset-4'>
          Return to your bag
        </Link>
      </div>
      <CouponCode cart={cart} disabled={pending || checking} onPendingChange={setCouponPending} onCartChange={nextCart => {
        setCart(nextCart)
        resetQuote()
      }} className='mb-8 lg:max-w-xl' />
      <form
        onSubmit={submit}
        className='grid items-start gap-(--site-block-space) xl:grid-cols-[minmax(0,1.55fr)_minmax(21rem,0.75fr)]'
      >
        <fieldset disabled={pending} className='min-w-0 space-y-7'>
          <CheckoutPanel number='01' title='Contact information' description='We will use these details for your order confirmation.'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field
                label='First name'
                value={details.firstName}
                onChange={v => update('firstName', v)}
                autoComplete='given-name'
              />
              <Field
                label='Last name'
                value={details.lastName}
                onChange={v => update('lastName', v)}
                autoComplete='family-name'
              />
              <Field
                label='Email address'
                type='email'
                value={details.email}
                onChange={v => update('email', v)}
                autoComplete='email'
              />
              <Field
                label='Phone number'
                type='tel'
                value={details.phone}
                onChange={v => update('phone', v)}
                autoComplete='tel'
              />
            </div>
          </CheckoutPanel>
          <CheckoutPanel number='02' title='Shipping address' description={deliveryPolicy}>
            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='sm:col-span-2'>
                <span className='mb-2 block text-xs text-[#71695d]'>
                  Street address
                </span>
                <input
                  className={fieldClass}
                  required
                  autoComplete='address-line1'
                  value={details.address1}
                  onChange={e => update('address1', e.target.value)}
                />
              </label>
              <label className='sm:col-span-2'>
                <span className='mb-2 block text-xs text-[#71695d]'>
                  Apartment, suite or landmark{' '}
                  <span className='text-[#a29888]'>(optional)</span>
                </span>
                <input
                  className={fieldClass}
                  autoComplete='address-line2'
                  value={details.address2}
                  onChange={e => update('address2', e.target.value)}
                />
              </label>
              <label>
                <span className='mb-2 block text-xs text-[#71695d]'>
                  Country
                </span>
                <input className={fieldClass} value='Pakistan' readOnly autoComplete='country-name' />
              </label>
              <label className='min-w-0'>
                <span className='mb-2 block text-xs text-[#71695d]'>Province / region</span>
                <select className={fieldClass} required autoComplete='address-level1'
                  value={details.state} onChange={event => update('state', event.target.value)}>
                  <option value=''>Choose a province or region</option>
                  {pakistanRegions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </label>
              <Field
                label='City'
                value={details.city}
                onChange={v => update('city', v)}
                autoComplete='address-level2'
              />
              <Field
                label='Postal code'
                value={details.postcode}
                onChange={v => update('postcode', v)}
                autoComplete='postal-code'
              />
              <label className='sm:col-span-2'>
                <span className='mb-2 block text-xs text-[#71695d]'>
                  Order note <span className='text-[#a29888]'>(optional)</span>
                </span>
                <textarea
                  rows={4}
                  className={`${fieldClass} py-3`}
                  value={customerNote}
                  onChange={e => setCustomerNote(e.target.value)}
                />
              </label>
            </div>
          </CheckoutPanel>
          <CheckoutPanel number='03' title='Payment option'>
            {!cart.needsPayment ? (
              <div className='rounded-lg border border-[#cbd9c9] bg-[#f2f7f1] p-4 text-sm leading-6 text-[#496149]'>
                No payment is required for this order. You can continue to place it securely.
              </div>
            ) : cart.paymentMethods.length ? (
              <div className='grid gap-3 sm:grid-cols-2'>
                {cart.paymentMethods.map(method => (
                  <label
                    key={method}
                    className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm transition ${
                      details.paymentMethod === method
                        ? 'border-brand-gold-ink bg-brand-gold-soft shadow-[inset_3px_0_0_var(--color-brand-gold-ink)]'
                        : 'border-[#ddd5c8] bg-white hover:border-brand-gold'
                    }`}
                  >
                    <input
                      type='radio'
                      name='paymentMethod'
                      required={cart.needsPayment}
                      checked={details.paymentMethod === method}
                      onChange={() => update('paymentMethod', method)}
                    />
                    <span className='font-medium'>{paymentLabels[method] || method.replaceAll('-', ' ')}</span>
                    {details.paymentMethod === method ? (
                      <Check className='ml-auto size-4 text-brand-gold-ink' />
                    ) : null}
                  </label>
                ))}
              </div>
            ) : (
              <div className='rounded-lg border border-[#dfc79f] bg-[#fff9ed] p-4 text-sm leading-6 text-[#71572d]'>
                <strong className='font-heading font-medium'>
                  Payment is unavailable.
                </strong>
                <br />
                Please try again later or <Link href='/pages/contact' className='underline'>contact us</Link> for help with your order.
              </div>
            )}
            {cart.needsPayment && details.paymentMethod === 'cod' && <p className='mt-4 flex items-center gap-2 text-xs leading-5 text-[#71695d]'>
              <LockKeyhole className='size-4 shrink-0' />
              Pay the courier the final total shown here when your order arrives.
            </p>}
          </CheckoutPanel>
        </fieldset>
        <CheckoutSummary
          cart={cart}
          pending={pending}
          reviewed={Boolean(quote)}
          checking={checking}
          onRetry={quoteError ? () => setQuoteError('') : undefined}
          couponPending={couponPending}
          canPay={canPay}
          error={quoteError || error}
        />
      </form>
    </SiteContainer>
  )
}
function Field ({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
}) {
  return (
    <label>
      <span className='mb-2 block text-xs text-[#71695d]'>{label}</span>
      <input
        className={fieldClass}
        required
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  )
}
