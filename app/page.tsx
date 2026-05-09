'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState, useEffect } from 'react'
import {
  Activity,
  Apple,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  HeartPulse,
  Moon,
  Settings,
  Sunrise
} from 'lucide-react'

type MealEntry = { name: string; calories: number }
type MealSection = {
  id: string
  label: string
  icon: typeof Sunrise
  entries: MealEntry[]
}
type DailyLog = {
  meals: MealSection[]
  workouts: MealEntry[]
}
type FoodOption = {
  name: string
  calories: number
}

const foodLibrary: FoodOption[] = [
  { name: '苹果', calories: 52 },
  { name: '鸡蛋', calories: 78 },
  { name: '鸡胸肉', calories: 165 },
  { name: '三文鱼', calories: 208 },
  { name: '燕麦粥', calories: 150 },
  { name: '牛油果', calories: 160 },
  { name: '香蕉', calories: 89 },
  { name: '酸奶', calories: 59 },
  { name: '花生酱', calories: 188 },
  { name: '全麦面包', calories: 74 }
]

const defaultMeals: MealSection[] = [
  { id: 'breakfast', label: '早餐', icon: Sunrise, entries: [{ name: '燕麦粥', calories: 220 }] },
  { id: 'lunch', label: '午餐', icon: Apple, entries: [{ name: '鸡胸肉沙拉', calories: 410 }] },
  { id: 'dinner', label: '晚餐', icon: Moon, entries: [{ name: '烤三文鱼', calories: 360 }] },
  { id: 'snacks', label: '零食', icon: Coffee, entries: [{ name: '水果杯', calories: 120 }] }
]

const defaultWorkouts: MealEntry[] = [{ name: '室外快走', calories: 180 }]
const defaultTarget = 2200
const defaultDailyLog: DailyLog = { meals: defaultMeals, workouts: defaultWorkouts }

function formatLogKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatReadableDate(dateKey: string) {
  const date = new Date(dateKey)
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    weekday: 'short'
  })
}

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
    }
  }, [key])

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue]
}

