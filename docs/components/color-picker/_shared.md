<script setup lang="ts">
import { ref } from 'vue'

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

const primary = ref<string | null>('#7c4dde')
const primaryCommitted = ref<string | null>(null)
const accent = ref<string | null>('#e0582b')
const optional = ref<string | null>(null)

const availableProps = [
  {
    label: 'Label',
    name: 'label',
    type: 'string',
    placeholder: 'Field label',
    default: 'Primary color',
  },
  {
    label: 'Helper',
    name: 'helper',
    type: 'string',
    placeholder: 'Helper text',
    default: 'Shown on your sign-in page and in emails.',
  },
  {
    label: 'Size',
    name: 'size',
    type: 'single',
    options: [
      { value: 'xs', label: 'xs' },
      { value: 'sm', label: 'sm' },
      { value: 'md', label: 'md' },
      { value: 'lg', label: 'lg' },
    ],
    placeholder: 'Field size',
    default: 'md',
  },
  {
    label: 'Custom',
    name: 'custom',
    type: 'boolean',
    placeholder: 'Sliders and hex field in the panel',
    default: true,
  },
  {
    label: 'Nullable',
    name: 'nullable',
    type: 'boolean',
    placeholder: 'Allows no color',
    default: false,
  },
  {
    label: 'Disabled',
    name: 'disabled',
    type: 'boolean',
    placeholder: 'Disables the field',
    default: false,
  },
  {
    label: 'Read only',
    name: 'readonly',
    type: 'boolean',
    placeholder: 'Shows the value only',
    default: false,
  },
]
</script>
