---
title: "Top up Gateway credits"
description: "Add credit to your Gateway credits balance manually or with auto top-up in the n8n Cloud console."
---


Add credit to your Gateway credits balance manually or with auto top-up in the n8n Cloud console.

:::note
**Feature availability**

Gateway credit top-ups are available on:

* **n8n Cloud:** Starter, Pro

They aren't available on n8n Cloud Enterprise or self-hosted n8n. Gateway credit top-ups require an active paid subscription. Free trials include Gateway credits, but not top-ups: if you use up your free credit during a trial, upgrade to a paid plan to add more.
:::

When your [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/) balance runs low, top it up from the n8n Cloud console. You can add credit manually whenever you need it, or turn on auto top-up so n8n refills your balance for you.

Only the instance owner can top up.

## Topping up Gateway credits after subscription cancellation

Gateway credit top-ups are available only with an active paid n8n Cloud subscription on Starter or Pro plans. If you cancel your subscription renewal, you keep access to your instance and any remaining Gateway credits until the end of your current billing period. However, you can't purchase additional Gateway credits during this time, and the **Top up** option no longer appears on the Gateway credits page.

To buy more Gateway credits after canceling your subscription renewal, resubscribe to a paid Starter or Pro plan in the [Cloud console](/deploy/use-n8n-cloud/use-the-cloud-console/). After you resubscribe, you can select **Top up** again under **Gateway credits** → **Balance**.

:::caution
**Gateway credits don't pay for n8n Assistant**

Gateway credits only pay for AI models and services that nodes use in your workflows. To get more credits for n8n Assistant, [top up Assistant credits](/deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits/) instead. Top-ups are final, so check which balance you're topping up before you pay.
:::

## Top up manually

1. Open the [Cloud console](/deploy/use-n8n-cloud/use-the-cloud-console/) and select **Gateway credits** in the sidebar.
2. On the **Balance** card, select **Top up**.
3. Choose an amount.
4. Read the credit terms and select the checkbox to accept them.
5. Select **Continue to checkout** and complete the payment. You can pay with the payment method saved on your subscription or with a different one. Taxes may apply depending on your billing country. n8n emails you an invoice.

Your new balance appears on the page once the payment completes.

## Set up auto top-up

Auto top-up refills your balance whenever it drops below a threshold you set, keeping it above zero so workflows that rely on Gateway credits keep running. Unlike manual top-ups, auto top-up always charges the payment method saved on your subscription.

1. Open the [Cloud console](/deploy/use-n8n-cloud/use-the-cloud-console/) and select **Gateway credits** in the sidebar.
2. On the **Auto top-up** card, turn on auto top-up.
3. Set **When balance drops to** (the balance that triggers a top-up) and **Top up to** (the balance to refill to).
4. Optionally, turn on **Monthly auto top-up limit** to cap how much auto top-up can add per month.
5. Select **Save changes**, then select **Turn on auto top-up** to confirm.

:::note
If your balance is already below the threshold when you save, n8n triggers a one-time top-up straight away to reach your target balance. The page shows the estimated cost before you save.
:::

How auto top-up behaves:

* n8n emails you an invoice each time auto top-up adds credit.
* If you set a monthly limit, auto top-up pauses once it adds that amount in the current month, and resumes the next month.
* If a payment fails, n8n retries. If the retries also fail, n8n turns auto top-up off and emails you. Because auto top-up always charges the payment method saved on your subscription, fix that payment method before turning it back on.

## Overspend

Your balance can run out in the middle of an execution. When that happens, n8n lets the in-flight Gateway requests finish rather than stopping them partway through, so your balance can dip slightly below zero. n8n deducts the overspent amount from your next top-up, and the deduction appears in your [top-up history](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/#top-up-history).

## Refunds

Top-ups are final. n8n doesn't refund unused credits except where required by law. If you think a charge is wrong, [contact n8n support](https://www.n8n.io/contact). For expiry and forfeiture rules, refer to [Credit expiry and forfeiture](/deploy/use-n8n-cloud/gateway-credits/#credit-expiry-and-forfeiture).

## Related resources

* [Gateway credits](/deploy/use-n8n-cloud/gateway-credits/): how Gateway credits work.
* [Track Gateway credit spend](/deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend/): monitor your balance, spend, and top-up history.
* [Service pricing page](https://app.n8n.cloud/service-pricing): current rates for all supported services and models.

