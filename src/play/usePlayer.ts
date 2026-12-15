import { useEffect, useRef, useState } from 'react'
import {
  authStatus,
  careerForPlayer,
  fetchMe,
  flushCareer,
  loadCareer,
  rememberPlayer,
  storeCareer,
  type Career,
  type Player,
  type RosterEntry,
} from './api.ts'

export function usePlayer() {
  const [career, setCareer] = useState<Career>(loadCareer)
  const [me, setMe] = useState<Player | null>(null)
  const [roster, setRoster] = useState<RosterEntry[]>([])
  const [google, setGoogle] = useState(false)
  const careerRef = useRef(career)
  const meRef = useRef(me)

  useEffect(() => {
    careerRef.current = career
    meRef.current = me
  })

  function commitCareer(next: Career) {
    careerRef.current = next
    storeCareer(next)
    setCareer(next)
    if (meRef.current?.displayName) flushCareer(next)
  }

  useEffect(() => {
    let cancel = false
    void (async () => {
      try {
        const [status, mine] = await Promise.all([authStatus(), fetchMe()])
        if (cancel) return
        setGoogle(status.google)
        setMe(mine.player)
        setRoster(mine.roster ?? [])
        if (mine.player) {
          const activeId = localStorage.getItem('ands-active-id')
          const player = mine.player
          const merged = careerForPlayer(careerRef.current, player, activeId)
          careerRef.current = merged
          storeCareer(merged)
          setCareer(merged)
          if (player.displayName) flushCareer(merged)
          rememberPlayer(player.id)
        }
      } catch {
        if (!cancel) setGoogle(false)
      }
    })()
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    function flush() {
      const current = careerRef.current
      storeCareer(current)
      if (meRef.current?.displayName) flushCareer(current)
    }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  return { career, setCareer: commitCareer, me, setMe, roster, setRoster, google }
}
