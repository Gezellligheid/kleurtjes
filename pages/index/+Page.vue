<template>
  <div class="app">

    <!-- Header -->
    <header class="header">
      <div class="logo">gezellig</div>
      <div class="header-actions">
        <button class="btn btn-ghost" @click="showLibrary = true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
          Saved
          <span v-if="saved.length" class="badge">{{ saved.length }}</span>
        </button>
        <button class="btn btn-ghost" @click="savePalette" title="Save current palette">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          {{ justSaved ? 'Saved!' : 'Save' }}
        </button>
        <div class="divider" />
        <button class="btn btn-ghost" @click="toggleFormat">{{ format }}</button>
        <button class="btn btn-ghost" @click="showExport = true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>
      </div>
    </header>

    <!-- Palette -->
    <main class="palette">
      <div
        v-for="(swatch, i) in palette"
        :key="swatch.id"
        class="swatch"
        :style="{ background: swatch.hex }"
      >
        <button
          class="swatch-btn lock-btn"
          :class="{ locked: swatch.locked }"
          :style="getSwatchBtnStyle(swatch.hex, swatch.locked)"
          @click="toggleLock(i)"
          :title="swatch.locked ? 'Unlock' : 'Lock'"
        >
          <svg v-if="swatch.locked" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 9.9-1"/>
          </svg>
        </button>

        <button
          v-if="palette.length > 3"
          class="swatch-btn remove-btn"
          :style="getSwatchBtnStyle(swatch.hex)"
          @click="removeSwatch(i)"
          title="Remove"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <div class="swatch-info" :style="{ color: getTextColor(swatch.hex) }">
          <button class="color-value" @click="copyColor(swatch, i)">
            {{ copied === i ? 'Copied!' : getFormattedColor(swatch) }}
          </button>
          <input
            type="color"
            class="color-picker"
            :value="swatch.hex"
            @input="updateColor(i, ($event.target as HTMLInputElement).value)"
            title="Pick color"
          />
        </div>
      </div>

      <button v-if="palette.length < 8" class="add-swatch" @click="addSwatch" title="Add color">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </main>

    <!-- Bottom bar -->
    <footer class="bottombar">
      <div class="harmony-pills">
        <button
          v-for="h in HARMONIES"
          :key="h.id"
          class="pill"
          :class="{ active: activeHarmony === h.id }"
          @click="setHarmony(h.id)"
        >{{ h.label }}</button>
      </div>
      <button class="btn btn-primary" @click="randomize">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="16 3 21 3 21 8"/>
          <line x1="4" y1="20" x2="21" y2="3"/>
          <polyline points="21 16 21 21 16 21"/>
          <line x1="15" y1="15" x2="21" y2="21"/>
        </svg>
        Generate
      </button>
    </footer>

    <!-- ── Saved palettes drawer ── -->
    <Transition name="backdrop">
      <div v-if="showLibrary" class="modal-backdrop" @click.self="showLibrary = false">
        <Transition name="drawer">
          <div class="drawer" v-if="showLibrary">
            <div class="drawer-header">
              <h2>Saved Palettes</h2>
              <button class="btn btn-ghost icon-btn" @click="showLibrary = false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div v-if="saved.length === 0" class="empty-state">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
              <p>No saved palettes yet.<br/>Hit <strong>Save</strong> to store one.</p>
            </div>

            <div v-else class="saved-list">
              <div
                v-for="entry in saved"
                :key="entry.id"
                class="saved-entry"
              >
                <!-- Color strip -->
                <button class="color-strip" @click="loadPalette(entry)" :title="'Load ' + entry.name">
                  <span
                    v-for="hex in entry.colors"
                    :key="hex"
                    class="strip-swatch"
                    :style="{ background: hex }"
                  />
                </button>

                <!-- Meta -->
                <div class="entry-meta">
                  <span class="entry-name">{{ entry.name }}</span>
                  <span class="entry-tag">{{ entry.harmony }}</span>
                </div>

                <!-- Actions -->
                <div class="entry-actions">
                  <button class="btn btn-ghost icon-btn" @click="loadPalette(entry)" title="Load palette">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="15 3 21 3 21 9"/>
                      <path d="M21 3L9 15"/>
                      <path d="M10 3H3v18h18v-7"/>
                    </svg>
                  </button>
                  <button class="btn btn-ghost icon-btn danger" @click="deleteSaved(entry.id)" title="Delete">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6"/><path d="M14 11v6"/>
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ── Export modal ── -->
    <div v-if="showExport" class="modal-backdrop" @click.self="showExport = false">
      <div class="modal">
        <div class="modal-header">
          <h2>Export Palette</h2>
          <button class="btn btn-ghost icon-btn" @click="showExport = false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="export-tabs">
          <button v-for="tab in exportTabs" :key="tab" class="tab-btn" :class="{ active: exportTab === tab }" @click="exportTab = tab">{{ tab }}</button>
        </div>
        <pre class="export-code">{{ exportCode }}</pre>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="copyExport">{{ exportCopied ? 'Copied!' : 'Copy to clipboard' }}</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

