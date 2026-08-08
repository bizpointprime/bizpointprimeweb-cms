import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export function makeRevalidateHook(tag: string): CollectionAfterChangeHook {
  return async () => {
    await notifyBizpoint(tag)
  }
}

export function makeRevalidateDeleteHook(tag: string): CollectionAfterDeleteHook {
  return async () => {
    await notifyBizpoint(tag)
  }
}

async function notifyBizpoint(tag: string) {
  const url = process.env.REVALIDATE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return

  try {
    await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
      body: JSON.stringify({ tag }),
    })
  } catch (err) {
    console.error(`Failed to notify Bizpoint site to revalidate "${tag}"`, err)
  }
}
