import { useMemo } from 'react'
import { Checkout, CheckoutElement, WhopElements } from '@whop/elements-react'
import { loadWhop } from '@whop/elements'

export type CheckoutPanelProps = {
  planId: string
  slug: string
  userId: string
  email: string | null
  theme: 'light' | 'dark'
  onPaid: (paymentId: string) => void
  /** 'community' sells the membership from this topic's page instead of the topic itself. */
  purpose?: 'item' | 'community'
}

/** Whop's embedded checkout for one library item. Browser only: load it with React.lazy. */
export default function CheckoutPanel({ planId, slug, userId, email, theme, onPaid, purpose = 'item' }: CheckoutPanelProps) {
  const elements = useMemo(() => loadWhop(), [])
  const community = purpose === 'community'
  const returnUrl = `${window.location.origin}/library/${slug}?${community ? 'joined' : 'purchase'}=1`

  return (
    <WhopElements
      elements={elements}
      appearance={{ theme: { appearance: theme, accentColor: 'grass', grayColor: 'slate' } }}
    >
      <Checkout
        plan={planId}
        returnUrl={returnUrl}
        metadata={
          community ? { purpose: 'community', for_item: slug, whop_user_id: userId } : { item_slug: slug, whop_user_id: userId }
        }
        onComplete={(result) => {
          if (result.result === 'payment') onPaid(result.paymentId)
        }}
      >
        <CheckoutElement
          className="qf-checkout-frame"
          buyerEmail={email ?? undefined}
          lockBuyerEmail={!!email}
          fallback={<div className="qf-checkout-loading">Loading secure checkout…</div>}
        />
      </Checkout>
    </WhopElements>
  )
}