// ── Types ─────────────────────────────────────────────────────────────────────

interface Swatch { id: number; hex: string; locked: boolean }

interface SavedPalette {
  id: string
  name: string
  harmony: Harmony
  colors: string[]
  locks: boolean[]
  savedAt: number
}

type Format    = 'HEX' | 'RGB' | 'HSL'
type ExportTab = 'CSS' | 'JSON' | 'Tailwind'
type Harmony   = 'analogous' | 'complementary' | 'split' | 'triadic' | 'tetradic' | 'monochromatic'

// ── Constants ─────────────────────────────────────────────────────────────────

const HARMONIES: { id: Harmony; label: string }[] = [
  { id: 'analogous',     label: 'Analogous'  },
  { id: 'complementary', label: 'Complement' },
  { id: 'split',         label: 'Split'      },
  { id: 'triadic',       label: 'Triadic'    },
  { id: 'tetradic',      label: 'Square'     },
  { id: 'monochromatic', label: 'Mono'       },
]

const STORAGE_KEY  = 'gezellig-saved-palettes'
const exportTabs: ExportTab[] = ['CSS', 'JSON', 'Tailwind']
let idCounter = 0

// ── Color math ────────────────────────────────────────────────────────────────

function hslToHex(h: number, s: number, l: number): string {
  s /= 100; l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(255 * x).toString(16).padStart(2, '0')).join('')
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function hexToHsl(hex: string): [number, number, number] {
  const [rr, gg, bb] = hexToRgb(hex).map(v => v / 255)
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rr: h = ((gg - bb) / d + (gg < bb ? 6 : 0)) / 6; break
      case gg: h = ((bb - rr) / d + 2) / 6; break
      case bb: h = ((rr - gg) / d + 4) / 6; break
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

function getLuminance(hex: string): number {
  return hexToRgb(hex).reduce((acc, c, i) => {
    const v = c / 255
    return acc + (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][i]
  }, 0)
}

function getTextColor(hex: string): string {
  return getLuminance(hex) > 0.35 ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.88)'
}

function getSwatchBtnStyle(hex: string, locked = false) {
  if (locked) return { background: 'rgba(255,255,255,0.92)', color: '#1a1a1a' }
  const light = getLuminance(hex) > 0.35
  return light
    ? { background: 'rgba(0,0,0,0.12)', color: 'rgba(0,0,0,0.6)' }
    : { background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.85)' }
}

function jitter(val: number, range: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val + (Math.random() - 0.5) * range))
}

function buildHues(harmony: Harmony, base: number, count: number): number[] {
  switch (harmony) {
    case 'analogous': {
      const step = 80 / (count - 1)
      return Array.from({ length: count }, (_, i) => base - 40 + i * step)
    }
    case 'complementary': {
      const poles = [base, base + 180]
      return Array.from({ length: count }, (_, i) => poles[i % 2] + Math.floor(i / 2) * 12 * (i % 2 === 0 ? 1 : -1))
    }
    case 'split': {
      const anchors = [base, base + 150, base + 210]
      return Array.from({ length: count }, (_, i) => anchors[i % anchors.length] + Math.floor(i / anchors.length) * 10)
    }
    case 'triadic': {
      const anchors = [base, base + 120, base + 240]
      return Array.from({ length: count }, (_, i) => anchors[i % anchors.length] + Math.floor(i / anchors.length) * 10)
    }
    case 'tetradic': {
      const anchors = [base, base + 90, base + 180, base + 270]
      return Array.from({ length: count }, (_, i) => anchors[i % anchors.length])
    }
    case 'monochromatic':
      return Array(count).fill(base)
  }
}