export default function HomePage() {
  const todayKey = formatLogKey(new Date())
  const [logs, setLogs] = useState<Record<string, DailyLog>>({})
  const [currentDate, setCurrentDate] = useState(todayKey)
  const [targetCalories, setTargetCalories] = useLocalStorage('diet-target', defaultTarget)
  const [showSettings, setShowSettings] = useState(false)
  const [settingsTarget, setSettingsTarget] = useState(String(targetCalories))
  const [focusedEntry, setFocusedEntry] = useState<{ sectionId: string; index: number } | null>(null)
  const [autoMatchedMap, setAutoMatchedMap] = useState<Record<string, boolean>>({})
  const [fetchingMatchKey, setFetchingMatchKey] = useState<string | null>(null)
  const [newWorkout, setNewWorkout] = useState({ name: '', calories: '' })

  const currentLog = logs[currentDate] ?? defaultDailyLog
  const isToday = currentDate === todayKey

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem('diet-logs')
      const parsed = raw ? (JSON.parse(raw) as Record<string, DailyLog>) : {}
      setLogs({ ...parsed, [todayKey]: parsed[todayKey] ?? defaultDailyLog })
    } catch (error) {
      console.error('Failed to load diet logs from localStorage', error)
      setLogs({ [todayKey]: defaultDailyLog })
    }
  }, [todayKey])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem('diet-logs', JSON.stringify(logs))
    } catch (error) {
      console.error('Failed to save diet logs to localStorage', error)
    }
  }, [logs])

  useEffect(() => {
    setSettingsTarget(String(targetCalories))
  }, [targetCalories])

  useEffect(() => {
    if (!logs[currentDate]) {
      setLogs((prev) => ({ ...prev, [currentDate]: defaultDailyLog }))
    }
  }, [currentDate, logs])

  const updateCurrentLog = (updater: (log: DailyLog) => DailyLog) => {
    setLogs((current) => {
      const base = current[currentDate] ?? defaultDailyLog
      return { ...current, [currentDate]: updater(base) }
    })
  }

  const addMealItem = (sectionId: string) => {
    updateCurrentLog((current) => ({
      ...current,
      meals: current.meals.map((section) => {
        if (section.id !== sectionId) return section
        const nextEntry: MealEntry = {
          name: section.entries[section.entries.length - 1]?.name || '新食物',
          calories: 0
        }
        return { ...section, entries: [...section.entries, nextEntry] }
      })
    }))
  }

  const updateMealEntry = (sectionId: string, index: number, field: 'name' | 'calories', value: string) => {
    updateCurrentLog((current) => ({
      ...current,
      meals: current.meals.map((section) => {
        if (section.id !== sectionId) return section
        const entries = section.entries.map((entry, entryIndex) =>
          entryIndex === index
            ? {
                ...entry,
                [field]: field === 'calories' ? Number(value || 0) : value
              }
            : entry
        )
        return { ...section, entries }
      })
    }))
  }

  const getEntryKey = (sectionId: string, index: number) => `${sectionId}-${index}`

  const clearAutoMatchTip = (sectionId: string, index: number) => {
    const key = getEntryKey(sectionId, index)
    setAutoMatchedMap((prev) => ({ ...prev, [key]: false }))
  }

  const searchFood = async (sectionId: string, index: number, foodName: string) => {
    const query = foodName.trim()
    if (!query) return

    const key = getEntryKey(sectionId, index)
    setFetchingMatchKey(key)

    try {
      const response = await fetch(`/api/search-food?name=${encodeURIComponent(query)}`)
      if (!response.ok) {
        setAutoMatchedMap((prev) => ({ ...prev, [key]: false }))
        return
      }

      const data = await response.json()
      const candidate = data.hints?.[0]?.food || data.parsed?.[0]?.food || data.foods?.[0]
      const calories = Number(candidate?.nutrients?.ENERC_KCAL ?? candidate?.calories ?? 0)

      if (calories > 0) {
        updateMealEntry(sectionId, index, 'calories', String(calories))
        setAutoMatchedMap((prev) => ({ ...prev, [key]: true }))
      } else {
        setAutoMatchedMap((prev) => ({ ...prev, [key]: false }))
      }
    } catch (error) {
      console.error('searchFood failed:', error)
      setAutoMatchedMap((prev) => ({ ...prev, [key]: false }))
    } finally {
      setFetchingMatchKey(null)
    }
  }

  const addWorkout = () => {
    if (!newWorkout.name.trim() || !Number(newWorkout.calories)) return
    updateCurrentLog((current) => ({
      ...current,
      workouts: [...current.workouts, { name: newWorkout.name.trim(), calories: Number(newWorkout.calories) }]
    }))
    setNewWorkout({ name: '', calories: '' })
  }

  const clearTodayData = () => {
    setLogs((current) => ({ ...current, [currentDate]: defaultDailyLog }))
    setNewWorkout({ name: '', calories: '' })
  }

  const changeDay = (offset: number) => {
    const next = new Date(currentDate)
    next.setDate(next.getDate() + offset)
    const nextKey = formatLogKey(next)
    setCurrentDate(nextKey)
    setLogs((current) => ({ ...current, [nextKey]: current[nextKey] ?? defaultDailyLog }))
  }

  const selectFoodSuggestion = (sectionId: string, index: number, item: FoodOption) => {
    updateMealEntry(sectionId, index, 'name', item.name)
    updateMealEntry(sectionId, index, 'calories', String(item.calories))
    setFocusedEntry(null)
  }

  const filteredSuggestions = (query: string) => {
    const normalized = query.trim()
    if (!normalized) return []
    return foodLibrary.filter((item) => item.name.includes(normalized) && item.name !== normalized).slice(0, 5)
  }

  const saveSettings = () => {
    setTargetCalories(Number(settingsTarget) || defaultTarget)
    setShowSettings(false)
  }

  const totalIntake = useMemo(
    () => currentLog.meals.flatMap((meal) => meal.entries).reduce((sum, item) => sum + item.calories, 0),
    [currentLog]
  )

  const totalBurn = useMemo(
    () => currentLog.workouts.reduce((sum, workout) => sum + workout.calories, 0),
    [currentLog]
  )

  const calorieGap = targetCalories - totalIntake + totalBurn

  const selectedDateLabel = formatReadableDate(currentDate)

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(168,240,209,0.25),transparent_25%),radial-gradient(circle_at_top_right,_rgba(255,183,112,0.20),transparent_25%),linear-gradient(180deg,#f9fdfd_0%,#fffef7_100%)] px-4 py-8 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <section className="backdrop-blur-xl rounded-[2rem] border border-white/60 bg-white/55 p-6 shadow-glass">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">今日概览</p>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">{selectedDateLabel}</span>
              </div>
              <h1 className="text-3xl font-semibold text-slate-950">饮食与运动记录</h1>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => changeDay(-1)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/90 text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => changeDay(1)}
                  disabled={isToday}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/90 text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 shadow-sm">
                <HeartPulse className="h-4 w-4" /> 目标：{targetCalories} kcal
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
                aria-label="设置目标热量"
              >
                <Settings className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={clearTodayData}
                className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-red-50 hover:text-red-700"
              >
                清空今日数据
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.75rem] border border-white/70 bg-white/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-glass">
              <p className="text-sm text-slate-500">已摄入热量</p>
              <p className="mt-3 text-4xl font-semibold text-slate-950">{totalIntake} kcal</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/70 bg-white/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-glass">
              <p className="text-sm text-slate-500">运动消耗</p>
              <p className="mt-3 inline-flex items-center gap-2 text-4xl font-semibold text-orange-700">
                <ArrowUpRight className="h-5 w-5" /> {totalBurn} kcal
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-white/70 bg-white/80 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-glass">
              <p className="text-sm text-slate-500">当前热量缺口</p>
              <p className="mt-3 text-4xl font-semibold text-slate-950">{calorieGap} kcal</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr,_0.8fr]">
          <div className="grid gap-6 md:grid-cols-2">
            {currentLog.meals.map((section) => {
              const SectionIcon = section.icon
              const subtotal = section.entries.reduce((sum, item) => sum + item.calories, 0)
              return (
                <article key={section.id} className="rounded-[2rem] border border-white/60 bg-white/50 p-5 shadow-glass backdrop-blur-xl">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                        <SectionIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-slate-950">{section.label}</p>
                        <p className="text-sm text-slate-500">{subtotal} kcal</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="rounded-full border border-slate-200 bg-white/80 px-3 py-2 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-emerald-50"
                      onClick={() => addMealItem(section.id)}
                    >
                      添加
                    </button>
                  </div>
                  <div className="space-y-4">
                    {section.entries.map((entry, index) => (
                      <div key={`${section.id}-${index}`} className="space-y-2 rounded-3xl bg-slate-50/80 p-4">
                        <div className="relative">
                          <input
                            value={entry.name}
                            onChange={(event) => {
                              updateMealEntry(section.id, index, 'name', event.target.value)
                              clearAutoMatchTip(section.id, index)
                            }}
                            onFocus={() => setFocusedEntry({ sectionId: section.id, index })}
                            onBlur={() => {
                              setTimeout(() => setFocusedEntry(null), 120)
                              searchFood(section.id, index, entry.name)
                            }}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault()
                                searchFood(section.id, index, entry.name)
                              }
                            }}
                            placeholder="食物名称"
                            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                          />
                          <AnimatePresence>
                            {focusedEntry?.sectionId === section.id && focusedEntry.index === index && filteredSuggestions(entry.name).length > 0 && (
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="absolute left-0 right-0 z-10 mt-2 overflow-hidden rounded-3xl border border-slate-200 bg-white/95 shadow-lg"
                              >
                                {filteredSuggestions(entry.name).map((item) => (
                                  <button
                                    key={item.name}
                                    type="button"
                                    onMouseDown={(event) => {
                                      event.preventDefault()
                                      selectFoodSuggestion(section.id, index, item)
                                    }}
                                    className="w-full border-b border-slate-100 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                                  >
                                    <span className="font-medium">{item.name}</span>
                                    <span className="ml-2 text-slate-500">{item.calories} kcal</span>
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                          {autoMatchedMap[getEntryKey(section.id, index)] && !fetchingMatchKey && (
                            <p className="mt-2 text-xs text-emerald-700">已自动匹配热量</p>
                          )}
                        </div>
                        <input
                          type="number"
                          value={entry.calories}
                          onChange={(event) => updateMealEntry(section.id, index, 'calories', event.target.value)}
                          placeholder="热量 kcal"
                          className="w-full rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                        />
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>

          <aside className="rounded-[2rem] border border-white/60 bg-white/55 p-6 shadow-glass backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500">运动记录</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">本日燃脂</h2>
              </div>
              <div className="rounded-2xl bg-orange-100 px-3 py-2 text-orange-700">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <div className="space-y-3">
              {currentLog.workouts.map((item, index) => (
                <div key={`${item.name}-${index}`} className="rounded-3xl border border-slate-200 bg-slate-50/90 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-slate-900">{item.name}</p>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700">{item.calories} kcal</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3">
              <input
                value={newWorkout.name}
                onChange={(event) => setNewWorkout((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="运动项目"
                className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
              />
              <input
                type="number"
                value={newWorkout.calories}
                onChange={(event) => setNewWorkout((prev) => ({ ...prev, calories: event.target.value }))}
                placeholder="消耗热量 kcal"
                className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
              />
              <button
                type="button"
                onClick={addWorkout}
                className="inline-flex w-full items-center justify-center rounded-3xl bg-gradient-to-r from-emerald-400 to-sky-400 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-emerald-300/50"
              >
                添加运动
              </button>
            </div>
          </aside>
        </section>
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-sm px-4 py-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-lg rounded-[2rem] border border-white/40 bg-white/80 p-6 shadow-glass backdrop-blur-xl"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-500">设置</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">每日目标热量</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  关闭
                </button>
              </div>
              <div className="mt-6 space-y-4">
                <label className="block text-sm font-medium text-slate-700">目标热量</label>
                <input
                  type="number"
                  value={settingsTarget}
                  onChange={(event) => setSettingsTarget(event.target.value)}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                />
                <p className="text-sm text-slate-500">修改后会自动保存到本地并更新热量缺口。</p>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={saveSettings}
                    className="rounded-3xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    保存
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
