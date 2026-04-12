# Ads configuration

All web ad rendering is controlled from one file:

- `src/lib/config/adsConfig.js`

## Shared architecture

Ad layout is shared through:

- `src/components/ads/AdSlot.jsx`

Each screen only decides **where** an ad appears:

```jsx
<AdSlot placementKey="quickLogAfterSticky" />
```

That means:

- placement is chosen in the screen
- rendering and layout stay centralized
- switching between placeholder and AdSense happens in one place

## How to turn ads on or off

### Turn everything off

Set:

```js
adsConfig.enabled = false;
```

That hides every configured ad placement.

### Turn everything on selectively

Set:

```js
adsConfig.enabled = true;
```

Then enable only the placements you want inside:

```js
adsConfig.placements
```

Example:

```js
quickLogAfterSticky: {
  enabled: true,
  title: 'Sponsored',
  description: 'Reserved space',
  adsenseSlotId: '1234567890',
}
```

## Master config vs premium gating

The ad system now has a parent-child control model:

- `adsConfig.enabled` = master parent switch
- `adsConfig.premiumGating.enabled` = child premium gating switch

### Master parent wins

If:

```js
adsConfig.enabled = false;
```

then **no ads render anywhere**, even if:

- a placement is enabled
- `webProvider` is `adsense`
- premium gating is enabled
- the current user is on the free plan

### Premium gating behavior

If the master parent is on:

```js
adsConfig.enabled = true;
```

then premium gating can still hide ads for premium users:

```js
adsConfig.premiumGating = {
  enabled: true,
  hideAdsForAdFreeUsers: true,
};
```

That means:

- free users can still see enabled ad placements
- premium users with the `adFree` entitlement do not see ads

### Turn off premium gating but keep ads available

```js
adsConfig.enabled = true;
adsConfig.premiumGating.enabled = false;
```

That keeps the master parent on and allows enabled placements to render for everyone.

## Web provider

To preview shared placeholders:

```js
adsConfig.webProvider = 'placeholder';
```

To render real web ads through AdSense:

```js
adsConfig.webProvider = 'adsense';
```

## AdSense setup

Add your publisher ID once:

```js
adsConfig.adsense.publisherId = 'ca-pub-xxxxxxxxxxxxxxxx';
```

Then add a slot ID per enabled placement:

```js
adsConfig.placements.quickLogAfterSticky.adsenseSlotId = '1234567890';
```

If `webProvider` is set to `adsense` but the publisher ID or slot ID is missing, the shared ad slot falls back to the placeholder state.
If AdSense loads but marks a placement as `unfilled`, the shared ad slot also falls back to the placeholder state so free users still see the configured placement instead of a blank gap.

## Current placements

- `dashboardMain`
- `historyMain`
- `quickLogAfterSticky`
- `templatesMain`
- `profileMain`

## AdMob note

This repository is a web React app. The central config still stores AdMob app IDs and banner unit IDs for future mobile work, but this codebase does **not** render live AdMob inventory.