function generatePalette(count: number, harmony: Harmony): string[] {
  const baseHue   = Math.random() * 360
  const baseSat   = 48 + Math.random() * 26
  const baseLight = 8 + Math.random() * 66
  const rawHues   = buildHues(harmony, baseHue, count)

  return rawHues.map((rawH, i) => {
    const h = ((rawH % 360) + 360) % 360
    if (harmony === 'monochromatic') {
      return hslToHex(h, jitter(baseSat, 8, 30, 80), 4 + (i / Math.max(count - 1, 1)) * 80)
    }
    return hslToHex(h, jitter(baseSat, 14, 32, 82), jitter(baseLight, 44, 4, 92))
  })
}

// ── Swatch factory ────────────────────────────────────────────────────────────

function makeSwatch(hex: string): Swatch {
  return { id: idCounter++, hex, locked: false }
}

// ── Local storage ─────────────────────────────────────────────────────────────

function loadFromStorage(): SavedPalette[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

function writeToStorage(palettes: SavedPalette[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes))
}

// ── State ─────────────────────────────────────────────────────────────────────

const activeHarmony = ref<Harmony>('analogous')
const palette       = ref<Swatch[]>(generatePalette(5, 'analogous').map(makeSwatch))
const format        = ref<Format>('HEX')
const copied        = ref<number | null>(null)
const showExport    = ref(false)
const showLibrary   = ref(false)
const exportTab     = ref<ExportTab>('CSS')
const exportCopied  = ref(false)
const justSaved     = ref(false)
const saved         = ref<SavedPalette[]>(loadFromStorage())

// ── Formatting ────────────────────────────────────────────────────────────────

function getFormattedColor(swatch: Swatch): string {
  if (format.value === 'HEX') return swatch.hex.toUpperCase()
  if (format.value === 'RGB') { const [r,g,b] = hexToRgb(swatch.hex); return `rgb(${r}, ${g}, ${b})` }
  const [h,s,l] = hexToHsl(swatch.hex); return `hsl(${h}, ${s}%, ${l}%)`
}

