<script setup lang="ts">
import { reactive, ref, type Ref } from 'vue'
import { usePhoneLayout } from '@nubisco/ui'

const presets = [
  { value: '#2f6fde', label: 'Blue' },
  { value: '#0f8a7e', label: 'Teal' },
  { value: '#24a148', label: 'Green' },
  { value: '#c28b00', label: 'Amber' },
  { value: '#e0582b', label: 'Orange' },
  { value: '#da1e28', label: 'Red' },
  { value: '#c0368f', label: 'Magenta' },
  { value: '#7c4dde', label: 'Purple' },
]

const brand = ref<string | null>('#2f6fde')
const brandCommitted = ref<string | null>(null)
const inspector = ref<string | null>('#0f8a7e')
const tag = ref<string | null>('#c0368f')
const textColor = ref<string | null>('#da1e28')
const planes = reactive<(string | null)[]>([
  '#2f6fde',
  '#0f8a7e',
  '#c0368f',
  '#7c4dde',
])

// Mode 3: a row's overflow menu, with the presets in it and the panel one
// step away. On a phone the panel opens in a sheet instead of a submenu.
const { phone } = usePhoneLayout()
const rows = reactive([
  { name: 'Design', color: '#7c4dde' },
  { name: 'Engineering', color: '#2f6fde' },
  { name: 'Customer success', color: '#24a148' },
])
const active = ref<(typeof rows)[number] | null>(null)
const menu = ref(null) as Ref<any>
const menuOpen = ref(false)
const sheetOpen = ref(false)
let opener: HTMLElement | null = null

function openRowMenu(row: (typeof rows)[number], event: MouseEvent) {
  active.value = row
  opener = event.currentTarget as HTMLElement
  menu.value?.setPosition(opener.getBoundingClientRect())
  menuOpen.value = true
}

function openCustom() {
  menuOpen.value = false
  sheetOpen.value = true
}

// The sheet has no trigger of its own, so focus goes back to the row's
// button when it closes.
function onSheet(open: boolean) {
  sheetOpen.value = open
  if (!open) opener?.focus()
}

const availableProps = [
  {
    label: 'Size',
    name: 'size',
    type: 'single',
    options: [
      { value: 'md', label: 'md' },
      { value: 'sm', label: 'sm' },
    ],
    placeholder: 'Density of the sliders and the field',
    default: 'md',
  },
  {
    label: 'Label',
    name: 'label',
    type: 'string',
    placeholder: 'Names the panel',
    default: 'Primary color',
  },
  {
    label: 'Custom',
    name: 'custom',
    type: 'boolean',
    placeholder: 'Sliders and hex field',
    default: true,
  },
  {
    label: 'Nullable',
    name: 'nullable',
    type: 'boolean',
    placeholder: 'Offers "No color"',
    default: false,
  },
  {
    label: 'Disabled',
    name: 'disabled',
    type: 'boolean',
    placeholder: 'Prevents any change',
    default: false,
  },
  {
    label: 'Read only',
    name: 'readonly',
    type: 'boolean',
    placeholder: 'Shows the value and changes nothing',
    default: false,
  },
]
</script>