const exportCode = computed(() => {
  if (exportTab.value === 'CSS')
    return `:root {\n${palette.value.map((s,i) => `  --color-${i+1}: ${s.hex.toUpperCase()};`).join('\n')}\n}`
  if (exportTab.value === 'JSON')
    return JSON.stringify(Object.fromEntries(palette.value.map((s,i) => [`color${i+1}`, s.hex.toUpperCase()])), null, 2)
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n${palette.value.map((s,i) => `        color${i+1}: '${s.hex.toUpperCase()}',`).join('\n')}\n      }\n    }\n  }\n}`
})

// ── Palette actions ───────────────────────────────────────────────────────────

function randomize() {
  const unlocked = palette.value.filter(s => !s.locked)
  if (!unlocked.length) return
  const newColors = generatePalette(unlocked.length, activeHarmony.value)
  let ci = 0
  palette.value = palette.value.map(s => s.locked ? s : { ...s, hex: newColors[ci++] })
}

function setHarmony(h: Harmony) { activeHarmony.value = h; randomize() }
function toggleLock(i: number)  { palette.value[i].locked = !palette.value[i].locked }
function toggleFormat()         { const f: Format[] = ['HEX','RGB','HSL']; format.value = f[(f.indexOf(format.value)+1)%3] }
function updateColor(i: number, hex: string) { palette.value[i] = { ...palette.value[i], hex } }
function removeSwatch(i: number) { palette.value.splice(i, 1) }

function addSwatch() {
  const [h] = hexToHsl(palette.value[palette.value.length - 1].hex)
  palette.value.push(makeSwatch(hslToHex((h + 30) % 360, 55, 50)))
}

async function copyColor(swatch: Swatch, i: number) {
  await navigator.clipboard.writeText(getFormattedColor(swatch))
  copied.value = i
  setTimeout(() => { copied.value = null }, 1500)
}

async function copyExport() {
  await navigator.clipboard.writeText(exportCode.value)
  exportCopied.value = true
  setTimeout(() => { exportCopied.value = false }, 1500)
}

// ── Save / Load ───────────────────────────────────────────────────────────────

function savePalette() {
  const harmonyLabel = HARMONIES.find(h => h.id === activeHarmony.value)?.label ?? activeHarmony.value
  const count = saved.value.filter(s => s.harmony === activeHarmony.value).length + 1
  const entry: SavedPalette = {
    id:       crypto.randomUUID(),
    name:     `${harmonyLabel} ${count}`,
    harmony:  activeHarmony.value,
    colors:   palette.value.map(s => s.hex),
    locks:    palette.value.map(s => s.locked),
    savedAt:  Date.now(),
  }
  saved.value = [entry, ...saved.value]
  writeToStorage(saved.value)
  justSaved.value = true
  setTimeout(() => { justSaved.value = false }, 1800)
}

function loadPalette(entry: SavedPalette) {
  activeHarmony.value = entry.harmony
  palette.value = entry.colors.map((hex, i) => ({ ...makeSwatch(hex), locked: entry.locks?.[i] ?? false }))
  showLibrary.value = false
}

function deleteSaved(id: string) {
  saved.value = saved.value.filter(s => s.id !== id)
  writeToStorage(saved.value)
}

// ── Keyboard ──────────────────────────────────────────────────────────────────

function onKeydown(e: KeyboardEvent) {
  if (e.code === 'Space' && !['INPUT','TEXTAREA','BUTTON'].includes((e.target as HTMLElement).tagName)) {
    e.preventDefault(); randomize()
  }
}

onMounted(()  => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* ── Header ── */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 54px;
  background: #fff;
  border-bottom: 1px solid #ebebeb;
  flex-shrink: 0;
}

.logo { font-size: 16px; font-weight: 600; letter-spacing: -0.3px; color: #1a1a1a; }
.header-actions { display: flex; align-items: center; gap: 6px; }

.divider { width: 1px; height: 20px; background: #e8e8e8; margin: 0 4px; }

.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #1a1a1a;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}

/* ── Buttons ── */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  transition: all 0.14s ease;
  white-space: nowrap;
}
.btn-ghost  { background: transparent; color: #555; }
.btn-ghost:hover { background: #f0f0f0; color: #1a1a1a; }
.btn-primary { background: #1a1a1a; color: #fff; }
.btn-primary:hover { background: #333; }
.icon-btn { padding: 7px; }
.danger:hover { color: #e53e3e !important; background: #fff0f0 !important; }

/* ── Palette ── */
.palette { display: flex; flex: 1; overflow: hidden; }

.swatch {
  flex: 1;
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  transition: background 0.35s ease;
}

/* ── Swatch buttons ── */
.swatch-btn {
  position: absolute;
  top: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px; height: 32px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  background: rgba(255,255,255,0.18);
  color: rgba(255,255,255,0.85);
  backdrop-filter: blur(6px);
  transition: all 0.14s ease;
}
.swatch-btn:hover { background: rgba(255,255,255,0.32); }
.lock-btn { left: 50%; transform: translateX(-50%); }
.remove-btn { right: 9px; top: 9px; width: 26px; height: 26px; border-radius: 8px; }

/* ── Color info ── */
.swatch-info {
  display: flex; flex-direction: column; align-items: center; gap: 9px; padding-bottom: 22px;
}

.color-value {
  background: rgba(0,0,0,0.14);
  border: none; border-radius: 8px; padding: 5px 10px;
  cursor: pointer;
  font-family: 'SF Mono', 'Fira Mono', 'Consolas', monospace;
  font-size: 11px; font-weight: 500; letter-spacing: 0.4px;
  color: inherit; transition: background 0.14s;
  min-width: 72px; text-align: center;
}
.color-value:hover { background: rgba(0,0,0,0.24); }

.color-picker {
  width: 26px; height: 26px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.45);
  cursor: pointer; background: none; padding: 0;
  appearance: none; -webkit-appearance: none; overflow: hidden;
}
.color-picker::-webkit-color-swatch-wrapper { padding: 0; border-radius: 50%; }
.color-picker::-webkit-color-swatch { border: none; border-radius: 50%; }

/* ── Add swatch ── */
.add-swatch {
  width: 44px; flex-shrink: 0; background: #f2f2f2; border: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  color: #bbb; transition: all 0.14s ease;
}
.add-swatch:hover { background: #eaeaea; color: #666; width: 52px; }

/* ── Bottom bar ── */
.bottombar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px; height: 54px;
  background: #fff; border-top: 1px solid #ebebeb; flex-shrink: 0; gap: 12px;
}

/* ── Harmony pills ── */
.harmony-pills {
  display: flex; gap: 4px; background: #f2f2f2; border-radius: 11px; padding: 4px;
}

.pill {
  padding: 5px 11px; border-radius: 8px; border: none; background: transparent;
  font-size: 12px; font-weight: 500; font-family: inherit; cursor: pointer; color: #888;
  transition: all 0.14s ease; white-space: nowrap;
}
.pill:hover { color: #444; }
.pill.active { background: #fff; color: #1a1a1a; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }

/* ── Modal backdrop ── */
.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.38);
  display: flex; align-items: center; justify-content: center;
  z-index: 100; backdrop-filter: blur(6px);
}

/* ── Saved palettes drawer ── */
.drawer {
  position: fixed; top: 0; right: 0; bottom: 0;
  width: 340px; max-width: 90vw;
  background: #fff;
  border-radius: 20px 0 0 20px;
  box-shadow: -8px 0 40px rgba(0,0,0,0.12);
  display: flex; flex-direction: column;
  overflow: hidden;
}

.drawer-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 20px 16px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}
.drawer-header h2 { font-size: 16px; font-weight: 600; color: #1a1a1a; }

.empty-state {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; color: #bbb; text-align: center; font-size: 13px; line-height: 1.5;
}
.empty-state strong { color: #888; }

.saved-list { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }

.saved-entry {
  display: flex; align-items: center; gap: 10px;
  padding: 10px; border-radius: 14px; border: 1px solid #f0f0f0;
  background: #fafafa; transition: background 0.14s;
}
.saved-entry:hover { background: #f5f5f5; }

.color-strip {
  display: flex; border-radius: 10px; overflow: hidden;
  width: 80px; height: 40px; flex-shrink: 0;
  border: none; cursor: pointer;
  transition: transform 0.14s, box-shadow 0.14s;
}
.color-strip:hover { transform: scale(1.04); box-shadow: 0 4px 12px rgba(0,0,0,0.14); }

.strip-swatch { flex: 1; }

.entry-meta { flex: 1; min-width: 0; }
.entry-name { display: block; font-size: 13px; font-weight: 500; color: #1a1a1a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.entry-tag  { display: inline-block; margin-top: 3px; font-size: 11px; color: #aaa; text-transform: capitalize; }

.entry-actions { display: flex; gap: 2px; flex-shrink: 0; }

/* ── Export modal ── */
.modal {
  background: #fff; border-radius: 18px;
  width: 480px; max-width: calc(100vw - 40px);
  padding: 24px; box-shadow: 0 24px 64px rgba(0,0,0,0.14);
}

.modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.modal-header h2 { font-size: 16px; font-weight: 600; color: #1a1a1a; }

.export-tabs { display: flex; gap: 4px; background: #f2f2f2; border-radius: 11px; padding: 4px; margin-bottom: 14px; }
.tab-btn {
  flex: 1; padding: 6px 12px; border-radius: 8px; border: none; background: transparent;
  font-size: 13px; font-weight: 500; font-family: inherit; cursor: pointer; color: #888; transition: all 0.14s ease;
}
.tab-btn.active { background: #fff; color: #1a1a1a; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }

.export-code {
  background: #f5f5f5; border-radius: 12px; padding: 16px;
  font-size: 12px; font-family: 'SF Mono', 'Fira Mono', 'Consolas', monospace;
  line-height: 1.75; color: #333; overflow-x: auto; white-space: pre; margin-bottom: 16px;
}

.modal-footer { display: flex; justify-content: flex-end; }

/* ── Transitions ── */
.backdrop-enter-active, .backdrop-leave-active { transition: opacity 0.2s ease; }
.backdrop-enter-from, .backdrop-leave-to { opacity: 0; }

.drawer-enter-active, .drawer-leave-active { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
.drawer-enter-from, .drawer-leave-to { transform: translateX(100%); }
</style>
